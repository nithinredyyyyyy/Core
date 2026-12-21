import { Link } from "react-router-dom";
import {
  CalendarDays,
  Trophy,
  ArrowRight,
  ChevronRight,
  TrendingUp,
  Target,
  Sparkles,
  Users,
  Zap,
} from "lucide-react";
import { tournaments, teams, articles, events, type Team } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings-summary";
import {
  DataNotice,
  SectionHeading,
  TournamentCard,
  EventList,
  Standings,
  TeamLogo,
  TournamentLogo,
  ArticleRow,
} from "../ui";
import {
  getTournamentSeriesMark,
  getTournamentSeriesTheme,
} from "../../utils/tournamentLogo";
import {
  calculateTeamEarnings,
  getTeamEarningsDisplay,
} from "../../utils/teamEarnings";
import { teamLocationLabel } from "../../utils/teamLocation";
import { normalizedName } from "../../utils/teamLookup";
import { fetchArticles, fetchTeams, fetchTournaments } from "../../utils/api";
import { useApiResource } from "../../hooks/useApiResource";
import { useState, useEffect, useRef } from "react";
import { kieTeamRankings } from "../../data/rankings";

interface HomePageProps {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}

function useIntersectionObserver(options = {}) {
  const [isIntersecting, setIsIntersecting] = useState(false);
  const elementRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const element = elementRef.current;
    if (!element) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsIntersecting(true);
          observer.unobserve(element);
        }
      },
      { threshold: 0.1, ...options },
    );

    observer.observe(element);
    return () => observer.disconnect();
  }, [options]);

  return [elementRef, isIntersecting] as const;
}

function StatCounter({
  value: endValue,
  suffix = "",
  duration = 1200,
  className = "",
  isVisible = true,
}: {
  value: number;
  suffix?: string;
  duration?: number;
  className?: string;
  isVisible?: boolean;
}) {
  const [count, setCount] = useState(0);
  const hasAnimated = useRef(false);

  useEffect(() => {
    if (!isVisible || hasAnimated.current) return;
    hasAnimated.current = true;

    const startTime = performance.now();
    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - progress, 3);
      const current = Math.floor(easedProgress * endValue);
      setCount(current);
      if (progress < 1) {
        requestAnimationFrame(animate);
      } else {
        setCount(endValue);
      }
    };
    requestAnimationFrame(animate);
  }, [isVisible, endValue, duration]);

  return (
    <b className={className}>
      {count.toLocaleString()}
      {suffix}
    </b>
  );
}

export function HomePage({ favorites, toggleFavorite }: HomePageProps) {
  const { data: teamList } = useApiResource(fetchTeams, teams);
  const { data: tournamentList } = useApiResource(
    fetchTournaments,
    tournaments,
  );
  const { data: articleList } = useApiResource(fetchArticles, articles);

  const [heroVisible, setHeroVisible] = useState(false);
  const [sectionsVisible, setSectionsVisible] = useState(false);
  const [railVisible, setRailVisible] = useState(false);
  useEffect(() => {
    const timer = setTimeout(() => {
      setHeroVisible(true);
      setTimeout(() => setSectionsVisible(true), 60);
      setTimeout(() => setRailVisible(true), 120);
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  const featuredTeams = kieTeamRankings.slice(0, 6).map((ranking) => {
    const team =
      teamList.find(
        (item) => normalizedName(item.name) === normalizedName(ranking.name),
      ) ??
      teams.find(
        (item) => normalizedName(item.name) === normalizedName(ranking.name),
      );
    return {
      team,
      id: team?.id ?? ranking.name,
      name: ranking.name,
      rank: ranking.rank,
      points: ranking.points,
    };
  });
  const homeKieStandings: Team[] = featuredTeams.slice(0, 5).map((entry) => ({
    ...(entry.team ?? {
      id: entry.id,
      name: entry.name,
      game: "BGMI",
      region: "India",
      rank: entry.rank,
      points: entry.points,
      kieRanked: true,
      trend: "—",
      initials: entry.name.slice(0, 2).toUpperCase(),
      accent: "rose",
      highlights: [],
    }),
    name: entry.name,
    rank: entry.rank,
    points: entry.points,
    kieRanked: true,
  }));
  const featuredTournaments = tournamentList
    .filter((item) => item.status !== "Completed")
    .slice(0, 4);
  const recentNews = articleList.slice(0, 3);

  const liveTournament =
    tournamentList.find((t) => t.status === "Live now") ||
    tournamentList.find((t) => t.status === "Upcoming") ||
    tournamentList[0];
  const isLive = tournamentList.some((t) => t.status === "Live now");
  const nextTournament =
    tournamentList.find((t) => t.status === "Upcoming") ||
    tournamentList.find((t) => t.status === "Live now") ||
    tournamentList[0];

  const totalTeams = teamList.length;
  const liveEvents = tournamentList.filter(
    (t) => t.status === "Live now",
  ).length;
  const upcomingEvents = tournamentList.filter(
    (t) => t.status === "Upcoming",
  ).length;
  const totalTournaments = tournamentList.length;

  const [kpiRef, kpiIntersecting] = useIntersectionObserver();

  return (
    <div className="page-content dashboard-page">
      {/* Hero Command Bar */}
      <header
        className={`hero-command-bar fade-in ${heroVisible ? "visible" : ""}`}
        role="banner"
      >
        <div className="hero-command-left">
          <div className="hero-brand">
            <span className="eyebrow">SEASON 2026 OVERVIEW</span>
            <h1
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                font: "800 clamp(24px, 4vw, 36px)/1.1 var(--serif)",
                color: "#0a0a0a",
                margin: "0 0 6px",
                letterSpacing: "-1px",
              }}
            >
              <img
                src="/images/core-symbol-red.png"
                alt=""
                width="42"
                height="42"
                style={{
                  width: "clamp(34px, 4vw, 42px)",
                  height: "clamp(34px, 4vw, 42px)",
                  objectFit: "contain",
                }}
              />
              CORE ESPORTS
            </h1>
          </div>
          <Link
            className="button button-primary"
            to="/calendar"
            style={{ height: "40px", marginBottom: "6px" }}
          >
            <CalendarDays size={16} />
            Calendar
            <ChevronRight size={15} />
          </Link>
        </div>
        <div
          className={`hero-command-right ${isLive ? "live" : "stale"}`}
          aria-live="polite"
          aria-atomic="true"
        >
          <span className={`pulse-dot ${isLive ? "" : "amber"}`} />
          <span className="status-text">
            {isLive ? "Live events" : "No live events"}
          </span>
        </div>
      </header>

      <DataNotice />

      {/* KPI Stat Ribbon - with horizontal scroll on mobile */}
      <div
        className="hero-stats-bar"
        role="region"
        aria-label="Key metrics"
        ref={kpiRef}
      >
        <div className="kpi-scroll-container">
          <div
            className={`hero-stat-item fade-in fade-in-delay-3 ${kpiIntersecting ? "visible" : ""}`}
          >
            <span className="hero-stat-icon">
              <Users size={18} />
            </span>
            <div>
              <StatCounter
                value={totalTeams}
                suffix="+"
                className="hero-stat-value"
                isVisible={kpiIntersecting}
              />
              <span className="hero-stat-label">Tracked Teams</span>
            </div>
          </div>
          <div
            className={`hero-stat-item fade-in fade-in-delay-3 ${kpiIntersecting ? "visible" : ""}`}
          >
            <span className="hero-stat-icon live">
              <Zap size={18} />
            </span>
            <div>
              <StatCounter
                value={liveEvents}
                className="hero-stat-value"
                isVisible={kpiIntersecting}
              />
              <span className="hero-stat-label">Live Events</span>
            </div>
          </div>
          <div
            className={`hero-stat-item fade-in fade-in-delay-3 ${kpiIntersecting ? "visible" : ""}`}
          >
            <span className="hero-stat-icon upcoming">
              <Target size={18} />
            </span>
            <div>
              <StatCounter
                value={upcomingEvents}
                className="hero-stat-value"
                isVisible={kpiIntersecting}
              />
              <span className="hero-stat-label">Upcoming</span>
            </div>
          </div>
          <div
            className={`hero-stat-item fade-in fade-in-delay-3 ${kpiIntersecting ? "visible" : ""}`}
          >
            <span className="hero-stat-icon prize">
              <Trophy size={18} />
            </span>
            <div>
              <StatCounter
                value={totalTournaments}
                className="hero-stat-value"
                isVisible={kpiIntersecting}
              />
              <span className="hero-stat-label">Tournaments</span>
            </div>
          </div>
        </div>
      </div>

      <div
        className={`dashboard-grid fade-in ${sectionsVisible ? "visible" : ""} fade-in-delay-4`}
      >
        <main className="dashboard-primary">
          {/* Featured Live Tournament Hero */}
          {liveTournament && (
            <section
              className={`hero-card featured-tournament fade-in ${sectionsVisible ? "visible" : ""} fade-in-delay-4`}
              aria-label={`Featured tournament ${liveTournament.name}`}
            >
              <div className="hero-background">
                <div className="hero-gradient" />
              </div>
              <div className="featured-tournament-content">
                <div
                  className={`game-banner ${liveTournament.color} ${getTournamentSeriesTheme(liveTournament)}`}
                  data-watermark={getTournamentSeriesMark(liveTournament)}
                >
                  <TournamentLogo item={liveTournament} size="normal" />
                  <span>{liveTournament.game}</span>
                </div>
                <div className="featured-tournament-status">
                  <span
                    className={`live-indicator ${liveTournament.status === "Live now" ? "" : "upcoming"}`}
                  >
                    <span
                      className={`pulse-dot ${liveTournament.status !== "Live now" ? "amber" : ""}`}
                    />
                    {liveTournament.status === "Live now"
                      ? "LIVE NOW"
                      : liveTournament.status.toUpperCase()}
                  </span>
                  <span className="tournament-tier">{liveTournament.tier}</span>
                </div>
                <div className="featured-tournament-heading">
                  <TournamentLogo item={liveTournament} size="large" />
                  <div>
                    <h2 id="featured-tournament-title">
                      {liveTournament.name}
                    </h2>
                    <p>
                      {liveTournament.location} · {liveTournament.date}
                    </p>
                  </div>
                </div>
                <div className="featured-tournament-prize">
                  <span className="prize-label">Prize Pool</span>
                  <b className="prize-amount">{liveTournament.prize}</b>
                </div>
                <div className="featured-tournament-actions">
                  <Link
                    to={`/tournaments/${liveTournament.id}`}
                    className="button button-primary hero-cta"
                  >
                    <Zap size={16} />
                    {liveTournament.status === "Live now"
                      ? "Follow Live"
                      : "View Tournament"}
                    <ArrowRight size={15} />
                  </Link>
                  <div className="featured-tournament-stats">
                    <div className="hero-stat-mini">
                      <span className="stat-value">{liveTournament.game}</span>
                      <span className="stat-label">Title</span>
                    </div>
                    <div className="hero-stat-mini">
                      <span className="stat-value">{liveTournament.tier}</span>
                      <span className="stat-label">Tier</span>
                    </div>
                  </div>
                </div>
              </div>
            </section>
          )}

          {/* Top Teams */}
          <SectionHeading
            title="Top KIE Teams"
            action={
              <Link className="text-link" to="/teams">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="team-grid-modern">
            {featuredTeams.map((entry) => {
              const earnings = calculateTeamEarnings(entry.name);
              return (
                <Link
                  key={entry.id}
                  className="home-team-card-modern"
                  to={entry.team ? `/teams/${entry.team.id}` : "/teams"}
                >
                  <div className="team-card-rank-badge">#{entry.rank}</div>
                  <div className="team-card-logo-wrapper">
                    {entry.team && (
                      <TeamLogo
                        team={entry.team}
                        size="large"
                        teams={teamList}
                      />
                    )}
                  </div>
                  <div className="team-card-info">
                    <h3 className="team-card-name">{entry.name}</h3>
                    <p className="team-card-meta">
                      <span>
                        {entry.team ? teamLocationLabel(entry.team) : "India"}
                      </span>
                      <span className="dot-separator" />
                      <span>{entry.team?.game ?? "BGMI"}</span>
                    </p>
                    <div className="team-card-stats">
                      <div className="stat-mini">
                        <span className="stat-value-mini">
                          {entry.points.toLocaleString()}
                        </span>
                        <span className="stat-label-mini">
                          KIE Points · Updated {kieRankingsSnapshot.teamDate}
                        </span>
                      </div>
                      <div className="stat-mini">
                        <span className="stat-value-mini">
                          {getTeamEarningsDisplay(earnings.totalEarnings)}
                        </span>
                        <span className="stat-label-mini">Career Earnings</span>
                      </div>
                    </div>
                    <div className="team-card-trend">
                      <TrendingUp size={12} className="trend-up" />
                      <span>
                        Top{" "}
                        {entry.rank <= 3 ? "3" : entry.rank <= 10 ? "10" : "20"}
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>

          {/* Live & Upcoming Tournaments */}
          <SectionHeading
            title="Live & Upcoming"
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
            action={
              <Link className="text-link" to="/calendar">
                Full calendar <ArrowRight size={14} />
              </Link>
            }
          />
          <EventList items={events.slice(0, 3)} />
        </main>

        <aside className="dashboard-aside event-info-card">
          <div
            className={`fade-in ${railVisible ? "visible" : ""} fade-in-delay-5`}
          >
            {/* KIE team rankings card */}
            <section className="card" style={{ padding: "20px" }}>
              <div className="card-header-modern">
                <div className="card-icon-wrapper">
                  <Zap size={16} />
                </div>
                <div>
                  <span className="card-overline">BGMI TEAM RANKINGS</span>
                  <h3 className="card-title">KIE Rankings</h3>
                </div>
              </div>
              <div className="snapshot-main">
                <StatCounter
                  value={kieRankingsSnapshot.teamsTotal}
                  className="snapshot-number"
                  isVisible={kpiIntersecting}
                />
                <span className="snapshot-unit">Ranked Teams</span>
              </div>
              <div className="snapshot-metrics-modern">
                <div className="metric-item">
                  <div className="metric-icon">
                    <CalendarDays size={16} />
                  </div>
                  <div>
                    <span className="metric-label">Last Updated</span>
                    <b className="metric-value">
                      {kieRankingsSnapshot.teamDate}
                    </b>
                  </div>
                </div>
                <div className="metric-item">
                  <div className="metric-icon">
                    <Trophy size={16} />
                  </div>
                  <div>
                    <span className="metric-label">Next Event</span>
                    <b className="metric-value">
                      {nextTournament?.name ?? "No upcoming event"}
                    </b>
                  </div>
                </div>
              </div>
              <Link to="/rankings" className="card-footer-link">
                View Full Rankings <ArrowRight size={13} />
              </Link>
            </section>

            {/* Top Standings - using modern card classes */}
            <section className="card" style={{ padding: "20px" }}>
              <div className="standings-tabs-modern">
                <span className="tab-active">BGMI · KIE POINTS</span>
                <span className="result-count">
                  Updated {kieRankingsSnapshot.teamDate}
                </span>
              </div>
              <Standings rows={homeKieStandings} />
              <Link to="/rankings" className="card-footer-link">
                View Full Standings <ArrowRight size={13} />
              </Link>
            </section>

            {/* Latest News - using modern card classes */}
            <section className="card" style={{ padding: "20px" }}>
              <div className="card-header-modern">
                <div className="card-icon-wrapper">
                  <Sparkles size={16} />
                </div>
                <div>
                  <span className="card-overline">LATEST NEWS</span>
                  <h3 className="card-title">Latest News</h3>
                </div>
              </div>
              {recentNews.map((article) => (
                <ArticleRow key={article.id} article={article} />
              ))}
              <Link to="/news" className="card-footer-link">
                All Articles <ArrowRight size={13} />
              </Link>
            </section>

            {/* CTA / Onboarding */}
            <section className="tip-card-modern">
              <div className="tip-icon-wrapper">
                <Sparkles size={20} />
              </div>
              <div>
                <h4>New to CORE ESPORTS?</h4>
                <p>
                  Discover teams, track tournaments, and build your esports
                  profile.
                </p>
                <Link to="/teams" className="button button-primary button-sm">
                  Explore Teams <ArrowRight size={13} />
                </Link>
              </div>
            </section>
          </div>
        </aside>
      </div>
    </div>
  );
}
