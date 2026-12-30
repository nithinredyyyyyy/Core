import { describe, expect, it } from "vitest";
import type { Tournament } from "../data";
import { indiaDateKey, matchCenterEvents } from "./matchCenter";

const make = (
  id: string,
  status: Tournament["status"],
  startDate: string,
  endDate: string,
  feedStatusVerified = true,
) =>
  ({
    id,
    name: id,
    status,
    startDate,
    endDate,
    feedStatusVerified,
  }) as Tournament;
const today = "2026-12-30";
const items = [
  make("live", "Live now", "2026-12-29", today),
  make("unverified", "Live now", today, today, false),
  make("completed", "Completed", today, today),
  make("future", "Upcoming", "2027-01-02", "2027-01-03"),
];

describe("match center discovery", () => {
  it("uses the event timezone at the day boundary", () => {
    expect(indiaDateKey(new Date("2026-12-29T18:29:59Z"))).toBe("2026-12-29");
    expect(indiaDateKey(new Date("2026-12-29T18:30:00Z"))).toBe(today);
  });
  it("includes today's schedule without inferring per-match live status", () => {
    expect(
      matchCenterEvents(items, "today", today, true).map(
        (r) => r.tournament.id,
      ),
    ).toEqual(["live", "completed", "unverified"]);
  });
  it("shows only confirmed live events and refuses stale saved status", () => {
    expect(
      matchCenterEvents(items, "live", today, true).map((r) => r.tournament.id),
    ).toEqual(["live"]);
    expect(matchCenterEvents(items, "live", today, false)).toEqual([]);
  });
  it("filters future scheduled events without using today's live event", () => {
    expect(
      matchCenterEvents(items, "upcoming", today, true).map(
        (r) => r.tournament.id,
      ),
    ).toEqual(["future"]);
  });
});
