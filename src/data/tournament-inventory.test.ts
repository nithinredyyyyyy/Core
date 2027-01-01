import { describe, expect, it } from "vitest";
import {
  tournamentAwards,
  tournamentMatchCoverage,
  tournamentMatches,
  tournamentMatchStandings,
  tournamentParticipants,
  tournamentPlayerStats,
  tournamentPrizes,
  tournamentRosters,
  tournamentSchedules,
  tournamentStandings,
  tournamentNews,
  tournamentScoringRules,
  tournaments,
} from "../data.ts";
import { getSitemapPaths, sitemapRouteExists } from "../sitemap.ts";

const requiredEditionIds = [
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
  "bgms-2026", // BGMS Season 5 uses its established year-based ID.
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

const tournamentKeyedData = [
  tournamentAwards,
  tournamentMatchCoverage,
  tournamentMatches,
  tournamentMatchStandings,
  tournamentParticipants,
  tournamentPlayerStats,
  tournamentPrizes,
  tournamentRosters,
  tournamentSchedules,
  tournamentStandings,
  tournamentNews,
  tournamentScoringRules,
];

describe("tournament inventory integrity", () => {
  it("preserves every requested edition under a unique stable tournament ID", () => {
    const ids = tournaments.map(({ id }) => id);

    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual(expect.arrayContaining(requiredEditionIds));
    expect(requiredEditionIds).toHaveLength(31);
  });

  it("resolves every tournament detail route and sitemap entry", () => {
    const tournamentPaths = getSitemapPaths().filter((path) =>
      path.startsWith("/tournaments/"),
    );

    // Each tournament has a detail page and an analytics page
    expect(tournamentPaths).toHaveLength(tournaments.length * 2);
    for (const { id } of tournaments) {
      expect(sitemapRouteExists(`/tournaments/${id}`)).toBe(true);
      expect(sitemapRouteExists(`/tournaments/${id}/analytics`)).toBe(true);
    }
  });

  it("keeps every tournament-keyed data section attached to a known record", () => {
    const ids = new Set(tournaments.map(({ id }) => id));

    for (const section of tournamentKeyedData) {
      expect(Object.keys(section).filter((id) => !ids.has(id))).toEqual([]);
    }
  });

  it("lists the verified Skyesports Championship 2026 stage dates", () => {
    const tournament = tournaments.find(
      ({ id }) => id === "skyesports-championship-2026",
    );

    expect(tournament).toBeDefined();
    if (!tournament) return;
    expect(tournament?.startDate).toBe("2026-12-28");
    expect(tournament?.endDate).toBe("2027-01-14");
    const roster = tournamentParticipants[tournament.id];
    expect(
      roster.filter((team) => team.qualifier === "The Gauntlet"),
    ).toHaveLength(16);
    expect(
      roster
        .filter((team) => team.qualifier === "The Vanguard")
        .map((team) => team.name),
    ).toEqual([
      "NAQSH",
      "MYTH",
      "VR1",
      "VLTK",
      "GOSOLORC",
      "ZA",
      "AX",
      "LEFP",
      "TA",
      "GOSOLOHB",
      "GG",
      "CRQ",
      "IQOO OG",
      "IQOO8BIT",
      "REALME TAG",
      "SNT",
    ]);
    expect(tournament.teams).toBe(28);
    expect(tournament.matches).toBe(84);
    expect(tournamentSchedules[tournament.id]).toEqual([
      expect.objectContaining({
        stage: "The Gauntlet",
        startDate: "2026-12-28",
        endDate: "2026-12-30",
      }),
      expect.objectContaining({
        stage: "The Vanguard",
        startDate: "2027-01-02",
        endDate: "2027-01-03",
      }),
      expect.objectContaining({
        stage: "The Conquest",
        startDate: "2027-01-04",
        endDate: "2027-01-06",
      }),
      expect.objectContaining({
        stage: "The Final Survival",
        startDate: "2027-01-07",
      }),
      expect.objectContaining({
        stage: "The Grand Finale",
        startDate: "2027-01-11",
        endDate: "2027-01-14",
      }),
    ]);
  });
});
