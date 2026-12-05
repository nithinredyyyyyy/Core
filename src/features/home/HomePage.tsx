import { Link } from "react-router-dom";
import { CalendarDays, Trophy, ArrowRight, Activity, ArrowUpRight, ChevronRight, TrendingUp, Target, Sparkles, Users, Zap } from "lucide-react";
import { tournaments, teams, articles, events, rankingUpdatedAt } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings";
import { DataNotice, SectionHeading, Card, TournamentCard, EventList, Standings, TeamLogo, ArticleRow } from "../ui";
import { calculateTeamEarnings, getTeamEarningsDisplay } from "../../utils/teamEarnings";

interface HomePageProps {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

export function HomePage({ favorites, toggleFavorite }: HomePageProps) {
  const featuredTeams = teams.slice(0, 6);
  const featuredTournaments = tournaments
    .filter((item) => item.status !== "Completed")
    .slice(0, 4);
  const recentNews = articles.slice(0, 3);

  // Get live tournament for hero
  const liveTournament = tournaments.find(t => t.status === "Live") || tournaments[0];

  // Stats for hero section
  const totalTeams = teams.length;
  const liveEvents = tournaments.filter(t => t.status === "Live").length;
  const upcomingEvents = tournaments.filter(t => t.status === "Upcoming").length;
  const totalPrizePool = tournaments.reduce((sum, t) => {
    const prize = t.prizePool?.match(/[\d,.]+/);
    return sum + (prize ? parseFloat(prize[0].replace(/,/g, '')) : 0);
  }, 0);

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
            <b className="hero-stat-value">₹{totalPrizePool.toLocaleString()}L+</b>
            <span className="hero-stat-label">Prize Pool</span>
          </div>
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-primary">
          {/* Featured Live Tournament Hero */}
          <Card className="hero-card featured-tournament">
            <div className="hero-badge">
              <span className="live-indicator">
                <span className="pulse-dot" />
                LIVE NOW
              </span>
              <span className="tournament-tier">S-TIER EVENT</span>
            </div>
            <div className="hero-content">
              <div className="hero-left">
                <div className="tournament-meta">
                  <img 
                    src={liveTournament.logoUrl || "/images/core-logo.svg"} 
                    alt={liveTournament.name}
                    className="tournament-logo"
                  />
                  <div>
                    <h2>{liveTournament.name}</h2>
                    <p>{liveTournament.location} · {liveTournament.date}</p>
                  </div>
                </div>
                <div className="tournament-prize">
                  <span className="prize-label">Prize Pool</span>
                  <b className="prize-amount">{liveTournament.prizePool}</b>
                </div>
              </div>
              <div className="hero-right">
                <Link to={`/tournaments/${liveTournament.id}`} className="button button-primary hero-cta">
                  <Zap size={16} />
                  Follow Live
                  <ArrowRight size={15} />
                </Link>
                <div className="hero-stats">
                  <div className="hero-stat-mini">
                    <span className="stat-value">16</span>
                    <span className="stat-label">Teams</span>
                  </div>
                  <div className="hero-stat-divider" />
                  <div className="hero-stat-mini">
                    <span className="stat-value">18</span>
                    <span className="stat-label">Matches</span>
                  </div>
                  <div className="hero-stat-divider" />
                  <div className="hero-stat-mini">
                    <span className="stat-value">3</span>
                    <span className="stat-label">Days</span>
                  </div>
                </div>
              </div>
            </div>
            <div className="hero-background">
              <div className="hero-gradient" />
            </div>
          </Card>

          {/* Featured Teams */}
          <SectionHeading
            title="Top Teams"
            subtitle="Ranked by KIE Points"
            action={
              <Link className="text-link" to="/teams">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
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
                    <TeamLogo team={team} size="large" teams={teams} />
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
          <SectionHeading
            title="Live & Upcoming"
            subtitle="Tournaments you shouldn't miss"
            action={
              <Link className="text-link" to="/tournaments">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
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
          <SectionHeading
            title="Event Calendar"
            subtitle="This week's schedule"
            action={
              <Link className="text-link" to="/calendar">
                Full calendar <ArrowRight size={14} />
              </Link>
            }
          />
          <EventList items={events.slice(0, 3)} />
        </div>

        <aside className="dashboard-aside">
          {/* KIE Rankings Snapshot */}
          <Card className="summary-card-modern">
            <div className="card-header-modern">
              <div className="card-icon-wrapper">
                <Activity size={20} />
              </div>
              <div>
                <span className="card-overline">BGMI DATA SNAPSHOT</span>
                <h3 className="card-title">KRAFTON India Rankings</h3>
              </div>
            </div>
            <div className="snapshot-main">
              <b className="snapshot-number">{kieRankingsSnapshot.teamsTotal}</b>
              <span className="snapshot-unit">Ranked Teams</span>
            </div>
            <div className="snapshot-metrics-modern">
              <div className="metric-item">
                <div className="metric-icon">
                  <CalendarDays size={14} />
                </div>
                <div>
                  <span className="metric-label">Last Updated</span>
                  <b className="metric-value">{kieRankingsSnapshot.teamDate}</b>
                </div>
              </div>
              <div className="metric-item">
                <div className="metric-icon">
                  <Target size={14} />
                </div>
                <div>
                  <span className="metric-label">Next Event</span>
                  <b className="metric-value">CEGC 2026</b>
                </div>
              </div>
            </div>
            <Link to="/rankings" className="card-footer-link">
              View Full Rankings <ArrowRight size={13} />
            </Link>
          </Card>

          {/* Top Standings */}
          <Card className="standings-card-modern">
            <SectionHeading
              title="Top KIE Standings"
              subtitle="Updated weekly"
              action={
                <Link className="icon-link" to="/rankings" aria-label="View rankings">
                  <ArrowUpRight size={17} />
                </Link>
              }
            />
            <div className="standings-tabs-modern">
              <span className="tab-active">BGMI · KIE POINTS</span>
              <span className="result-count">Updated {rankingUpdatedAt}</span>
            </div>
            <Standings rows={teams.slice(0, 5)} teams={teams} />
          </Card>

          {/* Latest News */}
          <Card className="news-card-modern">
            <SectionHeading
              title="Latest News"
              subtitle="Breaking stories"
              action={
                <Link className="icon-link" to="/news" aria-label="View news">
                  <ArrowUpRight size={17} />
                </Link>
              }
            />
            {recentNews.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
            <Link to="/news" className="card-footer-link">
              All Articles <ArrowRight size={13} />
            </Link>
          </Card>

          {/* CTA Card */}
          <Card className="tip-card-modern">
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