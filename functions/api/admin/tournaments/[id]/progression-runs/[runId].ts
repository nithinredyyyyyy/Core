import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../../_utils";
import { jsonResponse, errorResponse, requireAuth } from "../../../../../_utils";
import { requireTournament } from "../../../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;
  const runId = params.runId as string;

  const auth = await requireAuth(context.request, env);
  if (auth instanceof Response) return auth;
  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const run = await env.DB.prepare(`
      SELECT pr.*, au.name as user_name
      FROM tournament_progression_runs pr
      LEFT JOIN admin_users au ON pr.created_by = au.id
      WHERE pr.id = ? AND pr.tournament_id = ?
    `).bind(runId, tournamentId).first();

    if (!run) return errorResponse('Progression run not found', 404);

    const audit = await env.DB.prepare(
      "SELECT new_values FROM audit_logs WHERE entity_type = 'tournament_progression' AND entity_id = ? AND action = 'advance' LIMIT 1"
    ).bind(runId).first<{new_values:string}>();
    const snapshot = audit?.new_values ? JSON.parse(audit.new_values) : null;
    return jsonResponse({ progression_run: { ...run, teams: snapshot?.teams, pool: snapshot?.pool } });
  } catch (e) {
    console.error('Get progression run error:', e);
    return errorResponse('Failed to fetch progression run', 500);
  }
};
