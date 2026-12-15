import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../../_utils";
import { requireTournament } from "../../../validation";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const tournament = await env.DB.prepare(
      'SELECT * FROM tournaments WHERE id = ?'
    ).bind(tournamentId).first();

    const stages = await env.DB.prepare(
      'SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    const groups = await env.DB.prepare(
      'SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    const scoringRules = await env.DB.prepare(
      'SELECT * FROM tournament_scoring_rules WHERE tournament_id = ?'
    ).bind(tournamentId).first();

    const teams = await env.DB.prepare(
      'SELECT * FROM teams WHERE organization_id IS NOT NULL OR game = ? ORDER BY name'
    ).bind(t.tournament.game).all();

    const prizes = await env.DB.prepare(
      'SELECT * FROM tournament_prizes WHERE tournament_id = ? ORDER BY place'
    ).bind(tournamentId).all();

    const awards = await env.DB.prepare(
      'SELECT * FROM tournament_awards WHERE tournament_id = ?'
    ).bind(tournamentId).all();

    const tabs = await env.DB.prepare(
      'SELECT * FROM tournament_tabs WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    return jsonResponse({
      tournament: {
        ...tournament,
        reference_urls: tournament.reference_urls ? JSON.parse(tournament.reference_urls) : [],
        stages: stages.results,
        groups: groups.results,
        scoring_rules: scoringRules ? {
          ...scoringRules,
          placement_points_by_rank: JSON.parse(scoringRules.placement_points_by_rank || '{}'),
          tie_breakers: scoringRules.tie_breakers ? JSON.parse(scoringRules.tie_breakers) : []
        } : null,
        teams: teams.results,
        prizes: prizes.results,
        awards: awards.results,
        tabs: tabs.results
      }
    });
  } catch (e) {
    console.error('Get tournament error:', e);
    return errorResponse('Failed to fetch tournament', 500);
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
    const now = Math.floor(Date.now() / 1000);
    const allowed = [
      'name','edition_label','archive_series','archive_year','is_archive_edition',
      'game','date','start_date','end_date','location','prize','status','color',
      'source_url','source_label','last_verified_at','data_status','data_notes',
      'as_of','reference_urls','teams_count','tier','winner','runner_up','points',
      'description','mark','logo_url','organizer','format','format_detail','broadcast',
      'stages_count','matches_count','third_place','season','competition_mode',
      'event_type','confirmed_teams','published'
    ];

    const sets: string[] = [];
    const values: unknown[] = [];
    for (const key of allowed) {
      if (key in body) {
        sets.push(`${key} = ?`);
        let val = body[key];
        if (key === 'reference_urls' && Array.isArray(val)) val = JSON.stringify(val);
        if (key === 'is_archive_edition' || key === 'published') val = val ? 1 : 0;
        values.push(val);
      }
    }
    if (sets.length === 0) return errorResponse('No fields to update', 400);

    sets.push('updated_at = ?', 'updated_by = ?');
    values.push(now, user.id, tournamentId);

    await env.DB.prepare(
      `UPDATE tournaments SET ${sets.join(', ')} WHERE id = ?`
    ).bind(...values).run();

    if (body.scoring_rules) {
      const { elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes } = body.scoring_rules;
      await env.DB.prepare(`
        INSERT INTO tournament_scoring_rules (tournament_id, elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes, updated_at, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id) DO UPDATE SET
          elimination_points_per_finish = excluded.elimination_points_per_finish,
          placement_points_by_rank = excluded.placement_points_by_rank,
          tie_breakers = excluded.tie_breakers,
          notes = excluded.notes,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `).bind(tournamentId, elimination_points_per_finish ?? 1, JSON.stringify(placement_points_by_rank ?? {}), tie_breakers ? JSON.stringify(tie_breakers) : null, notes, now, user.id).run();
    }

    await logAudit(env.DB, 'tournament', tournamentId, 'update', t.tournament, body, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, id: tournamentId });
  } catch (e) {
    console.error('Update tournament error:', e);
    return errorResponse('Failed to update tournament', 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    await env.DB.prepare('DELETE FROM tournaments WHERE id = ?').bind(tournamentId).run();
    await logAudit(env.DB, 'tournament', tournamentId, 'delete', t.tournament, null, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true });
  } catch (e) {
    console.error('Delete tournament error:', e);
    return errorResponse('Failed to delete tournament', 500);
  }
};
