import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../_utils";
import { boundedInteger, errorResponse, jsonResponse } from "../../../_utils";

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const tournamentId = params.id as string;
  const url = new URL(request.url);
  const limit = boundedInteger(url.searchParams.get("limit"), 100, 200, 1);
  const offset = boundedInteger(url.searchParams.get("offset"), 0, 100_000);

  try {
    const tournament = await env.DB.prepare(
      "SELECT id FROM tournaments WHERE id = ? AND published = 1",
    )
      .bind(tournamentId)
      .first();
    if (!tournament) return errorResponse("Tournament not found", 404);

    const { results } = await env.DB.prepare(`
      SELECT os.rank, os.matches_played, os.wwcd_count,
             os.placement_points_total, os.elimination_points_total,
             (SELECT SUM(mr.eliminations) FROM match_results mr
              JOIN matches m ON m.id = mr.match_id
              WHERE mr.team_id = os.team_id AND m.tournament_id = os.tournament_id
                AND m.published = 1 AND m.status = 'completed' AND mr.status = 'published') AS eliminations_total,
             os.total_points, os.recent_form, os.rank_movement,
             os.calculated_at, t.id AS team_id, t.name AS team_name,
             t.initials, t.accent, t.logo_url, t.region
      FROM overall_standings os
      JOIN tournaments tr ON tr.id = os.tournament_id AND tr.published = 1
      JOIN teams t ON t.id = os.team_id AND t.published = 1
      WHERE os.tournament_id = ?
      ORDER BY os.rank ASC
      LIMIT ? OFFSET ?
    `)
      .bind(tournamentId, limit, offset)
      .all();

    const standings = results.map((result) => {
      const row = result as Record<string, unknown>;
      const recentForm = row.recent_form;
      let parsedRecentForm: unknown[] = [];
      if (typeof recentForm === "string") {
        try {
          const parsed: unknown = JSON.parse(recentForm);
          if (Array.isArray(parsed)) parsedRecentForm = parsed;
        } catch {
          parsedRecentForm = [];
        }
      }
      return { ...row, recent_form: parsedRecentForm };
    });

    return jsonResponse({ standings, limit, offset });
  } catch (error) {
    console.error("Get public tournament standings error:", error);
    return errorResponse("Failed to fetch standings", 500);
  }
};
