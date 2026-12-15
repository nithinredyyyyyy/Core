import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit, generateId } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const articleId = params.id as string;

  try {
    if (articleId) {
      const article = await env.DB.prepare(
        'SELECT * FROM news_articles WHERE id = ?'
      ).bind(articleId).first();

      if (!article) {
        return errorResponse('Article not found', 404);
      }

      return jsonResponse({ article });
    }

    // List articles
    const url = new URL(request.url);
    const published = url.searchParams.get('published');
    const limit = parseInt(url.searchParams.get('limit') || '50');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = 'SELECT * FROM news_articles WHERE 1=1';
    const queryParams: (string | number)[] = [];

    if (published !== null) {
      query += ' AND published = ?';
      queryParams.push(published === 'true' ? 1 : 0);
    }

    query += ' ORDER BY date DESC LIMIT ? OFFSET ?';
    queryParams.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...queryParams).all();

    return jsonResponse({ articles: results });
  } catch (e) {
    console.error('Get news error:', e);
    return errorResponse('Failed to fetch news', 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;

  try {
    const body = await request.json();
    const { 
      id, title, category, date, read_time, summary, content, 
      source_url, source_label, image_url, published 
    } = body;

    if (!id || !title || !category || !date || !summary || !source_url || !source_label) {
      return errorResponse('Missing required fields', 400);
    }

    const existing = await env.DB.prepare('SELECT * FROM news_articles WHERE id = ?').bind(id).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1000);
    const publishedInt = published ? 1 : 0;

    if (isUpdate) {
      await env.DB.prepare(`
        UPDATE news_articles SET
          title = ?, category = ?, date = ?, read_time = ?, summary = ?,
          content = ?, source_url = ?, source_label = ?, image_url = ?,
          published = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        title, category, date, read_time, summary,
        content, source_url, source_label, image_url,
        publishedInt, now, user.id, id
      ).run();

      await logAudit(env.DB, 'news', id, 'update', existing, body, user.id, request);
    } else {
      await env.DB.prepare(`
        INSERT INTO news_articles (
          id, title, category, date, read_time, summary, content,
          source_url, source_label, image_url, published, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, title, category, date, read_time, summary, content,
        source_url, source_label, image_url, publishedInt, now, now, user.id, user.id
      ).run();

      await logAudit(env.DB, 'news', id, 'create', null, body, user.id, request);
    }

    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error('Save news error:', e);
    return errorResponse('Failed to save news', 500);
  }
};

export const onRequestDelete: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const articleId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;

  try {
    const existing = await env.DB.prepare('SELECT * FROM news_articles WHERE id = ?').bind(articleId).first();
    if (!existing) {
      return errorResponse('Article not found', 404);
    }

    await env.DB.prepare('DELETE FROM news_articles WHERE id = ?').bind(articleId).run();
    await logAudit(env.DB, 'news', articleId, 'delete', existing, null, user.id, request);

    return jsonResponse({ success: true });
  } catch (e) {
    console.error('Delete news error:', e);
    return errorResponse('Failed to delete article', 500);
  }
};