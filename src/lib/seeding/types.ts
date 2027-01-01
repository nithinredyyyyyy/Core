export interface Team {
  id: string;
  name: string;
  seed_number?: number;
}

export interface Group {
  id: string;
  name: string;
  stage_id: string | null;
}

export interface SeedAssignment {
  team_id: string;
  stage_id: string | null;
  group_id: string | null;
  seed_number: number;
}

export interface MatchResult {
  team_id: string;
  match_id: string;
  placement: number;
  placement_points: number;
  eliminations: number;
  total_points: number;
  status: string;
  group_id: string | null;
  stage_id: string | null;
  match_number?: number;
  match_date?: string;
}

export type AllocationMethod = "snake" | "round_robin" | "randomized" | "fixed";

export type ConditionType =
  | "top_n"
  | "rank_range"
  | "top_n_by_group"
  | "top_n_by_group_plus_wildcards"
  | "cross_group_wildcards"
  | "manual";

export type TieBreakerKey =
  | "placement_points_total"
  | "eliminations_total"
  | "best_placement"
  | "last_match_placement"
  | "matches_played"
  | "wwcd_count"
  | "total_points";

export interface TieBreaker {
  key: TieBreakerKey;
  direction: "asc" | "desc";
}

export interface StageSource {
  type: "advancement" | "seeds" | "group" | "explicit";
  from_stage_id: string | null;
  group_id: string | null;
  team_ids: string[] | null;
  advance_count: number | null;
}

export interface ProgressionRule {
  id: string;
  from_stage_id: string;
  to_stage_id: string;
  advance_count: number;
  rank_start?: number | null;
  expected_teams?: number | null;
  destination_teams?: number | null;
  matches_per_team?: number | null;
  condition_type: ConditionType;
  group_id: string | null;
  wildcard_count: number | null;
  tie_breakers: TieBreaker[] | null;
  sources: StageSource[] | null;
}

export interface TeamStageStat {
  team_id: string;
  team_name: string;
  group_id: string | null;
  matches_played: number;
  placement_points_total: number;
  eliminations_total: number;
  best_placement: number;
  last_match_placement?: number;
  wwcd_count: number;
  total_points: number;
}

export interface AdvancedTeam {
  team_id: string;
  team_name: string;
  rank: number;
  points: number;
}

export interface AdvanceResult {
  rule_id: string;
  from_stage: string;
  to_stage: string;
  group: string | null;
  condition_type: ConditionType;
  teams: AdvancedTeam[];
  pool: {
    team_id: string;
    team_name: string;
    rank: number;
    points: number;
    advanced: boolean;
  }[];
}

export interface AllocationResult {
  method: AllocationMethod;
  assignments: { team_id: string; group_id: string }[];
  groups: { group_id: string; team_ids: string[] }[];
}

export interface ReseedResult {
  method: string;
  assignments: { team_id: string; seed_number: number }[];
}

export interface ProgressionRun {
  id: string;
  tournament_id: string;
  stage_id: string;
  rule_id: string | null;
  advanced_at: number;
  advanced_count: number;
  created_by: string | null;
}

export interface ValidationError {
  field: string;
  message: string;
}

export interface EngineConfig {
  defaultTieBreakers: TieBreaker[];
}

export const DEFAULT_TIE_BREAKERS: TieBreaker[] = [
  { key: "placement_points_total", direction: "desc" },
  { key: "eliminations_total", direction: "desc" },
  { key: "best_placement", direction: "asc" },
  { key: "matches_played", direction: "desc" },
];
