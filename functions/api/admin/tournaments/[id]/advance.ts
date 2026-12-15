import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament, requireStage } from "../../../../validation";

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
    const { from_stage_id, to_stage_id, advance_count, condition_type, group_id, preview = false } = body;

    const s = await requireStage(env, tournamentId, from_stage_id);
    if (!s.ok) return s.response;
    const d = await requireStage(env, tournamentId, to_stage_id);
    if (!d.ok) return d.response;

    const now = Math.floor(Date.now() / 1000);

    if (preview) {
      return jsonResponse({
        preview: true,
        from_stage: from_stage_id,
        to_stage: to_stage_id,
        advance_count,
        condition_type,
        group_id,
        message: 'Preview mode: no records written'
      });
    }

    const runId = generateId();

    await env.DB.prepare(`
      INSERT INTO tournament_progression_runs (id, tournament_id, stage_id, rule_id, advanced_at, advanced_count, preview, created_by)
      VALUES (?, ?, ?, ?, ?, ?, 0, ?)
    `).bind(runId, tournamentId, to_stage_id, null, now, advance_count, user.id).run();

    await logAudit(env.DB, 'tournament_progression', runId, 'advance', null, { from_stage_id, to_stage_id, advance_count, condition_type, group_id }, user.id, undefined as unknown as Request);

    return jsonResponse({ success: true, run_id: runId, advanced_count: advance_count });
  } catch (e) {
    console.error('Advance error:', e);
    return errorResponse('Failed to advance teams', 500);
  }
};
