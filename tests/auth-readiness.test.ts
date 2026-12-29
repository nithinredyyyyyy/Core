import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { createRequire } from "node:module";
import { webcrypto } from "node:crypto";
import { createJWT, requireAuth, type Env } from "../functions/_utils";
import { onRequestPost as logout } from "../functions/api/auth/logout";
import { onRequestPost as login } from "../functions/api/auth/login";
import { onRequest as middleware } from "../functions/api/_middleware";

const { DatabaseSync } = createRequire(import.meta.url)(
  "node:sqlite",
) as typeof import("node:sqlite");
let db: InstanceType<typeof DatabaseSync>;
const secret = "fixture-api-session-secret-only-used-in-tests";
const origin = "https://core-7es.pages.dev";
const env = () =>
  ({
    JWT_SECRET: secret,
    DB: {
      prepare(sql: string) {
        const stmt = db.prepare(sql);
        return {
          bind(...values: (string | number | null)[]) {
            return {
              first: async () => stmt.get(...values) ?? null,
              run: async () => stmt.run(...values),
            };
          },
        };
      },
    },
  }) as unknown as Env;

beforeEach(() => {
  vi.stubGlobal("crypto", webcrypto);
  db = new DatabaseSync(":memory:");
  db.exec(`CREATE TABLE admin_users (id TEXT PRIMARY KEY,email TEXT,name TEXT,role TEXT);
    CREATE TABLE admin_sessions (id TEXT PRIMARY KEY,user_id TEXT NOT NULL,expires_at INTEGER);
    CREATE TABLE audit_logs (id TEXT,entity_type TEXT,entity_id TEXT,action TEXT,old_values TEXT,new_values TEXT,user_id TEXT,ip_address TEXT,user_agent TEXT);
    INSERT INTO admin_users VALUES ('a','a@example.invalid','Admin A','admin'),('b','b@example.invalid','Admin B','admin');
    INSERT INTO admin_sessions VALUES ('s1','a',9999999999),('s2','a',9999999999),('s3','b',9999999999);`);
});
afterEach(() => {
  db.close();
  vi.unstubAllGlobals();
});

const cookieRequest = (
  token: string,
  path = "/api/auth/session",
  method = "GET",
) =>
  new Request(`${origin}${path}`, {
    method,
    headers: {
      Cookie: `admin_session=${token}`,
      "Content-Type": "application/json",
    },
    ...(method === "POST" ? { body: "{}" } : {}),
  });

describe("production admin session revocation", () => {
  it("revokes the exact server-side session and prevents replay after logout", async () => {
    const token = await createJWT({ userId: "a", sessionId: "s1" }, secret);
    expect(await requireAuth(cookieRequest(token), env())).toMatchObject({
      id: "a",
    });
    const result = await logout({
      request: cookieRequest(token, "/api/auth/logout", "POST"),
      env: env(),
    } as never);
    expect(result.status).toBe(200);
    expect(result.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(result.headers.get("cache-control")).toBe("no-store");
    expect(
      ((await requireAuth(cookieRequest(token), env())) as Response).status,
    ).toBe(401);
    expect(
      db.prepare("SELECT id FROM admin_sessions ORDER BY id").all(),
    ).toEqual([{ id: "s2" }, { id: "s3" }]);
    expect(db.prepare("SELECT action,user_id FROM audit_logs").all()).toEqual([
      { action: "logout", user_id: "a" },
    ]);
  });
  it("rejects signed claims when the session belongs to a different user", async () => {
    const token = await createJWT({ userId: "a", sessionId: "s3" }, secret);
    expect(
      ((await requireAuth(cookieRequest(token), env())) as Response).status,
    ).toBe(401);
    expect(
      db.prepare("SELECT id FROM admin_sessions WHERE id='s3'").get(),
    ).toEqual({ id: "s3" });
  });
  it("clears already missing sessions without revoking other sessions", async () => {
    const token = await createJWT({ userId: "a", sessionId: "absent" }, secret);
    const result = await logout({
      request: cookieRequest(token, "/api/auth/logout", "POST"),
      env: env(),
    } as never);
    expect(result.status).toBe(200);
    expect(result.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(db.prepare("SELECT id FROM admin_sessions").all()).toHaveLength(3);
  });
  it("rejects malformed credentials before accessing the database", async () => {
    for (const body of [
      "{",
      JSON.stringify([]),
      JSON.stringify({ email: {}, password: "x" }),
      JSON.stringify({ email: "a@example.invalid", password: 5 }),
    ]) {
      const response = await login({
        request: new Request(`${origin}/api/auth/login`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body,
        }),
        env: env(),
      } as never);
      expect(response.status).toBe(400);
    }
  });
});

describe("API mutation origin checks", () => {
  it("rejects cross-origin mutations before forwarding", async () => {
    const next = vi.fn(async () => new Response("OK"));
    const request = new Request(`${origin}/api/auth/logout`, {
      method: "POST",
      headers: {
        Origin: "https://untrusted.example.invalid",
        "Content-Type": "application/json",
      },
      body: "{}",
    });
    expect((await middleware({ request, next } as never)).status).toBe(403);
    expect(next).not.toHaveBeenCalled();
  });
  it("allows same-origin JSON logout and public GETs", async () => {
    const next = vi.fn(async () => new Response("OK"));
    const request = new Request(`${origin}/api/auth/logout`, {
      method: "POST",
      headers: { Origin: origin, "Content-Type": "application/json" },
      body: "{}",
    });
    expect((await middleware({ request, next } as never)).status).toBe(200);
    expect(
      (
        await middleware({
          request: new Request(`${origin}/api/tournaments`, {
            headers: { Origin: "capacitor://localhost" },
          }),
          next,
        } as never)
      ).status,
    ).toBe(200);
    expect(next).toHaveBeenCalledTimes(2);
  });
});
