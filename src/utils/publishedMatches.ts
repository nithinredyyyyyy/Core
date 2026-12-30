import type { TournamentStanding } from "../data";

export type PublishedMatch = {
  id: string;
  stage_id: string;
  stage_name: string;
  match_number: number;
  date: string;
  map: string;
  group_name?: string;
  teamResults: Array<{
    teamId: string;
    teamName: string;
    placement: number;
    wwcd: number;
    placementPoints: number;
    eliminations: number;
    bonusPoints: number;
    totalPoints: number;
  }>;
};

// Use the published score, including weighted kills and bonuses. No tie or
// champion is decided here. A stage points table is not an official finish.
export function stagePoints(matches: PublishedMatch[]): TournamentStanding[] {
  const totals = new Map<
    string,
    Required<Omit<TournamentStanding, "logoUrl">>
  >();
  for (const match of matches) {
    for (const r of match.teamResults) {
      const row = totals.get(r.teamId) ?? {
        rank: 0,
        name: r.teamName,
        matchesPlayed: 0,
        wins: 0,
        placementPoints: 0,
        eliminations: 0,
        bonusPoints: 0,
        points: 0,
      };
      row.matchesPlayed++;
      row.wins += Number(r.wwcd);
      row.placementPoints += r.placementPoints;
      row.eliminations += r.eliminations;
      row.bonusPoints += r.bonusPoints;
      row.points += r.totalPoints;
      totals.set(r.teamId, row);
    }
  }
  const rows = [...totals.values()].sort(
    (a, b) => b.points - a.points || a.name.localeCompare(b.name),
  );
  rows.forEach((row, i) => {
    row.rank =
      i && row.points === rows[i - 1].points ? rows[i - 1].rank : i + 1;
  });
  return rows;
}
