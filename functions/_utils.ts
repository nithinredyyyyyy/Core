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
  interface Fetcher {
    fetch: (input: RequestInfo, init?: RequestInit) => Promise<Response>;
  }
  interface AppLocals {
    user?: AdminUser;
    session?: SessionData;
  }
}

// Utility functions
export function generateId(): string {
  return crypto.randomUUID();
}

export function generateSessionId(): string {
  const array = new Uint8Array(32);
  crypto.getRandomValues(array);
  return Array.from(array, (byte) => byte.toString(16).padStart(2, "0")).join(
    "",
  );
}

const PBKDF2_ITERATIONS = 100000;

function hexToBytes(hex: string): Uint8Array {
  const clean = hex.replace(/-/g, "");
  const bytes = new Uint8Array(clean.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(clean.slice(i * 2, i * 2 + 2), 16);
  }
  return bytes;
}

function bytesToHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

async function derivePbkdf2(
  password: string,
  salt: Uint8Array,
  iterations: number,
): Promise<Uint8Array> {
  const baseKey = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: { name: "SHA-256" },
      salt,
      iterations,
    },
    baseKey,
    256,
  );
  return new Uint8Array(bits);
}

// Legacy unsalted SHA-256 (previous hashing scheme). Kept only to verify and
// transparently upgrade existing hashes; never used to create new hashes.
async function sha256Hex(password: string): Promise<string> {
  const hashBuffer = await crypto.subtle.digest(
    "SHA-256",
    new TextEncoder().encode(password),
  );
  return bytesToHex(new Uint8Array(hashBuffer));
}

export function isLegacyHash(stored: string): boolean {
  return /^[0-9a-f]{64}$/.test(stored);
}

export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const derived = await derivePbkdf2(password, salt, PBKDF2_ITERATIONS);
  return `pbkdf2_sha256$${PBKDF2_ITERATIONS}$${bytesToHex(salt)}$${bytesToHex(derived)}`;
}

export async function verifyPassword(
  password: string,
  stored: string,
): Promise<boolean> {
  if (isLegacyHash(stored)) {
    return timingSafeEqualHex(await sha256Hex(password), stored);
  }
  const parts = stored.split("$");
  if (parts.length === 4 && parts[0] === "pbkdf2_sha256") {
    const iterations = Number.parseInt(parts[1], 10);
    const salt = hexToBytes(parts[2]);
    const expected = parts[3];
    if (!Number.isFinite(iterations) || iterations <= 0) return false;
    const derived = await derivePbkdf2(password, salt, iterations);
    return timingSafeEqualHex(bytesToHex(derived), expected);
  }
  return false;
}

// --- Login rate limiting (per-IP, D1-backed) ---
const LOGIN_MAX_ATTEMPTS = 5;
const LOGIN_LOCKOUT_SECONDS = 15 * 60;

async function ensureLoginThrottleTable(db: D1Database): Promise<void> {
  await db
    .prepare(
      `CREATE TABLE IF NOT EXISTS login_throttle (
        key TEXT PRIMARY KEY,
        attempts INTEGER NOT NULL DEFAULT 0,
        window_start INTEGER NOT NULL,
        blocked_until INTEGER NOT NULL DEFAULT 0
      )`,
    )
    .run();
}

export async function isLoginBlocked(
  db: D1Database,
  key: string,
): Promise<boolean> {
  await ensureLoginThrottleTable(db);
  const row = (await db
    .prepare("SELECT * FROM login_throttle WHERE key = ?")
    .bind(key)
    .first()) as {
    attempts: number;
    window_start: number;
    blocked_until: number;
  } | null;
  if (!row) return false;
  const now = Math.floor(Date.now() / 1000);
  if (row.blocked_until > now) return true;
  if (now - row.window_start > LOGIN_LOCKOUT_SECONDS) return false;
  return row.attempts >= LOGIN_MAX_ATTEMPTS;
}

export async function registerLoginFailure(
  db: D1Database,
  key: string,
): Promise<void> {
  await ensureLoginThrottleTable(db);
  const now = Math.floor(Date.now() / 1000);
  const row = (await db
    .prepare("SELECT * FROM login_throttle WHERE key = ?")
    .bind(key)
    .first()) as {
    attempts: number;
    window_start: number;
    blocked_until: number;
  } | null;
  if (!row) {
    await db
      .prepare(
        "INSERT INTO login_throttle (key, attempts, window_start, blocked_until) VALUES (?, 1, ?, 0)",
      )
      .bind(key, now)
      .run();
    return;
  }
  const expired = now - row.window_start > LOGIN_LOCKOUT_SECONDS;
  const attempts = expired || row.attempts === 0 ? 1 : row.attempts + 1;
  const windowStart = expired || row.attempts === 0 ? now : row.window_start;
  const blockedUntil =
    attempts >= LOGIN_MAX_ATTEMPTS ? now + LOGIN_LOCKOUT_SECONDS : 0;
  await db
    .prepare(
      "UPDATE login_throttle SET attempts = ?, window_start = ?, blocked_until = ? WHERE key = ?",
    )
    .bind(attempts, windowStart, blockedUntil, key)
    .run();
}

export async function clearLoginAttempts(
  db: D1Database,
  key: string,
): Promise<void> {
  await db.prepare("DELETE FROM login_throttle WHERE key = ?").bind(key).run();
}

export async function createJWT(
  payload: Record<string, unknown>,
  secret: string,
): Promise<string> {
  const header = { alg: "HS256", typ: "JWT" };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = { ...payload, iat: now, exp: now + 60 * 60 * 24 * 7 }; // 7 days

  const encodedHeader = btoa(JSON.stringify(header))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
  const encodedPayload = btoa(JSON.stringify(fullPayload))
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  const signature = await crypto.subtle.sign(
    "HMAC",
    await crypto.subtle.importKey(
      "raw",
      new TextEncoder().encode(secret),
      { name: "HMAC", hash: "SHA-256" },
      false,
      ["sign"],
    ),
    new TextEncoder().encode(`${encodedHeader}.${encodedPayload}`),
  );

  const encodedSignature = btoa(
    String.fromCharCode(...new Uint8Array(signature)),
  )
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");

  return `${encodedHeader}.${encodedPayload}.${encodedSignature}`;
}

export async function verifyJWT(
  token: string,
  secret: string,
): Promise<Record<string, unknown> | null> {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return null;

    const [header, payload, signature] = parts;

    const expectedSignature = await crypto.subtle.sign(
      "HMAC",
      await crypto.subtle.importKey(
        "raw",
        new TextEncoder().encode(secret),
        { name: "HMAC", hash: "SHA-256" },
        false,
        ["sign"],
      ),
      new TextEncoder().encode(`${header}.${payload}`),
    );

    const expectedSignatureB64 = btoa(
      String.fromCharCode(...new Uint8Array(expectedSignature)),
    )
      .replace(/=/g, "")
      .replace(/\+/g, "-")
      .replace(/\//g, "_");

    if (signature !== expectedSignatureB64) return null;

    const decodedPayload = JSON.parse(
      atob(payload.replace(/-/g, "+").replace(/_/g, "/")),
    );
    if (
      decodedPayload.exp &&
      decodedPayload.exp < Math.floor(Date.now() / 1000)
    ) {
      return null;
    }

    return decodedPayload;
  } catch {
    return null;
  }
}

export function getClientIP(request: Request): string {
  return (
    request.headers.get("CF-Connecting-IP") ||
    request.headers.get("X-Forwarded-For")?.split(",")[0]?.trim() ||
    "unknown"
  );
}

export function jsonResponse(
  data: unknown,
  status = 200,
  headers: HeadersInit = {},
): Response {
  const responseHeaders = new Headers(headers);
  if (!responseHeaders.has("Content-Type")) {
    responseHeaders.set("Content-Type", "application/json");
  }
  return new Response(JSON.stringify(data), {
    status,
    headers: responseHeaders,
  });
}

export function errorResponse(message: string, status = 400): Response {
  return jsonResponse({ error: message }, status);
}

export function boundedInteger(
  value: string | null,
  fallback: number,
  maximum: number,
  minimum = 0,
): number {
  if (value == null || !/^-?\d+$/.test(value.trim())) return fallback;
  const parsed = Number(value);
  if (!Number.isSafeInteger(parsed)) return fallback;
  return Math.max(minimum, Math.min(maximum, parsed));
}

export interface AuthenticatedAdminSession {
  user: AdminUser;
  sessionId: string;
}

export async function getAdminSession(
  request: Request,
  env: Env,
): Promise<AuthenticatedAdminSession | Response> {
  const cookies = Object.fromEntries(
    (request.headers.get("Cookie") ?? "").split(";").map((cookie) => {
      const [key, ...value] = cookie.split("=");
      return [key.trim(), value.join("=").trim()];
    }),
  );
  const token = cookies.admin_session;
  if (!token) return errorResponse("Unauthorized", 401);

  const payload = await verifyJWT(token, env.JWT_SECRET);
  if (
    !payload ||
    typeof payload.userId !== "string" ||
    typeof payload.sessionId !== "string"
  ) {
    return errorResponse("Invalid session", 401);
  }
  const session = await env.DB.prepare(
    "SELECT * FROM admin_sessions WHERE id = ? AND user_id = ? AND expires_at > ?",
  )
    .bind(payload.sessionId, payload.userId, Math.floor(Date.now() / 1000))
    .first();
  if (!session) return errorResponse("Session expired", 401);

  const user = await env.DB.prepare(
    "SELECT id, email, name, role FROM admin_users WHERE id = ?",
  )
    .bind(payload.userId)
    .first();
  if (!user) return errorResponse("User not found", 401);
  return { user: user as unknown as AdminUser, sessionId: payload.sessionId };
}

export async function requireAuth(
  request: Request,
  env: Env,
): Promise<AdminUser | Response> {
  const session = await getAdminSession(request, env);
  if (session instanceof Response) return session;
  // Authentication alone does not grant access to the admin API.
  if (session.user.role !== "admin")
    return errorResponse("Administrator access required", 403);
  return session.user;
}

export async function logAudit(
  db: D1Database,
  entityType: string,
  entityId: string,
  action: string,
  oldValues: Record<string, unknown> | null,
  newValues: Record<string, unknown> | null,
  userId: string | null,
  request: Request,
): Promise<void> {
  await db
    .prepare(
      `
    INSERT INTO audit_logs (id, entity_type, entity_id, action, old_values, new_values, user_id, ip_address, 
user_agent)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `,
    )
    .bind(
      generateId(),
      entityType,
      entityId,
      action,
      oldValues ? JSON.stringify(oldValues) : null,
      newValues ? JSON.stringify(newValues) : null,
      userId,
      getClientIP(request),
      request.headers.get("User-Agent"),
    )
    .run();
}
