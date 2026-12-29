import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../_utils";
import { errorResponse } from "../_utils";

const MAX_JSON_BODY_BYTES = 1_048_576;

/** Apply request-shape limits before individual API handlers parse input. */
export const onRequest: PagesFunction<Env> = async ({ request, next }) => {
  const url = new URL(request.url);
  const limit = url.searchParams.get("limit");
  const offset = url.searchParams.get("offset");

  if (
    limit !== null &&
    (!/^\d+$/.test(limit) || Number(limit) < 1 || Number(limit) > 200)
  ) {
    return errorResponse("limit must be an integer from 1 to 200", 400);
  }
  if (offset !== null && (!/^\d+$/.test(offset) || Number(offset) > 100_000)) {
    return errorResponse(
      "offset must be a non-negative integer up to 100000",
      400,
    );
  }

  const isMutation = !["GET", "HEAD", "OPTIONS"].includes(request.method);
  // SameSite protects cookies, and an explicit Origin check also rejects
  // cross-origin mutations from related hosts or embedded webviews.
  if (isMutation) {
    const origin = request.headers.get("Origin");
    if (
      (origin && origin !== url.origin) ||
      request.headers.get("Sec-Fetch-Site") === "cross-site"
    ) {
      return errorResponse("Forbidden origin", 403);
    }
  }

  if (["POST", "PUT", "PATCH"].includes(request.method)) {
    const contentType = request.headers.get("Content-Type") ?? "";
    if (!contentType.toLowerCase().startsWith("application/json")) {
      return errorResponse("Content-Type must be application/json", 415);
    }
    const contentLength = Number(request.headers.get("Content-Length"));
    if (Number.isFinite(contentLength) && contentLength > MAX_JSON_BODY_BYTES) {
      return errorResponse("Request body is too large", 413);
    }
  }

  return next();
};
