export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
  ENVIRONMENT: string;
  JWT_SECRET: string;
  ADMIN_EMAIL: string;
  ADMIN_PASSWORD_HASH: string;
}

export interface AdminUser {
  id: string;
  email: string;
  name: string;
  role: string;
}

export interface SessionData {
  userId: string;
  email: string;
  expiresAt: number;
}

declare global {
  interface D1DatabaseStatement {
    bind(...params: unknown[]): D1DatabaseStatement;
    first(): Promise<Record<string, unknown> | null>;
    all(): Promise<{ results: unknown[] }>;
    run(): Promise<unknown>;
  }
  interface D1Database {
    prepare(sql: string): D1DatabaseStatement;
  }
  interface Fetcher {}

  namespace App {
    interface Locals {
      user?: AdminUser;
      session?: SessionData;
    }
  }
}

// Utility functions
export function generateId(): string {
  return crypto.randomUUID();
}

export function generateSessionId(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function hashPassword(password: string): Promise<string> {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest('SHA-256', data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map(byte => byte.toString(16).padStart(2, '0')).join('');
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  const hashedInput = await hashPassword(password);
  return hashedInput === hash;
}

export async function createJWT(payload: Record<string, unknown>, secret: string): Promise<string> {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + 60 * 60 * 24 * 7 }; // 7 days

  const encodedHeader = btoa(JSON.stringify(header)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');
  const encodedPayload = btoa(JSON.stringify(fullPayload)).replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  const signature = await crypto.subtle.sign(
    'HMAC',
    await crypto.subtle.importKey(
      'raw',
      new TextEncoder().encode(secret),
      { name: 'HMAC', hash: 'SHA-256' },
      false,
      ['sign']
    ),
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`)
  );

  const encodedSignature = btoa(String.fromCharCode(...new Uint8Array(signature)))
    .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

export async function verifyJWT(token: string, secret: string): Promise<Record<string, unknown> | null> {
  try {
    const parts = token.split('.');
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;

    const expectedSignature = await crypto.subtle.sign(
      'HMAC',
      await crypto.subtle.importKey(
        'raw',
        new TextEncoder().encode(secret),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      ),
      new TextEncoder().encode(`${header}.${payload}`)
    );

    const expectedSignatureB64 = btoa(String.fromCharCode(...new Uint8Array(expectedSignature)))
      .replace(/=/g, '').replace(/\+/g, '-').replace(/\//g, '_');

    if (signature !== expectedSignatureB64) return null;

    const decodedPayload = JSON.parse(atob(payload.replace(/-/g, '+').replace(/_/g, '/')));
    if (decodedPayload.exp && decodedPayload.exp < Math.floor(Date.now() / 1000)) {
      return null;
    }

    return decodedPayload;
  } catch {
    return null;
  }
}

export function getClientIP(request: Request): string {
  return request.headers.get('CF-Connecting-IP') ||
         request.headers.get('X-Forwarded-For')?.split(',')[0]?.trim() ||
         'unknown';
}

export function jsonResponse(data: unknown, status = 200): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: { 'Content-Type': 'application/json' },
  });
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

export async function requireAuth(request: Request, env: Env): Promise<AdminUser | Response> {
  const cookieHeader = request.headers.get('Cookie');
  if (!cookieHeader) {
    return errorResponse('Unauthorized', 401);
  }

  const cookies = Object.fromEntries(
    cookieHeader.split(';').map(c => {
      const [key, ...val] = c.split('=');
      return [key.trim(), val.join('=').trim()];
    })
  );

  const sessionToken = cookies['admin_session'];
  if (!sessionToken) {
    return errorResponse('Unauthorized', 401);
  }

  const payload = await verifyJWT(sessionToken, env.JWT_SECRET);
  if (!payload || !payload.userId) {
    return errorResponse('Invalid session', 401);
  }

  const session = await env.DB.prepare(
    'SELECT * FROM admin_sessions WHERE id = ? AND expires_at > ?'
  ).bind(payload.sessionId as string, Math.floor(Date.now() / 1000)).first();

  if (!session) {
    return errorResponse('Session expired', 401);
  }

  const user = await env.DB.prepare(
    'SELECT id, email, name, role FROM admin_users WHERE id = ?'
  ).bind(session.user_id).first();

  if (!user) {
    return errorResponse('User not found', 401);
  }

  return user as unknown as AdminUser;
}

export async function logAudit(
  db: D1Database,
  entityType: string,
  entityId: string,
  action: string,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
  userId: string | null,
  request: Request
): Promise<void> {
  await db.prepare(`
    INSERT INTO audit_logs (id, entity_type, entity_id, action, old_values, new_values, user_id, ip_address, user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).bind(
    generateId(),
    entityType,
    entityId,
    action,
    oldValues ? JSON.stringify(oldValues) : null,
    newValues ? JSON.stringify(newValues) : null,
    userId,
    getClientIP(request),
    request.headers.get('User-Agent')
  ).run();
}