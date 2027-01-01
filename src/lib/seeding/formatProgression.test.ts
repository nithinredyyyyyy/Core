import { expect, it } from "vitest";
import {
  computeAdvancement,
  computeTeamStats,
  hasUnresolvedCutoff,
} from "./advancement";
import {
  BGMI_STAGE_TIES,
  completedFieldError,
  formatPreset,
  planDestinationSeeds,
  validateRankRanges,
  verifiedFormat,
} from "./formatProgression";
import type { MatchResult, ProgressionRule } from "./types";

const rule: ProgressionRule = {
  id: "bottom",
  from_stage_id: "source",
  to_stage_id: "lower",
  condition_type: "rank_range",
  advance_count: 2,
  rank_start: 3,
  expected_teams: 4,
  destination_teams: 4,
  matches_per_team: 1,
  group_id: null,
  wildcard_count: null,
  tie_breakers: BGMI_STAGE_TIES,
  sources: null,
};
const teams = ["a", "b", "c", "d"];
const rows: MatchResult[] = teams.map((team_id, i) => ({
  team_id,
  placement: i + 1,
  placement_points: 4 - i,
  eliminations: 0,
  total_points: 4 - i,
  match_id: "m",
  match_number: 1,
  group_id: null,
  stage_id: "source",
  status: "published",
}));
it("rank ranges use original ranks regardless of destination order", () => {
  const stats = computeTeamStats({
    results: rows,
    teams: [],
    stageId: "source",
  });
  const top = { ...rule, id: "top", to_stage_id: "upper", rank_start: 1 };
  for (const order of [
    [rule, top],
    [top, rule],
  ]) {
    const result = computeAdvancement({ stats, rules: order });
    expect(
      result
        .find((r) => r.rule_id === "bottom")
        ?.teams.map((t) => [t.team_id, t.rank]),
    ).toEqual([
      ["c", 3],
      ["d", 4],
    ]);
    expect(
      result
        .find((r) => r.rule_id === "top")
        ?.teams.map((t) => [t.team_id, t.rank]),
    ).toEqual([
      ["a", 1],
      ["b", 2],
    ]);
  }
});
it("blocks overlap, unverified tie order, mismatched fields and incomplete or unseeded results", () => {
  expect(
    validateRankRanges([rule, { ...rule, id: "overlap", rank_start: 2 }]),
  ).not.toEqual([]);
  expect(validateRankRanges([{ ...rule, tie_breakers: null }])).not.toEqual([]);
  expect(
    validateRankRanges([
      rule,
      { ...rule, id: "other", rank_start: 1, expected_teams: 6 },
    ]),
  ).not.toEqual([]);
  expect(completedFieldError(rule, rows, teams)).toBeNull();
  expect(completedFieldError(rule, rows.slice(0, 3), teams)).not.toBeNull();
  expect(completedFieldError(rule, rows, teams.slice(0, 3))).not.toBeNull();
  expect(completedFieldError(rule, [...rows, rows[0]], teams)).not.toBeNull();
  expect(
    completedFieldError(
      rule,
      [...rows.slice(0, 3), { ...rows[3], team_id: "unseeded" }],
      teams,
    ),
  ).not.toBeNull();
});
it("uses most recent placement rather than best historical placement when tied", () => {
  const tied = [
    {
      ...rows[0],
      team_id: "b",
      placement: 2,
      total_points: 10,
      placement_points: 5,
      eliminations: 5,
    },
    {
      ...rows[0],
      team_id: "a",
      placement: 1,
      total_points: 10,
      placement_points: 5,
      eliminations: 5,
    },
  ];
  const stats = computeTeamStats({
    results: tied,
    teams: [],
    stageId: "source",
  });
  // Same win counts for this synthetic tie, only latest placement resolves it.
  stats.forEach((s) => {
    s.wwcd_count = 0;
  });
  const top = { ...rule, rank_start: 1, advance_count: 1, expected_teams: 2 };
  const result = computeAdvancement({ stats, rules: [top] })[0];
  expect(result.teams[0].team_id).toBe("a");
  expect(hasUnresolvedCutoff(result, stats, top)).toBe(false);
  stats.forEach((s) => {
    s.last_match_placement = 2;
  });
  expect(
    hasUnresolvedCutoff(
      computeAdvancement({ stats, rules: [top] })[0],
      stats,
      top,
    ),
  ).toBe(true);
});
it("retains direct invites and refuses conflicting or over-capacity seeds", () => {
  const seeds = [{ team_id: "invite", seed_number: 1, group_id: null }];
  const input = [{ team_id: "b", team_name: "B", rank: 3, points: 5 }];
  expect(planDestinationSeeds(seeds, input, 2)).toEqual([
    { team_id: "b", seed_number: 2, group_id: null },
  ]);
  expect(() => planDestinationSeeds(seeds, input, 1)).toThrow();
  expect(() => planDestinationSeeds(seeds, [...input, ...input], 3)).toThrow();
  expect(() => planDestinationSeeds([...seeds, ...seeds], input, 3)).toThrow();
});
it("never invents a format or an automatic preset for an unknown event", () => {
  expect(verifiedFormat("unknown")).toEqual([]);
  expect(formatPreset("unknown", [])).toBeNull();
  expect(formatPreset("skyesports-championship-2026", [])).toBeNull();
  expect(verifiedFormat("bgis-2026").length).toBe(4);
});

it("selects grouped qualifiers before cross-group wildcards even when the wildcard is stored first", () => {
  const stats = Array.from({ length: 64 }, (_, group) =>
    Array.from({ length: 16 }, (_, rank) => ({
      team_id: `g${group}-${rank}`,
      team_name: "Fixture",
      group_id: `g${group}`,
      matches_played: 6,
      wwcd_count: 0,
      placement_points_total: 0,
      eliminations_total: 0,
      best_placement: 1,
      total_points: 1000 - rank * 64 - group,
    })),
  ).flat();
  const direct: ProgressionRule[] = Array.from({ length: 64 }, (_, group) => ({
    id: `direct-${group}`,
    from_stage_id: "source",
    to_stage_id: "next",
    condition_type: "top_n_by_group",
    advance_count: 7,
    group_id: `g${group}`,
    wildcard_count: null,
    tie_breakers: null,
    sources: null,
  }));
  const wildcard: ProgressionRule = {
    ...direct[0],
    id: "wild",
    group_id: null,
    condition_type: "cross_group_wildcards",
    advance_count: 48,
  };
  const runs = computeAdvancement({ stats, rules: [wildcard, ...direct] });
  const qualifiers = runs
    .filter((run) => run.rule_id !== "wild")
    .flatMap((run) => run.teams);
  expect(qualifiers).toHaveLength(448);
  const extra = runs.find((run) => run.rule_id === "wild")!.teams;
  expect(extra).toHaveLength(48);
  expect(
    new Set([...qualifiers, ...extra].map((team) => team.team_id)).size,
  ).toBe(496);
  expect(extra.every((team) => Number(team.team_id.split("-")[1]) === 7)).toBe(
    true,
  );
  const missing = computeAdvancement({
    stats: stats.filter((team) => team.group_id !== "g63"),
    rules: [wildcard, ...direct],
  });
  expect(missing.find((run) => run.rule_id === "direct-63")?.teams).toEqual([]); // server requires every rule's full count
});
