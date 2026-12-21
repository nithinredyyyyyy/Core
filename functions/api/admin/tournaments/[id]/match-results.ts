import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit } from "../../../../_utils";
import { requireTournament } from "../../../../validation";

type MatchResultInput = {
  team_id?: unknown;
  placement?: unknown;
  wwcd?: unknown;
  eliminations?: unknown;
  placement_points?: unknown;
  elimination_points?: unknown;
  bonus_points?: unknown;
  total_points?: unknown;
};

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  const url = new URL(context.request.url);
  const matchId = url.searchParams.get('match_id');
  const status = url.searchParams.get('status');

  try {
    let query = `
      SELECT mr.*, t.name as team_name, t.initials, t.accent, t.logo_url
      FROM match_results mr
      JOIN teams t ON mr.team_id = t.id
      WHERE mr.match_id IN (SELECT id FROM matches WHERE tournament_id = ?)
    `;
    const params2: unknown[] = [tournamentId];

    if (matchId) { query += ' AND mr.match_id = ?'; params2.push(matchId); }
    if (status) { query += ' AND mr.status = ?'; params2.push(status); }

    query += ' ORDER BY mr.placement ASC';

    const results = await env.DB.prepare(query).bind(...params2).all();
    return jsonResponse({ match_results: results.results });
  } catch (e) {
    console.error('Get match results error:', e);
    return errorResponse('Failed to fetch match results', 500);
  }
};

/** Save a completed match and immediately rebuild its tournament standings. */
export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;
  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;
  const tournament = await requireTournament(env, tournamentId);
  if (!tournament.ok) return tournament.response;

  try {
    const body = await request.json() as { match_id?: unknown; results?: unknown };
    const matchId = typeof body.match_id === "string" ? body.match_id.trim() : "";
    if (!matchId || !Array.isArray(body.results) || body.results.length === 0) {
      return errorResponse("match_id and a non-empty results array are required", 400);
    }
    if (body.results.length > 128) return errorResponse("A match can include at most 128 teams", 400);

    const match = await env.DB.prepare(
      "SELECT id, stage_id, group_id FROM matches WHERE id = ? AND tournament_id = ?",
    ).bind(matchId, tournamentId).first();
    if (!match) return errorResponse("Match not found in this tournament", 404);

    const scoringRules = await env.DB.prepare(
      "SELECT elimination_points_per_finish, placement_points_by_rank FROM tournament_scoring_rules WHERE tournament_id = ?",
    ).bind(tournamentId).first();
    if (!scoringRules) return errorResponse("Configure this tournament’s scoring rules before publishing match results", 400);
    let placementPointsByRank: Record<string, number>;
    try {
      placementPointsByRank = JSON.parse(String(scoringRules.placement_points_by_rank || "{}"));
    } catch {
      return errorResponse("Tournament placement scoring rules are invalid", 500);
    }
    const eliminationPointsPerFinish = Number(scoringRules.elimination_points_per_finish);
    if (!Number.isFinite(eliminationPointsPerFinish) || eliminationPointsPerFinish < 0) {
      return errorResponse("Tournament elimination scoring rules are invalid", 500);
    }

    const results = body.results as MatchResultInput[];
    const seenTeams = new Set<string>();
    const normalized = [] as Array<{
      teamId: string; placement: number; wwcd: number; eliminations: number;
      placementPoints: number; eliminationPoints: number; bonusPoints: number; totalPoints: number;
    }>;
    for (const row of results) {
      const teamId = typeof row.team_id === "string" ? row.team_id.trim() : "";
      const placement = Number(row.placement);
      const eliminations = Number(row.eliminations ?? 0);
      const bonusPoints = Number(row.bonus_points ?? 0);
      if (!teamId || seenTeams.has(teamId) || !Number.isInteger(placement) || placement < 1 || placement > 128 ||
          [eliminations, bonusPoints].some((value) => !Number.isFinite(value) || value < 0)) {
        return errorResponse("Each result needs a unique team, valid placement, and non-negative points", 400);
      }
      const placementPoints = Number(placementPointsByRank[String(placement)] ?? 0);
      const eliminationPoints = eliminations * eliminationPointsPerFinish;
      const totalPoints = placementPoints + eliminationPoints + bonusPoints;
      if ([placementPoints, eliminationPoints, totalPoints].some((value) => !Number.isFinite(value) || value < 0)) {
        return errorResponse("Calculated match points are invalid", 400);
      }
      seenTeams.add(teamId);
      normalized.push({ teamId, placement, wwcd: placement === 1 ? 1 : 0, eliminations, placementPoints, eliminationPoints, bonusPoints, totalPoints });
    }
    const placements = normalized.map((row) => row.placement);
    if (new Set(placements).size !== placements.length) return errorResponse("Each team must have a unique placement", 400);

    const teamRows = await env.DB.prepare(
      `SELECT id FROM teams WHERE id IN (${normalized.map(() => "?").join(",")})`,
    ).bind(...normalized.map((row) => row.teamId)).all();
    if (teamRows.results.length !== normalized.length) return errorResponse("One or more teams were not found", 400);

    const timestamp = Math.floor(Date.now() / 1000);
    const priorRows = await env.DB.prepare(
      "SELECT team_id, rank FROM overall_standings WHERE tournament_id = ?",
    ).bind(tournamentId).all();
    const oldRanks = new Map(priorRows.results.map((row) => [String((row as Record<string, unknown>).team_id), Number((row as Record<string, unknown>).rank)]));
    const statements = [env.DB.prepare(
      `DELETE FROM match_results WHERE match_id = ? AND team_id NOT IN (${normalized.map(() => "?").join(",")})`,
    ).bind(matchId, ...normalized.map((row) => row.teamId)), ...normalized.map((row) => env.DB.prepare(`
      INSERT INTO match_results (id, match_id, team_id, placement, wwcd, eliminations, placement_points, elimination_points, bonus_points, total_points, status, published_at, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'published', ?, ?, ?, ?, ?)
      ON CONFLICT(match_id, team_id) DO UPDATE SET
        placement = excluded.placement, wwcd = excluded.wwcd, eliminations = excluded.eliminations,
        placement_points = excluded.placement_points, elimination_points = excluded.elimination_points,
        bonus_points = excluded.bonus_points, total_points = excluded.total_points,
        status = 'published', published_at = excluded.published_at, updated_at = excluded.updated_at, updated_by = excluded.updated_by
    `).bind(
      `mr-${matchId}-${row.teamId}`, matchId, row.teamId, row.placement, row.wwcd,
      row.eliminations, row.placementPoints, row.eliminationPoints, row.bonusPoints,
      row.totalPoints, timestamp, timestamp, timestamp, user.id, user.id,
    ))];
    statements.push(env.DB.prepare(
      "UPDATE matches SET status = 'completed', published = 1, updated_at = ?, updated_by = ? WHERE id = ?",
    ).bind(timestamp, user.id, matchId));
    await env.DB.batch(statements);

    const aggregate = await env.DB.prepare(`
      SELECT mr.team_id, COUNT(DISTINCT mr.match_id) AS matches_played,
             SUM(mr.wwcd) AS wwcd_count,
             SUM(mr.placement_points) AS placement_points_total,
             SUM(mr.elimination_points) AS elimination_points_total,
             SUM(mr.total_points) AS total_points
      FROM match_results mr JOIN matches m ON m.id = mr.match_id
      WHERE m.tournament_id = ? AND mr.status = 'published'
      GROUP BY mr.team_id
      ORDER BY total_points DESC, wwcd_count DESC, placement_points_total DESC, elimination_points_total DESC, mr.team_id ASC
    `).bind(tournamentId).all();
    const standingRows = aggregate.results.map((raw, index) => {
      const row = raw as Record<string, unknown>;
      const teamId = String(row.team_id);
      const rank = index + 1;
      return env.DB.prepare(`
        INSERT INTO overall_standings (id, tournament_id, team_id, rank, matches_played, wwcd_count, placement_points_total, elimination_points_total, total_points, rank_movement, calculated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id, team_id) DO UPDATE SET
          rank = excluded.rank, matches_played = excluded.matches_played,
          wwcd_count = excluded.wwcd_count, placement_points_total = excluded.placement_points_total,
          elimination_points_total = excluded.elimination_points_total, total_points = excluded.total_points,
          rank_movement = excluded.rank_movement, calculated_at = excluded.calculated_at
      `).bind(
        `os-${tournamentId}-${teamId}`, tournamentId, teamId, rank,
        Number(row.matches_played ?? 0), Number(row.wwcd_count ?? 0),
        Number(row.placement_points_total ?? 0), Number(row.elimination_points_total ?? 0),
        Number(row.total_points ?? 0), oldRanks.has(teamId) ? oldRanks.get(teamId)! - rank : 0, timestamp,
      );
    });
    await env.DB.batch([
      env.DB.prepare("DELETE FROM overall_standings WHERE tournament_id = ? AND team_id NOT IN (SELECT DISTINCT mr.team_id FROM match_results mr JOIN matches m ON m.id = mr.match_id WHERE m.tournament_id = ? AND mr.status = 'published')").bind(tournamentId, tournamentId),
      ...standingRows,
    ]);

    await logAudit(env.DB, "match_results", matchId, "publish_and_recalculate", null, { rows: normalized.length, standings: standingRows.length }, user.id, request);
    return jsonResponse({ success: true, results_saved: normalized.length, standings_updated: standingRows.length, updated_at: timestamp });
  } catch (error) {
    console.error("Publish match results error:", error);
    return errorResponse("Failed to publish match results and update standings", 500);
  }
};
