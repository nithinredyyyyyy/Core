import type {
  AllocationMethod,
  AllocationResult,
  Group,
  SeedAssignment,
  Team,
} from "./types";

function orderedTeams(teams: Team[], seeds: SeedAssignment[] | null): Team[] {
  const byId = new Map(teams.map((t) => [t.id, t]));
  if (seeds && seeds.length > 0) {
    return [...seeds]
      .sort((a, b) => a.seed_number - b.seed_number || a.team_id.localeCompare(b.team_id))
      .map((s) => byId.get(s.team_id))
      .filter((t): t is Team => Boolean(t));
  }
  return [...teams].sort((a, b) => (a.seed_number ?? 0) - (b.seed_number ?? 0) || a.name.localeCompare(b.name));
}

function distributeRoundRobin(ordered: Team[], groups: Group[]): { team_id: string; group_id: string }[] {
  const assignments: { team_id: string; group_id: string }[] = [];
  if (groups.length === 0) return assignments;
  ordered.forEach((team, i) => {
    assignments.push({ team_id: team.id, group_id: groups[i % groups.length].id });
  });
  return assignments;
}

function distributeSnake(ordered: Team[], groups: Group[]): { team_id: string; group_id: string }[] {
  const assignments: { team_id: string; group_id: string }[] = [];
  if (groups.length === 0) return assignments;
  const g = groups.length;
  let forward = true;
  let groupIndex = 0;
  ordered.forEach((team, i) => {
    assignments.push({ team_id: team.id, group_id: groups[groupIndex].id });
    if ((i + 1) % g === 0) {
      forward = !forward;
      groupIndex = forward ? 0 : g - 1;
    } else {
      groupIndex = forward ? groupIndex + 1 : groupIndex - 1;
    }
  });
  return assignments;
}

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

export function allocateGroups({
  teams,
  groups,
  method,
  seeds,
  seed = "default",
}: {
  teams: Team[];
  groups: Group[];
  method: AllocationMethod;
  seeds: SeedAssignment[] | null;
  seed?: string;
}): AllocationResult {
  const ordered = orderedTeams(teams, seeds);
  let assignments: { team_id: string; group_id: string }[];

  if (method === "fixed") {
    const byTeam = new Map(seeds?.map((s) => [s.team_id, s.group_id]) ?? []);
    assignments = ordered.map((team) => ({
      team_id: team.id,
      group_id: byTeam.get(team.id) ?? groups[0]?.id ?? "",
    }));
  } else if (method === "randomized") {
    assignments = distributeRoundRobin(shuffleDeterministic(ordered, seed), groups);
  } else if (method === "snake") {
    assignments = distributeSnake(ordered, groups);
  } else {
    assignments = distributeRoundRobin(ordered, groups);
  }

  const groupMap = new Map<string, string[]>();
  groups.forEach((g) => groupMap.set(g.id, []));
  assignments.forEach((a) => {
    const list = groupMap.get(a.group_id);
    if (list) list.push(a.team_id);
  });

  return {
    method,
    assignments,
    groups: groups.map((g) => ({ group_id: g.id, team_ids: groupMap.get(g.id) ?? [] })),
  };
}
