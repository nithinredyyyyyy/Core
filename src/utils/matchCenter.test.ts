import { describe, expect, it } from "vitest";
import type { Tournament } from "../data";
import {
  eventStageTiming,
  indiaDateKey,
  isEventLiveToday,
  matchCenterEvents,
  tournamentStatusLabel,
} from "./matchCenter";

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

describe("scheduled stage breaks", () => {
  const sky = make(
    "skyesports-championship-2026",
    "Live now",
    "2026-12-27",
    "2027-01-14",
  );
  it("does not present a rest day as live and retains the next verified schedule", () => {
    const timing = eventStageTiming(sky, "2026-12-31");
    expect(timing.active).toBeUndefined();
    expect(timing.hasPast).toBe(true);
    expect(timing.next).toMatchObject({
      stage: "The Vanguard",
      start: "2027-01-02",
      end: "2027-01-03",
    });
    expect(isEventLiveToday(sky, "2026-12-31")).toBe(false);
    expect(matchCenterEvents([sky], "live", "2026-12-31", true)).toEqual([]);
    expect(
      matchCenterEvents([sky], "upcoming", "2026-12-31", true)[0].stage,
    ).toBe("The Vanguard");
  });
  it("labels scheduled breaks without mutating the stored tournament status", () => {
    expect(tournamentStatusLabel(sky, "2026-12-31")).toBe("Between stages");
    expect(tournamentStatusLabel(sky, "2027-01-02")).toBe("Live now");
    expect(
      tournamentStatusLabel({ ...sky, status: "Completed" }, "2026-12-31"),
    ).toBe("Completed");
    expect(sky.status).toBe("Live now");
  });
  it("keeps a verified active stage discoverable, without inferring individual match status", () => {
    expect(eventStageTiming(sky, "2027-01-02").active?.stage).toBe(
      "The Vanguard",
    );
    expect(isEventLiveToday(sky, "2027-01-02")).toBe(true);
    expect(
      isEventLiveToday({ ...sky, feedStatusVerified: false }, "2027-01-02"),
    ).toBe(false);
  });
});
