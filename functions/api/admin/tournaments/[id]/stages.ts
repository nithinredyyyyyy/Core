import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament, requireStage } from "../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const stages = await env.DB.prepare(
      'SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order ASC, stage_name ASC'
    ).bind(tournamentId).all();
    return jsonResponse({ stages: stages.results });
  } catch (e) {
    console.error('Get stages error:', e);
    return errorResponse('Failed to fetch stages', 500);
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
    const { stage_name, start_date, end_date, date_label, detail, display_order } = body;

    if (!stage_name || !start_date) {
      return errorResponse('stage_name and start_date are required', 400);
    }

    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(`
      INSERT INTO tournament_stages (id, tournament_id, stage_name, start_date, end_date, date_label, detail, display_order, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_name, start_date, end_date || null, date_label || null, detail || null, display_order ?? 0, now, now).run();

    await logAudit(env.DB, 'tournament_stage', id, 'create', null, body, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id, stage_name });
  } catch (e) {
    console.error('Create stage error:', e);
    return errorResponse('Failed to create stage', 500);
  }
};
