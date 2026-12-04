import { Link } from "react-router-dom";
import { CalendarDays, Trophy, ArrowRight, Activity, CircleHelp, ArrowUpRight, ChevronRight } from "lucide-react";
import { tournaments, teams, articles, events, rankingUpdatedAt } from "../../data";
import { kieRankingsSnapshot } from "../../data/rankings";
import { DataNotice, SectionHeading, Card, TournamentCard, EventList, Standings, TeamLogo, ArticleRow } from "../ui";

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

  return (
    <div className="page-content dashboard-page">
      <div className="welcome-row">
        <div>
          <div className="eyebrow">SEASON OVERVIEW</div>
          <h1>Your esports dashboard</h1>
          <p>Follow the tournaments, teams and stories shaping the season.</p>
        </div>
        <Link className="button button-secondary" to="/calendar">
          <CalendarDays size={16} />
          This week
          <ChevronRight size={15} />
        </Link>
      </div>
      <DataNotice />
      <div className="dashboard-grid">
        <div className="dashboard-primary">
          <Card className="hero-card">
            <div className="hero-copy">
              <span className="hero-kicker">
                <span className="live-dot" /> INDIA'S ESPORTS HUB
              </span>
              <h2>
                Where every
                <br />
                match matters.
              </h2>
              <p>
                Your home for tournaments, teams and the stories behind every
                match.
              </p>
              <Link className="button button-primary" to="/tournaments">
                Explore tournaments
                <ArrowRight size={16} />
              </Link>
            </div>
            <div className="hero-art">
              <div className="hero-art-circle">
                <Trophy size={47} strokeWidth={1.3} />
              </div>
              <div className="hero-stat">
                <span>BGMI · CEGC 2026</span>
                <b>Live now</b>
                <small>
                  <span className="live-dot" /> Group Stage 1
                </small>
              </div>
            </div>
          </Card>
          <SectionHeading
            title="Featured teams"
            action={
              <Link className="text-link" to="/teams">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="team-grid">
            {featuredTeams.map((team) => (
              <Link
                key={team.id}
                className="home-team-card"
                to={`/teams/${team.id}`}
              >
                <div className="home-team-card-logo">
                  <TeamLogo team={team} size="normal" teams={teams} />
                </div>
                <div className="home-team-card-info">
                  <div className="home-team-card-name-row">
                    <b className="home-team-card-name">{team.name}</b>
                    <span className="home-team-card-rank">#{team.rank}</span>
                  </div>
                  <p className="home-team-card-region">
                    {team.region} · {team.game}
                  </p>
                  {team.earnings && team.earnings > 0 && (
                    <div className="home-team-card-earnings">
                      <span>₹{(team.earnings / 100000).toFixed(1)}L</span>
                      <small>Career earnings</small>
                    </div>
                  )}
                </div>
              </Link>
            ))}
          </div>
          <SectionHeading
            title="Live & upcoming"
            action={
              <Link className="text-link" to="/tournaments">
                View all <ArrowRight size={14} />
              </Link>
            }
          />
          <div className="tournament-grid">
            {featuredTournaments.map((item) => (
              <TournamentCard
                key={item.id}
                item={item}
                favorite={favorites.includes(item.id)}
                onFavorite={() => toggleFavorite(item.id)}
              />
            ))}
          </div>
          <SectionHeading
            title="Event calendar"
            action={
              <Link className="text-link" to="/calendar">
                Full calendar <ArrowRight size={14} />
              </Link>
            }
          />
          <EventList items={events.slice(0, 3)} />
        </div>
        <aside className="dashboard-aside">
          <Card className="summary-card">
            <div className="card-topline">
              <span className="card-overline">BGMI DATA SNAPSHOT</span>
              <span className="soft-icon">
                <Activity size={17} />
              </span>
            </div>
            <div className="snapshot-number">
              {kieRankingsSnapshot.teamsTotal} <span>ranked teams</span>
            </div>
            <p className="snapshot-note">KRAFTON India Esports leaderboard</p>
            <div className="snapshot-metrics">
              <div>
                <span>Rankings updated</span>
                <b>{kieRankingsSnapshot.teamDate}</b>
              </div>
              <div>
                <span>Next BGMI event</span>
                <b>Nov 15</b>
              </div>
            </div>
          </Card>
          <Card className="standings-card">
            <SectionHeading
              title="Top KIE standings"
              action={
                <Link
                  className="icon-link"
                  to="/rankings"
                  aria-label="View rankings"
                >
                  <ArrowUpRight size={17} />
                </Link>
              }
            />
            <div className="standings-tabs">
              <span className="tab-active">BGMI · KIE POINTS</span>
              <span className="result-count">Updated {rankingUpdatedAt}</span>
            </div>
            <Standings rows={teams.slice(0, 4)} teams={teams} />
          </Card>
          <Card className="news-card">
            <SectionHeading
              title="Latest news"
              action={
                <Link className="icon-link" to="/news" aria-label="View news">
                  <ArrowUpRight size={17} />
                </Link>
              }
            />
            {recentNews.map((article) => (
              <ArticleRow key={article.id} article={article} />
            ))}
          </Card>
          <div className="tip-card">
            <div className="tip-icon">
              <CircleHelp size={18} />
            </div>
            <div>
              <b>New to CORE ESPORTS?</b>
              <p>Find your team and follow your favorite tournaments.</p>
              <Link to="/teams">
                Explore teams <ArrowRight size={13} />
              </Link>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}