import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const teamId = params.id as string;

  try {
    // Public endpoint: drafts are never exposed, regardless of request params.
    const team = await env.DB.prepare(
      'SELECT * FROM teams WHERE id = ? AND published = 1'
    ).bind(teamId).first();

    if (!team) {
      return errorResponse('Team not found', 404);
    }

    // Get team aliases
    const aliases = await env.DB.prepare(
      'SELECT * FROM team_aliases WHERE team_id = ? ORDER BY start_date DESC'
    ).bind(teamId).all();

    // Get tournament history
    const tournamentHistory = await env.DB.prepare(`
      SELECT m.tournament_id, tr.name as tournament_name, tr.date, tr.status,
             mr.placement, mr.wwcd, mr.eliminations, mr.placement_points, 
             mr.elimination_points, mr.total_points, mr.status as result_status
      FROM match_results mr
      JOIN matches m ON mr.match_id = m.id
      JOIN tournaments tr ON m.tournament_id = tr.id
      WHERE mr.team_id = ? AND mr.status IN ('published', 'corrected')
        AND tr.published = 1
      ORDER BY tr.date DESC
    `).bind(teamId).all();

    // Get current roster
    const currentRoster = await env.DB.prepare(`
      SELECT tr.*, p.name as captain_name
      FROM team_rosters tr
      LEFT JOIN players p ON tr.captain_player_id = p.id
      JOIN tournaments published_tournament
        ON published_tournament.id = tr.tournament_id
       AND published_tournament.published = 1
      WHERE tr.team_id = ?
      ORDER BY COALESCE(published_tournament.end_date, published_tournament.date) DESC,
               tr.updated_at DESC
      LIMIT 1
    `).bind(teamId).first();

    // Get players
    // Public endpoint: draft players are never exposed.
    const players = await env.DB.prepare(`
      SELECT * FROM players WHERE current_team_id = ? AND published = 1 ORDER BY role
    `).bind(teamId).all();

    // Calculate career earnings from prizes
    const earnings = await env.DB.prepare(`
      SELECT SUM(CAST(REPLACE(REPLACE(amount, '₹', ''), ',', '') AS REAL)) as total
      FROM tournament_prizes tp
      JOIN tournaments tr ON tp.tournament_id = tr.id
      WHERE tp.team_id = ? AND tp.amount NOT LIKE '%Award%'
        AND tr.published = 1
    `).bind(teamId).first();

    const result = {
      ...team,
      highlights: team.highlights ? JSON.parse(team.highlights) : [],
      aliases: aliases.results,
      tournament_history: tournamentHistory.results,
      current_roster: currentRoster ? {
        ...currentRoster,
        players: currentRoster.players ? JSON.parse(currentRoster.players) : [],
        substitutes: currentRoster.substitutes ? JSON.parse(currentRoster.substitutes) : []
      } : null,
      players: players.results,
      career_earnings: earnings.total || 0
    };

    return jsonResponse({ team: result });
  } catch (e) {
    console.error('Get team error:', e);
    return errorResponse('Failed to fetch team', 500);
  }
};
