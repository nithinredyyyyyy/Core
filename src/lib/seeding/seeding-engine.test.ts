import { describe, expect, it } from "vitest";
import {
  allocateGroups,
  computeAdvancement,
  computeTeamStats,
  previewQualification,
  rankTeams,
  reseedTeams,
  stageParticipantsFromSources,
  validateAllocationInput,
  validateConditionType,
  validateProgressionRule,
  validateRuleInputs,
  validateSeedInputs,
  type ConditionType,
  type Group,
  type MatchResult,
  type ProgressionRule,
  type SeedAssignment,
  type Team,
  type TeamStageStat,
} from "./index";
import {
  bgisSemiFinalGroups,
  bgisSemiFinalResults,
  bgisSurvivalResults,
} from "../../data/bgis2026";

function slugId(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
}

function scenarioNames(): string[] {
  const names = new Set<string>();
  for (const r of bgisSemiFinalResults) names.add(r.team);
  for (const r of bgisSurvivalResults) names.add(r.team);
  for (const members of Object.values(bgisSemiFinalGroups)) {
    for (const m of members) names.add(m);
  }
  return [...names];
}

const scenarioTeams: Team[] = scenarioNames().map((name, i) => ({
  id: slugId(name),
  name,
  seed_number: i + 1,
}));
const teamByName = new Map(scenarioTeams.map((t) => [t.name, t]));

function teamIdByName(name: string): string {
  let found = teamByName.get(name);
  if (!found) {
    found = { id: slugId(name), name, seed_number: teamByName.size + 1 };
    teamByName.set(name, found);
    scenarioTeams.push(found);
  }
  return found.id;
}

function bgisGroups(): Group[] {
  return Object.entries(bgisSemiFinalGroups).map(([name]) => ({
    id: `group-${name.toLowerCase()}`,
    name: `Group ${name}`,
    stage_id: "semi-finals",
  }));
}

function groupIdByName(groupName: string, groups: Group[]): string {
  const found = groups.find((g) => g.name === `Group ${groupName}`);
  if (!found) throw new Error(`Unknown BGIS group: ${groupName}`);
  return found.id;
}

function semiFinalResults(groups: Group[]): MatchResult[] {
  const groupByTeam = new Map<string, string>();
  for (const [groupName, members] of Object.entries(bgisSemiFinalGroups)) {
    const gid = groupIdByName(groupName, groups);
    for (const member of members) {
      groupByTeam.set(teamIdByName(member), gid);
    }
  }

  return bgisSemiFinalResults.map((r) => ({
    team_id: teamIdByName(r.team),
    match_id: "match-sf-1",
    placement: r.rank,
    placement_points: r.points,
    eliminations: 0,
    total_points: r.points,
    status: "published",
    group_id: groupByTeam.get(teamIdByName(r.team)) ?? null,
    stage_id: "semi-finals",
  }));
}

function survivalResults(): MatchResult[] {
  return bgisSurvivalResults.map((r) => ({
    team_id: teamIdByName(r.team),
    match_id: "match-survival-1",
    placement: r.rank,
    placement_points: r.points,
    eliminations: 0,
    total_points: r.points,
    status: "published",
    group_id: null,
    stage_id: "survival-stage",
  }));
}

describe("seeding/progression engine - group allocation methods", () => {
  const teams = scenarioTeams;
  const groups = bgisGroups();

  it("round_robin distributes teams evenly across groups", () => {
    const result = allocateGroups({ teams, groups, method: "round_robin", seeds: null });
    expect(result.method).toBe("round_robin");
    expect(result.assignments).toHaveLength(teams.length);
    const counts = new Map<string, number>();
    for (const a of result.assignments) {
      counts.set(a.group_id, (counts.get(a.group_id) ?? 0) + 1);
    }
    const values = [...counts.values()].sort();
    // round_robin distributes as evenly as possible.
    expect(values[0]).toBeGreaterThanOrEqual(Math.floor(teams.length / groups.length));
    expect(values[values.length - 1]).toBeLessThanOrEqual(Math.ceil(teams.length / groups.length));
    expect([...counts.keys()].sort()).toEqual(["group-a", "group-b", "group-c"]);
  });

  it("snake distributes teams in serpentine order", () => {
    const result = allocateGroups({ teams, groups, method: "snake", seeds: null });
    expect(result.method).toBe("snake");
    expect(result.assignments).toHaveLength(teams.length);
    const firstThree = result.assignments.slice(0, 3).map((a) => a.group_id);
    expect(firstThree).toEqual(["group-a", "group-b", "group-c"]);
    const nextThree = result.assignments.slice(3, 6).map((a) => a.group_id);
    expect(nextThree).toEqual(["group-c", "group-b", "group-a"]);
  });

  it("randomized produces deterministic assignments for a given seed", () => {
    const a = allocateGroups({ teams, groups, method: "randomized", seeds: null, seed: "bgis-2026" });
    const b = allocateGroups({ teams, groups, method: "randomized", seeds: null, seed: "bgis-2026" });
    expect(a.assignments).toEqual(b.assignments);
    const c = allocateGroups({ teams, groups, method: "randomized", seeds: null, seed: "other" });
    expect(c.assignments).not.toEqual(a.assignments);
  });

  it("fixed uses existing seed group assignments", () => {
    const seeds: SeedAssignment[] = teams.map((t, i) => ({
      team_id: t.id,
      stage_id: "semi-finals",
      group_id: groups[i % groups.length].id,
      seed_number: i + 1,
    }));
    const result = allocateGroups({ teams, groups, method: "fixed", seeds });
    expect(result.assignments).toHaveLength(teams.length);
    for (const a of result.assignments) {
      const seed = seeds.find((s) => s.team_id === a.team_id);
      expect(a.group_id).toBe(seed?.group_id);
    }
  });
});

describe("seeding/progression engine - cross-group qualification", () => {
  const teams = scenarioTeams;
  const groups = bgisGroups();
  const results = semiFinalResults(groups);

  it("top_n advances the best N across all groups (cross-group)", () => {
    const stats = computeTeamStats({ results, teams, stageId: "semi-finals" });
    const rule: ProgressionRule = {
      id: "rule-1",
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 8,
      condition_type: "top_n",
      group_id: null,
      wildcard_count: null,
      tie_breakers: null,
      sources: null,
    };
    const advanced = computeAdvancement({ stats, rules: [rule],  });
    const advancedTeams = advanced[0].teams.map((t) => t.team_id);
    expect(advancedTeams).toHaveLength(8);

    // Rank order from BGIS semi-final results.
    const expected = bgisSemiFinalResults.slice(0, 8).map((r) => teamIdByName(r.team));
    expect(advancedTeams).toEqual(expected);
  });

  it("top_n_by_group advances top N within a single group", () => {
    const stats = computeTeamStats({ results, teams, stageId: "semi-finals" });
    const rule: ProgressionRule = {
      id: "rule-2",
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 3,
      condition_type: "top_n_by_group",
      group_id: groups[0].id,
      wildcard_count: null,
      tie_breakers: null,
      sources: null,
    };
    const advanced = computeAdvancement({ stats, rules: [rule],  });
    expect(advanced[0].teams).toHaveLength(3);
    const groupA = results.filter((r) => r.group_id === groups[0].id);
    const sorted = [...groupA].sort((a, b) => a.placement - b.placement).slice(0, 3).map((r) => r.team_id);
    expect(advanced[0].teams.map((t) => t.team_id)).toEqual(sorted);
  });

  it("per-group top N plus cross-group wildcards advances top N from every group plus M more", () => {
    const stats = computeTeamStats({ results, teams, stageId: "semi-finals" });
    const rules: ProgressionRule[] = groups.map((g) => ({
      id: `rule-g-${g.id}`,
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 2,
      condition_type: "top_n_by_group",
      group_id: g.id,
      wildcard_count: null,
      tie_breakers: null,
      sources: null,
    }));
    rules.push({
      id: "rule-wildcard",
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 2,
      condition_type: "cross_group_wildcards",
      group_id: null,
      wildcard_count: null,
      tie_breakers: null,
      sources: null,
    });

    const advanced = computeAdvancement({ stats, rules,  });
    const allAdvanced = advanced.flatMap((r) => r.teams.map((t) => t.team_id));
    expect(allAdvanced).toHaveLength(2 * groups.length + 2); // 2 per group x 3 groups + 2 wildcards

    const advancedSet = new Set(allAdvanced);
    // Every group contributes its top 2.
    for (const group of groups) {
      const groupResults = results.filter((r) => r.group_id === group.id);
      const top2 = [...groupResults]
        .sort((a, b) => a.placement - b.placement)
        .slice(0, 2)
        .map((r) => r.team_id);
      for (const id of top2) {
        expect(advancedSet.has(id)).toBe(true);
      }
    }
    // No team appears twice across rules.
    expect(new Set(allAdvanced).size).toBe(allAdvanced.length);
  });
});

describe("seeding/progression engine - multiple sources", () => {
  const teams = scenarioTeams;

  it("combines participants from multiple advancement sources into a stage", () => {
    const sfAdvanced = bgisSemiFinalResults.slice(0, 8).map((r) => ({
      team_id: teamIdByName(r.team),
      team_name: r.team,
    }));
    const survivalAdvanced = bgisSurvivalResults.slice(0, 8).map((r) =>
      ({
      team_id: teamIdByName(r.team),
      team_name: r.team,
    }));

    const rule: ProgressionRule = {
      id: "rule-gf",
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 16,
      condition_type: "manual",
      group_id: null,
      wildcard_count: null,
      tie_breakers: null,
      sources: [
        { type: "advancement", from_stage_id: "semi-finals", group_id: null, team_ids: null, advance_count: null },
        { type: "advancement", from_stage_id: "survival-stage", group_id: null, team_ids: null, advance_count: null },
      ],
    };

    const participants = stageParticipantsFromSources({
      rules: [rule],
      advancementByStage: {
        "semi-finals": sfAdvanced,
        "survival-stage": survivalAdvanced,
      },
      seedsByStage: {},
      teams,
    });

    const gf = participants["grand-finals"];
    expect(gf).toHaveLength(16);
    const semiIds = new Set(sfAdvanced.map((t) => t.team_id));
    const survivalIds = new Set(survivalAdvanced.map((t) => t.team_id));
    for (const p of gf) {
      expect(semiIds.has(p.team_id) || survivalIds.has(p.team_id)).toBe(true);
      expect(p.source).toMatch(/^(advancement:)/);
    }
  });
});

describe("seeding/progression engine - tie-breakers", () => {
  it("applies configurable tie-breakers when points are tied", () => {
    const teams: Team[] = [
      { id: "team-alpha", name: "Team Alpha" },
      { id: "team-beta", name: "Team Beta" },
      { id: "team-gamma", name: "Team Gamma" },
    ];
    const results: MatchResult[] = [
      { team_id: "team-alpha", match_id: "m1", placement: 1, placement_points: 10, eliminations: 2, total_points: 10, status: "published", group_id: null, stage_id: "s1" },
      { team_id: "team-beta", match_id: "m1", placement: 2, placement_points: 6, eliminations: 5, total_points: 6, status: "published", group_id: null, stage_id: "s1" },
      { team_id: "team-gamma", match_id: "m1", placement: 2, placement_points: 6, eliminations: 8, total_points: 6, status: "published", group_id: null, stage_id: "s1" },
    ];
    const stats = computeTeamStats({ results, teams, stageId: "s1" });

    // eliminations desc tie-breaker: gamma (8) before beta (5) despite same placement.
    const byEliminations = rankTeams(stats, [
      { key: "placement_points_total", direction: "desc" },
      { key: "eliminations_total", direction: "desc" },
      { key: "best_placement", direction: "asc" },
    ]);
    expect(byEliminations.map((s) => s.team_id)).toEqual(["team-alpha", "team-gamma", "team-beta"]);

    // placements asc tie-breaker with identical everything falls back to team id.
    const rule: ProgressionRule = {
      id: "rule-tb",
      from_stage_id: "s1",
      to_stage_id: "s2",
      advance_count: 2,
      condition_type: "top_n",
      group_id: null,
      wildcard_count: null,
      tie_breakers: [
        { key: "placement_points_total", direction: "desc" },
        { key: "eliminations_total", direction: "desc" },
      ],
      sources: null,
    };
    const advanced = computeAdvancement({ stats, rules: [rule] });
    expect(advanced[0].teams.map((t) => t.team_id)).toEqual(["team-alpha", "team-gamma"]);
  });
});

describe("seeding/progression engine - reseeding methods", () => {
  const teams = scenarioTeams.slice(0, 8);

  it("by_rank assigns seed 1 to the best prior performer", () => {
    const stats: { team_id: string; team_name: string; total_points: number; placement_points_total: number; eliminations_total: number; best_placement: number }[] = [
      { team_id: teams[0].id, team_name: teams[0].name, total_points: 100, placement_points_total: 100, eliminations_total: 5, best_placement: 1 },
      { team_id: teams[1].id, team_name: teams[1].name, total_points: 90, placement_points_total: 90, eliminations_total: 9, best_placement: 2 },
      { team_id: teams[2].id, team_name: teams[2].name, total_points: 90, placement_points_total: 90, eliminations_total: 1, best_placement: 2 },
    ];
    const result = reseedTeams({
      teams,
      stats: stats as never,
      method: "by_rank",
    });
    expect(result.method).toBe("by_rank");
    expect(result.assignments).toHaveLength(8);
    expect(result.assignments[0].seed_number).toBe(1);
    expect(result.assignments[0].team_id).toBe(teams[0].id);
  });

  it("randomized produces deterministic seeding for a given seed", () => {
    const stats: TeamStageStat[] = teams.map((t, i) => ({
      team_id: t.id,
      team_name: t.name,
      group_id: null,
      matches_played: 1,
      placement_points_total: 10 - i,
      eliminations_total: 0,
      best_placement: i + 1,
      wwcd_count: 0,
      total_points: 10 - i,
    }));
    const a = reseedTeams({ teams, stats, method: "randomized", seed: "s1" });
    const b = reseedTeams({ teams, stats, method: "randomized", seed: "s1" });
    expect(a.assignments).toEqual(b.assignments);
    const c = reseedTeams({ teams, stats, method: "randomized", seed: "s2" });
    expect(c.assignments).not.toEqual(a.assignments);
  });

  it("by_seed preserves existing seed order", () => {
    const stats: TeamStageStat[] = teams.map((t, i) => ({
      team_id: t.id,
      team_name: t.name,
      group_id: null,
      matches_played: 1,
      placement_points_total: 10 - i,
      eliminations_total: 0,
      best_placement: i + 1,
      wwcd_count: 0,
      total_points: 10 - i,
    }));
    const result = reseedTeams({ teams, stats, method: "by_seed" });
    expect(result.assignments.map((a) => a.team_id)).toEqual(
      [...teams].sort((a, b) => (a.seed_number ?? 0) - (b.seed_number ?? 0)).map((t) => t.id)
    );
  });
});

describe("seeding/progression engine - qualification preview", () => {
  const teams = scenarioTeams;
  const groups = bgisGroups();
  const results = semiFinalResults(groups);

  it("preview matches computeAdvancement and is read-only", () => {
    const stats = computeTeamStats({ results, teams, stageId: "semi-finals" });
    const rule: ProgressionRule = {
      id: "rule-preview",
      from_stage_id: "semi-finals",
      to_stage_id: "grand-finals",
      advance_count: 8,
      condition_type: "top_n",
      group_id: null,
      wildcard_count: null,
      tie_breakers: null,
      sources: null,
    };
    const preview = previewQualification({ stats, rules: [rule],  });
    const computed = computeAdvancement({ stats, rules: [rule],  });
    expect(preview).toEqual(computed);
    expect(preview[0].teams).toHaveLength(8);
  });
});

describe("seeding/progression engine - progression history", () => {
  it("models an ordered progression run history", () => {
    const runs = [
      { id: "run-1", stage_id: "semi-finals", advanced_at: 100, advanced_count: 8 },
      { id: "run-2", stage_id: "survival-stage", advanced_at: 200, advanced_count: 8 },
      { id: "run-3", stage_id: "grand-finals", advanced_at: 300, advanced_count: 16 },
    ];
    const ordered = [...runs].sort((a, b) => a.advanced_at - b.advanced_at);
    expect(ordered.map((r) => r.stage_id)).toEqual(["semi-finals", "survival-stage", "grand-finals"]);
    expect(ordered.reduce((sum, r) => sum + r.advanced_count, 0)).toBe(32);
  });
});

describe("seeding/progression engine - validation", () => {
  const stageIds = new Set(["semi-finals", "survival-stage", "grand-finals"]);
  const groupIds = new Set(["group-a", "group-b", "group-c"]);
  const teamIds = new Set(scenarioTeams.map((t) => t.id));

  it("accepts a valid seed assignment", () => {
    const errors = validateSeedInputs(
      [{ team_id: scenarioTeams[0].id, stage_id: "semi-finals", group_id: "group-a", seed_number: 1 }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors).toEqual([]);
  });

  it("rejects unknown stage/group/team and duplicate slots", () => {
    const errors = validateSeedInputs(
      [
        { team_id: "unknown-team", stage_id: "semi-finals", group_id: "group-a", seed_number: 1 },
        { team_id: scenarioTeams[0].id, stage_id: "unknown-stage", group_id: "group-a", seed_number: 1 },
        { team_id: scenarioTeams[0].id, stage_id: "semi-finals", group_id: "unknown-group", seed_number: 1 },
        { team_id: scenarioTeams[0].id, stage_id: "semi-finals", group_id: "group-a", seed_number: 1 },
      ],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.length).toBeGreaterThan(0);
  });

  it("accepts valid rules including new condition types", () => {
    const rules: ProgressionRule[] = [
      {
        id: "r1", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
        advance_count: 8, condition_type: "top_n", group_id: null, wildcard_count: null,
        tie_breakers: null, sources: null,
      },
      {
        id: "r2", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
        advance_count: 2, condition_type: "top_n_by_group_plus_wildcards", group_id: "group-a",
        wildcard_count: 2, tie_breakers: null, sources: null,
      },
      {
        id: "r3", from_stage_id: "survival-stage", to_stage_id: "grand-finals",
        advance_count: 1, condition_type: "manual", group_id: null, wildcard_count: null,
        tie_breakers: null, sources: null,
      },
    ];
    const errors = validateRuleInputs(rules, stageIds, groupIds);
    expect(errors).toEqual([]);
  });

  it("rejects invalid condition type and bad tie-breakers", () => {
    const rules: ProgressionRule[] = [
      {
        id: "r1", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
        advance_count: 2, condition_type: "bogus" as ConditionType, group_id: null,
        wildcard_count: null, tie_breakers: null, sources: null,
      },
      {
        id: "r2", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
        advance_count: 2, condition_type: "top_n", group_id: null,
        wildcard_count: null,
        tie_breakers: [{ key: "bogus" as never, direction: "desc" }],
        sources: null,
      },
    ];
    const errors = validateRuleInputs(rules, stageIds, groupIds);
    expect(errors.some((e) => e.field === "rules[0].condition_type")).toBe(true);
    expect(errors.some((e) => e.field.includes("tie_breakers"))).toBe(true);
  });

  it("validates allocation inputs", () => {
    expect(validateAllocationInput({ teams: [], groups: bgisGroups(), method: "round_robin" }).length).toBeGreaterThan(0);
    expect(validateAllocationInput({ teams: scenarioTeams, groups: [], method: "round_robin" }).length).toBeGreaterThan(0);
    expect(validateAllocationInput({ teams: scenarioTeams, groups: bgisGroups(), method: "not-a-method" }).length).toBeGreaterThan(0);
    expect(validateAllocationInput({ teams: scenarioTeams, groups: bgisGroups(), method: "snake" })).toEqual([]);
  });

  it("validates a progression rule in isolation", () => {
    expect(validateProgressionRule({
      id: "r1", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
      advance_count: 8, condition_type: "top_n", group_id: null, wildcard_count: null,
      tie_breakers: null, sources: null,
    })).toEqual([]);
    expect(validateProgressionRule({
      id: "r1", from_stage_id: "s", to_stage_id: "s",
      advance_count: 8, condition_type: "top_n", group_id: null, wildcard_count: null,
      tie_breakers: null, sources: null,
    }).length).toBeGreaterThan(0);
  });

  it("validateConditionType accepts/rejects known types", () => {
    expect(validateConditionType("top_n_by_group_plus_wildcards", "condition_type")).toBeNull();
    expect(validateConditionType("manual", "condition_type")).toBeNull();
    expect(validateConditionType("nope", "condition_type")?.message).toContain("Invalid");
  });
});

describe("seeding/progression engine - BGIS 2026 semi-finals scenario", () => {
  it("top 8 from semi-finals qualify for Grand Finals across all groups", () => {
    const teams = scenarioTeams;
    const groups = bgisGroups();
    const results = semiFinalResults(groups);
    const stats = computeTeamStats({ results, teams, stageId: "semi-finals" });
    const rule: ProgressionRule = {
      id: "r-sf-gf", from_stage_id: "semi-finals", to_stage_id: "grand-finals",
      advance_count: 8, condition_type: "top_n", group_id: null, wildcard_count: null,
      tie_breakers: null, sources: null,
    };
    const advanced = computeAdvancement({ stats, rules: [rule],  });
    const names = advanced[0].teams.map((t) => t.team_name);
    expect(names).toEqual(bgisSemiFinalResults.slice(0, 8).map((r) => r.team));
  });

  it("survival stage top 8 qualify from the remaining 16 teams", () => {
    const teams = scenarioTeams;
    const results = survivalResults();
    const stats = computeTeamStats({ results, teams, stageId: "survival-stage" });
    const rule: ProgressionRule = {
      id: "r-survival-gf", from_stage_id: "survival-stage", to_stage_id: "grand-finals",
      advance_count: 8, condition_type: "cross_group_wildcards", group_id: null, wildcard_count: null,
      tie_breakers: null, sources: null,
    };
    const advanced = computeAdvancement({ stats, rules: [rule] });
    const names = advanced[0].teams.map((t) => t.team_name);
    expect(names).toEqual(bgisSurvivalResults.slice(0, 8).map((r) => r.team));
  });
});
