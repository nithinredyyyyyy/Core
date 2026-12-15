import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const teamId = params.id as string;

  try {
    const team = await env.DB.prepare(
      'SELECT * FROM teams WHERE id = ?'
    ).bind(teamId).first();

    if (!team) {
      return errorResponse('Team not found', 404);
    }

    // Get aliases
    const aliases = await env.DB.prepare(
      'SELECT * FROM team_aliases WHERE team_id = ? ORDER BY start_date DESC'
    ).bind(teamId).all();

    return jsonResponse({
      team: {
        ...team,
        highlights: team.highlights ? JSON.parse(team.highlights) : [],
        aliases: aliases.results
      }
    });
  } catch (e) {
    console.error('Get team error:', e);
    return errorResponse('Failed to fetch team', 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;

  try {
    const body = await request.json();
    const { 
      id, name, game, region, rank, points, trend, initials, accent, 
      highlights, logo_url, earnings, organization_id, aliases 
    } = body;

    if (!id || !name || !game || !region || !initials || !accent) {
      return errorResponse('Missing required fields', 400);
    }

    const existing = await env.DB.prepare('SELECT * FROM teams WHERE id = ?').bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1000);
    const highlightsJson = highlights ? JSON.stringify(highlights) : null;

    if (isUpdate) {
      await env.DB.prepare(`
        UPDATE teams SET
          name = ?, game = ?, region = ?, rank = ?, points = ?, trend = ?,
          initials = ?, accent = ?, highlights = ?, logo_url = ?, earnings = ?,
          organization_id = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name, game, region, rank, points, trend,
        initials, accent, highlightsJson, logo_url, earnings,
        organization_id, now, user.id, id
      ).run();

      await logAudit(env.DB, 'team', id, 'update', existing, body, user.id, request);
    } else {
      await env.DB.prepare(`
        INSERT INTO teams (
          id, name, game, region, rank, points, trend, initials, accent,
          highlights, logo_url, earnings, organization_id, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, name, game, region, rank, points, trend, initials, accent,
        highlightsJson, logo_url, earnings, organization_id, now, now, user.id, user.id
      ).run();

      await logAudit(env.DB, 'team', id, 'create', null, body, user.id, request);
    }

    // Handle aliases
    if (Array.isArray(aliases)) {
      await env.DB.prepare('DELETE FROM team_aliases WHERE team_id = ?').bind(id).run();
      
      for (const alias of aliases) {
        await env.DB.prepare(`
          INSERT INTO team_aliases (id, team_id, alias, start_date, end_date, is_primary, created_at)
          VALUES (?, ?, ?, ?, ?, ?, ?)
        `).bind(generateId(), id, alias.alias, alias.start_date, alias.end_date, alias.is_primary ? 1 : 0, now).run();
      }
    }

    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error('Save team error:', e);
    return errorResponse('Failed to save team', 500);
  }
};