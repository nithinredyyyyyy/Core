import { stageKey, verifiedFormat } from "../lib/seeding/formatProgression";

export type PublicProgressionRule = {
  source: string;
  destination: string;
  start: number;
  count: number;
  field: number;
  matches: number;
  recordedTeams: string[];
};

export function TournamentProgression({
  tournamentId,
  configured,
  feedAvailable,
}: {
  tournamentId: string;
  configured: PublicProgressionRule[];
  feedAvailable: boolean;
}) {
  const format = verifiedFormat(tournamentId);
  const staticRows = format.flatMap((stage) => {
    let start = 1;
    return stage.bands.map((entry) => {
      const row = {
        source: stage.name,
        destination: entry.destination,
        start,
        end: entry.until,
        field: stage.teams,
        matches: stage.matches,
        recordedTeams: [] as string[],
        count: entry.until - start + 1,
        configured: false,
      };
      start = entry.until + 1;
      return row;
    });
  });
  const rows = configured.length
    ? [
        ...configured.map((rule) => ({
          ...rule,
          end: rule.start + rule.count - 1,
          configured: true,
        })),
        ...staticRows.filter(
          (row) =>
            !configured.some(
              (rule) => stageKey(rule.source) === stageKey(row.source),
            ) || row.destination === "Eliminated",
        ),
      ]
    : staticRows;
  return (
    <section
      aria-label="Qualification progression"
      className="tournament-progression"
    >
      <h3 className="wiki-subheading">Qualification progression</h3>
      {rows.length === 0 ? (
        <p className="fine-print">
          Stage advancement rules have not been verified or configured for this
          edition.
        </p>
      ) : (
        <>
          <p className="fine-print">
            Format criteria and configured routes are shown below. Qualification
            is confirmed only when recorded after complete reviewed results.
          </p>
          <ul className="body-copy">
            {rows.map((row) => (
              <li
                key={JSON.stringify([
                  row.source,
                  row.destination,
                  row.start,
                  row.end,
                ])}
              >
                <b>
                  {row.source}: ranks {row.start}–{row.end} → {row.destination}
                </b>
                <div>
                  {row.field} teams · {row.matches} matches per team
                  {row.configured ? " · Configured" : " · Format criteria"}
                </div>
                {feedAvailable &&
                  row.recordedTeams.length === row.count &&
                  row.count > 0 && (
                    <div>
                      Recorded qualifiers: {row.recordedTeams.join(", ")}
                    </div>
                  )}
                {feedAvailable &&
                  row.recordedTeams.length > 0 &&
                  row.recordedTeams.length !== row.count && (
                    <div>Qualification record incomplete; review pending.</div>
                  )}
              </li>
            ))}
          </ul>
        </>
      )}
      {tournamentId === "skyesports-championship-2026" && (
        <p className="fine-print">
          Grand Finals: Smash Point is the leader’s total after Match 18 plus
          10. From Match 19, the first team already eligible before the match to
          win it is champion; otherwise the final points leader after Match 24
          wins, subject to published tie-breakers.
        </p>
      )}
    </section>
  );
}
