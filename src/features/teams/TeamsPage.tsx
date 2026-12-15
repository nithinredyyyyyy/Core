import { useState } from "react";
import { Link } from "react-router-dom";
import { Search, Users, ArrowUpRight, Trophy } from "lucide-react";
import { teams, type Team } from "../../data";
import { PageHeader, DataNotice, Card, TeamLogo } from "../ui";
import { sanitizeInput } from "../../utils/sanitize";

export function TeamsPage() {
  const [search, setSearch] = useState("");
  const shown = teams.filter((team) =>
    `${team.name} ${team.game} ${team.region}`
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="THE PEOPLE BEHIND THE PLAYS"
        title="Teams"
        description="Explore leading BGMI organizations, current standings and season highlights."
      />
      <DataNotice />
      <div className="toolbar">
        <label className="inline-search">
          <Search size={16} />
          <input
            value={search}
            onChange={(event) => setSearch(sanitizeInput(event.target.value))}
            placeholder="Find a team"
          />
        </label>
        <span className="result-count">
          Showing {shown.length} of {teams.length} ranked teams
        </span>
        <Link to="/teams/compare" className="button button-secondary">
          <Users size={14} /> Compare Teams
        </Link>
      </div>
      {shown.length ? (
        <div className="team-grid">
          {shown.map((team) => (
            <TeamCard key={team.id} team={team} rank={team.rank} />
          ))}
        </div>
      ) : (
        <Card className="empty-state">
          <b>No matching team</b>
          <p>Try searching by team name.</p>
        </Card>
      )}
    </div>
  );
}

interface TeamCardProps {
  team: Team;
  rank?: number;
}

export function TeamCard({ team, rank }: TeamCardProps) {
  return (
    <Card className="team-card">
      <div className="team-card-head">
        <TeamLogo team={team} size="large" teams={teams} />
        <span className="team-card-rank">
          #{String(rank ?? team.rank).padStart(2, "0")} <small>KIE</small>
        </span>
      </div>
      <Link to={`/teams/${team.id}`} className="team-card-title">
        {team.name}
        <ArrowUpRight size={15} />
      </Link>
      <p>
        {team.game} <i /> {team.region}
      </p>
      <div className="team-card-footer">
        <span>
          <Trophy size={14} />
          {team.points.toLocaleString()} pts
        </span>
        <span className="roster-status">{team.trend} ranking trend</span>
      </div>
    </Card>
  );
}