// Stage qualification rules are explicit and scoped to the complete field.
// Never infer a cutoff from a generic "top N" label or a different tournament.
// Skyesports: championshipFormat in data/skyesports2026.ts.
// BGIS 2026: bgisStages in data/bgis2026.ts (overall stages only).
export type QualificationTone = "advance" | "survival" | "eliminated" | "tie";
type Band = {
  until: number;
  destination: string;
  tone: Exclude<QualificationTone, "tie">;
};
type Rule = { teams: number; matches: number; bands: Band[] };
type Standing = { rank: number; points?: number; matchesPlayed?: number };
export type QualificationMarker = {
  tone: QualificationTone;
  label: string;
};
export type PosterQualification = {
  caption: string;
  legend: QualificationMarker[];
  markers: QualificationMarker[];
};
const advance = (until: number, destination: string): Band => ({
  until,
  destination,
  tone: "advance",
});
const survival = (until: number, destination: string): Band => ({
  until,
  destination,
  tone: "survival",
});
const eliminated = (until: number): Band => ({
  until,
  destination: "Eliminated",
  tone: "eliminated",
});
const rules: Record<string, Record<string, Rule>> = {
  "skyesports-championship-2026": {
    "the gauntlet": {
      teams: 16,
      matches: 24,
      bands: [advance(12, "The Conquest"), survival(16, "The Vanguard")],
    },
    "the vanguard": {
      teams: 16,
      matches: 12,
      bands: [advance(4, "The Conquest"), survival(16, "Final Survival")],
    },
    "the conquest": {
      teams: 16,
      matches: 18,
      bands: [advance(12, "Grand Finals"), survival(16, "Final Survival")],
    },
    "the final survival": {
      teams: 16,
      matches: 6,
      bands: [advance(4, "Grand Finals"), eliminated(16)],
    },
  },
  "bgis-2026": {
    "quarter finals": {
      teams: 64,
      matches: 6,
      bands: [
        advance(16, "Semi Finals"),
        survival(40, "Wildcard"),
        eliminated(64),
      ],
    },
    wildcard: {
      teams: 32,
      matches: 12,
      bands: [advance(8, "Semi Finals"), eliminated(32)],
    },
    "semi finals": {
      teams: 24,
      matches: 16,
      bands: [advance(8, "Grand Finals"), survival(24, "Survival Stage")],
    },
    "survival stage": {
      teams: 16,
      matches: 12,
      bands: [advance(8, "Grand Finals"), eliminated(16)],
    },
  },
};
const canonicalStage = (value: string) =>
  value
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ")
    .replace(/\s+(?:overall )?standings$/, "");

export function posterQualification(
  tournamentId: string,
  stageLabel: string,
  rows: Standing[],
): PosterQualification | undefined {
  const rule = rules[tournamentId]?.[canonicalStage(stageLabel)];
  // A subgroup, partial field or overall tournament table cannot be used
  // to decide a stage-wide cutoff. Require the expected complete field.
  if (
    !rule ||
    rows.length !== rule.teams ||
    rows.some(
      (row, index) =>
        !Number.isFinite(row.rank) ||
        row.rank < 1 ||
        (index > 0 && row.rank < rows[index - 1].rank),
    )
  )
    return;
  let lower = 1;
  const legend: QualificationMarker[] = rule.bands.map(
    ({ until, destination, tone }) => {
      const label = `${lower}–${until} · ${destination}`;
      lower = until + 1;
      return { tone, label };
    },
  );
  const markers: QualificationMarker[] = rows.map((_, index) => {
    const band = rule.bands.find((band) => index + 1 <= band.until);
    return band
      ? { tone: band.tone, label: band.destination }
      : { tone: "tie" as const, label: "Pending" };
  });
  // A tie crossing a cutoff is not labelled as confirmed advancement,
  // even when a feed assigns different sequential ranks.
  let cutoffTie = false;
  for (const band of rule.bands.slice(0, -1)) {
    const left = rows[band.until - 1],
      right = rows[band.until];
    const same = (a: Standing, b: Standing) =>
      a.rank === b.rank ||
      (a.points !== undefined &&
        b.points !== undefined &&
        a.points === b.points);
    if (!same(left, right)) continue;
    cutoffTie = true;
    let start = band.until - 1,
      end = band.until;
    while (start > 0 && same(rows[start - 1], left)) start--;
    while (end + 1 < rows.length && same(rows[end + 1], right)) end++;
    for (let index = start; index <= end; index++) {
      markers[index] = { tone: "tie", label: "Cutoff tie · verify tie-break" };
    }
  }
  if (cutoffTie)
    legend.push({ tone: "tie", label: "Cutoff tie · verify tie-break" });
  const complete = rows.every(
    (row) => (row.matchesPlayed ?? 0) >= rule.matches,
  );
  return {
    caption: complete
      ? "Qualification criteria"
      : "Qualification zones · provisional",
    legend,
    markers,
  };
}
