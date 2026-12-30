import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../_utils";
import { boundedInteger, errorResponse, jsonResponse } from "../../../_utils";

export const onRequestGet: PagesFunction<Env> = async ({ request, env, params }) => {
  const tournamentId = params.id as string;
  const url = new URL(request.url);
  const limit = boundedInteger(url.searchParams.get("limit"), 100, 200, 1);
  const offset = boundedInteger(url.searchParams.get("offset"), 0, 100_000);
  const stageId = url.searchParams.get("stage_id");
  const groupId = url.searchParams.get("group_id");
  const status = url.searchParams.get("status");

  try {
    const tournament = await env.DB.prepare(
      "SELECT id FROM tournaments WHERE id = ? AND published = 1",
    )
      .bind(tournamentId)
      .first();
    if (!tournament) return errorResponse("Tournament not found", 404);

    const includeResults = url.searchParams.get("include_results") === "1";
    // Do not expose draft results, unpublished teams or admin metadata.
    const resultsColumn = includeResults ? `, (
      SELECT json_group_array(json_object(
        'teamId', t.id, 'teamName', t.name, 'placement', r.placement,
        'wwcd', r.wwcd, 'placementPoints', r.placement_points,
        'eliminations', r.eliminations, 'bonusPoints', r.bonus_points,
        'totalPoints', r.total_points
      ))
      FROM match_results r JOIN teams t ON t.id = r.team_id AND t.published = 1
      WHERE r.match_id = m.id AND r.status = 'published' AND m.status = 'completed'
    ) AS teamResults` : "";
    let query = `
      SELECT m.id, m.tournament_id, m.stage_id, m.group_id, m.match_number,
             m.date, m.map, m.status, s.stage_name, g.group_name ${resultsColumn}
      FROM matches m
      LEFT JOIN tournament_stages s ON s.id = m.stage_id AND s.tournament_id = m.tournament_id
      LEFT JOIN tournament_groups g ON g.id = m.group_id AND g.tournament_id = m.tournament_id
      WHERE m.tournament_id = ? AND m.published = 1
    `;
    const values: unknown[] = [tournamentId];
    if (stageId) {
      query += " AND m.stage_id = ?";
      values.push(stageId);
    }
    if (groupId) {
      query += " AND m.group_id = ?";
      values.push(groupId);
    }
    if (["scheduled", "live", "completed", "cancelled"].includes(status ?? "")) {
      query += " AND m.status = ?";
      values.push(status);
    }
    query += " ORDER BY m.date, m.match_number, m.id LIMIT ? OFFSET ?";
    values.push(limit, offset);

    const matches = await env.DB.prepare(query).bind(...values).all();
    if (!includeResults) return jsonResponse({ matches: matches.results, limit, offset });
    return jsonResponse({
      matches: matches.results.map(row => ({
        ...row, teamResults: JSON.parse(String(row.teamResults ?? "[]"))
      })), limit, offset
    });
  } catch (error) {
    console.error("Get public tournament matches error:", error);
    return errorResponse("Failed to fetch matches", 500);
  }
};
