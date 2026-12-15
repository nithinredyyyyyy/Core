import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const playerId = params.id as string;

  try {
    const player = await env.DB.prepare(
      'SELECT * FROM players WHERE id = ?'
    ).bind(playerId).first();

    if (!player) {
      return errorResponse('Player not found', 404);
    }

    return jsonResponse({
      player: {
        ...player,
        aliases: player.aliases ? JSON.parse(player.aliases) : [],
      }
    });
  } catch (e) {
    console.error('Get player error:', e);
    return errorResponse('Failed to fetch player', 500);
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
      id, name, aliases, current_team_id, role, nationality, 
      date_of_birth, logo_url 
    } = body;

    if (!id || !name) {
      return errorResponse('Missing required fields', 400);
    }

    const existing = await env.DB.prepare('SELECT * FROM players WHERE id = ?').bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1000);
    const aliasesJson = aliases ? JSON.stringify(aliases) : null;

    if (isUpdate) {
      await env.DB.prepare(`
        UPDATE players SET
          name = ?, aliases = ?, current_team_id = ?, role = ?, nationality = ?,
          date_of_birth = ?, logo_url = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name, aliasesJson, current_team_id, role, nationality,
        date_of_birth, logo_url, now, user.id, id
      ).run();

      await logAudit(env.DB, 'player', id, 'update', existing, body, user.id, request);
    } else {
      await env.DB.prepare(`
        INSERT INTO players (
          id, name, aliases, current_team_id, role, nationality, 
          date_of_birth, logo_url, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, name, aliasesJson, current_team_id, role, nationality,
        date_of_birth, logo_url, now, now, user.id, user.id
      ).run();

      await logAudit(env.DB, 'player', id, 'create', null, body, user.id, request);
    }

    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error('Save player error:', e);
    return errorResponse('Failed to save player', 500);
  }
};