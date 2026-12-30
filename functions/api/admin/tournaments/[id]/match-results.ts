import {sourceInfo,parseBoard} from "../../../../../src/utils/scoreboard";
import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, generateId, getClientIP } from "../../../../_utils";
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
      SELECT mr.*, m.stage_id, m.group_id, t.name as team_name, t.initials, t.accent, t.logo_url
      FROM match_results mr
      JOIN teams t ON mr.team_id = t.id
      JOIN matches m ON m.id = mr.match_id
      WHERE m.tournament_id = ?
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
    const body = await request.json() as { match_id?: unknown; results?: unknown; source?: {url:string; observedAt:string; size:number; stage:string|null; group:string|null} };
    const matchId = typeof body.match_id === "string" ? body.match_id.trim() : "";
    if (!matchId || !Array.isArray(body.results) || body.results.length === 0) {
      return errorResponse("match_id and a non-empty results array are required", 400);
    }
    if (body.results.length > 128) return errorResponse("A match can include at most 128 teams", 400);

    const match = await env.DB.prepare(
      "SELECT id, stage_id, group_id, status FROM matches WHERE id = ? AND tournament_id = ?",
    ).bind(matchId, tournamentId).first();
    if (!match) return errorResponse("Match not found in this tournament", 404);

    if (match.status === 'cancelled') return errorResponse("Cancelled matches cannot be published", 400);
    if (!match.stage_id && await env.DB.prepare("SELECT id FROM tournament_stages WHERE tournament_id = ? LIMIT 1").bind(tournamentId).first()) {
      return errorResponse("Assign a stage before publishing this match", 400);
    }

    const scoringRules = await env.DB.prepare(
      "SELECT elimination_points_per_finish, placement_points_by_rank, tie_breakers FROM tournament_scoring_rules WHERE tournament_id = ?",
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

    const ordering = new Map([
      ["wins", "wwcd_count DESC"],
      ["placementPoints", "placement_points_total DESC"],
      ["eliminations", "eliminations_total DESC"],
      ["lastMatchHeadToHead", "last_placement ASC"],
    ]);
    const configured = scoringRules.tie_breakers == null
      ? ["wins","placementPoints","eliminations"]
      : JSON.parse(String(scoringRules.tie_breakers));
    if (!Array.isArray(configured) || configured.some(key => !ordering.has(key))) {
      return errorResponse("Invalid tournament tie-breakers", 400);
    }
    const sort = ["total_points DESC", ...configured.map(key => ordering.get(key)), "team_id ASC"].join(", ");
    const results = body.results as MatchResultInput[];
    const seenTeams = new Set<string>();
    const normalized = [] as Array<{
      teamId: string; placement: number; wwcd: number; eliminations: number;
      placementPoints: number; eliminationPoints: number; bonusPoints: number; totalPoints: number;
    }>;
    for (const row of results) {
      if (!row || typeof row !== "object" || Array.isArray(row)) return errorResponse("Each result must be an object", 400);
      const teamId = typeof row.team_id === "string" ? row.team_id.trim() : "";
      const placement = Number(row.placement);
      const eliminations = Number(row.eliminations ?? 0);
      const bonusPoints = Number(row.bonus_points ?? 0);
      if (!Number.isInteger(eliminations) || !teamId || seenTeams.has(teamId) || !Number.isInteger(placement) || placement < 1 || placement > 128 ||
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

    let provenance = null;
    if (body.source !== undefined) {
      try {
        const source = body.source;
        provenance = sourceInfo(source.url,source.observedAt);
        if (source.stage !== match.stage_id || source.group !== match.group_id) return errorResponse("Match scope changed. Reload.",409);
        const seeds = await env.DB.prepare("SELECT team_id FROM tournament_seeds WHERE tournament_id=? AND (stage_id IS NULL OR stage_id=?) AND (group_id IS NULL OR group_id=?)").bind(tournamentId,match.stage_id,match.group_id).all<{team_id:string}>();
        const allowed = seeds.results.length ? seeds.results.map(r=>r.team_id) : [...seenTeams];
        const parsed = parseBoard(JSON.stringify(results),new Set(allowed),source.size);
        if(parsed.some(row=>row.total_points!==normalized.find(n=>n.teamId===row.team_id)?.totalPoints))return errorResponse("Preview totals differ. Reload scoring.",409);
      } catch {return errorResponse("Check source, team IDs, placements and count",400);}
      const prior = await env.DB.prepare("SELECT team_id,placement,eliminations,bonus_points,total_points,status FROM match_results WHERE match_id=?").bind(matchId).all<Record<string,unknown>>();
      if(prior.results.length || match.status==='completed'){
        if(match.status==='completed' && prior.results.length===normalized.length && normalized.every(n=>prior.results.some(r=>r.status==='published'&&r.team_id===n.teamId&&r.placement===n.placement&&r.eliminations===n.eliminations&&r.bonus_points===n.bonusPoints&&r.total_points===n.totalPoints)))return jsonResponse({success:true,duplicate:true,results_saved:0});
        return errorResponse("Results already exist. Review separately.",409);
      }
    }
    const timestamp = Math.floor(Date.now() / 1000);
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
    if (provenance) {
      // Replace legacy pruning with an atomic assertion. Invalid JSON aborts the batch on a concurrent edit.
      statements[0] = env.DB.prepare(`SELECT json(CASE WHEN EXISTS (
        SELECT 1 FROM matches WHERE id=? AND tournament_id=? AND stage_id IS ? AND group_id IS ? AND status=?
        AND NOT EXISTS(SELECT 1 FROM match_results WHERE match_id=?)
      ) THEN 'true' ELSE 'stale import' END)`).bind(matchId,tournamentId,match.stage_id,match.group_id,match.status,matchId);
    }
    // Apply the correction, standings and audit as one D1 transaction.
    // Only fixed, allow-listed expressions enter the window ordering.
    statements.push(env.DB.prepare(`
      WITH published AS (
        SELECT mr.*, DENSE_RANK() OVER (ORDER BY m.date DESC,m.match_number DESC) AS recency
        FROM match_results mr JOIN matches m ON m.id=mr.match_id
        WHERE m.tournament_id=? AND m.published=1 AND m.status='completed' AND mr.status='published'
      ), totals AS (
        SELECT team_id, COUNT(*) AS matches_played, SUM(wwcd) AS wwcd_count,
          SUM(placement_points) AS placement_points_total,
          SUM(elimination_points) AS elimination_points_total,
          SUM(eliminations) AS eliminations_total,
          SUM(total_points) AS total_points,
          MAX(CASE WHEN recency=1 THEN placement END) AS latest
        FROM published GROUP BY team_id
      ), comparable AS (
        SELECT *, CASE WHEN COUNT(latest) OVER (PARTITION BY total_points) = COUNT(*) OVER (PARTITION BY total_points)
          AND (SELECT COUNT(DISTINCT match_id) FROM published WHERE recency=1)=1 THEN latest END AS last_placement
        FROM totals
      )
      INSERT INTO overall_standings(id,tournament_id,team_id,rank,matches_played,wwcd_count,placement_points_total,elimination_points_total,total_points,rank_movement,calculated_at)
      SELECT 'os-' || ? || '-' || team_id, ?, team_id, ROW_NUMBER() OVER (ORDER BY ${sort}),
        matches_played,wwcd_count,placement_points_total,elimination_points_total,total_points,0,?
      FROM comparable WHERE 1
      ON CONFLICT(tournament_id,team_id) DO UPDATE SET
        rank_movement=overall_standings.rank-excluded.rank, rank=excluded.rank,
        matches_played=excluded.matches_played, wwcd_count=excluded.wwcd_count,
        placement_points_total=excluded.placement_points_total,
        elimination_points_total=excluded.elimination_points_total,
        total_points=excluded.total_points, calculated_at=excluded.calculated_at
    `).bind(tournamentId,tournamentId,tournamentId,timestamp));
    statements.push(env.DB.prepare(
      "DELETE FROM overall_standings WHERE tournament_id = ? AND team_id NOT IN (SELECT mr.team_id FROM match_results mr JOIN matches m ON m.id = mr.match_id WHERE m.tournament_id = ? AND m.published=1 AND m.status='completed' AND mr.status = 'published')"
    ).bind(tournamentId,tournamentId));
    statements.push(env.DB.prepare(`
      INSERT INTO audit_logs(id,entity_type,entity_id,action,new_values,user_id,ip_address,user_agent)
      SELECT ?, 'match_results', ?, 'publish_and_recalculate', json_object('rows', ?, 'standings', COUNT(*), 'source',json(?)), ?, ?, ?
      FROM overall_standings WHERE tournament_id=?
    `).bind(generateId(),matchId,normalized.length,JSON.stringify(provenance),user.id,getClientIP(request),request.headers.get("User-Agent"),tournamentId));
    await env.DB.batch(statements);
    const count = await env.DB.prepare("SELECT COUNT(*) AS n FROM overall_standings WHERE tournament_id=?").bind(tournamentId).first<{n:number}>();
    return jsonResponse({ success:true, results_saved:normalized.length, standings_updated:count?.n ?? 0, updated_at:timestamp });
  } catch (error) {
    console.error("Publish match results error:", error);
    return errorResponse("Failed to publish match results and update standings", 500);
  }
};
