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
    const seeds = await env.DB.prepare(`
      SELECT ts.*, t.name as team_name, t.initials, t.accent
      FROM tournament_seeds ts
      JOIN teams t ON ts.team_id = t.id
      WHERE ts.tournament_id = ?
      ORDER BY ts.stage_id, ts.group_id, ts.seed_number
    `).bind(tournamentId).all();
    return jsonResponse({ seeds: seeds.results });
  } catch (e) {
    console.error('Get seeds error:', e);
    return errorResponse('Failed to fetch seeds', 500);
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
    const { seeds, stage_id } = body;

    if (!Array.isArray(seeds)) return errorResponse('seeds array is required', 400);

    const now = Math.floor(Date.now() / 1000);
    const stageIds = new Set<string>();
    const groupIds = new Set<string>();
    const teamIds = new Set<string>();

    const stages = await env.DB.prepare('SELECT id FROM tournament_stages WHERE tournament_id = ?').bind(tournamentId).all();
    stages.results.forEach((s: any) => stageIds.add(s.id));

    const groups = await env.DB.prepare('SELECT id FROM tournament_groups WHERE tournament_id = ?').bind(tournamentId).all();
    groups.results.forEach((g: any) => groupIds.add(g.id));

    const teams = await env.DB.prepare('SELECT id FROM teams').bind().all();
    teams.results.forEach((tm: any) => teamIds.add(tm.id));

    // Validate
    const seenSlots = new Set<string>();
    const seenTeamStage = new Set<string>();

    for (const seed of seeds) {
      if (!seed.team_id || !seed.seed_number) return errorResponse('Each seed needs team_id and seed_number', 400);
      if (!teamIds.has(seed.team_id)) return errorResponse(`Team ${seed.team_id} not found`, 400);
      if (seed.stage_id && !stageIds.has(seed.stage_id)) return errorResponse(`Stage ${seed.stage_id} not found`, 400);
      if (seed.group_id && !groupIds.has(seed.group_id)) return errorResponse(`Group ${seed.group_id} not found`, 400);

      const slotKey = `${seed.stage_id ?? ''}|${seed.group_id ?? ''}|${seed.seed_number}`;
      if (seenSlots.has(slotKey)) return errorResponse(`Duplicate seed number ${seed.seed_number} for this stage/group`, 400);
      seenSlots.add(slotKey);

      const teamStageKey = `${seed.team_id}|${seed.stage_id ?? ''}`;
      if (seenTeamStage.has(teamStageKey)) return errorResponse(`Team already seeded in this stage`, 400);
      seenTeamStage.add(teamStageKey);
    }

    // Clear existing seeds for this stage if provided, otherwise all
    if (stage_id) {
      await env.DB.prepare('DELETE FROM tournament_seeds WHERE tournament_id = ? AND stage_id = ?').bind(tournamentId, stage_id).run();
    } else {
      await env.DB.prepare('DELETE FROM tournament_seeds WHERE tournament_id = ?').bind(tournamentId).run();
    }

    for (const seed of seeds) {
      await env.DB.prepare(`
        INSERT INTO tournament_seeds (id, tournament_id, stage_id, group_id, team_id, seed_number, created_at, updated_at, created_by, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(generateId(), tournamentId, seed.stage_id || null, seed.group_id || null, seed.team_id, seed.seed_number, now, now, user.id, user.id).run();
    }

    await logAudit(env.DB, 'tournament_seeds', tournamentId, 'update', null, { stage_id, seed_count: seeds.length }, user.id, undefined as unknown as Request);
    return jsonResponse({ success: true, seed_count: seeds.length });
  } catch (e) {
    console.error('Save seeds error:', e);
    return errorResponse('Failed to save seeds', 500);
  }
};
