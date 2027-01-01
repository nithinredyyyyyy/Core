import type { Env } from "./_utils";
import { errorResponse } from "./_utils";
import { validateRankRanges } from "../src/lib/seeding/formatProgression";
import type { ProgressionRule } from "../src/lib/seeding/types";

export interface ValidationError {
  field: string;
  message: string;
}

export interface ValidationResult {
  ok: boolean;
  errors: ValidationError[];
}

export function requiredString(value: unknown, field: string): ValidationError | null {
  if (typeof value !== "string" || !value.trim()) {
    return { field, message: `${field} is required` };
  }
  return null;
}

export function requiredNumber(value: unknown, field: string): ValidationError | null {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return { field, message: `${field} must be a number` };
  }
  return null;
}

export function positiveInteger(value: unknown, field: string): ValidationError | null {
  const numError = requiredNumber(value, field);
  if (numError) return numError;
  if (!Number.isInteger(value as number) || (value as number) <= 0) {
    return { field, message: `${field} must be a positive integer` };
  }
  return null;
}

export function nonNegativeInteger(value: unknown, field: string): ValidationError | null {
  const numError = requiredNumber(value, field);
  if (numError) return numError;
  if (!Number.isInteger(value as number) || (value as number) < 0) {
    return { field, message: `${field} must be a non-negative integer` };
  }
  return null;
}

export function idPattern(value: unknown, field: string): ValidationError | null {
  const err = requiredString(value, field);
  if (err) return err;
  if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value as string)) {
    return { field, message: `${field} must be a lowercase kebab-case id` };
  }
  return null;
}

export async function requireTournament(
  env: Env,
  tournamentId: string
): Promise<{ ok: true; tournament: Record<string, unknown> } | { ok: false; response: Response }> {
  const tournament = await env.DB.prepare(
    'SELECT * FROM tournaments WHERE id = ?'
  ).bind(tournamentId).first();

  if (!tournament) {
    return { ok: false, response: errorResponse('Tournament not found', 404) };
  }
  return { ok: true, tournament: tournament as Record<string, unknown> };
}

export async function requireStage(
  env: Env,
  tournamentId: string,
  stageId: string
): Promise<{ ok: true; stage: Record<string, unknown> } | { ok: false; response: Response }> {
  const stage = await env.DB.prepare(
    'SELECT * FROM tournament_stages WHERE id = ? AND tournament_id = ?'
  ).bind(stageId, tournamentId).first();

  if (!stage) {
    return { ok: false, response: errorResponse('Stage not found in this tournament', 404) };
  }
  return { ok: true, stage: stage as Record<string, unknown> };
}

export async function requireGroup(
  env: Env,
  tournamentId: string,
  groupId: string
): Promise<{ ok: true; group: Record<string, unknown> } | { ok: false; response: Response }> {
  const group = await env.DB.prepare(
    'SELECT * FROM tournament_groups WHERE id = ? AND tournament_id = ?'
  ).bind(groupId, tournamentId).first();

  if (!group) {
    return { ok: false, response: errorResponse('Group not found in this tournament', 404) };
  }
  return { ok: true, group: group as Record<string, unknown> };
}

export async function requireTeam(
  env: Env,
  teamId: string
): Promise<{ ok: true; team: Record<string, unknown> } | { ok: false; response: Response }> {
  const team = await env.DB.prepare(
    'SELECT * FROM teams WHERE id = ?'
  ).bind(teamId).first();

  if (!team) {
    return { ok: false, response: errorResponse(`Team not found: ${teamId}`, 404) };
  }
  return { ok: true, team: team as Record<string, unknown> };
}

export type ConditionType =
  | 'top_n'
  | 'top_n_by_group'
  | 'top_n_by_group_plus_wildcards'
  | 'cross_group_wildcards'
  | 'manual';

export type TieBreakerKey =
  | 'placement_points_total'
  | 'eliminations_total'
  | 'best_placement'
  | 'matches_played'
  | 'wwcd_count'
  | 'total_points';

export type TieBreakerInput = {
  key: TieBreakerKey;
  direction: 'asc' | 'desc';
};

export type SeedInput = {
  team_id: string;
  stage_id?: string | null;
  group_id?: string | null;
  seed_number: number;
};

export type StageSourceInput = {
  type: 'advancement' | 'seeds' | 'group' | 'explicit';
  from_stage_id?: string | null;
  group_id?: string | null;
  team_ids?: string[] | null;
  advance_count?: number | null;
};

export type ProgressionRuleInput = {
  from_stage_id: string;
  to_stage_id: string;
  advance_count: number;
  condition_type: ConditionType;
  group_id?: string | null;
  wildcard_count?: number | null;
  tie_breakers?: TieBreakerInput[] | null;
  sources?: StageSourceInput[] | null;
};

export function validateSeedInputs(
  seeds: unknown[],
  stageIds: Set<string>,
  groupIds: Set<string>,
  teamIds: Set<string>
): ValidationError[] {
  const errors: ValidationError[] = [];
  const seenSlots = new Set<string>();
  const seenTeamStage = new Set<string>();

  if (!Array.isArray(seeds)) {
    errors.push({ field: 'seeds', message: 'seeds must be an array' });
    return errors;
  }

  seeds.forEach((seed, index) => {
    const prefix = `seeds[${index}]`;
    if (!seed || typeof seed !== "object" || Array.isArray(seed)) {
      errors.push({ field: prefix, message: "Seed must be an object" });
      return;
    }
    const s = seed as Record<string, unknown>;

    const teamErr = requiredString(s.team_id, `${prefix}.team_id`);
    if (teamErr) {
      errors.push(teamErr);
    } else if (!teamIds.has(s.team_id as string)) {
      errors.push({ field: `${prefix}.team_id`, message: 'Team is not part of this tournament' });
    } else {
      const teamStageKey = `${s.team_id}|${s.stage_id ?? ''}`;
      if (seenTeamStage.has(teamStageKey)) {
        errors.push({ field: `${prefix}.team_id`, message: 'Team already has a seed in this stage' });
      }
      seenTeamStage.add(teamStageKey);
    }

    if (s.stage_id != null && typeof s.stage_id !== 'string') {
      errors.push({ field: `${prefix}.stage_id`, message: 'stage_id must be a string' });
    } else if (s.stage_id && !stageIds.has(s.stage_id)) {
      errors.push({ field: `${prefix}.stage_id`, message: 'Stage does not belong to this tournament' });
    }

    if (s.group_id != null && typeof s.group_id !== 'string') {
      errors.push({ field: `${prefix}.group_id`, message: 'group_id must be a string' });
    } else if (s.group_id && !groupIds.has(s.group_id)) {
      errors.push({ field: `${prefix}.group_id`, message: 'Group does not belong to this tournament' });
    }

    const seedErr = positiveInteger(s.seed_number, `${prefix}.seed_number`);
    if (seedErr) {
      errors.push(seedErr);
    } else {
      const slotKey = `${s.stage_id ?? ''}|${s.group_id ?? ''}|${s.seed_number}`;
      if (seenSlots.has(slotKey)) {
        errors.push({ field: `${prefix}.seed_number`, message: 'Duplicate seed number for this stage and group' });
      }
      seenSlots.add(slotKey);
    }
  });

  return errors;
}

export function validateRuleInputs(
  rules: unknown[],
  stageIds: Set<string>,
  groupIds: Set<string>
): ValidationError[] {
  const errors: ValidationError[] = [];
  const seen = new Set<string>();

  if (!Array.isArray(rules)) {
    errors.push({ field: 'rules', message: 'rules must be an array' });
    return errors;
  }

  rules.forEach((rule, index) => {
    const prefix = `rules[${index}]`;
    if (!rule || typeof rule !== "object" || Array.isArray(rule)) {
      errors.push({ field: prefix, message: "Rule must be an object" });
      return;
    }
    const r = rule as Record<string, unknown>;

    const fromErr = requiredString(r.from_stage_id, `${prefix}.from_stage_id`);
    if (fromErr) errors.push(fromErr);
    else if (r.from_stage_id && !stageIds.has(r.from_stage_id as string)) {
      errors.push({ field: `${prefix}.from_stage_id`, message: 'Stage does not belong to this tournament' });
    }

    const toErr = requiredString(r.to_stage_id, `${prefix}.to_stage_id`);
    if (toErr) errors.push(toErr);
    else if (r.to_stage_id && !stageIds.has(r.to_stage_id as string)) {
      errors.push({ field: `${prefix}.to_stage_id`, message: 'Stage does not belong to this tournament' });
    }

    if (r.from_stage_id === r.to_stage_id) {
      errors.push({ field: `${prefix}.to_stage_id`, message: 'From and to stages must differ' });
    }

    const countErr = positiveInteger(r.advance_count, `${prefix}.advance_count`);
    if (countErr) errors.push(countErr);

    const condition = r.condition_type;
    if (!['top_n', 'rank_range', 'top_n_by_group', 'top_n_by_group_plus_wildcards', 'cross_group_wildcards', 'manual'].includes(condition as string)) {
      errors.push({ field: `${prefix}.condition_type`, message: 'Invalid condition type' });
    }

    const groupRequired =
      condition === 'top_n_by_group' || condition === 'top_n_by_group_plus_wildcards';
    if (groupRequired && (!r.group_id || !groupIds.has(r.group_id as string))) {
      errors.push({ field: `${prefix}.group_id`, message: 'Group is required for ' + condition });
    }

    if (r.wildcard_count != null && (typeof r.wildcard_count !== 'number' || !Number.isInteger(r.wildcard_count) || r.wildcard_count < 0)) {
      errors.push({ field: `${prefix}.wildcard_count`, message: 'wildcard_count must be a non-negative integer' });
    }

    const tieBreakers = r.tie_breakers;
    if (tieBreakers != null && !Array.isArray(tieBreakers)) {
      errors.push({ field: `${prefix}.tie_breakers`, message: 'tie_breakers must be an array' });
    } else if (Array.isArray(tieBreakers)) {
      const validKeys = [
        'placement_points_total',
        'eliminations_total',
        'best_placement',
        'last_match_placement',
        'matches_played',
        'wwcd_count',
        'total_points',
      ];
      tieBreakers.forEach((tb, i) => {
        const tprefix = `${prefix}.tie_breakers[${i}]`;
        if (typeof tb !== 'object' || tb === null) {
          errors.push({ field: tprefix, message: 'Tie-breaker must be an object' });
          return;
        }
        const o = tb as Record<string, unknown>;
        if (!validKeys.includes(o.key as string)) {
          errors.push({ field: `${tprefix}.key`, message: 'Invalid tie-breaker key' });
        }
        if (o.direction !== 'asc' && o.direction !== 'desc') {
          errors.push({ field: `${tprefix}.direction`, message: 'direction must be "asc" or "desc"' });
        }
      });
    }

    // Validate sources
    const sources = r.sources;
    if (sources != null && !Array.isArray(sources)) {
      errors.push({ field: `${prefix}.sources`, message: 'sources must be an array' });
    } else if (Array.isArray(sources)) {
      sources.forEach((src, i) => {
        const sprefix = `${prefix}.sources[${i}]`;
        if (typeof src !== 'object' || src === null) {
          errors.push({ field: sprefix, message: 'Source must be an object' });
          return;
        }
        const o = src as Record<string, unknown>;
        if (!['advancement', 'seeds', 'group', 'explicit'].includes(o.type as string)) {
          errors.push({ field: `${sprefix}.type`, message: 'Invalid source type' });
        }
        if (o.type !== 'explicit' && !o.from_stage_id) {
          errors.push({ field: `${sprefix}.from_stage_id`, message: 'from_stage_id is required for this source type' });
        }
        if (o.type === 'group' && !o.group_id) {
          errors.push({ field: `${sprefix}.group_id`, message: 'group_id is required for group source type' });
        }
        if (o.type === 'explicit' && (!o.team_ids || !Array.isArray(o.team_ids))) {
          errors.push({ field: `${sprefix}.team_ids`, message: 'team_ids must be an array for explicit source type' });
        }
        if (o.advance_count != null && (typeof o.advance_count !== 'number' || !Number.isInteger(o.advance_count) || o.advance_count < 1)) {
          errors.push({ field: `${sprefix}.advance_count`, message: 'advance_count must be a positive integer' });
        }
      });
    }

    const key = `${r.from_stage_id}|${r.to_stage_id}|${r.group_id ?? ''}`;
    if (seen.has(key)) {
      errors.push({ field: prefix, message: 'Duplicate progression rule for this stage pair and group' });
    }
    seen.add(key);
  });

  if (!errors.length) errors.push(...validateRankRanges(rules as ProgressionRule[]).map(message => ({ field: "rules", message })));
  return errors;
}
