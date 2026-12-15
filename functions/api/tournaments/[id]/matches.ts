import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../_utils";
import { jsonResponse, errorResponse } from "../../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  
  try {
    const game = url.searchParams.get('game');
    const region = url.searchParams.get('region');
    const published = url.searchParams.get('published');
    const limit = parseInt(url.searchParams.get('limit') || '100');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = 'SELECT * FROM teams WHERE 1=1';
    const params: (string | number)[] = [];

    if (game) {
      query += ' AND game = ?';
      params.push(game);
    }
    if (region) {
      query += ' AND region = ?';
      params.push(region);
    }
    if (published !== null) {
      query += ' AND published = ?';
      params.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY rank ASC NULLS LAST LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...params).all();

    // Parse JSON fields
    const teams = results.map((t: any) => ({
      ...t,
      highlights: t.highlights ? JSON.parse(t.highlights) : [],
    }));

    return jsonResponse({ teams });
  } catch (e) {
    console.error('Get teams error:', e);
    return errorResponse('Failed to fetch teams', 500);
  }
};