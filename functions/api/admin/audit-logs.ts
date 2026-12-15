import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const url = new URL(request.url);
    const entityType = url.searchParams.get('entity_type');
    const entityId = url.searchParams.get('entity_id');
    const userId = url.searchParams.get('user_id');
    const limit = parseInt(url.searchParams.get('limit') || '100');
    const offset = parseInt(url.searchParams.get('offset') || '0');

    let query = `
      SELECT al.*, au.name as user_name, au.email as user_email
      FROM audit_logs al
      LEFT JOIN admin_users au ON al.user_id = au.id
      WHERE 1=1
    `;
    const queryParams: (string | number)[] = [];

    if (entityType) {
      query += ' AND al.entity_type = ?';
      queryParams.push(entityType);
    }
    if (entityId) {
      query += ' AND al.entity_id = ?';
      queryParams.push(entityId);
    }
    if (userId) {
      query += ' AND al.user_id = ?';
      queryParams.push(userId);
    }

    query += ' ORDER BY al.created_at DESC LIMIT ? OFFSET ?';
    queryParams.push(limit, offset);

    const { results } = await env.DB.prepare(query).bind(...queryParams).all();

    // Parse JSON fields
    const logs = results.map((log: any) => ({
      ...log,
      old_values: log.old_values ? JSON.parse(log.old_values) : null,
      new_values: log.new_values ? JSON.parse(log.new_values) : null,
    }));

    return jsonResponse({ logs });
  } catch (e) {
    console.error('Get audit logs error:', e);
    return errorResponse('Failed to fetch audit logs', 500);
  }
};