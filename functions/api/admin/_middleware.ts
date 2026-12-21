import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { requireAuth } from "../../_utils";

/** Protect every admin API route, including newly added read endpoints. */
export const onRequest: PagesFunction<Env> = async ({ request, env, next }) => {
  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  return next();
};
