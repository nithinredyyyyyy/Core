import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  try {
    // Get tournament
    // Public endpoint: drafts are never exposed, regardless of request params.
    const tournament = await env.DB.prepare(
      'SELECT * FROM tournaments WHERE id = ? AND published = 1'
    ).bind(tournamentId).first();

    if (!tournament) {
      return errorResponse('Tournament not found', 404);
    }

    // Get stages
    const stages = await env.DB.prepare(
      'SELECT * FROM tournament_stages WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    // Get groups
    const groups = await env.DB.prepare(
      'SELECT * FROM tournament_groups WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    // Get scoring rules
    const scoringRules = await env.DB.prepare(
      'SELECT * FROM tournament_scoring_rules WHERE tournament_id = ?'
    ).bind(tournamentId).first();

    // Get participants
    const participants = await env.DB.prepare(`
      SELECT mt.*, t.name as team_name, t.logo_url, t.region, t.accent
      FROM match_teams mt
      JOIN teams t ON mt.team_id = t.id
      JOIN matches m ON mt.match_id = m.id
      WHERE m.tournament_id = ? AND m.published = 1 AND t.published = 1
      GROUP BY mt.team_id
    `).bind(tournamentId).all();

    // Get prizes
    const prizes = await env.DB.prepare(
      'SELECT * FROM tournament_prizes WHERE tournament_id = ?'
    ).bind(tournamentId).all();

    // Get awards
    const awards = await env.DB.prepare(
      'SELECT * FROM tournament_awards WHERE tournament_id = ?'
    ).bind(tournamentId).all();

    // Get tabs
    const tabs = await env.DB.prepare(
      'SELECT * FROM tournament_tabs WHERE tournament_id = ? ORDER BY display_order'
    ).bind(tournamentId).all();

    // Parse JSON fields
    const result = {
      ...tournament,
      // camelCase aliases so clients reading the Tournament type get the
      // same values whether the data comes from the bundle or this API.
      editionLabel: tournament.edition_label ?? undefined,
      teams: tournament.teams_count ?? undefined,
      matches: tournament.matches_count ?? undefined,
      stagesCount: tournament.stages_count ?? undefined,
      competitionMode: tournament.competition_mode ?? undefined,
      eventType: tournament.event_type ?? undefined,
      lastVerifiedAt: tournament.last_verified_at ?? undefined,
      reference_urls: tournament.reference_urls ? JSON.parse(tournament.reference_urls) : [],
      stages: stages.results,
      groups: groups.results,
      scoring_rules: scoringRules ? {
        ...scoringRules,
        placement_points_by_rank: JSON.parse(scoringRules.placement_points_by_rank),
        tie_breakers: scoringRules.tie_breakers ? JSON.parse(scoringRules.tie_breakers) : []
      } : null,
      // Match links are separate from the announced registration total.
      matchLinkedParticipantCount: participants.results.length,
      participants: participants.results,
      prizes: prizes.results,
      awards: awards.results,
      tabs: tabs.results
    };

    return jsonResponse({ tournament: result });
  } catch (e) {
    console.error('Get tournament error:', e);
    return errorResponse('Failed to fetch tournament', 500);
  }
};
