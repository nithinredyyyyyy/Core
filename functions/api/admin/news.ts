import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth, logAudit } from "../../_utils";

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
  const { request, env } = context;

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

    const clean = (value: unknown, limit: number) =>
      typeof value === "string" ? value.replace(/\0/g, "").trim().slice(0, limit) : "";
    const articleId = clean(id, 160);
    const titleText = clean(title, 240);
    const categoryText = clean(category, 80);
    const dateText = clean(date, 32);
    const summaryText = clean(summary, 1200);
    const reportText = clean(content, 12000);
    const sourceUrlText = clean(source_url, 2000);
    const sourceLabelText = clean(source_label, 120);
    const imageUrlText = clean(image_url, 2000);
    const shouldPublish = published === true || published === 1;

    if (!articleId || !titleText || !categoryText || !dateText || !summaryText || !sourceUrlText || !sourceLabelText) {
      return errorResponse('Missing required fields', 400);
    }

    let parsedSource: URL;
    try {
      parsedSource = new URL(sourceUrlText);
    } catch {
      return errorResponse('Source URL must be a valid HTTPS URL', 400);
    }
    if (parsedSource.protocol !== 'https:') {
      return errorResponse('Source URL must use HTTPS', 400);
    }
    if (shouldPublish && reportText.length < 300) {
      return errorResponse('Add a detailed report of at least 300 characters before publishing', 400);
    }
    if (shouldPublish && !['admin', 'publisher'].includes(user.role.toLowerCase())) {
      return errorResponse('Publisher or admin access is required to publish news', 403);
    }
    if (!shouldPublish && !['admin', 'publisher', 'editor'].includes(user.role.toLowerCase())) {
      return errorResponse('Editor access is required to manage news drafts', 403);
    }

    const existing = await env.DB.prepare('SELECT * FROM news_articles WHERE id = ?').bind(articleId).first();
    const isUpdate = !!existing;
    const now = Math.floor(Date.now() / 1000);
    const publishedInt = shouldPublish ? 1 : 0;
    const values = [
      titleText,
      categoryText,
      dateText,
      clean(read_time, 40) || '3 min read',
      summaryText,
      reportText,
      sourceUrlText,
      sourceLabelText,
      imageUrlText || null,
    ];

    if (isUpdate) {
      await env.DB.prepare(`
        UPDATE news_articles SET
          title = ?, category = ?, date = ?, read_time = ?, summary = ?,
          content = ?, source_url = ?, source_label = ?, image_url = ?,
          published = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        ...values,
        publishedInt, now, user.id, articleId
      ).run();

      const action = publishedInt && Number((existing as { published?: number }).published) !== 1
        ? 'publish'
        : 'update';
      await logAudit(env.DB, 'news', articleId, action, existing, { ...body, content: reportText }, user.id, request);
    } else {
      await env.DB.prepare(`
        INSERT INTO news_articles (
          id, title, category, date, read_time, summary, content,
          source_url, source_label, image_url, published, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        articleId, ...values, publishedInt, now, now, user.id, user.id
      ).run();

      await logAudit(env.DB, 'news', articleId, publishedInt ? 'publish' : 'create', null, { ...body, content: reportText }, user.id, request);
    }

    return jsonResponse({ success: true, id: articleId, published: Boolean(publishedInt) });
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
  if (user.role.toLowerCase() !== 'admin') {
    return errorResponse('Admin access is required to delete news', 403);
  }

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
