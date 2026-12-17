import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import { errorResponse } from "../../../../_utils";

export const onRequestGet: PagesFunction<Env> = async () => {
  return errorResponse('Use /api/admin/tournaments/[id]/matches instead', 404);
};
