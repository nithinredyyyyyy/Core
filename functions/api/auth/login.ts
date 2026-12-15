import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { 
  generateId, 
  generateSessionId, 
  hashPassword, 
  verifyPassword, 
  createJWT, 
  verifyJWT,
  jsonResponse, 
  errorResponse, 
  requireAuth,
  logAudit,
  getClientIP
} from "../../_utils";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  
  try {
    const body = await request.json();
    const { email, password } = body;

    if (!email || !password) {
      return errorResponse('Email and password are required', 400);
    }

    // Find admin user
    const user = await env.DB.prepare(
      'SELECT * FROM admin_users WHERE email = ?'
    ).bind(email.toLowerCase()).first();

    if (!user) {
      await logAudit(env.DB, 'auth', 'login', 'failed_login', null, { email }, null, request);
      return errorResponse('Invalid credentials', 401);
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      await logAudit(env.DB, 'auth', 'login', 'failed_login', null, { email }, null, request);
      return errorResponse('Invalid credentials', 401);
    }

    // Create session
    const sessionId = generateSessionId();
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days

    await env.DB.prepare(`
      INSERT INTO admin_sessions (id, user_id, expires_at, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `).bind(
      sessionId,
      user.id,
      expiresAt,
      getClientIP(request),
      request.headers.get('User-Agent')
    ).run();

    // Create JWT token
    const token = await createJWT({ userId: user.id, sessionId }, env.JWT_SECRET);

    // Update last login
    await env.DB.prepare(
      'UPDATE admin_users SET last_login_at = ? WHERE id = ?'
    ).bind(Math.floor(Date.now() / 1000), user.id).run();

    await logAudit(env.DB, 'auth', 'login', 'login', null, { email }, user.id, request);

    // Set secure cookie
    const cookie = `admin_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24 * 7}`;

    return jsonResponse({
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role
      }
    }, 200, { 'Set-Cookie': cookie });
  } catch (e) {
    console.error('Login error:', e);
    return errorResponse('Internal server error', 500);
  }
};