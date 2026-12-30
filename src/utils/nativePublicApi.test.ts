import { describe, expect, it, vi } from "vitest";
import { Capacitor, CapacitorHttp } from "@capacitor/core";
import {
  isNativePublicApi,
  nativePublicUrl,
  readNativePublicApi,
} from "./nativePublicApi";
import {
  fetchTournamentStandings,
  fetchTournamentStandingsSnapshot,
} from "./api";

vi.mock("@capacitor/core", () => ({
  Capacitor: { isNativePlatform: vi.fn() },
  CapacitorHttp: { get: vi.fn() },
}));
const get = vi.mocked(CapacitorHttp.get);
const response = (data: unknown, status = 200, type = "application/json") => ({
  status,
  data,
  headers: { "Content-Type": type },
  url: "https://core-7es.pages.dev/api/tournaments",
});

describe("native public CORE API", () => {
  it("allows only the production host and public data endpoints", () => {
    expect(nativePublicUrl("/api/tournaments/cup/standings?limit=200")).toBe(
      "https://core-7es.pages.dev/api/tournaments/cup/standings?limit=200",
    );
    for (const path of [
      "https://untrusted.example.invalid/api/teams",
      "/api/admin/tournaments",
      "/api/auth/session",
      "/api/tournaments/../../admin",
      "/api/anything",
    ]) {
      expect(() => nativePublicUrl(path)).toThrow(
        "Unsupported public API endpoint",
      );
    }
  });
  it("uses the native read-only HTTP bridge for current standings", async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    expect(isNativePublicApi()).toBe(true);
    get.mockResolvedValueOnce(
      response({
        standings: [
          {
            rank: 1,
            team_name: "Fixture",
            total_points: 12,
            matches_played: 1,
          },
        ],
      }),
    );
    expect(await fetchTournamentStandings("cup")).toMatchObject([
      { name: "Fixture", points: 12, matchesPlayed: 1 },
    ]);
    expect(get).toHaveBeenCalledWith(
      expect.objectContaining({
        url: "https://core-7es.pages.dev/api/tournaments/cup/standings?limit=200",
        disableRedirects: true,
        headers: { Accept: "application/json" },
      }),
    );
  });
  it("reads the actual D1 Unix-second calculation time rather than event metadata", async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(true);
    get.mockResolvedValueOnce(
      response({
        standings: [
          {
            team_name: "Unsigned Esports",
            calculated_at: 1798480963,
            total_points: 79,
          },
        ],
      }),
    );
    const snapshot = await fetchTournamentStandingsSnapshot("cup");
    expect(snapshot.calculatedAt).toBe(new Date(1798480963000).toISOString());
    expect(snapshot.rows[0].points).toBe(79);
  });
  it("does not use the native bridge in a web browser", async () => {
    vi.mocked(Capacitor.isNativePlatform).mockReturnValue(false);
    const webFetch = vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ standings: [] }), {
        headers: { "Content-Type": "application/json" },
      }),
    );
    expect(await fetchTournamentStandings("cup")).toEqual([]);
    expect(webFetch).toHaveBeenCalledWith(
      "/api/tournaments/cup/standings?limit=200",
      expect.anything(),
    );
    expect(get).not.toHaveBeenCalled();
  });
  it("rejects failures, HTML fallback, and cancelled requests", async () => {
    get.mockResolvedValueOnce(response({}, 503));
    await expect(readNativePublicApi("/api/news")).rejects.toThrow("503");
    get.mockResolvedValueOnce(response("<html>", 200, "text/html"));
    await expect(readNativePublicApi("/api/news")).rejects.toThrow(
      "Unexpected response format",
    );
    const controller = new AbortController();
    controller.abort();
    await expect(
      readNativePublicApi("/api/news", controller.signal),
    ).rejects.toMatchObject({ name: "AbortError" });
  });
});
