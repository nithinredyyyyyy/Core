import { describe, expect, it } from "vitest";
import {
  validateSeedInputs,
  validateRuleInputs,
  positiveInteger,
  type SeedInput,
  type ProgressionRuleInput,
} from "../../../functions/validation";

const stageIds = new Set(["stage-a", "stage-b"]);
const groupIds = new Set(["group-1", "group-2"]);
const teamIds = new Set(["team-1", "team-2", "team-3"]);

const baseSeed: SeedInput = {
  team_id: "team-1",
  stage_id: "stage-a",
  group_id: "group-1",
  seed_number: 1,
};

const baseRule: ProgressionRuleInput = {
  from_stage_id: "stage-a",
  to_stage_id: "stage-b",
  advance_count: 2,
  condition_type: "top_n",
  group_id: null,
};

describe("tournament seed validation", () => {
  it("accepts a valid unique seed assignment", () => {
    const errors = validateSeedInputs([baseSeed], stageIds, groupIds, teamIds);
    expect(errors).toEqual([]);
  });

  it("rejects a missing team id", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed, team_id: "" }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.some((e) => e.field === "seeds[0].team_id")).toBe(true);
  });

  it("rejects a team not in the tournament", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed, team_id: "team-9" }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.some((e) => e.field === "seeds[0].team_id")).toBe(true);
  });

  it("rejects a team seeded twice in the same stage", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed }, { ...baseSeed, seed_number: 2 }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(
      errors.some((e) => e.field === "seeds[1].team_id")
    ).toBe(true);
  });

  it("rejects a duplicate seed number in the same stage and group", () => {
    const errors = validateSeedInputs(
      [
        baseSeed,
        { ...baseSeed, team_id: "team-2", seed_number: 1 },
      ],
      stageIds,
      groupIds,
      teamIds
    );
    expect(
      errors.some((e) => e.field === "seeds[1].seed_number")
    ).toBe(true);
  });

  it("rejects a non-positive seed number", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed, seed_number: 0 }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.some((e) => e.field === "seeds[0].seed_number")).toBe(true);
  });

  it("rejects an unknown stage", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed, stage_id: "stage-z" }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.some((e) => e.field === "seeds[0].stage_id")).toBe(true);
  });

  it("rejects an unknown group", () => {
    const errors = validateSeedInputs(
      [{ ...baseSeed, group_id: "group-z" }],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors.some((e) => e.field === "seeds[0].group_id")).toBe(true);
  });

  it("allows the same seed number in different groups", () => {
    const errors = validateSeedInputs(
      [
        baseSeed,
        { ...baseSeed, team_id: "team-2", group_id: "group-2", seed_number: 1 },
      ],
      stageIds,
      groupIds,
      teamIds
    );
    expect(errors).toEqual([]);
  });
});

describe("tournament progression rule validation", () => {
  it("accepts a valid top_n rule", () => {
    const errors = validateRuleInputs([baseRule], stageIds, groupIds);
    expect(errors).toEqual([]);
  });

  it("accepts a valid top_n_by_group rule with a group", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, condition_type: "top_n_by_group", group_id: "group-1" }],
      stageIds,
      groupIds
    );
    expect(errors).toEqual([]);
  });

  it("rejects identical from and to stages", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, to_stage_id: "stage-a" }],
      stageIds,
      groupIds
    );
    expect(errors.some((e) => e.field === "rules[0].to_stage_id")).toBe(true);
  });

  it("rejects top_n_by_group without a group", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, condition_type: "top_n_by_group", group_id: null }],
      stageIds,
      groupIds
    );
    expect(errors.some((e) => e.field === "rules[0].group_id")).toBe(true);
  });

  it("rejects an unknown group for top_n_by_group", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, condition_type: "top_n_by_group", group_id: "group-z" }],
      stageIds,
      groupIds
    );
    expect(errors.some((e) => e.field === "rules[0].group_id")).toBe(true);
  });

  it("rejects a non-positive advance count", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, advance_count: 0 }],
      stageIds,
      groupIds
    );
    expect(errors.some((e) => e.field === "rules[0].advance_count")).toBe(true);
  });

  it("rejects an invalid condition type", () => {
    const errors = validateRuleInputs(
      [{ ...baseRule, condition_type: "random" as any }],
      stageIds,
      groupIds
    );
    expect(
      errors.some((e) => e.field === "rules[0].condition_type")
    ).toBe(true);
  });

  it("rejects duplicate rules for the same stage pair and group", () => {
    const errors = validateRuleInputs([baseRule, baseRule], stageIds, groupIds);
    expect(errors.length).toBeGreaterThan(0);
  });
});

describe("positiveInteger helper", () => {
  it("accepts positive integers", () => {
    expect(positiveInteger(1, "n")).toBeNull();
    expect(positiveInteger(7, "n")).toBeNull();
  });

  it("rejects zero, negatives and non-integers", () => {
    expect(positiveInteger(0, "n")?.message).toContain("positive");
    expect(positiveInteger(-1, "n")?.message).toContain("positive");
    expect(positiveInteger(1.5, "n")?.message).toContain("positive");
    expect(positiveInteger("1", "n")?.message).toContain("number");
  });
});

it("reports invalid rows without losing the remaining import", () => {
  expect(validateSeedInputs([null, baseSeed], stageIds, groupIds, teamIds))
    .toEqual([{ field: "seeds[0]", message: "Seed must be an object" }]);
  expect(validateRuleInputs([baseRule, null], stageIds, groupIds))
    .toEqual([{ field: "rules[1]", message: "Rule must be an object" }]);
});
