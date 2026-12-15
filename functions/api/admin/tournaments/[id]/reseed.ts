import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { jsonResponse, errorResponse } from "../../../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  return errorResponse('Use /api/admin/tournaments/[id]/matches instead', 404);
};
