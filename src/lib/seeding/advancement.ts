import type {
  AdvanceResult,
  AdvancedTeam,
  MatchResult,
  ProgressionRule,
  Team,
  TeamStageStat,
} from "./types";

const DEFAULT_TIE_BREAKERS = [
  { key: "placement_points_total", direction: "desc" },
  { key: "eliminations_total", direction: "desc" },
  { key: "best_placement", direction: "asc" },
  { key: "matches_played", direction: "desc" },
];

export function computeTeamStats({
  results,
  teams,
  stageId,
}: {
  results: MatchResult[];
  teams: Team[];
  stageId: string;
}): TeamStageStat[] {
  const byTeam = new Map<string, TeamStageStat>();
  const nameById = new Map(teams.map((t) => [t.id, t.name]));

  for (const result of results) {
    if (result.status !== "published") continue;
    if (result.stage_id && result.stage_id !== stageId) continue;

    const existing = byTeam.get(result.team_id) || {
      team_id: result.team_id,
      team_name: nameById.get(result.team_id) ?? result.team_id,
      group_id: result.group_id ?? null,
      matches_played: 0,
      placement_points_total: 0,
      eliminations_total: 0,
      best_placement: Infinity,
      wwcd_count: 0,
      total_points: 0,
    };

    existing.matches_played += 1;
    existing.placement_points_total += result.placement_points;
    existing.eliminations_total += result.eliminations;
    existing.total_points += result.total_points;
    if (result.placement < existing.best_placement) {
      existing.best_placement = result.placement;
    }
    byTeam.set(result.team_id, existing);
  }

  return Array.from(byTeam.values()).map((s) => ({
    ...s,
    best_placement: s.best_placement === Infinity ? 0 : s.best_placement,
  }));
}

function compareStats(a: TeamStageStat, b: TeamStageStat, tieBreakers: { key: string; direction: string }[]): number {
  for (const tb of tieBreakers) {
    let av: number;
    let bv: number;
    switch (tb.key) {
      case "placement_points_total":
        av = a.placement_points_total;
        bv = b.placement_points_total;
        break;
      case "eliminations_total":
        av = a.eliminations_total;
        bv = b.eliminations_total;
        break;
      case "best_placement":
        av = a.best_placement;
        bv = b.best_placement;
        break;
      case "matches_played":
        av = a.matches_played;
        bv = b.matches_played;
        break;
      case "wwcd_count":
        av = a.wwcd_count;
        bv = b.wwcd_count;
        break;
      case "total_points":
        av = a.total_points;
        bv = b.total_points;
        break;
      default:
        av = 0;
        bv = 0;
    }
    if (av !== bv) {
      return tb.direction === "asc" ? av - bv : bv - av;
    }
  }
  return a.team_id.localeCompare(b.team_id);
}

export function rankTeams(
  stats: TeamStageStat[],
  tieBreakers: { key: string; direction: string }[] = DEFAULT_TIE_BREAKERS,
): TeamStageStat[] {
  return [...stats].sort((a, b) => compareStats(a, b, tieBreakers));
}

export function filterStatsByGroup(
  stats: TeamStageStat[],
  groupId: string | null,
): TeamStageStat[] {
  if (groupId === null) return stats;
  return stats.filter((s) => s.group_id === groupId);
}

export function computeAdvancement({
  stats,
  rules,
}: {
  stats: TeamStageStat[];
  rules: ProgressionRule[];
}): AdvanceResult[] {
  const results: AdvanceResult[] = [];
  const advancedTeamStage = new Set<string>(); // team_id + from_stage already advanced via another rule

  for (const rule of rules) {
    if (rule.condition_type === "manual") {
      results.push({
        rule_id: rule.id,
        from_stage: rule.from_stage_id,
        to_stage: rule.to_stage_id,
        group: rule.group_id,
        condition_type: rule.condition_type,
        teams: [],
        pool: [],
      });
      continue;
    }

    const tieBreakers = rule.tie_breakers ?? DEFAULT_TIE_BREAKERS;
    let pool: TeamStageStat[];

    if (rule.condition_type === "top_n") {
      pool = rankTeams(stats, tieBreakers);
    } else if (rule.condition_type === "cross_group_wildcards") {
      pool = rankTeams(stats, tieBreakers);
    } else if (rule.condition_type === "top_n_by_group") {
      pool = rankTeams(filterStatsByGroup(stats, rule.group_id), tieBreakers);
    } else if (rule.condition_type === "top_n_by_group_plus_wildcards") {
      // Top N per group, then top M wildcards from the remaining pool across
      // all groups. advance_count applies per group; wildcard_count is extra.
      const perGroup = rankTeams(filterStatsByGroup(stats, rule.group_id), tieBreakers);
      const direct = perGroup.slice(0, rule.advance_count);
      const directIds = new Set(direct.map((s) => s.team_id));
      const remainder = rankTeams(
        stats.filter((s) => !directIds.has(s.team_id)),
        tieBreakers,
      );
      const wildcardCount = rule.wildcard_count ?? 0;
      pool = [...direct, ...remainder.slice(0, wildcardCount)];
    } else {
      pool = rankTeams(stats, tieBreakers);
    }

    // Exclude teams already advanced from this from_stage via another rule,
    // then take the requested number from the remaining eligible pool.
    const previouslyAdvanced = new Set(
      Array.from(advancedTeamStage)
        .filter((k) => k.endsWith(`|${rule.from_stage_id}`))
        .map((k) => k.split("|")[0]),
    );
    const eligible = pool.filter((s) => !previouslyAdvanced.has(s.team_id));
    const selected = eligible.slice(0, rule.advance_count);

    for (const s of selected) {
      advancedTeamStage.add(`${s.team_id}|${rule.from_stage_id}`);
    }

    const teams: AdvancedTeam[] = selected.map((s, i) => ({
      team_id: s.team_id,
      team_name: s.team_name,
      rank: i + 1,
      points: s.total_points,
    }));

    const fullPool = rankTeams(stats, tieBreakers).map((s, i) => ({
      team_id: s.team_id,
      team_name: s.team_name,
      rank: i + 1,
      points: s.total_points,
      advanced: selected.some((sel) => sel.team_id === s.team_id),
    }));

    results.push({
      rule_id: rule.id,
      from_stage: rule.from_stage_id,
      to_stage: rule.to_stage_id,
      group: rule.group_id,
      condition_type: rule.condition_type,
      teams,
      pool: fullPool,
    });
  }

  return results;
}

export function previewQualification({
  stats,
  rules,
}: {
  stats: TeamStageStat[];
  rules: ProgressionRule[];
}): AdvanceResult[] {
  // Preview is a read-only recomputation; identical to computeAdvancement but
  // makes no side effects and never records advancements.
  return computeAdvancement({ stats, rules });
}

export function stageParticipantsFromSources({
  rules,
  advancementByStage,
  seedsByStage,
  teams,
}: {
  rules: ProgressionRule[];
  advancementByStage: Record<string, { team_id: string; team_name: string }[]>;
  seedsByStage: Record<string, { team_id: string; seed_number: number }[]>;
  teams: Team[];
}): Record<string, { team_id: string; team_name: string; source: string }[]> {
  const byId = new Map(teams.map((t) => [t.id, t]));
  const participants: Record<string, { team_id: string; team_name: string; source: string }[]> = {};

  for (const rule of rules) {
    const list: { team_id: string; team_name: string; source: string }[] = [];
    const sources = rule.sources ?? [];

    for (const source of sources) {
      if (source.type === "advancement" && source.from_stage_id) {
        const from = advancementByStage[source.from_stage_id] ?? [];
        const limit = source.advance_count ?? from.length;
        for (const entry of from.slice(0, limit)) {
          list.push({ team_id: entry.team_id, team_name: entry.team_name, source: `advancement:${source.from_stage_id}` });
        }
      } else if (source.type === "seeds" && source.from_stage_id) {
        const seedList = seedsByStage[source.from_stage_id] ?? [];
        const limit = source.advance_count ?? seedList.length;
        for (const entry of seedList.slice(0, limit)) {
          const team = byId.get(entry.team_id);
          list.push({ team_id: entry.team_id, team_name: team ? team.name : entry.team_id, source: `seeds:${source.from_stage_id}` });
        }
      } else if (source.type === "group" && source.from_stage_id) {
        // Resolved by caller supplying pre-filtered advancement; treat as advancement of that stage.
        const from = advancementByStage[source.from_stage_id] ?? [];
        const limit = source.advance_count ?? from.length;
        for (const entry of from.slice(0, limit)) {
          list.push({ team_id: entry.team_id, team_name: entry.team_name, source: `group:${source.from_stage_id}` });
        }
      } else if (source.type === "explicit" && source.team_ids) {
        const limit = source.advance_count ?? source.team_ids.length;
        for (const id of source.team_ids.slice(0, limit)) {
          const team = byId.get(id);
          list.push({ team_id: id, team_name: team ? team.name : id, source: "explicit" });
        }
      }
    }

    // Deduplicate by team_id, keeping first source occurrence.
    const seen = new Set<string>();
    const deduped = list.filter((e) => {
      if (seen.has(e.team_id)) return false;
      seen.add(e.team_id);
      return true;
    });

    participants[rule.to_stage_id] = [...(participants[rule.to_stage_id] ?? []), ...deduped];
  }

  return participants;
}
