import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { Search, Trophy, Activity, CalendarDays, X } from "lucide-react";
import { teams } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings";
import { PageHeader, PageLoading, Card, TeamLogoBadge } from "../ui";
import { usePlayerProfiles } from "../../hooks/usePlayerProfiles";
import { normalizedName, playerSlug, playerLineups } from "../../utils/teamLookup";

export function RankingsPage() {
  const [rankingsLoaded, setRankingsLoaded] = useState(false);
  const [teamRankingRows, setTeamRankingRows] = useState<
    { rank: number; name: string; points: number; events: number; change: string }[]
  >([]);
  const [playerRankingRows, setPlayerRankingRows] = useState<
    { rank: number; name: string; team: string; eliminations: number; change: string; points: number }[]
  >([]);
  useEffect(() => {
    let active = true;
    void import("../../data/rankings").then((data) => {
      if (!active) return;
      setTeamRankingRows(data.kieTeamRankings);
      setPlayerRankingRows(data.kiePlayerRankings);
      setRankingsLoaded(true);
    });
    return () => {
      active = false;
    };
  }, []);
  const [board, setBoard] = useState<"teams" | "players">("teams");
  const [limit, setLimit] = useState<10 | 25 | 50>(50);
  const [query, setQuery] = useState("");
  const [regionFilter, setRegionFilter] = useState("");
  const isTeams = board === "teams";
  const term = query.trim().toLowerCase();
  const { profiles: playerProfiles } = usePlayerProfiles();
  const teamRows = teamRankingRows
    .filter((row) => {
      if (term && !row.name.toLowerCase().includes(term)) return false;
      if (regionFilter) {
        const team = teams.find(
          (entry) => normalizedName(entry.name) === normalizedName(row.name),
        );
        return team?.region === regionFilter;
      }
      return true;
    })
    .slice(0, limit);
  const playerRows = playerRankingRows
    .filter(
      (row) => !term || `${row.name} ${row.team}`.toLowerCase().includes(term),
    )
    .slice(0, limit);
  const shownCount = isTeams ? teamRows.length : playerRows.length;
  const total = isTeams
    ? kieRankingsSnapshot.teamsTotal
    : kieRankingsSnapshot.playersTotal;
  const updated = isTeams
    ? kieRankingsSnapshot.teamDate
    : kieRankingsSnapshot.playerDate;
  if (!rankingsLoaded) return <PageLoading />;
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="KRAFTON INDIA ESPORTS · BGMI"
        title="Rankings"
        description="Official KIE team standings and player rankings, ordered by decay-adjusted points."
      />
      <div className="ranking-summary">
        <Card>
          <span className="summary-icon">
            <Trophy size={18} />
          </span>
          <small>TEAM LEADERBOARD</small>
          <b>{kieRankingsSnapshot.teamsTotal}</b>
          <span>Ranked teams</span>
        </Card>
        <Card>
          <span className="summary-icon">
            <Activity size={18} />
          </span>
          <small>PLAYER LEADERBOARD</small>
          <b>{kieRankingsSnapshot.playersTotal}</b>
          <span>Ranked players</span>
        </Card>
        <Card>
          <span className="summary-icon">
            <CalendarDays size={18} />
          </span>
          <small>SELECTED BOARD UPDATED</small>
          <b>{updated}</b>
          <span>Rolling points snapshot</span>
        </Card>
      </div>
      <div className="rankings-toolbar">
        <div
          className="filter-tabs rankings-board-tabs"
          aria-label="Choose rankings board"
        >
          <button
            className={isTeams ? "selected" : ""}
            onClick={() => {
              setBoard("teams");
              setQuery("");
              setRegionFilter("");
            }}
          >
            KIE team leaderboard
          </button>
          <button
            className={!isTeams ? "selected" : ""}
            onClick={() => {
              setBoard("players");
              setQuery("");
            }}
          >
            Player rankings
          </button>
        </div>
        <label className="rankings-search">
          <Search size={15} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={isTeams ? "Search teams" : "Search players or teams"}
            aria-label={isTeams ? "Search teams" : "Search players or teams"}
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={14} />
            </button>
          )}
        </label>
      </div>
      <Card className="ranking-table-card">
        <div className="ranking-table-header">
          <div>
            <h2>{isTeams ? "KIE team leaderboard" : "KIE player rankings"}</h2>
            <p>Decay-adjusted standings · snapshot {updated}</p>
          </div>
          <span className="source-tag">
            {isTeams ? "TEAM POINTS" : "PLAYER POINTS"}
          </span>
        </div>
        <div
          className="ranking-range-tabs"
          aria-label="Number of rankings to show"
        >
          {([10, 25, 50] as const).map((count) => (
            <button
              key={count}
              onClick={() => setLimit(count)}
              className={limit === count ? "active" : ""}
            >
              Top {count}
            </button>
          ))}
        </div>
        {isTeams && (
          <div className="ranking-range-tabs" aria-label="Filter by region">
            {[
              "All regions",
              "India",
              "South Korea",
              "Japan",
              "Middle East",
              "Brazil",
              "Mongolia",
            ].map((region) => (
              <button
                key={region}
                onClick={() =>
                  setRegionFilter(region === "All regions" ? "" : region)
                }
                className={
                  regionFilter === (region === "All regions" ? "" : region)
                    ? "active"
                    : ""
                }
              >
                {region}
              </button>
            ))}
          </div>
        )}
        {isTeams ? (
          <div className="table-scroll" data-horizontal-scroll>
            <table className="kie-ranking-table kie-team-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>TEAM</th>
                  <th>REGION</th>
                  <th>EVENTS</th>
                  <th>CHANGE</th>
                  <th className="align-right">KIE POINTS</th>
                  <th className="align-right">EARNINGS</th>
                </tr>
              </thead>
              <tbody>
                {teamRows.map((row) => {
                  const team = teams.find(
                    (entry) =>
                      normalizedName(entry.name) === normalizedName(row.name),
                  );
                  const name = (
                    <>
                      <TeamLogoBadge
                        name={row.name}
                        logoUrl={team?.logoUrl}
                        initials={row.name
                          .split(/\s+/)
                          .map((word) => word[0])
                          .join("")
                          .slice(0, 2)}
                        size="small"
                        teams={teams}
                      />
                      <b>{row.name}</b>
                    </>
                  );
                  return (
                    <tr key={row.rank}>
                      <td>
                        <span
                          className={`table-rank${row.rank <= 3 ? " top-rank" : ""}`}
                        >
                          {String(row.rank).padStart(2, "0")}
                        </span>
                      </td>
                      <td>
                        {team ? (
                          <Link className="table-team" to={`/teams/${team.id}`}>
                            {name}
                          </Link>
                        ) : (
                          <span className="table-team">{name}</span>
                        )}
                      </td>
                      <td>
                        <span className="ranking-region-tag">
                          {team?.region || "—"}
                        </span>
                      </td>
                      <td>{row.events ?? "—"}</td>
                      <td>
                        <span className="ranking-trend">{row.change}</span>
                      </td>
                      <td className="align-right points-cell">
                        {row.points.toLocaleString()}
                      </td>
                      <td className="align-right points-cell">
                        {team?.earnings
                          ? `₹${(team.earnings / 100000).toFixed(1)}L`
                          : "—"}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="table-scroll" data-horizontal-scroll>
            <table className="kie-ranking-table kie-player-table">
              <thead>
                <tr>
                  <th>RANK</th>
                  <th>PLAYER</th>
                  <th>TEAM</th>
                  <th>ELIMS</th>
                  <th>CHANGE</th>
                  <th className="align-right">KIE POINTS</th>
                </tr>
              </thead>
              <tbody>
                {playerRows.map((row) => {
                  const profile = playerProfiles.find((entry) =>
                    [entry.name, ...entry.aliases].some(
                      (alias) =>
                        normalizedName(alias) === normalizedName(row.name),
                    ),
                  );
                  const hasLineup = playerLineups(row.name).length > 0;
                  const name = (
                    <>
                      <b>{row.name}</b>
                      <small className="ranking-mobile-team">{row.team}</small>
                    </>
                  );
                  return (
                    <tr key={row.rank}>
                      <td>
                        <span
                          className={`table-rank${row.rank <= 3 ? " top-rank" : ""}`}
                        >
                          {String(row.rank).padStart(2, "0")}
                        </span>
                      </td>
                      <td>
                        {profile || hasLineup ? (
                          <Link
                            className="ranking-player-link"
                            to={`/players/${playerSlug(profile?.name ?? row.name)}`}
                          >
                            {name}
                          </Link>
                        ) : (
                          <span className="ranking-player-link">{name}</span>
                        )}
                      </td>
                      <td>{row.team}</td>
                      <td>{row.eliminations}</td>
                      <td>
                        <span className="ranking-trend">{row.change}</span>
                      </td>
                      <td className="align-right points-cell">
                        {row.points.toLocaleString()}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
        <div className="table-footer">
          Showing {shownCount} of {total} ranked {isTeams ? "teams" : "players"}{" "}
          · displayed rows are the available top 50 snapshot
        </div>
      </Card>
    </div>
  );
}