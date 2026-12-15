import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament } from "../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const rules = await env.DB.prepare(
      'SELECT * FROM tournament_progression_rules WHERE tournament_id = ? ORDER BY from_stage_id, to_stage_id'
    ).bind(tournamentId).all();

    return jsonResponse({
      progression_rules: rules.results.map((r: any) => ({
        ...r,
        tie_breakers: r.tie_breakers ? JSON.parse(r.tie_breakers) : [],
        sources: []
      }))
    });
  } catch (e) {
    console.error('Get progression rules error:', e);
    return errorResponse('Failed to fetch progression rules', 500);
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
    const { from_stage_id, to_stage_id, advance_count, condition_type, group_id, wildcard_count, tie_breakers, sources } = body;

    if (!from_stage_id || !to_stage_id || !advance_count || !condition_type) {
      return errorResponse('from_stage_id, to_stage_id, advance_count and condition_type are required', 400);
    }

    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(`
      INSERT INTO tournament_progression_rules (id, tournament_id, from_stage_id, to_stage_id, advance_count, condition_type, group_id, wildcard_count, tie_breakers, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, from_stage_id, to_stage_id, advance_count, condition_type, group_id || null, wildcard_count || 0, tie_breakers ? JSON.stringify(tie_breakers) : null, now, now, user.id, user.id).run();

    await logAudit(env.DB, 'tournament_progression_rule', id, 'create', null, body, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error('Create progression rule error:', e);
    return errorResponse('Failed to create progression rule', 500);
  }
};
