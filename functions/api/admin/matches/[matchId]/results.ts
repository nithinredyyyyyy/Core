import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../../_utils";
import { requireTournament } from "../../../../validation";

export const onRequestPut: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const matchId = params.matchId as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  try {
    const match = await env.DB.prepare('SELECT * FROM matches WHERE id = ?').bind(matchId).first();
    if (!match) return errorResponse('Match not found', 404);

    const body = await request.json();
    const { status } = body;

    if (status) {
      await env.DB.prepare('UPDATE matches SET status = ?, updated_at = ?, updated_by = ? WHERE id = ?').bind(status, Math.floor(Date.now() / 1000), user.id, matchId).run();
      await logAudit(env.DB, 'match', matchId, 'update', match, { status }, user.id, undefined as unknown as Request);
      return jsonResponse({ success: true, id: matchId, status });
    }

    return errorResponse('No fields to update', 400);
  } catch (e) {
    console.error('Update match result error:', e);
    return errorResponse('Failed to update match', 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const matchId = params.matchId as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  try {
    const match = await env.DB.prepare('SELECT * FROM matches WHERE id = ?').bind(matchId).first();
    if (!match) return errorResponse('Match not found', 404);

    await env.DB.prepare('DELETE FROM match_results WHERE match_id = ?').bind(matchId).run();
    await env.DB.prepare('DELETE FROM matches WHERE id = ?').bind(matchId).run();
    await logAudit(env.DB, 'match', matchId, 'delete', match, null, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true });
  } catch (e) {
    console.error('Delete match error:', e);
    return errorResponse('Failed to delete match', 500);
  }
};
