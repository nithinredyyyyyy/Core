import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament, requireStage, requireGroup } from "../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const groups = await env.DB.prepare(
      'SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order ASC, group_name ASC'
    ).bind(tournamentId).all();
    return jsonResponse({ groups: groups.results });
  } catch (e) {
    console.error('Get groups error:', e);
    return errorResponse('Failed to fetch groups', 500);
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
    const { stage_id, group_name, display_order } = body;

    if (!stage_id || !group_name) {
      return errorResponse('stage_id and group_name are required', 400);
    }

    const s = await requireStage(env, tournamentId, stage_id);
    if (!s.ok) return s.response;

    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(`
      INSERT INTO tournament_groups (id, tournament_id, stage_id, group_name, display_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_id, group_name, display_order ?? 0, now, now).run();

    await logAudit(env.DB, 'tournament_group', id, 'create', null, body, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id, group_name });
  } catch (e) {
    console.error('Create group error:', e);
    return errorResponse('Failed to create group', 500);
  }
};
