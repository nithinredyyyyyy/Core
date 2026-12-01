import { describe, expect, it } from "vitest";
import { tournaments } from "../data";
import { aggregateTournamentStandings } from "./tournament-statistics";
import type { TournamentMatchRecord } from "./tournament-types";

const requiredEditions = [
  "bgis-2021",
  "bgis-2023",
  "bgis-2024",
  "bgis-2025",
  "bgis-2026",
  "bmps-2022",
  "bmps-2023",
  "bmps-2024",
  "bmps-2025",
  "bmps-2026",
  "bgms-s1",
  "bgms-s2",
  "bgms-s3",
  "bgms-s4",
  "bgms-2026",
  "bmsd-2022",
  "bmsd-2025",
  "bmsd-2026",
  "bmic-2025",
  "bmic-2026",
  "inkr-2023",
  "pmgc-2020",
  "pmgc-2021",
  "pmgc-2022",
  "pmgc-2023",
  "pmgc-2024",
  "pmgc-2025",
  "pmgc-2026",
  "pmwc-2024",
  "pmwc-2025",
  "pmwc-2026",
];

describe("tournament statistics and catalogue integrity", () => {
  it("retains every required tournament edition route", () => {
    const ids = new Set(tournaments.map((tournament) => tournament.id));
    expect(requiredEditions.filter((id) => !ids.has(id))).toEqual([]);
  });

  it("gives every event a source and an explicit verification state", () => {
    for (const tournament of tournaments) {
      expect(tournament.sourceUrl, tournament.id).toMatch(/^https?:\/\//);
      expect(tournament.sourceLabel, tournament.id).toBeTruthy();
      expect(
        ["verified", "partially_verified", "pending_verification"],
        tournament.id,
      ).toContain(tournament.dataStatus);
    }
  });

  it("aggregates match totals using the event-specific scoring and tiebreak rules", () => {
    const matches: TournamentMatchRecord[] = [
      {
        id: "m1",
        matchNumber: 1,
        date: "2027-01-10",
        map: "Erangel",
        stage: "Finals",
        teamResults: [
          {
            teamName: "Team Alpha",
            placement: 1,
            wwcd: true,
            eliminations: 2,
            placementPoints: 5,
            totalPoints: 9,
          },
          {
            teamName: "Team Beta",
            placement: 2,
            wwcd: false,
            eliminations: 3,
            placementPoints: 3,
            totalPoints: 9,
          },
        ],
      },
      {
        id: "m2",
        matchNumber: 2,
        date: "2027-01-10",
        map: "Miramar",
        stage: "Finals",
        teamResults: [
          {
            teamName: "Team Alpha",
            placement: 2,
            wwcd: false,
            eliminations: 1,
            placementPoints: 3,
            totalPoints: 5,
          },
          {
            teamName: "Team Beta",
            placement: 1,
            wwcd: true,
            eliminations: 1,
            placementPoints: 5,
            totalPoints: 7,
          },
        ],
      },
    ];
    const standings = aggregateTournamentStandings(matches, {
      eliminationPointsPerFinish: 2,
      placementPointsByRank: { "1": 5, "2": 3 },
      tieBreakers: ["wins", "placementPoints", "eliminations"],
    });
    expect(standings).toEqual([
      {
        rank: 1,
        name: "Team Beta",
        points: 16,
        wins: 1,
        placementPoints: 8,
        eliminations: 4,
        matchesPlayed: 2,
      },
      {
        rank: 2,
        name: "Team Alpha",
        points: 14,
        wins: 1,
        placementPoints: 8,
        eliminations: 3,
        matchesPlayed: 2,
      },
    ]);
  });
});
