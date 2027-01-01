import type { ProgressionRule, ValidationError } from "./types";
import { validateRankRanges } from "./formatProgression";

export function requiredString(
  value: unknown,
  field: string,
): ValidationError | null {
  if (typeof value !== "string" || !value.trim()) {
    return { field, message: `${field} is required` };
  }
  return null;
}

export function positiveInteger(
  value: unknown,
  field: string,
): ValidationError | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { field, message: `${field} must be a number` };
  }
  if (!Number.isInteger(value) || value <= 0) {
    return { field, message: `${field} must be a positive integer` };
  }
  return null;
}

export function nonNegativeInteger(
  value: unknown,
  field: string,
): ValidationError | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { field, message: `${field} must be a number` };
  }
  if (!Number.isInteger(value) || value < 0) {
    return { field, message: `${field} must be a non-negative integer` };
  }
  return null;
}

export function validateAllocationMethod(
  value: unknown,
  field: string,
): ValidationError | null {
  const err = requiredString(value, field);
  if (err) return err;
  if (
    !["snake", "round_robin", "randomized", "fixed"].includes(value as string)
  ) {
    return { field, message: "Invalid allocation method" };
  }
  return null;
}

export function validateConditionType(
  value: unknown,
  field: string,
): ValidationError | null {
  const err = requiredString(value, field);
  if (err) return err;
  if (
    ![
      "top_n",
      "rank_range",
      "top_n_by_group",
      "top_n_by_group_plus_wildcards",
      "cross_group_wildcards",
      "manual",
    ].includes(value as string)
  ) {
    return { field, message: "Invalid condition type" };
  }
  return null;
}

export function validateTieBreaker(
  value: unknown,
  field: string,
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (value === null || value === undefined) {
    return errors;
  }
  if (!Array.isArray(value)) {
    errors.push({ field, message: `${field} must be an array` });
    return errors;
  }
  const validKeys = [
    "placement_points_total",
    "eliminations_total",
    "best_placement",
    "last_match_placement",
    "matches_played",
    "wwcd_count",
    "total_points",
  ];
  (value as unknown[]).forEach((tb, i) => {
    const prefix = `${field}[${i}]`;
    if (typeof tb !== "object" || tb === null) {
      errors.push({ field: prefix, message: "Tie-breaker must be an object" });
      return;
    }
    const o = tb as Record<string, unknown>;
    if (!validKeys.includes(o.key as string)) {
      errors.push({
        field: `${prefix}.key`,
        message: "Invalid tie-breaker key",
      });
    }
    if (o.direction !== "asc" && o.direction !== "desc") {
      errors.push({
        field: `${prefix}.direction`,
        message: 'direction must be "asc" or "desc"',
      });
    }
  });
  return errors;
}

export function validateSeedInputs(
  seeds: unknown[],
  stageIds: Set<string>,
  groupIds: Set<string>,
  teamIds: Set<string>,
): ValidationError[] {
  const errors: ValidationError[] = [];
  const seenSlots = new Set<string>();
  const seenTeamStage = new Set<string>();

  if (!Array.isArray(seeds)) {
    errors.push({ field: "seeds", message: "seeds must be an array" });
    return errors;
  }

  seeds.forEach((seed, index) => {
    const prefix = `seeds[${index}]`;
    const s = seed as Record<string, unknown>;

    const teamErr = requiredString(s.team_id, `${prefix}.team_id`);
    if (teamErr) {
      errors.push(teamErr);
    } else if (!teamIds.has(s.team_id as string)) {
      errors.push({
        field: `${prefix}.team_id`,
        message: "Team is not part of this tournament",
      });
    } else {
      const teamStageKey = `${s.team_id}|${s.stage_id ?? ""}`;
      if (seenTeamStage.has(teamStageKey)) {
        errors.push({
          field: `${prefix}.team_id`,
          message: "Team already has a seed in this stage",
        });
      }
      seenTeamStage.add(teamStageKey);
    }

    if (s.stage_id != null && typeof s.stage_id !== "string") {
      errors.push({
        field: `${prefix}.stage_id`,
        message: "stage_id must be a string",
      });
    } else if (s.stage_id && !stageIds.has(s.stage_id)) {
      errors.push({
        field: `${prefix}.stage_id`,
        message: "Stage does not belong to this tournament",
      });
    }

    if (s.group_id != null && typeof s.group_id !== "string") {
      errors.push({
        field: `${prefix}.group_id`,
        message: "group_id must be a string",
      });
    } else if (s.group_id && !groupIds.has(s.group_id)) {
      errors.push({
        field: `${prefix}.group_id`,
        message: "Group does not belong to this tournament",
      });
    }

    const seedErr = positiveInteger(s.seed_number, `${prefix}.seed_number`);
    if (seedErr) {
      errors.push(seedErr);
    } else {
      const slotKey = `${s.stage_id ?? ""}|${s.group_id ?? ""}|${s.seed_number}`;
      if (seenSlots.has(slotKey)) {
        errors.push({
          field: `${prefix}.seed_number`,
          message: "Duplicate seed number for this stage and group",
        });
      }
      seenSlots.add(slotKey);
    }
  });

  return errors;
}

export function validateRuleInputs(
  rules: unknown[],
  stageIds: Set<string>,
  groupIds: Set<string>,
): ValidationError[] {
  const errors: ValidationError[] = [];
  const seen = new Set<string>();

  if (!Array.isArray(rules)) {
    errors.push({ field: "rules", message: "rules must be an array" });
    return errors;
  }

  rules.forEach((rule, index) => {
    const prefix = `rules[${index}]`;
    const r = rule as Record<string, unknown>;

    const fromErr = requiredString(r.from_stage_id, `${prefix}.from_stage_id`);
    if (fromErr) errors.push(fromErr);
    else if (r.from_stage_id && !stageIds.has(r.from_stage_id as string)) {
      errors.push({
        field: `${prefix}.from_stage_id`,
        message: "Stage does not belong to this tournament",
      });
    }

    const toErr = requiredString(r.to_stage_id, `${prefix}.to_stage_id`);
    if (toErr) errors.push(toErr);
    else if (r.to_stage_id && !stageIds.has(r.to_stage_id as string)) {
      errors.push({
        field: `${prefix}.to_stage_id`,
        message: "Stage does not belong to this tournament",
      });
    }

    if (r.from_stage_id === r.to_stage_id) {
      errors.push({
        field: `${prefix}.to_stage_id`,
        message: "From and to stages must differ",
      });
    }

    const countErr = positiveInteger(
      r.advance_count,
      `${prefix}.advance_count`,
    );
    if (countErr) errors.push(countErr);

    const conditionErr = validateConditionType(
      r.condition_type,
      `${prefix}.condition_type`,
    );
    if (conditionErr) errors.push(conditionErr);

    const condition = r.condition_type;
    if (
      condition === "top_n_by_group" &&
      (!r.group_id || !groupIds.has(r.group_id as string))
    ) {
      errors.push({
        field: `${prefix}.group_id`,
        message: "Group is required for top_n_by_group",
      });
    }
    if (
      condition === "top_n_by_group_plus_wildcards" &&
      (!r.group_id || !groupIds.has(r.group_id as string))
    ) {
      errors.push({
        field: `${prefix}.group_id`,
        message: "Group is required for top_n_by_group_plus_wildcards",
      });
    }
    if (
      condition === "top_n_by_group_plus_wildcards" &&
      r.wildcard_count != null &&
      (typeof r.wildcard_count !== "number" ||
        !Number.isInteger(r.wildcard_count) ||
        r.wildcard_count < 0)
    ) {
      errors.push({
        field: `${prefix}.wildcard_count`,
        message: "wildcard_count must be a non-negative integer",
      });
    }

    const tbErr = validateTieBreaker(r.tie_breakers, `${prefix}.tie_breakers`);
    tbErr.forEach((e) =>
      errors.push({ field: `${prefix}.${e.field}`, message: e.message }),
    );

    const key = `${r.from_stage_id}|${r.to_stage_id}|${r.group_id ?? ""}`;
    if (seen.has(key)) {
      errors.push({
        field: prefix,
        message: "Duplicate progression rule for this stage pair and group",
      });
    }
    seen.add(key);
  });

  errors.push(
    ...validateRankRanges(rules as ProgressionRule[]).map((message) => ({
      field: "rules",
      message,
    })),
  );
  return errors;
}

export function validateReseedMethod(
  value: unknown,
  field: string,
): ValidationError | null {
  const err = requiredString(value, field);
  if (err) return err;
  if (!["by_rank", "by_seed", "randomized", "keep"].includes(value as string)) {
    return { field, message: "Invalid reseed method" };
  }
  return null;
}

export function validateProgressionRule(
  rule: ProgressionRule,
): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!rule.from_stage_id)
    errors.push({
      field: "from_stage_id",
      message: "from_stage_id is required",
    });
  if (!rule.to_stage_id)
    errors.push({ field: "to_stage_id", message: "to_stage_id is required" });
  if (rule.from_stage_id === rule.to_stage_id) {
    errors.push({
      field: "to_stage_id",
      message: "From and to stages must differ",
    });
  }
  const countErr = positiveInteger(rule.advance_count, "advance_count");
  if (countErr) errors.push(countErr);
  const condErr = validateConditionType(rule.condition_type, "condition_type");
  if (condErr) errors.push(condErr);
  errors.push(
    ...validateRankRanges([rule]).map((message) => ({
      field: "rank_range",
      message,
    })),
  );
  const tbErr = validateTieBreaker(rule.tie_breakers, "tie_breakers");
  tbErr.forEach((e) => errors.push(e));
  return errors;
}

export function validateAllocationInput({
  teams,
  groups,
  method,
}: {
  teams: { id: string }[];
  groups: { id: string }[];
  method: string;
}): ValidationError[] {
  const errors: ValidationError[] = [];
  if (!Array.isArray(teams) || teams.length === 0) {
    errors.push({ field: "teams", message: "teams must be a non-empty array" });
  }
  if (!Array.isArray(groups) || groups.length === 0) {
    errors.push({
      field: "groups",
      message: "groups must be a non-empty array",
    });
  }
  const methodErr = validateAllocationMethod(method, "method");
  if (methodErr) errors.push(methodErr);
  return errors;
}
