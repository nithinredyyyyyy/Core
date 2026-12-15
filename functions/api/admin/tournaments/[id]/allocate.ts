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
    const allocations = await env.DB.prepare(
      'SELECT * FROM tournament_group_allocations WHERE tournament_id = ? ORDER BY created_at DESC'
    ).bind(tournamentId).all();
    return jsonResponse({ allocations: allocations.results.map((a: any) => ({ ...a, allocations: a.allocations ? JSON.parse(a.allocations) : [] })) });
  } catch (e) {
    console.error('Get allocations error:', e);
    return errorResponse('Failed to fetch allocations', 500);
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
    const { stage_id, method, seed, allocations } = body;

    if (!stage_id || !method || !Array.isArray(allocations)) {
      return errorResponse('stage_id, method and allocations are required', 400);
    }

    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(`
      INSERT INTO tournament_group_allocations (id, tournament_id, stage_id, method, seed, allocations, created_at, created_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).bind(id, tournamentId, stage_id, method, seed || null, JSON.stringify(allocations), now, user.id).run();

    await logAudit(env.DB, 'tournament_group_allocation', id, 'create', null, { stage_id, method, seed, allocations }, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id, method, allocation_count: allocations.length });
  } catch (e) {
    console.error('Create allocation error:', e);
    return errorResponse('Failed to create allocation', 500);
  }
};

export const onRequestPut: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const body = await request.json();
    const { allocation_id, method, seed, allocations } = body;

    if (!allocation_id) return errorResponse('allocation_id is required', 400);

    const now = Math.floor(Date.now() / 1000);
    const sets: string[] = [];
    const values: unknown[] = [];

    if (method != null) { sets.push('method = ?'); values.push(method); }
    if (seed != null) { sets.push('seed = ?'); values.push(seed); }
    if (allocations != null) { sets.push('allocations = ?'); values.push(JSON.stringify(allocations)); }

    if (sets.length === 0) return errorResponse('No fields to update', 400);

    sets.push('updated_at = ?');
    values.push(now, allocation_id);

    await env.DB.prepare(`UPDATE tournament_group_allocations SET ${sets.join(', ')} WHERE id = ?`).bind(...values).run();
    await logAudit(env.DB, 'tournament_group_allocation', allocation_id, 'update', null, body, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id: allocation_id });
  } catch (e) {
    console.error('Update allocation error:', e);
    return errorResponse('Failed to update allocation', 500);
  }
};
