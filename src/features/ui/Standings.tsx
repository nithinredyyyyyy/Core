import { Link } from "react-router-dom";
import { type Team } from "../../data";
import { findKnownTeam, TeamLogo, TeamLogoBadge } from "./TeamLogo";

interface StandingsProps {
  rows: Team[];
}

export function Standings({ rows }: StandingsProps) {
  return (
    <div className="standings-list">
      {rows.map((team, i) => (
        <Link key={team.id} className="standing-row" to={`/teams/${team.id}`}>
          <span className={`rank-number${i === 0 ? " first" : ""}`}>
            {String(team.rank).padStart(2, "0")}
          </span>
          <TeamLogo team={team} size="small" teams={[]} />
          <span className="standing-name">
            {team.name}
            <small>{team.game}</small>
          </span>
          <span className="points">
            {team.points.toLocaleString()}
            <small>pts</small>
          </span>
        </Link>
      ))}
    </div>
  );
}

interface StandingRow {
  name: string;
  logoUrl?: string;
  rank?: number;
  placement?: number;
  matches?: number;
  matchesPlayed?: number;
  wwcd?: number;
  wins?: number;
  placementPoints?: number;
  eliminations?: number;
  bonusPoints?: number;
  points?: number;
}

interface StandingsTableProps {
  rows: StandingRow[];
  teams: Team[];
}

/** Compact, keyboard-scrollable standings keep rank/team and total visible on phones. */
export function StandingsTable({ rows, teams }: StandingsTableProps) {
  const detailed = rows.some(
    (row) =>
      row.placementPoints !== undefined ||
      row.eliminations !== undefined ||
      row.bonusPoints !== undefined ||
      row.matches !== undefined ||
      row.matchesPlayed !== undefined,
  );
  const bonus = rows.some((row) => row.bonusPoints !== undefined);
  return (
    <>
      {detailed && (
        <p className="compact-standings-hint">
          Swipe for placement and eliminations. Points stay visible.
        </p>
      )}
      <div
        className="compact-standings-scroll"
        data-horizontal-scroll="true"
        role="region"
        aria-label="Tournament standings"
        tabIndex={0}
      >
        <table className="compact-standings-table">
          <thead>
            <tr>
              <th scope="col" className="compact-standings-team">
                # / Team
              </th>
              {detailed && (
                <>
                  <th scope="col" title="Matches played">
                    MP
                  </th>
                  <th scope="col" title="Chicken dinners / wins">
                    WWCD
                  </th>
                  <th scope="col">Place</th>
                  <th scope="col">Elims</th>
                  {bonus && <th scope="col">Bonus</th>}
                </>
              )}
              <th scope="col" className="compact-standings-points">
                Pts
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => {
              const team = findKnownTeam(row.name, teams);
              const initials = row.name
                .split(/\s+/)
                .map((part) => part[0])
                .join("")
                .slice(0, 2);
              return (
                <tr className="standing-team" key={row.name}>
                  <th scope="row" className="compact-standings-team">
                    <div className="compact-team-identity">
                      <span className="standing-rank">
                        {String(row.placement ?? row.rank ?? "—").padStart(
                          2,
                          "0",
                        )}
                      </span>
                      <TeamLogoBadge
                        name={row.name}
                        logoUrl={team?.logoUrl ?? row.logoUrl}
                        initials={initials}
                        country={team?.country}
                        size="small"
                        teams={teams}
                      />
                      <b className="standing-team-name">{row.name}</b>
                    </div>
                  </th>
                  {detailed && (
                    <>
                      <td>{row.matches ?? row.matchesPlayed ?? "—"}</td>
                      <td>{row.wins ?? row.wwcd ?? "—"}</td>
                      <td>{row.placementPoints ?? "—"}</td>
                      <td>{row.eliminations ?? "—"}</td>
                      {bonus && <td>{row.bonusPoints ?? "—"}</td>}
                    </>
                  )}
                  <td className="compact-standings-points">
                    {row.points ?? "—"}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}

interface TournamentStandingsProps {
  rows: {
    name: string;
    logoUrl?: string;
    placement?: number;
    matches?: number;
    wwcd?: number;
    placementPoints?: number;
    eliminations?: number;
    bonusPoints?: number;
    points?: number;
  }[];
  teams: Team[];
}

export function TournamentStandings({ rows, teams }: TournamentStandingsProps) {
  return <StandingsTable rows={rows} teams={teams} />;
}
