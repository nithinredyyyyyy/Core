import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  
  try {
    const teamId = url.searchParams.get('team_id');
    const published = url.searchParams.get('published');
    const limit = parseInt(url.searchParams.get('limit') || '100');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = 'SELECT * FROM players WHERE 1=1';
    const params: (string | number)[] = [];

    if (teamId) {
      query += ' AND current_team_id = ?';
      params.push(teamId);
    }
    if (published !== null) {
      query += ' AND published = ?';
      params.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY name LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...params).all();

    // Parse JSON fields
    const players = results.map((p: any) => ({
      ...p,
      aliases: p.aliases ? JSON.parse(p.aliases) : [],
    }));

    return jsonResponse({ players });
  } catch (e) {
    console.error('Get players error:', e);
    return errorResponse('Failed to fetch players', 500);
  }
};