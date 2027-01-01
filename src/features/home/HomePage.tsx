import { MatchCenter } from "./MatchCenter";
import { upcomingSchedule } from "../../utils/eventSchedule";
import {
  eventStageTiming,
  indiaDateKey,
  isEventLiveToday,
} from "../../utils/matchCenter";
import { Link } from "react-router-dom";
import {
  getTournamentSeriesMark,
  getTournamentSeriesTheme,
} from "../../utils/tournamentLogo";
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
import { tournaments, teams, articles, type Team } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings-summary";
import {
  SectionHeading,
  TournamentCard,
  EventList,
  Standings,
  TeamLogo,
  TournamentLogo,
  ArticleRow,
} from "../ui";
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
  value,
  className,
  loading = false,
  error,
}: {
  value: number;
  className: string;
  loading?: boolean;
  error?: string | null;
}) {
  return (
    <b
      className={className}
      aria-busy={loading}
      title={error ? "Live count unavailable" : undefined}
    >
      {loading ? "…" : error ? "—" : value.toLocaleString()}
    </b>
  );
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
    loading: eventsLoading,
    error: eventsError,
    lastSuccessAt: eventsLastChecked,
    reload: reloadEvents,
  } = useApiResource(fetchTournaments, tournaments);
  const {
    data: articleList,
    error: articlesError,
    reload: reloadArticles,
  } = useApiResource(fetchArticles, articles);

  // Recheck once when returning to the app after a minute away. No
  // background interval or additional requests to filter Match Center.
  useEffect(() => {
    let hiddenAt = document.hidden ? Date.now() : null;
    const onVisibility = () => {
      if (document.hidden) {
        hiddenAt = Date.now();
      } else {
        const shouldRefresh =
          hiddenAt !== null && Date.now() - hiddenAt >= 60_000;
        hiddenAt = null;
        if (shouldRefresh) reloadEvents();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [reloadEvents]);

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

  const today = indiaDateKey();
  const liveTournament =
    tournamentList.find((t) => isEventLiveToday(t, today)) ||
    tournamentList.find(
      (t) => t.status === "Live now" && t.feedStatusVerified,
    ) ||
    tournamentList.find((t) => t.status === "Live now") ||
    tournamentList.find((t) => t.status === "Upcoming") ||
    tournamentList[0];
  // Bundled data and the last response are useful for browsing, but cannot
  // establish live status until the current request succeeds.
  const eventStatusVerified =
    !eventsLoading &&
    !eventsError &&
    tournamentList.some((t) => t.feedStatusVerified);
  const isLive =
    eventStatusVerified &&
    tournamentList.some((t) => isEventLiveToday(t, today));
  const featuredInProgress =
    eventStatusVerified &&
    liveTournament?.feedStatusVerified &&
    liveTournament.status === "Live now";
  const featuredIsLive =
    eventStatusVerified &&
    Boolean(liveTournament && isEventLiveToday(liveTournament, today));
  const stageTiming = liveTournament
    ? eventStageTiming(liveTournament, today)
    : undefined;
  const activeStage = stageTiming?.active;
  const nextStage = stageTiming?.next;
  const featuredStageLabel =
    liveTournament?.status !== "Completed" && (activeStage || nextStage);
  const featuredStatus =
    !eventStatusVerified || !liveTournament?.feedStatusVerified
      ? "STATUS UNVERIFIED"
      : featuredIsLive
        ? activeStage
          ? "SCHEDULED TODAY"
          : "LIVE EVENT"
        : featuredInProgress && stageTiming?.hasStages
          ? nextStage
            ? stageTiming.hasPast
              ? "BETWEEN STAGES"
              : "UPCOMING STAGE"
            : "SCHEDULE ENDED"
          : liveTournament?.status.toUpperCase();
  const formatStageDate = (value: string) =>
    new Intl.DateTimeFormat("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "Asia/Kolkata",
    }).format(new Date(value + "T12:00:00+05:30"));
  const stageDate = (range: NonNullable<typeof activeStage>) =>
    formatStageDate(range.start) +
    (range.start === range.end ? "" : " – " + formatStageDate(range.end));
  const homeDataError = Boolean(eventsError || teamsError || articlesError);
  const retryHomeData = () => {
    if (eventsError) reloadEvents();
    if (teamsError) reloadTeams();
    if (articlesError) reloadArticles();
  };
  const nextTournament =
    tournamentList.find((t) => t.status === "Upcoming") ||
    tournamentList.find((t) => t.status === "Live now") ||
    tournamentList[0];

  const totalTeams = teamList.length;
  const liveEvents = tournamentList.filter((t) =>
    isEventLiveToday(t, today),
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
            <span className="eyebrow">
              SEASON {new Date().getFullYear()} OVERVIEW
            </span>
            <h1
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                font: "800 clamp(24px, 4vw, 36px)/1.1 var(--serif)",
                color: "var(--ink)",
                margin: "0 0 6px",
                letterSpacing: "-1px",
              }}
            >
              <img
                className="core-brand-light"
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
              <img
                className="core-brand-dark"
                src="/images/core-symbol-dark.png"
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
            {eventsLoading
              ? "Checking live status"
              : !eventStatusVerified
                ? "Live status unavailable"
                : isLive
                  ? "Live events"
                  : "No live events"}
          </span>
        </div>
      </header>

      {homeDataError && (
        <div className="data-notice home-data-notice" role="status">
          <span>
            Live data is temporarily unavailable. Showing saved information.
          </span>
          <button
            type="button"
            className="button button-secondary"
            onClick={retryHomeData}
          >
            Retry
          </button>
        </div>
      )}

      {/* Featured Live Tournament Hero - first, before season statistics */}
      {liveTournament && (
        <section
          className={`hero-card featured-tournament ${getTournamentSeriesTheme(liveTournament)} fade-in ${sectionsVisible ? "visible" : ""} fade-in-delay-4`}
          data-watermark={getTournamentSeriesMark(liveTournament)}
          aria-label={`Featured tournament ${liveTournament.name}`}
        >
          <div className="hero-background">
            <div className="hero-gradient" />
          </div>
          <div
            className={`featured-tournament-content${featuredStageLabel ? " has-stage-summary" : ""}`}
          >
            <div className="featured-tournament-status">
              <span
                className={`live-indicator ${featuredStatus === "STATUS UNVERIFIED" ? "unverified" : featuredIsLive ? "" : "upcoming"}`}
              >
                <span
                  className={`pulse-dot ${featuredIsLive ? "" : "amber"}`}
                />
                {featuredStatus}
              </span>
              {liveTournament.tier?.trim() && (
                <span className="tournament-tier">{liveTournament.tier}</span>
              )}
            </div>
            <div className="featured-tournament-heading">
              <TournamentLogo item={liveTournament} size="large" />
              <div>
                <h2 id="featured-tournament-title">{liveTournament.name}</h2>
                <p>
                  {[liveTournament.location, liveTournament.date]
                    .filter(Boolean)
                    .join(" · ")}
                </p>
              </div>
            </div>
            {featuredStageLabel && (
              <div className="featured-stage-summary">
                <span>
                  {activeStage ? "Scheduled stage" : "Next scheduled stage"}
                </span>
                <b>{featuredStageLabel.stage}</b>
                <small>{stageDate(featuredStageLabel)}</small>
              </div>
            )}
            <div className="featured-tournament-prize">
              <span className="prize-label">Prize Pool</span>
              <b className="prize-amount">{liveTournament.prize}</b>
            </div>
            <div className="featured-tournament-actions">
              <Link
                to={`/tournaments/${liveTournament.id}${featuredInProgress ? "#results" : ""}`}
                className="button button-primary hero-cta"
              >
                <Zap size={16} />
                {featuredIsLive
                  ? "Live Standings"
                  : featuredInProgress
                    ? "View Standings"
                    : "View Tournament"}
                <ArrowRight size={15} />
              </Link>
              {featuredInProgress && (
                <Link
                  className="featured-event-overview"
                  to={`/tournaments/${liveTournament.id}`}
                >
                  Tournament overview <ArrowRight size={14} />
                </Link>
              )}
              <div className="featured-tournament-stats">
                <div className="hero-stat-mini">
                  <span className="stat-value">{liveTournament.game}</span>
                  <span className="stat-label">Title</span>
                </div>
                <div className="hero-stat-mini">
                  <span className="stat-value">
                    {liveTournament.tier?.trim() || "Not listed"}
                  </span>
                  <span className="stat-label">Tier</span>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      <MatchCenter
        events={tournamentList}
        verified={eventStatusVerified}
        loading={eventsLoading}
        lastChecked={eventsLastChecked}
        onRefresh={reloadEvents}
      />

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
                loading={teamsLoading}
                error={teamsError}
                className="hero-stat-value"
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
                loading={eventsLoading}
                error={eventsError}
                className="hero-stat-value"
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
                loading={eventsLoading}
                error={eventsError}
                className="hero-stat-value"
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
                loading={eventsLoading}
                error={eventsError}
                className="hero-stat-value"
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
            title={
              eventStatusVerified ? "Live & Upcoming" : "Saved tournaments"
            }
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
                statusUnverified={!eventStatusVerified}
                favorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
              />
            ))}
          </div>

          {/* Event Calendar */}
          <SectionHeading
            title={eventStatusVerified ? "Event Calendar" : "Saved schedule"}
            action={
              <Link className="text-link" to="/calendar">
                Full calendar <ArrowRight size={14} />
              </Link>
            }
          />
          <EventList items={upcomingSchedule(tournamentList)} />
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
                    <span className="metric-label">
                      {eventStatusVerified ? "Next Event" : "Saved Event"}
                    </span>
                    <b className="metric-value">
                      {nextTournament?.name ??
                        (eventStatusVerified
                          ? "No upcoming event"
                          : "No saved event")}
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
