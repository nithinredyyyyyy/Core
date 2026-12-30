import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import {
  jsonResponse,
  errorResponse,
  requireAuth,
  logAudit,
  generateId,
} from "../../../../_utils";
import {
  requireGroup,
  requireStage,
  requireTournament,
} from "../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  const url = new URL(context.request.url);
  const stageId = url.searchParams.get("stage_id");
  const groupId = url.searchParams.get("group_id");
  const status = url.searchParams.get("status");

  try {
    let query = `
      SELECT m.*, s.stage_name, g.group_name
      FROM matches m
      LEFT JOIN tournament_stages s ON m.stage_id = s.id
      LEFT JOIN tournament_groups g ON m.group_id = g.id
      WHERE m.tournament_id = ?
    `;
    const params2: unknown[] = [tournamentId];

    if (stageId) {
      query += " AND m.stage_id = ?";
      params2.push(stageId);
    }
    if (groupId) {
      query += " AND m.group_id = ?";
      params2.push(groupId);
    }
    if (status) {
      query += " AND m.status = ?";
      params2.push(status);
    }

    query += " ORDER BY m.match_number ASC";

    const matches = await env.DB.prepare(query)
      .bind(...params2)
      .all();
    return jsonResponse({ matches: matches.results });
  } catch (e) {
    console.error("Get matches error:", e);
    return errorResponse("Failed to fetch matches", 500);
  }
};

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
    const { stage_id, group_id, match_number, date, map, status } = body;

    if (!match_number || !date || !map) {
      return errorResponse("match_number, date and map are required", 400);
    }

    if (stage_id) {
      const s = await requireStage(env, tournamentId, stage_id);
      if (!s.ok) return s.response;
    }

    if (group_id) {
      const group = await requireGroup(env, tournamentId, group_id);
      if (!group.ok) return group.response;
      if (group.group.stage_id !== stage_id)
        return errorResponse(
          "Group does not belong to the selected stage",
          400,
        );
    }
    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(
      `
      INSERT INTO matches (id, tournament_id, stage_id, group_id, match_number, date, map, status, published, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, 0, ?, ?, ?, ?)
    `,
    )
      .bind(
        id,
        tournamentId,
        stage_id || null,
        group_id || null,
        match_number,
        date,
        map,
        status || "scheduled",
        now,
        now,
        user.id,
        user.id,
      )
      .run();

    await logAudit(env.DB, "match", id, "create", null, body, user.id, request);
    return jsonResponse({ success: true, id, match_number });
  } catch (e) {
    console.error("Create match error:", e);
    return errorResponse("Failed to create match", 500);
  }
};
