import { Link } from "react-router-dom";
import { CalendarDays, Trophy, ArrowRight, Activity, ArrowUpRight, ChevronRight, TrendingUp, Target, Sparkles, Users, Zap } from "lucide-react";
import { tournaments, teams, articles, events, rankingUpdatedAt } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings";
import { DataNotice, SectionHeading, Card, TournamentCard, EventList, Standings, TeamLogo, ArticleRow } from "../ui";
import { calculateTeamEarnings, getTeamEarningsDisplay } from "../../utils/teamEarnings";
import { fetchArticles, fetchTeams, fetchTournaments } from "../../utils/api";
import { useApiResource } from "../../hooks/useApiResource";

interface HomePageProps {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

export function HomePage({ favorites, toggleFavorite }: HomePageProps) {
  const {
    data: teamList,
    loading: teamsLoading,
    error: teamsError,
    reload: reloadTeams,
  } = useApiResource(fetchTeams, teams);
  const {
    data: tournamentList,
    loading: tournamentsLoading,
    error: tournamentsError,
    reload: reloadTournaments,
  } = useApiResource(fetchTournaments, tournaments);
  const {
    data: articleList,
    loading: articlesLoading,
    error: articlesError,
    reload: reloadArticles,
  } = useApiResource(fetchArticles, articles);
  const syncing =
    teamsLoading || tournamentsLoading || articlesLoading;
  const syncError = teamsError ?? tournamentsError ?? articlesError;
  const reloadAll = () => {
    reloadTeams();
    reloadTournaments();
    reloadArticles();
  };

  const featuredTeams = teamList.slice(0, 6);
  const featuredTournaments = tournamentList
    .filter((item) => item.status !== "Completed")
    .slice(0, 4);
  const recentNews = articleList.slice(0, 3);

  // Get live or featured tournament for hero
  const liveTournament = tournamentList.find(t => t.status === "Live now")
    || tournamentList.find(t => t.status === "Upcoming")
    || tournamentList[0];
  const nextTournament = tournamentList.find(t => t.status === "Upcoming") || tournamentList[0];

  // Stats for hero section
  const totalTeams = teamList.length;
  const liveEvents = tournamentList.filter(t => t.status === "Live now").length;
  const upcomingEvents = tournamentList.filter(t => t.status === "Upcoming").length;
  const totalTournaments = tournamentList.length;

  return (
    <div className="page-content dashboard-page">
      {/* Welcome Section */}
      <div className="welcome-row">
        <div>
          <div className="eyebrow">SEASON 2026 OVERVIEW</div>
          <h1>Your esports command center</h1>
          <p>Track live tournaments, follow your favorite teams, and never miss a match.</p>
        </div>
        <Link className="button button-secondary" to="/calendar">
          <CalendarDays size={16} />
          This week
          <ChevronRight size={15} />
        </Link>
      </div>
      <DataNotice />
      {(syncing || syncError) && (
        <div
          className="data-notice"
          role={syncError ? "alert" : "status"}
          aria-live="polite"
        >
          <Activity size={14} />
          {syncing ? (
            <span>Loading latest data…</span>
          ) : (
            <>
              <span>
                Could not reach live data
                {syncError ? ` (${syncError})` : ""}. Showing saved snapshot.
              </span>
              <button type="button" className="text-link" onClick={reloadAll}>
                Retry
              </button>
            </>
          )}
        </div>
      )}

      {/* Hero Stats Bar */}
      <div className="hero-stats-bar">
        <div className="hero-stat-item">
          <span className="hero-stat-icon">
            <Users size={18} />
          </span>
          <div>
            <b className="hero-stat-value">{totalTeams}+</b>
            <span className="hero-stat-label">Tracked Teams</span>
          </div>
        </div>
        <div className="hero-stat-item">
          <span className="hero-stat-icon live">
            <Zap size={18} />
          </span>
          <div>
            <b className="hero-stat-value">{liveEvents}</b>
            <span className="hero-stat-label">Live Events</span>
          </div>
        </div>
        <div className="hero-stat-item">
          <span className="hero-stat-icon upcoming">
            <Target size={18} />
          </span>
          <div>
            <b className="hero-stat-value">{upcomingEvents}</b>
            <span className="hero-stat-label">Upcoming</span>
          </div>
        </div>
        <div className="hero-stat-item">
          <span className="hero-stat-icon prize">
            <Trophy size={18} />
          </span>
          <div>
            <b className="hero-stat-value">{totalTournaments}</b>
            <span className="hero-stat-label">Tournaments</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-primary">
          {/* Featured Live Tournament Hero - using base hero-card structure */}
          <Card className="hero-card featured-tournament">
            <div className="hero-copy">
              <div className="hero-kicker">
                {liveTournament.status === "Live now" && <span className="live-dot" />}
                {liveTournament.status === "Live now" ? "LIVE NOW" : liveTournament.status.toUpperCase()}
              </div>
              <h2>{liveTournament.name}</h2>
              <p>{liveTournament.location} · {liveTournament.date}</p>
              <div className="tournament-prize">
                <span className="prize-label">Prize Pool</span>
                <b className="prize-amount">{liveTournament.prize}</b>
              </div>
              <Link to={`/tournaments/${liveTournament.id}`} className="button button-primary hero-cta">
                <Zap size={16} />
                {liveTournament.status === "Live now" ? "Follow Live" : "View Tournament"}
                <ArrowRight size={15} />
              </Link>
            </div>
            <div className="hero-art">
              <div className="hero-stats">
                <div className="hero-stat-mini">
                  <span className="stat-value">{liveTournament.game}</span>
                  <span className="stat-label">Title</span>
                </div>
                <div className="hero-stat-divider" />
                <div className="hero-stat-mini">
                  <span className="stat-value">{liveTournament.tier}</span>
                  <span className="stat-label">Tier</span>
                </div>
              </div>
            </div>
            <div className="hero-background">
              <div className="hero-gradient" />
            </div>
          </Card>

          {/* Featured Teams */}
          <SectionHeading title="Top Teams" action={
            <Link className="text-link" to="/teams">
              View all <ArrowRight size={14} />
            </Link>
          } />
          <div className="team-grid-modern">
            {featuredTeams.map((team) => {
              const earnings = calculateTeamEarnings(team.name);
              return (
                <Link
                  key={team.id}
                  className="home-team-card-modern"
                  to={`/teams/${team.id}`}
                >
                  <div className="team-card-rank-badge">
                    #{team.rank}
                  </div>
                  <div className="team-card-logo-wrapper">
                    <TeamLogo team={team} size="large" teams={teamList} />
                  </div>
                  <div className="team-card-info">
                    <h3 className="team-card-name">{team.name}</h3>
                    <p className="team-card-meta">
                      <span>{team.region}</span>
                      <span className="dot-separator" />
                      <span>{team.game}</span>
                    </p>
                    <div className="team-card-stats">
                      <div className="stat-mini">
                        <span className="stat-value-mini">{team.points.toLocaleString()}</span>
                        <span className="stat-label-mini">KIE Points</span>
                      </div>
                      <div className="stat-mini">
                        <span className="stat-value-mini">{getTeamEarningsDisplay(earnings.totalEarnings)}</span>
                        <span className="stat-label-mini">Career Earnings</span>
                      </div>
                    </div>
                    <div className="team-card-trend">
                      <TrendingUp size={12} className="trend-up" />
                      <span>Top {team.rank <= 3 ? '3' : team.rank <= 10 ? '10' : '20'}</span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Live & Upcoming Tournaments */}
          <SectionHeading title="Live & Upcoming" action={
            <Link className="text-link" to="/tournaments">
              View all <ArrowRight size={14} />
            </Link>
          } />
          <div className="tournament-grid-modern">
            {featuredTournaments.map((item) => (
              <TournamentCard
                key={item.id}
                item={item}
                favorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
              />
            ))}
          </div>

          {/* Event Calendar */}
          <SectionHeading title="Event Calendar" action={
            <Link className="text-link" to="/calendar">
              Full calendar <ArrowRight size={14} />
            </Link>
          } />
          <EventList items={events.slice(0, 3)} />
        </div>

        <aside className="dashboard-aside">
          {/* KIE Rankings Snapshot - using base summary-card structure */}
          <Card className="summary-card">
            <div className="card-topline">
              <span className="card-overline">BGMI DATA SNAPSHOT</span>
              <div className="summary-icon">
                <Activity size={16} />
              </div>
            </div>
            <b className="snapshot-number">{kieRankingsSnapshot.teamsTotal} <span>Ranked Teams</span></b>
            <div className="snapshot-metrics">
              <div>
                <span>Last Updated</span>
                <b>{kieRankingsSnapshot.teamDate}</b>
              </div>
              <div>
                <span>Next Event</span>
                <b>{nextTournament?.name ?? "TBA"}</b>
              </div>
            </div>
            <Link to="/rankings" className="card-footer-link">
              View Full Rankings <ArrowRight size={13} />
            </Link>
          </Card>

          {/* Top Standings - using base standings-card structure */}
          <Card className="standings-card">
            <SectionHeading title="Top KIE Standings" action={
              <Link className="icon-link" to="/rankings" aria-label="View rankings">
                <ArrowUpRight size={17} />
              </Link>
            } />
            <div className="standings-tabs-modern">
              <span className="tab-active">BGMI · KIE POINTS</span>
              <span className="result-count">Updated {rankingUpdatedAt}</span>
            </div>
            <Standings rows={teamList.slice(0, 5)} />
          </Card>

          {/* Latest News - using base news-card structure */}
          <Card className="news-card">
            <SectionHeading title="Latest News" action={
              <Link className="icon-link" to="/news" aria-label="View news">
                <ArrowUpRight size={17} />
              </Link>
            } />
            {recentNews.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
            <Link to="/news" className="card-footer-link">
              All Articles <ArrowRight size={13} />
            </Link>
          </Card>

          {/* CTA Card - using base tip-card structure */}
          <Card className="tip-card">
            <div className="tip-icon-wrapper">
              <Sparkles size={20} />
            </div>
            <div>
              <h4>New to CORE ESPORTS?</h4>
              <p>Discover teams, track tournaments, and build your esports profile.</p>
              <Link to="/teams" className="button button-primary button-sm">
                Explore Teams <ArrowRight size={13} />
              </Link>
            </div>
          </Card>
        </aside>
      </div>
    </div>
  );
}
