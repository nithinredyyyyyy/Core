import { officialStage } from "../../data/skyesports2026";
import { useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { ArrowUpRight, Search } from "lucide-react";
import { tournaments, tournamentSchedules, teams, articles } from "../../data";
import {
  PageHeader,
  Card,
  SectionHeading,
  TournamentCard,
  ArticleRow,
  EmptyPage,
  PageLoading,
} from "../ui";
import { TeamCard } from "../../features/teams";
import { usePlayerProfiles } from "../../hooks/usePlayerProfiles";
import { PlayerAvatar } from "../../components/PlayerAvatar";

interface SearchPageProps {
  query: string;
  onQueryChange: (value: string) => void;
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

export function SearchPage({
  query,
  onQueryChange,
  favorites,
  toggleFavorite,
}: SearchPageProps) {
  const { profiles: playerProfiles, loaded: playersLoaded } =
    usePlayerProfiles();
  const [gameFilter, setGameFilter] = useState<string>("All games");
  const [regionFilter, setRegionFilter] = useState<string>("All regions");
  const gameOptions = [
    ...new Set(tournaments.map((t) => t.game).filter(Boolean)),
  ].sort();
  const regionOptions = [
    ...new Set(teams.map((t) => t.region).filter(Boolean)),
  ].sort();
  const result = useMemo(() => {
    const value = query.trim().toLowerCase();
    return {
      tournamentResults: tournaments.filter((item) => {
        if (gameFilter !== "All games" && item.game !== gameFilter)
          return false;
        return `${item.name} ${item.editionLabel ?? ""} ${item.archiveSeries ?? ""} ${item.game} ${item.date} ${item.location} ${tournamentSchedules[item.id]?.map((entry) => officialStage(item.id, entry.stage)).join(" ") ?? ""}`
          .toLowerCase()
          .includes(value);
      }),
      teamResults: teams.filter((item) => {
        if (regionFilter !== "All regions" && item.region !== regionFilter)
          return false;
        return `${item.name} ${item.game} ${item.region}`
          .toLowerCase()
          .includes(value);
      }),
      playerResults: playerProfiles.filter((item) =>
        `${item.name} ${item.aliases.join(" ")} ${item.currentTeam} ${item.role}`
          .toLowerCase()
          .includes(value),
      ),
      articleResults: articles.filter((item) =>
        `${item.title} ${item.category} ${item.summary}`
          .toLowerCase()
          .includes(value),
      ),
    };
  }, [query, playerProfiles, gameFilter, regionFilter]);
  return (
    <div className="page-content">
      <PageHeader
        eyebrow="EXPLORE CORE ESPORTS"
        title="Search"
        description="Find tournaments, teams, players and stories."
      />
      <label className="search-large">
        <Search size={20} />
        <input
          autoFocus
          aria-label="Search tournaments, teams, players, and news"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder="Search events, teams, players, news..."
        />
        <kbd>ESC</kbd>
      </label>
      {(gameOptions.length > 0 || regionOptions.length > 0) && (
        <div className="search-filter-wrap">
          {gameOptions.length > 0 && (
            <div className="search-filter-group">
              <span className="search-filter-label">Game</span>
              <div className="search-filter-chips">
                {gameOptions.map((game) => (
                  <button
                    key={game}
                    onClick={() => setGameFilter(game)}
                    className={`search-filter-chip${gameFilter === game ? " active" : ""}`}
                  >
                    {game}
                  </button>
                ))}
                <button
                  onClick={() => setGameFilter("All games")}
                  className={`search-filter-chip${gameFilter === "All games" ? " active" : ""}`}
                >
                  All games
                </button>
              </div>
            </div>
          )}
          {regionOptions.length > 0 && (
            <div className="search-filter-group">
              <span className="search-filter-label">Region</span>
              <div className="search-filter-chips">
                {regionOptions.map((region) => (
                  <button
                    key={region}
                    onClick={() => setRegionFilter(region)}
                    className={`search-filter-chip${regionFilter === region ? " active" : ""}`}
                  >
                    {region}
                  </button>
                ))}
                <button
                  onClick={() => setRegionFilter("All regions")}
                  className={`search-filter-chip${regionFilter === "All regions" ? " active" : ""}`}
                >
                  All regions
                </button>
              </div>
            </div>
          )}
        </div>
      )}
      {!query.trim() ? (
        <Card className="empty-state">
          <Search size={25} />
          <b>What are you looking for?</b>
          <p>Try an event, team or player name.</p>
        </Card>
      ) : (
        <div className="search-results">
          <span className="result-count">Results for "{query}"</span>
          {result.tournamentResults.length > 0 && (
            <>
              <SectionHeading title="Tournaments" />
              <div className="tournament-grid">
                {result.tournamentResults.map((item) => (
                  <TournamentCard
                    key={item.id}
                    item={item}
                    favorite={favorites.includes(item.id)}
                    onFavorite={() => toggleFavorite(item.id)}
                  />
                ))}
              </div>
            </>
          )}
          {result.teamResults.length > 0 && (
            <>
              <SectionHeading title="Teams" />
              <div className="team-grid">
                {result.teamResults.map((team, i) => (
                  <TeamCard key={team.id} team={team} rank={i + 1} />
                ))}
              </div>
            </>
          )}
          {result.playerResults.length > 0 && (
            <>
              <SectionHeading title="Players" />
              <div className="player-search-grid">
                {result.playerResults.map((player) => (
                  <Link
                    className="profile-player-card"
                    to={`/players/${player.id}`}
                    key={player.id}
                  >
                    <PlayerAvatar name={player.name} size="medium" />
                    <span>
                      <b>{player.name}</b>
                      <small>
                        {player.currentTeam} · {player.role}
                      </small>
                    </span>
                    <ArrowUpRight size={14} />
                  </Link>
                ))}
              </div>
            </>
          )}
          {result.articleResults.length > 0 && (
            <>
              <SectionHeading title="News" />
              <Card>
                {result.articleResults.map((article) => (
                  <ArticleRow key={article.id} article={article} />
                ))}
              </Card>
            </>
          )}
          {result.tournamentResults.length +
            result.teamResults.length +
            result.playerResults.length +
            result.articleResults.length ===
            0 &&
            playersLoaded && (
              <EmptyPage
                title="No results found"
                description="Try another search term."
              />
            )}
          {result.tournamentResults.length +
            result.teamResults.length +
            result.playerResults.length +
            result.articleResults.length ===
            0 &&
            !playersLoaded && <PageLoading />}
        </div>
      )}
    </div>
  );
}
