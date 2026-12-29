import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import {
  errorResponse,
  getAdminSession,
  jsonResponse,
  logAudit,
} from "../../_utils";

const clearCookie =
  "admin_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0";

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  try {
    const session = await getAdminSession(request, env);
    if (!(session instanceof Response)) {
      // Deleting the authenticated session makes a copied token unusable, not
      // merely absent from this browser. Never revoke a different session.
      await env.DB.prepare(
        "DELETE FROM admin_sessions WHERE id = ? AND user_id = ?",
      )
        .bind(session.sessionId, session.user.id)
        .run();
      try {
        await logAudit(
          env.DB,
          "auth",
          "logout",
          "logout",
          null,
          null,
          session.user.id,
          request,
        );
      } catch (error) {
        // The session was already revoked; an audit storage failure must not
        // falsely report that the operator is still logged in.
        console.error("Logout audit error", error);
      }
    } else if (session.status !== 401) {
      return session;
    }
    // Expired/absent sessions also clear the cookie, making logout idempotent.
    return jsonResponse({ success: true }, 200, {
      "Set-Cookie": clearCookie,
      "Cache-Control": "no-store",
    });
  } catch (error) {
    console.error("Logout failed", error);
    return errorResponse("Could not revoke session. Please retry logout.", 500);
  }
};
