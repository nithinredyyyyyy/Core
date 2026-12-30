import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, requireAuth } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;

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
    { "Cache-Control": "no-store" },
  );
};
