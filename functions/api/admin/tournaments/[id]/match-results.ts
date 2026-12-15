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
  const matchId = url.searchParams.get('match_id');
  const status = url.searchParams.get('status');

  try {
    let query = `
      SELECT mr.*, t.name as team_name, t.initials, t.accent, t.logo_url
      FROM match_results mr
      JOIN teams t ON mr.team_id = t.id
      WHERE mr.match_id IN (SELECT id FROM matches WHERE tournament_id = ?)
    `;
    const params2: unknown[] = [tournamentId];

    if (matchId) { query += ' AND mr.match_id = ?'; params2.push(matchId); }
    if (status) { query += ' AND mr.status = ?'; params2.push(status); }

    query += ' ORDER BY mr.placement ASC';

    const results = await env.DB.prepare(query).bind(...params2).all();
    return jsonResponse({ match_results: results.results });
  } catch (e) {
    console.error('Get match results error:', e);
    return errorResponse('Failed to fetch match results', 500);
  }
};
