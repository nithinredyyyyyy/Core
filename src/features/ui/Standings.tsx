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

/** A single stat column inside a team's standings block. */
interface StandingStatProps {
  label?: string;
  value: React.ReactNode;
  bold?: boolean;
}

function StandingStat({ label, value, bold = false }: StandingStatProps) {
  return (
    <span className={`standing-stat${bold ? " is-bold" : ""}`}>
      {label ? <b>{label}</b> : null}
      <i>{value}</i>
    </span>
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

/**
 * Shared standings renderer used across every page and tournament.
 * Each team is a single block: a top line (rank, flag, logo, name) and a
 * bottom line of equal-width stat columns starting under the flag. The only
 * divider is between teams, never inside one.
 */
export function StandingsTable({ rows, teams }: StandingsTableProps) {
  const detailed = rows.some(
    (row) =>
      row.placementPoints !== undefined ||
      row.eliminations !== undefined ||
      row.bonusPoints !== undefined,
  );
  return (
    <div
      className={`standings-block-list${detailed ? " detailed-standings" : ""}`}
      data-horizontal-scroll="true"
      role="region"
      aria-label="Tournament standings"
    >
      <div className="standings-head" aria-hidden="true">
        <span className="standings-head-team">
          <b>#</b> Team
        </span>
        <span className="standings-head-stat">MP</span>
        <span className="standings-head-stat">WWCD</span>
        <span className="standings-head-stat">Place</span>
        <span className="standings-head-stat">Elims</span>
        <span className="standings-head-stat standings-head-pts">Pts</span>
      </div>
      {rows.map((row) => {
        const team = findKnownTeam(row.name, teams);
        const initials = row.name
          .split(/\s+/)
          .map((part) => part[0])
          .join("")
          .slice(0, 2);
        return (
          <div className="standing-team" key={row.name}>
            <div className="standing-team-top">
              <span className="standing-rank">
                {String(row.placement ?? row.rank ?? "—").padStart(2, "0")}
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
            {detailed && (
              <div className="standing-team-stats">
                <StandingStat label="MP" value={row.matches ?? row.matchesPlayed ?? "—"} />
                <StandingStat label="WWCD" value={row.wins ?? row.wwcd ?? "—"} />
                <StandingStat label="Place" value={row.placementPoints ?? "—"} />
                <StandingStat label="Elims" value={row.eliminations ?? "—"} />
                {rows.some((entry) => entry.bonusPoints !== undefined) && (
                  <StandingStat label="Bonus" value={row.bonusPoints ?? "—"} />
                )}
                <StandingStat label="PTS" value={row.points ?? "—"} bold />
              </div>
            )}
          </div>
        );
      })}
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
  teams: Team[];
}

export function TournamentStandings({
  rows,
  teams,
}: TournamentStandingsProps) {
  return <StandingsTable rows={rows} teams={teams} />;
}