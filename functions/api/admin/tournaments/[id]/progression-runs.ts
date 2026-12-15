import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth } from "../../../../_utils";
import { requireTournament } from "../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  const url = new URL(context.request.url);
  const limit = parseInt(url.searchParams.get('limit') || '20');
  const offset = parseInt(url.searchParams.get('offset') || '0');

  try {
    const runs = await env.DB.prepare(`
      SELECT pr.*, au.name as user_name
      FROM tournament_progression_runs pr
      LEFT JOIN admin_users au ON pr.created_by = au.id
      WHERE pr.tournament_id = ?
      ORDER BY pr.advanced_at DESC
      LIMIT ? OFFSET ?
    `).bind(tournamentId, limit, offset).all();

    const count = await env.DB.prepare(
      'SELECT COUNT(*) as c FROM tournament_progression_runs WHERE tournament_id = ?'
    ).bind(tournamentId).first();

    return jsonResponse({
      progression_runs: runs.results,
      total: count?.c || 0,
      limit,
      offset
    });
  } catch (e) {
    console.error('Get progression runs error:', e);
    return errorResponse('Failed to fetch progression runs', 500);
  }
};
