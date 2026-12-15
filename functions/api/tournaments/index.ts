import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  
  try {
    const status = url.searchParams.get('status');
    const game = url.searchParams.get('game');
    const published = url.searchParams.get('published');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = 'SELECT * FROM tournaments WHERE 1=1';
    const params: (string | number)[] = [];

    if (status) {
      query += ' AND status = ?';
      params.push(status);
    }
    if (game) {
      query += ' AND game = ?';
      params.push(game);
    }
    if (published !== null) {
      query += ' AND published = ?';
      params.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...params).all();

    // Parse JSON fields
    const tournaments = results.map((t: any) => ({
      ...t,
      reference_urls: t.reference_urls ? JSON.parse(t.reference_urls) : [],
      highlights: t.highlights ? JSON.parse(t.highlights) : [],
    }));

    return jsonResponse({ tournaments });
  } catch (e) {
    console.error('Get tournaments error:', e);
    return errorResponse('Failed to fetch tournaments', 500);
  }
};