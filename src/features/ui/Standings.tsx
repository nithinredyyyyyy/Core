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
  matchesPlayed?: number;
  teams: Team[];
}

export function TournamentStandings({
  rows,
  matchesPlayed,
  teams,
}: TournamentStandingsProps) {
  const detailed = rows.some(
    (row) =>
      row.placementPoints !== undefined ||
      row.eliminations !== undefined ||
      row.bonusPoints !== undefined,
  );
  return (
    <div
      className={`source-standings${detailed ? " detailed-standings" : ""}`}
      data-horizontal-scroll="true"
    >
      <table aria-label="Tournament standings">
        <thead>
          <tr>
            <th scope="col" className="standing-rank-col">
              #
            </th>
            <th scope="col" className="standing-team-col">
              Team
            </th>
            {detailed && (
              <th scope="col" className="standing-matches-col">
                MP
              </th>
            )}
            <th scope="col" className="standing-wins-col">
              WWCD
            </th>
            {detailed && (
              <>
                <th scope="col" className="standing-place-col">
                  Place
                </th>
                <th scope="col" className="standing-elims-col">
                  Elims
                </th>
                {rows.some((row) => row.bonusPoints !== undefined) && (
                  <th scope="col" className="standing-place-col">Bonus</th>
                )}
              </>
            )}
            <th scope="col" className="standing-points-col">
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
            const name = (
              <>
                <TeamLogoBadge
                  name={row.name}
                  logoUrl={team?.logoUrl ?? row.logoUrl}
                  initials={initials}
                  country={team?.country}
                  size="small"
                  teams={teams}
                />
                <b>{row.name}</b>
              </>
            );
            return (
              <tr key={row.name}>
                <td className="standing-rank-col">
                  {row.placement ?? "—"}
                </td>
                <td className="standing-team-col">{name}</td>
                {detailed && (
                  <td className="standing-matches-col">
                    {row.matches ?? matchesPlayed ?? "—"}
                  </td>
                )}
                <td className="standing-wins-col">
                  {row.wwcd ?? "—"}
                </td>
                {detailed && (
                  <>
                    <td className="standing-place-col">
                      {row.placementPoints ?? "—"}
                    </td>
                    <td className="standing-elims-col">
                      {row.eliminations ?? "—"}
                    </td>
                    {rows.some((entry) => entry.bonusPoints !== undefined) && (
                      <td className="standing-place-col">
                        {row.bonusPoints ?? "—"}
                      </td>
                    )}
                  </>
                )}
                <td className="standing-points-col">
                  {row.points ?? "—"}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
