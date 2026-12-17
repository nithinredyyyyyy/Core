import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, requireAuth, logAudit } from "../../_utils";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;
  const cookieHeader = request.headers.get('Cookie');
  
  if (cookieHeader) {
    const cookies = Object.fromEntries(
      cookieHeader.split(';').map(c => {
        const [key, ...val] = c.split('=');
        return [key.trim(), val.join('=').trim()];
      })
    );

    const sessionToken = cookies['admin_session'];
    if (sessionToken) {
      // Session cleanup handled by cookie expiration below
    }
  }

  await logAudit(env.DB, 'auth', 'logout', 'logout', null, null, user.id, request);

  const cookie = 'admin_session=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0';

  return jsonResponse({ success: true }, 200, { 'Set-Cookie': cookie });
};