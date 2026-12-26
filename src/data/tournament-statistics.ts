import type {
  TournamentMatchRecord,
  TournamentScoringRules,
  TournamentStanding,
} from "./tournament-types.ts";

export function aggregateTournamentStandings(
  matches: TournamentMatchRecord[],
  scoringRules: TournamentScoringRules,
): TournamentStanding[] {
  const totals = new Map<string, TournamentStanding>();
  for (const match of matches) {
    for (const row of match.teamResults) {
      const total = totals.get(row.teamName) ?? {
        rank: 0,
        name: row.teamName,
        points: 0,
        wins: 0,
        placementPoints: 0,
        eliminations: 0,
        matchesPlayed: 0,
      };
      total.points = (total.points ?? 0) + row.totalPoints;
      total.wins = (total.wins ?? 0) + Number(row.wwcd);
      total.placementPoints =
        (total.placementPoints ?? 0) + row.placementPoints;
      total.eliminations = (total.eliminations ?? 0) + row.eliminations;
      if (row.bonusPoints != null) {
        total.bonusPoints = (total.bonusPoints ?? 0) + row.bonusPoints;
      }
      total.matchesPlayed = (total.matchesPlayed ?? 0) + 1;
      totals.set(row.teamName, total);
    }
  }

  const tieBreakers = scoringRules.tieBreakers ?? [
    "wins",
    "placementPoints",
    "eliminations",
  ];
  const fields = {
    wins: "wins",
    placementPoints: "placementPoints",
    eliminations: "eliminations",
  } as const;
  const ordered = [...totals.values()].sort((left, right) => {
    const points = (right.points ?? 0) - (left.points ?? 0);
    if (points) return points;
    for (const field of tieBreakers) {
      if (field === "lastMatchHeadToHead") {
        const lastMatch = matches[matches.length - 1];
        if (lastMatch) {
          const leftResult = lastMatch.teamResults.find(
            (r) => r.teamName === left.name,
          );
          const rightResult = lastMatch.teamResults.find(
            (r) => r.teamName === right.name,
          );
          if (leftResult && rightResult) {
            const placementDelta = leftResult.placement - rightResult.placement;
            if (placementDelta) return placementDelta;
          }
        }
        continue;
      }
      const delta = (right[fields[field]] ?? 0) - (left[fields[field]] ?? 0);
      if (delta) return delta;
    }
    return left.name.localeCompare(right.name);
  });
  return ordered.map((row, index) => ({ ...row, rank: index + 1 }));
}

export function sameStandings(
  actual: TournamentStanding[],
  expected: TournamentStanding[],
): boolean {
  if (actual.length !== expected.length) return false;
  const byName = new Map(actual.map((row) => [row.name, row]));
  return expected.every((row) => {
    const match = byName.get(row.name);
    return (
      match?.rank === row.rank &&
      match.points === row.points &&
      match.wins === row.wins &&
      match.placementPoints === row.placementPoints &&
      match.eliminations === row.eliminations
    );
  });
}
