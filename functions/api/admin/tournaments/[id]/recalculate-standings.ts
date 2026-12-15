import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament } from "../../../../validation";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const body = await request.json();
    const { standings, force = false } = body;

    if (!Array.isArray(standings) || standings.length === 0) {
      return errorResponse('standings array is required', 400);
    }

    const now = Math.floor(Date.now() / 1000);
    let updated = 0;

    for (const entry of standings) {
      const { team_id, rank, matches_played, wwcd_count, placement_points_total, elimination_points_total, total_points, recent_form, rank_movement } = entry;
      if (!team_id || rank == null) continue;

      await env.DB.prepare(`
        INSERT INTO overall_standings (id, tournament_id, team_id, rank, matches_played, wwcd_count, placement_points_total, elimination_points_total, total_points, recent_form, rank_movement, calculated_at)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id, team_id) DO UPDATE SET
          rank = excluded.rank,
          matches_played = excluded.matches_played,
          wwcd_count = excluded.wwcd_count,
          placement_points_total = excluded.placement_points_total,
          elimination_points_total = excluded.elimination_points_total,
          total_points = excluded.total_points,
          recent_form = excluded.recent_form,
          rank_movement = excluded.rank_movement,
          calculated_at = excluded.calculated_at
      `).bind(
        `os-${tournamentId}-${team_id}`,
        tournamentId,
        team_id,
        rank,
        matches_played ?? 0,
        wwcd_count ?? 0,
        placement_points_total ?? 0,
        elimination_points_total ?? 0,
        total_points ?? 0,
        recent_form ? JSON.stringify(recent_form) : null,
        rank_movement ?? 0,
        now
      ).run();
      updated++;
    }

    await logAudit(env.DB, 'overall_standings', tournamentId, 'recalculate', null, { count: updated, force }, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, updated });
  } catch (e) {
    console.error('Recalculate standings error:', e);
    return errorResponse('Failed to recalculate standings', 500);
  }
};
