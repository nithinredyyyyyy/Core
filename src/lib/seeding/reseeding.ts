import type { ReseedResult, Team, TeamStageStat } from "./types";

export type ReseedMethod = "by_rank" | "by_seed" | "randomized" | "keep";

function shuffleDeterministic<T>(items: T[], seed: string): T[] {
  const arr = [...items];
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash * 31 + seed.charCodeAt(i)) | 0;
  }
  let state = hash < 0 ? -hash : hash;
  for (let i = arr.length - 1; i > 0; i--) {
    state = (state * 1103515245 + 12345) | 0;
    const j = Math.abs(state) % (i + 1);
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function reseedTeams({
  teams,
  stats,
  method,
  seed = "default",
}: {
  teams: Team[];
  stats: TeamStageStat[];
  method: ReseedMethod;
  seed?: string;
}): ReseedResult {
  let ordered: Team[];

  if (method === "by_rank") {
    const ranked = [...stats].sort((a, b) => {
      if (a.total_points !== b.total_points) return b.total_points - a.total_points;
      if (a.placement_points_total !== b.placement_points_total) return b.placement_points_total - a.placement_points_total;
      if (a.eliminations_total !== b.eliminations_total) return b.eliminations_total - a.eliminations_total;
      if (a.best_placement !== b.best_placement) return a.best_placement - b.best_placement;
      return a.team_id.localeCompare(b.team_id);
    });
    const rankedIds = new Set(ranked.map((s) => s.team_id));
    const rankedTeams = ranked.map((s) => {
      const team = teams.find((t) => t.id === s.team_id);
      return team ?? ({ id: s.team_id, name: s.team_name } as Team);
    });
    const unranked = [...teams]
      .filter((t) => !rankedIds.has(t.id))
      .sort((a, b) => a.name.localeCompare(b.name));
    ordered = [...rankedTeams, ...unranked];
  } else if (method === "randomized") {
    ordered = shuffleDeterministic([...teams], seed);
  } else {
    // by_seed / keep: preserve existing seed order.
    ordered = [...teams].sort((a, b) => (a.seed_number ?? 0) - (b.seed_number ?? 0) || a.name.localeCompare(b.name));
  }

  const assignments = ordered.map((team, i) => ({
    team_id: team.id,
    seed_number: i + 1,
  }));

  return { method, assignments };
}
