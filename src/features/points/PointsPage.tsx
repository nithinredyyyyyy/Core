import { useState, type FormEvent } from "react";
import { Calculator, Download, CheckCircle2, CircleHelp } from "lucide-react";
import { tournaments, tournamentScoringRules } from "../../data";
import { PageHeader, Card } from "../ui";

type PointsResult = {
  team: string;
  placement: number;
  eliminations: number;
  placementPoints: number;
  eliminationPoints: number;
  total: number;
};

function formatTiebreaker(tb: string): string {
  switch (tb) {
    case "wins":
      return "Total WWCD count";
    case "placementPoints":
      return "Total placement points";
    case "eliminations":
      return "Total elimination points";
    case "lastMatchHeadToHead":
      return "Last match rank head-to-head";
    default:
      return tb;
  }
}

function groupPlacementPoints(
  placementPointsByRank: Record<string, number>,
): Array<{ label: string; points: number }> {
  const entries = Object.entries(placementPointsByRank).map(
    ([rank, points]) => ({
      rank: Number(rank),
      points,
    }),
  );
  entries.sort((a, b) => a.rank - b.rank);

  const groups: Array<{ label: string; points: number }> = [];
  let currentGroup: { start: number; end: number; points: number } | null = null;

  for (const entry of entries) {
    if (
      currentGroup &&
      currentGroup.points === entry.points &&
      currentGroup.end + 1 === entry.rank
    ) {
      currentGroup.end = entry.rank;
    } else {
      if (currentGroup) {
        groups.push({
          label:
            currentGroup.start === currentGroup.end
              ? `${ordinal(currentGroup.start)}`
              : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
          points: currentGroup.points,
        });
      }
      currentGroup = {
        start: entry.rank,
        end: entry.rank,
        points: entry.points,
      };
    }
  }
  if (currentGroup) {
    groups.push({
      label:
        currentGroup.start === currentGroup.end
          ? `${ordinal(currentGroup.start)}`
          : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
      points: currentGroup.points,
    });
  }
  return groups;
}

function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}

export function PointsPage() {
  const [tournamentId, setTournamentId] = useState(tournaments[0]?.id ?? "");
  const [placementValue, setPlacementValue] = useState("10");
  const [eliminationValue, setEliminationValue] = useState("1");
  const [source, setSource] = useState("");
  const [results, setResults] = useState<PointsResult[]>([]);
  const [errors, setErrors] = useState<string[]>([]);

  const rules = tournamentScoringRules[tournamentId];

  const loadSample = () => {
    setSource(
      tournaments
        .slice(0, 4)
        .map((team, index) => `${team.name},${index + 1},${10 - index * 2}`)
        .join("\n"),
    );
    setErrors([]);
    setResults([]);
  };

  const calculate = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const placementPointsByRank = rules?.placementPointsByRank;
    const elimValue =
      rules?.eliminationPointsPerFinish ?? Number(eliminationValue);
    const nextErrors: string[] = [];
    const nextResults: PointsResult[] = [];
    const seenTeams = new Set<string>();

    if (!rules) {
      if (
        !Number.isFinite(Number(placementValue)) ||
        Number(placementValue) < 0
      ) {
        nextErrors.push("Placement points must be a zero or positive number.");
      }
    }

    if (!Number.isFinite(elimValue) || elimValue < 0) {
      nextErrors.push("Elimination points must be a zero or positive number.");
    }

    source.split(/\r?\n/).forEach((line, index) => {
      if (!line.trim()) return;
      const fields = line.split(",").map((field) => field.trim());
      const rowNumber = index + 1;
      const placement = Number(fields[1]);
      const eliminations = Number(fields[2]);
      const team = fields[0] ?? "";
      if (
        fields.length !== 3 ||
        !team ||
        !/^\d+$/.test(fields[1] ?? "") ||
        !/^\d+$/.test(fields[2] ?? "") ||
        placement < 1 ||
        eliminations < 0
      ) {
        nextErrors.push(
          `Row ${rowNumber}: use Team,Placement,Eliminations with whole numbers.`,
        );
        return;
      }
      const key = team.toLowerCase();
      if (seenTeams.has(key)) {
        nextErrors.push(`Row ${rowNumber}: ${team} is listed more than once.`);
        return;
      }
      seenTeams.add(key);
      const placementPoints = placementPointsByRank
        ? Number(placementPointsByRank[String(placement)] ?? 0)
        : Math.max(0, 11 - placement) * Number(placementValue);
      const eliminationPoints = eliminations * elimValue;
      nextResults.push({
        team,
        placement,
        eliminations,
        placementPoints,
        eliminationPoints,
        total: placementPoints + eliminationPoints,
      });
    });

    setErrors(nextErrors);
    setResults(nextResults.sort((left, right) => right.total - left.total));
  };

  const exportCsv = () => {
    const csv = [
      "Rank,Team,Placement,Eliminations,Placement points,Elimination points,Total",
      ...results.map(
        (row, index) =>
          `${index + 1},"${row.team.replaceAll('"', '""')}",${row.placement},${row.eliminations},${row.placementPoints},${row.eliminationPoints},${row.total}`,
      ),
    ].join("\n");
    const url = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `${tournamentId || "tournament"}-points.csv`;
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="page-content points-page">
      <PageHeader
        eyebrow="LOCAL AUTOMATION"
        title="Points extractor"
        description="Paste match rows or enter them below. Totals are calculated locally in your browser."
      />
      <div className="points-layout">
        <Card className="points-input-card">
          <div className="card-topline">
            <span className="card-overline">EXTRACTION SETUP</span>
            <span className="soft-icon">
              <Calculator size={17} />
            </span>
          </div>
          <form onSubmit={calculate}>
            <div className="points-form-grid">
              <label>
                Tournament
                <select
                  value={tournamentId}
                  onChange={(event) => setTournamentId(event.target.value)}
                >
                  {tournaments.map((tournament) => (
                    <option value={tournament.id} key={tournament.id}>
                      {tournament.name}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Placement points / rank
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={placementValue}
                  onChange={(event) => setPlacementValue(event.target.value)}
                />
              </label>
              <label>
                Elimination points / finish
                <input
                  type="number"
                  min="0"
                  step="0.5"
                  value={eliminationValue}
                  onChange={(event) => setEliminationValue(event.target.value)}
                />
              </label>
            </div>
            {tournamentScoringRules[tournamentId] && (
              <div className="points-scoring-info">
                <h4>
                  Scoring rules for{" "}
                  {tournaments.find((t) => t.id === tournamentId)?.name}
                </h4>
                <div className="points-scoring-grid">
                  <span>
                    Placement:{" "}
                    {groupPlacementPoints(
                      tournamentScoringRules[tournamentId].placementPointsByRank,
                    )
                      .map((g) => `${g.label} → ${g.points} pts`)
                      .join(", ")}
                  </span>
                  <span>
                    Elimination:{" "}
                    {
                      tournamentScoringRules[tournamentId].eliminationPointsPerFinish
                    }{" "}
                    pts/finish
                  </span>
                  <span>
                    Tiebreakers:{" "}
                    {tournamentScoringRules[tournamentId].tieBreakers
                      ?.map(formatTiebreaker)
                      .join(" > ") ?? "—"}
                  </span>
                </div>
              </div>
            )}
            <label className="points-source-label" htmlFor="points-source">
              Match rows
              <span>One row per team: Team,Placement,Eliminations</span>
            </label>
            <textarea
              id="points-source"
              value={source}
              onChange={(event) => setSource(event.target.value)}
              placeholder={"Team Tamilas,1,12\nGodLike Esports,2,8"}
              rows={9}
            />
            <div className="points-form-actions">
              <button
                type="button"
                className="button button-secondary"
                onClick={loadSample}
              >
                Load sample
              </button>
              <button type="submit" className="button button-primary">
                <Calculator size={15} />
                Calculate points
              </button>
            </div>
          </form>
          <p className="points-helper">
            Blank lines are ignored. Nonblank rows must have exactly three
            comma-separated fields.
          </p>
        </Card>
        <Card className="points-results-card">
          <div className="points-results-header">
            <div>
              <span className="card-overline">CALCULATED RESULTS</span>
              <h2>
                {results.length
                  ? `${results.length} teams scored`
                  : "Ready for match rows"}
              </h2>
            </div>
            <button
              type="button"
              className="button button-secondary"
              onClick={exportCsv}
              disabled={!results.length}
            >
              <Download size={15} />
              Export CSV
            </button>
          </div>
          {errors.length > 0 && (
            <div className="points-errors" role="alert">
              <CircleHelp size={16} />
              <div>
                <b>Check these rows</b>
                {errors.map((error) => (
                  <span key={error}>{error}</span>
                ))}
              </div>
            </div>
          )}
          {results.length > 0 ? (
            <div className="table-scroll" data-horizontal-scroll="true">
              <table className="points-table">
                <thead>
                  <tr>
                    <th>Rank</th>
                    <th>Team</th>
                    <th>Place</th>
                    <th>Elims</th>
                    <th>Placement</th>
                    <th>Elimination</th>
                    <th>Total</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {results.map((row, index) => (
                    <tr key={row.team}>
                      <td className="table-rank">{index + 1}</td>
                      <td>
                        <b className="points-team-name">{row.team}</b>
                      </td>
                      <td>{row.placement}</td>
                      <td>{row.eliminations}</td>
                      <td>{row.placementPoints}</td>
                      <td>{row.eliminationPoints}</td>
                      <td className="points-cell">{row.total}</td>
                      <td>
                        <span className="points-valid">
                          <CheckCircle2 size={13} />
                          Valid
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="points-empty">
              <Calculator size={25} />
              <b>No results yet</b>
              <span>
                Load a sample or paste rows, then calculate to see the
                leaderboard.
              </span>
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
