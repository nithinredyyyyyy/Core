import { expect, it } from "vitest";
import {
  computeTeamStats,
  previewQualification,
  rankTeams,
} from "./advancement";
import type { MatchResult, ProgressionRule } from "./types";
import { aggregateTournamentStandings } from "../../data/tournament-statistics";

const row = (
  team_id: string,
  placement: number,
  total_points: number,
  group_id = "red",
): MatchResult => ({
  team_id,
  placement,
  total_points,
  group_id,
  stage_id: "semi",
  match_id: "one",
  status: "published",
  placement_points: placement === 1 ? 5 : 0,
  eliminations: total_points - (placement === 1 ? 5 : 0),
});
const results = [
  row("A", 1, 9),
  row("B", 2, 10),
  row("C", 3, 9),
  row("D", 1, 12, "blue"),
  { ...row("E", 1, 99), status: "draft" },
  { ...row("F", 1, 88), stage_id: null },
  { ...row("G", 1, 77), stage_id: "other" },
];
const stats = computeTeamStats({ results, teams: [], stageId: "semi" });
const rule: ProgressionRule = {
  id: "direct",
  from_stage_id: "semi",
  to_stage_id: "final",
  advance_count: 1,
  group_id: "red",
  condition_type: "top_n_by_group",
  tie_breakers: [{ key: "wwcd_count", direction: "desc" }],
  wildcard_count: null,
  sources: null,
};

it("isolates published stage rows, counting wins and applying tie-breakers after points", () => {
  expect(rankTeams(stats, rule.tie_breakers!).map((r) => r.team_id)).toEqual([
    "D",
    "B",
    "A",
    "C",
  ]);
  expect(stats.find((r) => r.team_id === "A")).toMatchObject({
    wwcd_count: 1,
    matches_played: 1,
    total_points: 9,
  });
});
it("fills the named group quota before extra wildcards and excludes prior qualifiers", () => {
  const runs = previewQualification({
    stats,
    rules: [
      rule,
      {
        ...rule,
        id: "next",
        condition_type: "top_n_by_group_plus_wildcards",
        wildcard_count: 1,
      },
    ],
  });
  expect(runs.map((run) => run.teams.map((t) => t.team_id))).toEqual([
    ["B"],
    ["A", "D"],
  ]);
  expect(runs[1].pool.some((t) => t.team_id === "B")).toBe(false);
});
it("retains bonuses without adding them twice and uses published last-match placement for tied totals", () => {
  const matches = [1, 2].map((n) => ({
    id: String(n),
    matchNumber: n,
    date: "2026-01-01",
    map: "Map",
    stage: "Finals",
    teamResults: ["A", "B"].map((teamName, i) => ({
      teamName,
      placement: n === i + 1 ? 1 : 2,
      wwcd: n === i + 1,
      eliminations: 1,
      bonusPoints: 2,
      placementPoints: n === i + 1 ? 5 : 0,
      totalPoints: n === i + 1 ? 8 : 3,
    })),
  }));
  const totals = aggregateTournamentStandings(matches, {
    placementPointsByRank: { "1": 5 },
    eliminationPointsPerFinish: 1,
    tieBreakers: ["lastMatchHeadToHead"],
  });
  expect(totals[0]).toMatchObject({
    name: "B",
    wins: 1,
    points: 11,
    bonusPoints: 4,
    matchesPlayed: 2,
  });
});
