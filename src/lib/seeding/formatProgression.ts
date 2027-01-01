import type {
  AdvancedTeam,
  MatchResult,
  ProgressionRule,
  TieBreaker,
} from "./types";

export type FormatBand = {
  until: number;
  destination: string;
  tone: "advance" | "survival" | "eliminated";
};
export type FormatStage = {
  name: string;
  teams: number;
  matches: number;
  bands: FormatBand[];
};
const band = (
  until: number,
  destination: string,
  tone: FormatBand["tone"] = "advance",
): FormatBand => ({ until, destination, tone });
export const stageKey = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\s+(?:overall )?standings$/, "")
    .replace(/^the /, "");

// Only published, explicitly known overall-stage cutoffs. Do not infer other
// tournament formats or use a group's match count to advance an overall field.
const verifiedFormats: Record<string, FormatStage[]> = {
  "skyesports-championship-2026": [
    {
      name: "The Gauntlet",
      teams: 16,
      matches: 24,
      bands: [band(12, "The Conquest"), band(16, "The Vanguard", "survival")],
    },
    {
      name: "The Vanguard",
      teams: 16,
      matches: 12,
      bands: [band(4, "The Conquest"), band(16, "Final Survival", "survival")],
    },
    {
      name: "The Conquest",
      teams: 16,
      matches: 18,
      bands: [band(12, "Grand Finals"), band(16, "Final Survival", "survival")],
    },
    {
      name: "The Final Survival",
      teams: 16,
      matches: 6,
      bands: [band(4, "Grand Finals"), band(16, "Eliminated", "eliminated")],
    },
  ],
  "bgis-2026": [
    {
      name: "Quarter Finals",
      teams: 64,
      matches: 6,
      bands: [
        band(16, "Semi Finals"),
        band(40, "Wildcard", "survival"),
        band(64, "Eliminated", "eliminated"),
      ],
    },
    {
      name: "Wildcard",
      teams: 32,
      matches: 12,
      bands: [band(8, "Semi Finals"), band(32, "Eliminated", "eliminated")],
    },
    {
      name: "Semi Finals",
      teams: 24,
      matches: 16,
      bands: [band(8, "Grand Finals"), band(24, "Survival Stage", "survival")],
    },
    {
      name: "Survival Stage",
      teams: 16,
      matches: 12,
      bands: [band(8, "Grand Finals"), band(16, "Eliminated", "eliminated")],
    },
  ],
};
export function verifiedFormat(tournamentId: string): FormatStage[] {
  return verifiedFormats[tournamentId] ?? [];
}
export const BGMI_STAGE_TIES: TieBreaker[] = [
  { key: "wwcd_count", direction: "desc" },
  { key: "placement_points_total", direction: "desc" },
  { key: "eliminations_total", direction: "desc" },
  { key: "last_match_placement", direction: "asc" },
];
export function formatPreset(
  tournamentId: string,
  stages: { id: string; stage_name: string }[],
): Omit<ProgressionRule, "id">[] | null {
  // Ranking rules for the full Skyesports event are verified. For the older
  // BGIS stages the public bands are known but the admin must review tie rules
  // before enabling automatic qualification.
  if (tournamentId !== "skyesports-championship-2026") return null;
  const uniqueStage = (name: string) => {
    const matches = stages.filter(
      (s) => stageKey(s.stage_name) === stageKey(name),
    );
    return matches.length === 1 ? matches[0].id : null;
  };
  const rules: Omit<ProgressionRule, "id">[] = [];
  for (const stage of verifiedFormat(tournamentId)) {
    const from = uniqueStage(stage.name);
    if (!from) return null;
    let start = 1;
    for (const entry of stage.bands) {
      if (entry.tone !== "eliminated") {
        const to = uniqueStage(entry.destination);
        if (!to) return null;
        rules.push({
          from_stage_id: from,
          to_stage_id: to,
          advance_count: entry.until - start + 1,
          condition_type: "rank_range",
          rank_start: start,
          expected_teams: stage.teams,
          destination_teams: 16,
          matches_per_team: stage.matches,
          group_id: null,
          wildcard_count: null,
          tie_breakers: BGMI_STAGE_TIES,
          sources: null,
        });
      }
      start = entry.until + 1;
    }
  }
  return rules;
}
export function sameFormatRules(
  configured: Pick<
    ProgressionRule,
    | "from_stage_id"
    | "to_stage_id"
    | "condition_type"
    | "rank_start"
    | "advance_count"
    | "expected_teams"
    | "destination_teams"
    | "matches_per_team"
    | "tie_breakers"
  >[],
  expected: typeof configured,
): boolean {
  const key = (rule: (typeof configured)[number]) =>
    JSON.stringify([
      rule.from_stage_id,
      rule.to_stage_id,
      rule.condition_type,
      rule.rank_start,
      rule.advance_count,
      rule.expected_teams,
      rule.destination_teams,
      rule.matches_per_team,
      rule.tie_breakers?.map((tb) => [tb.key, tb.direction]),
    ]);
  return (
    JSON.stringify(configured.map(key).sort()) ===
    JSON.stringify(expected.map(key).sort())
  );
}
type RankInput = Pick<
  ProgressionRule,
  | "condition_type"
  | "from_stage_id"
  | "to_stage_id"
  | "advance_count"
  | "rank_start"
  | "expected_teams"
  | "destination_teams"
  | "matches_per_team"
  | "group_id"
  | "tie_breakers"
>;
const positive = (n: unknown): n is number =>
  typeof n === "number" && Number.isInteger(n) && n > 0;
// Rank intervals are measured against the same full source standings. Reject
// mixed or overlapping rules, inconsistent field sizes, and unknown ordering.
export function validateRankRanges(rules: RankInput[]): string[] {
  const errors: string[] = [];
  for (const rule of rules.filter((r) => r.condition_type === "rank_range")) {
    if (
      !positive(rule.rank_start) ||
      !positive(rule.expected_teams) ||
      !positive(rule.destination_teams) ||
      rule.advance_count > rule.destination_teams ||
      !positive(rule.matches_per_team) ||
      !positive(rule.advance_count) ||
      rule.rank_start + rule.advance_count - 1 > rule.expected_teams
    ) {
      errors.push(
        "Rank ranges require valid start, count, source and destination field sizes and matches per team.",
      );
      continue;
    }
    if (rule.group_id !== null && rule.group_id !== undefined)
      errors.push("Overall rank ranges cannot specify a group.");
    if (
      !rule.tie_breakers?.length ||
      rule.tie_breakers.some((tb) => tb.key === "total_points")
    )
      errors.push(
        "Choose explicit tie-breakers after total points for rank ranges.",
      );
    if (
      rules.some(
        (other) =>
          other !== rule &&
          other.condition_type === "rank_range" &&
          other.to_stage_id === rule.to_stage_id &&
          other.destination_teams !== rule.destination_teams,
      )
    )
      errors.push("Incoming rules must agree on destination field size.");
    if (
      rules.some(
        (other) =>
          other.condition_type === "rank_range" &&
          other.from_stage_id === rule.to_stage_id &&
          other.expected_teams !== rule.destination_teams,
      )
    )
      errors.push("Destination field size must match the next source field.");
    const siblings = rules.filter(
      (r) => r !== rule && r.from_stage_id === rule.from_stage_id,
    );
    if (siblings.some((r) => r.condition_type !== "rank_range"))
      errors.push(
        "Rank-range rules cannot be mixed with other advancement modes from the same stage.",
      );
    for (const other of siblings.filter(
      (r) => r.condition_type === "rank_range",
    )) {
      if (
        rule.expected_teams !== other.expected_teams ||
        rule.matches_per_team !== other.matches_per_team ||
        JSON.stringify(rule.tie_breakers) !== JSON.stringify(other.tie_breakers)
      )
        errors.push(
          "Rank ranges from one stage must use identical field size, match count and tie-breakers.",
        );
      if (
        positive(other.rank_start) &&
        positive(other.advance_count) &&
        rule.rank_start <= other.rank_start + other.advance_count - 1 &&
        other.rank_start <= rule.rank_start + rule.advance_count - 1
      )
        errors.push(
          "Rank ranges overlap; each team may qualify to only one destination.",
        );
    }
  }
  return [...new Set(errors)];
}
export function completedFieldError(
  rule: RankInput,
  results: MatchResult[],
  seedTeamIds: string[],
): string | null {
  if (
    rule.condition_type !== "rank_range" ||
    !positive(rule.expected_teams) ||
    !positive(rule.matches_per_team)
  )
    return "A verified rank-range rule is required.";
  const expected = new Set(seedTeamIds);
  if (
    expected.size !== rule.expected_teams ||
    expected.size !== seedTeamIds.length
  )
    return "Save the complete verified source-stage roster before advancing.";
  const matches = new Map<string, Set<string>>();
  const chronological = new Set<string>();
  const matchPlacements = new Map<string, Set<number>>();
  const matchTeams = new Map<string, Set<string>>();
  for (const row of results) {
    if (
      row.status !== "published" ||
      row.stage_id !== rule.from_stage_id ||
      !expected.has(row.team_id) ||
      !positive(row.placement) ||
      !Number.isFinite(row.total_points) ||
      !Number.isFinite(row.placement_points) ||
      !Number.isFinite(row.eliminations) ||
      !positive(row.match_number)
    )
      return "Published stage results contain an invalid or unexpected team or match.";
    const orderKey = JSON.stringify([
      row.team_id,
      row.match_date ?? "",
      row.match_number,
    ]);
    if (chronological.has(orderKey))
      return "A team has ambiguous chronological match ordering.";
    chronological.add(orderKey);
    const placements = matchPlacements.get(row.match_id) ?? new Set<number>();
    if (placements.has(row.placement))
      return "Duplicate placement within a published match.";
    placements.add(row.placement);
    matchPlacements.set(row.match_id, placements);
    const participants = matchTeams.get(row.match_id) ?? new Set<string>();
    participants.add(row.team_id);
    matchTeams.set(row.match_id, participants);
    const seen = matches.get(row.team_id) ?? new Set();
    if (seen.has(row.match_id)) return "A team has duplicated match results.";
    seen.add(row.match_id);
    matches.set(row.team_id, seen);
  }
  if (
    results.some((row) => row.group_id === null) &&
    results.every((row) => row.group_id === null) &&
    (matchTeams.size !== rule.matches_per_team ||
      [...matchTeams.values()].some((ids) => ids.size !== rule.expected_teams))
  )
    return "An overall match is missing teams or extra matches were published.";
  if (
    [...expected].some((id) => matches.get(id)?.size !== rule.matches_per_team)
  )
    return "Wait for every seeded team to have the full verified number of published matches.";
  return null;
}
export type ExistingSeed = {
  team_id: string;
  seed_number: number;
  group_id: string | null;
};
export function planDestinationSeeds(
  existing: ExistingSeed[],
  qualifiers: AdvancedTeam[],
  capacity?: number,
): ExistingSeed[] {
  const ids = new Set(existing.map((s) => s.team_id));
  const slots = new Set(existing.map((s) => s.seed_number));
  if (
    ids.size !== existing.length ||
    slots.size !== existing.length ||
    existing.some((s) => s.group_id !== null || !positive(s.seed_number))
  )
    throw Error(
      "Destination has conflicting or grouped seeds; reconcile manually.",
    );
  const incoming = new Set(qualifiers.map((t) => t.team_id));
  if (incoming.size !== qualifiers.length)
    throw Error("Duplicate destination qualifier.");
  const added: ExistingSeed[] = [];
  for (const team of qualifiers) {
    if (ids.has(team.team_id)) continue; // Preserve already-reviewed seed.
    let slot = 1;
    while (slots.has(slot)) slot++;
    slots.add(slot);
    ids.add(team.team_id);
    added.push({ team_id: team.team_id, seed_number: slot, group_id: null });
  }
  if (
    capacity !== undefined &&
    (ids.size > capacity || [...slots].some((slot) => slot > capacity))
  )
    throw Error("Destination stage would exceed its declared field.");
  return added;
}

// Verified organizer lineup; aliases are exact names, never fuzzy guesses.
// The four transfers are computed from Gauntlet ranks 13–16, not direct invites.
const skyInitial = {
  "The Gauntlet": [
    ["Team SouL", "iQOO SOUL"],
    ["Orangutan", "iQOO OG"],
    ["Genesis Esports", "Genesis"],
    ["Team Apex Gaming"],
    ["Nebula Esports"],
    ["Revenant XSpark"],
    ["Vasista Esports", "Vasista"],
    ["Epigrotive Gaming"],
    ["Welt Esports"],
    ["Team Tamilas", "iQOO TT"],
    ["Wyld Fangs"],
    ["Unsigned Esports"],
    ["Thunder Hawks"],
    ["8Bit", "IQOO8BIT"],
    ["K9 Esports"],
    ["Santa Esports", "Santa Esports Titans"],
  ],
  "The Vanguard": [
    ["Naqsh Esports"],
    ["Myth Official"],
    ["VR1 Esports"],
    ["Veltrik"],
    ["Rapid Chaos Esports"],
    ["Zero Ark Official"],
    ["Team Aryan"],
    ["Learn From Past"],
    ["Team Areeb"],
    ["Higgboson Esports", "Higg Boson"],
    ["GG Esports"],
    ["Crux Requiem"],
  ],
};
const exactName = (name: string) => name.trim().toLowerCase();
export const skyInitialNames = () => [
  ...new Set(Object.values(skyInitial).flat(2).map(exactName)),
];
export function resolveSkyInitialField(teams: { id: string; name: string }[]) {
  const missing: string[] = [];
  const seen = new Set<string>();
  const fields = Object.entries(skyInitial).map(([stage, groups]) => {
    const resolved: { id: string; name: string }[] = [];
    for (const aliases of groups) {
      const matches = teams.filter((team) =>
        aliases.map(exactName).includes(exactName(team.name)),
      );
      if (matches.length !== 1 || seen.has(matches[0]?.id)) {
        missing.push(
          aliases[0] +
            (matches.length > 1
              ? " (ambiguous IDs)"
              : " (missing or reused ID)"),
        );
        continue;
      }
      seen.add(matches[0].id);
      resolved.push(matches[0]);
    }
    return { stage, teams: resolved, expected: groups.length };
  });
  return { fields, missing };
}
