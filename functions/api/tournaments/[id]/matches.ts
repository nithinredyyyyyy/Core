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

    let query = `
      SELECT m.id, m.tournament_id, m.stage_id, m.group_id, m.match_number,
             m.date, m.map, m.status, s.stage_name, g.group_name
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
    query += " ORDER BY m.match_number ASC LIMIT ? OFFSET ?";
    values.push(limit, offset);

    const matches = await env.DB.prepare(query).bind(...values).all();
    return jsonResponse({ matches: matches.results, limit, offset });
  } catch (error) {
    console.error("Get public tournament matches error:", error);
    return errorResponse("Failed to fetch matches", 500);
  }
};
