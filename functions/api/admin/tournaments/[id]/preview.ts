import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse, requireAuth } from "../../../../_utils";
import { requireTournament, requireStage } from "../../../../validation";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;


  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const body = await request.json();
    const { stage_id } = body;

    if (!stage_id) return errorResponse('stage_id is required', 400);

    const s = await requireStage(env, tournamentId, stage_id);
    if (!s.ok) return s.response;

    return jsonResponse({ preview: true, stage_id, message: "Preview mode: no records written" });
  } catch (e) {
    console.error('Preview error:', e);
    return errorResponse('Failed to preview', 500);
  }
};
