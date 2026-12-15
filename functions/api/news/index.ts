import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const url = new URL(request.url);
  
  try {
    const published = url.searchParams.get('published');
    const limit = parseInt(url.searchParams.get('limit') || '20');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = 'SELECT * FROM news_articles WHERE 1=1';
    const params: (string | number)[] = [];

    if (published !== null) {
      query += ' AND published = ?';
      params.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    params.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...params).all();

    return jsonResponse({ articles: results });
  } catch (e) {
    console.error('Get news error:', e);
    return errorResponse('Failed to fetch news', 500);
  }
};