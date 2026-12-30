import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import {
  generateSessionId,
  hashPassword,
  verifyPassword,
  isLegacyHash,
  isLoginBlocked,
  registerLoginFailure,
  clearLoginAttempts,
  createJWT,
  jsonResponse,
  errorResponse,
  logAudit,
  getClientIP,
} from "../../_utils";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  try {
    const body: unknown = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return errorResponse("Invalid login request", 400);
    }
    const { email, password } = body as Record<string, unknown>;
    if (
      typeof email !== "string" ||
      typeof password !== "string" ||
      !email.trim() ||
      !password ||
      email.length > 254 ||
      password.length > 1024
    ) {
      return errorResponse("Valid email and password are required", 400);
    }

    const throttleKey = `login:${getClientIP(request)}`;
    if (await isLoginBlocked(env.DB, throttleKey)) {
      return errorResponse(
        "Too many failed login attempts. Please try again later.",
        429,
      );
    }

    // Find admin user
    const user = await env.DB.prepare(
      "SELECT * FROM admin_users WHERE email = ?",
    )
      .bind(email.trim().toLowerCase())
      .first();

    if (!user) {
      await registerLoginFailure(env.DB, throttleKey);
      await logAudit(
        env.DB,
        "auth",
        "login",
        "failed_login",
        null,
        { email },
        null,
        request,
      );
      return errorResponse("Invalid credentials", 401);
    }

    const valid = await verifyPassword(password, user.password_hash);
    if (!valid) {
      await registerLoginFailure(env.DB, throttleKey);
      await logAudit(
        env.DB,
        "auth",
        "login",
        "failed_login",
        null,
        { email },
        null,
        request,
      );
      return errorResponse("Invalid credentials", 401);
    }

    // Transparently upgrade legacy unsalted hashes to PBKDF2 on successful login.
    // A failure here must not block an otherwise valid login.
    if (isLegacyHash(user.password_hash)) {
      try {
        const upgraded = await hashPassword(password);
        await env.DB.prepare(
          "UPDATE admin_users SET password_hash = ? WHERE id = ?",
        )
          .bind(upgraded, user.id)
          .run();
      } catch (e) {
        console.error("Password hash upgrade failed (login continues):", e);
      }
    }

    await clearLoginAttempts(env.DB, throttleKey);

    // Create session
    const sessionId = generateSessionId();
    const expiresAt = Math.floor(Date.now() / 1000) + 60 * 60 * 24 * 7; // 7 days

    await env.DB.prepare(
      `
      INSERT INTO admin_sessions (id, user_id, expires_at, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?)
    `,
    )
      .bind(
        sessionId,
        user.id,
        expiresAt,
        getClientIP(request),
        request.headers.get("User-Agent"),
      )
      .run();

    // Create JWT token
    const token = await createJWT(
      { userId: user.id, sessionId },
      env.JWT_SECRET,
    );

    // Update last login
    await env.DB.prepare(
      "UPDATE admin_users SET last_login_at = ? WHERE id = ?",
    )
      .bind(Math.floor(Date.now() / 1000), user.id)
      .run();

    await logAudit(
      env.DB,
      "auth",
      "login",
      "login",
      null,
      { email },
      user.id,
      request,
    );

    // Set secure cookie
    const cookie = `admin_session=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${60 * 60 * 24 * 7}`;

    return jsonResponse(
      {
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        },
      },
      200,
      { "Set-Cookie": cookie, "Cache-Control": "no-store" },
    );
  } catch (e) {
    console.error("Login error:", e);
    return errorResponse("Internal server error", 500);
  }
};
