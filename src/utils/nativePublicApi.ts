import { Capacitor, CapacitorHttp } from "@capacitor/core";
import { canonicalBaseUrl } from "../seo-config";

// The public CORE Pages project serves the verified live D1 API. The native
// WebView has a bundled localhost origin, so relative API URLs cannot work.
export const nativePublicOrigin = canonicalBaseUrl;

export function isNativePublicApi(): boolean {
  return Capacitor.isNativePlatform();
}

export function nativePublicUrl(path: string): string {
  // Only published, read-only endpoints may cross the native bridge. Never
  // route admin, authentication, arbitrary URLs, or mutation calls through it.
  const url = new URL(path, nativePublicOrigin);
  if (
    !path.startsWith("/api/") ||
    url.origin !== nativePublicOrigin ||
    !/^\/api\/(?:tournaments(?:\/[^/]+(?:\/(?:matches|standings))?)?|teams(?:\/[^/]+)?|players|news)$/.test(
      url.pathname,
    )
  ) {
    throw new Error("Unsupported public API endpoint");
  }
  return url.href;
}

export async function readNativePublicApi<T>(
  path: string,
  signal?: AbortSignal | null,
): Promise<T> {
  if (signal?.aborted) throw new DOMException("Request aborted", "AbortError");
  const result = await CapacitorHttp.get({
    url: nativePublicUrl(path),
    headers: { Accept: "application/json" },
    responseType: "json",
    connectTimeout: 10_000,
    readTimeout: 15_000,
    disableRedirects: true,
  });
  // Native HTTP cannot cancel an in-flight operation via AbortSignal. Ignore
  // a stale response when the caller has already navigated or cancelled it.
  if (signal?.aborted) throw new DOMException("Request aborted", "AbortError");
  if (result.status < 200 || result.status >= 300)
    throw new Error(`Request failed (${result.status})`);
  const contentType = Object.entries(result.headers ?? {}).find(
    ([name]) => name.toLowerCase() === "content-type",
  )?.[1];
  if (
    !String(contentType ?? "")
      .toLowerCase()
      .includes("application/json")
  ) {
    throw new Error("Unexpected response format");
  }
  return (
    typeof result.data === "string" ? JSON.parse(result.data) : result.data
  ) as T;
}
