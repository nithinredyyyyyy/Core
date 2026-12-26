import { useMemo } from "react";
import { indexPlayers } from "../../utils/playerIdentity";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronRight,
  ArrowUpRight,
  Trophy,
  Users,
  MapPin,
  Crosshair,
  CalendarDays,
} from "lucide-react";
import {
  tournaments,
  teams,
  tournamentRosters,
  type Tournament,
} from "../../data";
import { Card, SectionHeading, EmptyPage, PageLoading } from "../ui";
import { usePlayerProfiles } from "../../hooks/usePlayerProfiles";
import { findKnownTeam, normalizedName } from "../../utils/teamLookup";
import { PlayerAvatar } from "../../components/PlayerAvatar";
import { TeamLogo } from "../ui";

function playerLineups(
  matches: (name: string) => boolean,
): Array<{
  event: Tournament;
  teamName: string;
  position: string;
  roster: { players: string[]; captain?: string };
}> {

  const res: Array<{
    event: Tournament;
    teamName: string;
    position: string;
    roster: { players: string[]; captain?: string };
  }> = [];
  for (const event of tournaments) {
    for (const [teamName, roster] of Object.entries(
      tournamentRosters[event.id] ?? {},
    )) {
      if (
        roster.players.some(matches)
      ) {
        res.push({ event, teamName, position: "Starter", roster });
      } else if ((roster.substitutes ?? []).some(matches)) {
        res.push({ event, teamName, position: "Substitute", roster });
      }
    }
  }
  return res.sort(
    (a, b) =>
      (Date.parse(b.event.startDate ?? b.event.date) || 0) - (Date.parse(a.event.startDate ?? a.event.date) || 0),
  );
}

export function PlayerProfilePage() {
  const { id = "" } = useParams();
  const { profiles, loaded } = usePlayerProfiles();
  const index = useMemo(() => indexPlayers(profiles), [profiles]);
  const profile = index.route(id);
  const lineups = useMemo(() => !loaded || profile === null ? [] : playerLineups(
    (name) => profile ? index.name(name) === profile : index.link(name) === id,
  ), [id, index, loaded, profile]);
  const playerName = profile?.name ?? id.replaceAll("-", " ").toUpperCase();
  const currentTeam = profile?.currentTeam ?? lineups[0]?.teamName;
  const team =
    (currentTeam ? findKnownTeam(currentTeam) : undefined) ??
    teams.find(
      (entry) =>
        currentTeam && normalizedName(entry.name) === normalizedName(currentTeam),
    );
  if (!loaded) return <PageLoading />;
  if (profile === null)
    return <EmptyPage title="Multiple players share this name" description="Open a player from the search results to select a specific profile." />;
  if (!profile && !lineups.length)
    return (
      <EmptyPage
        title="Player profile not found"
        description="This player is not in the registered lineups currently tracked by CORE."
      />
    );
  return (
    <div className="page-content profile-page">
      <Link to={team ? `/teams/${team.id}` : "/teams"} className="back-link">
        <ChevronLeft size={16} />
        {team ? `Back to ${team.name}` : "All teams"}
      </Link>
      <header className="player-profile-hero">
        <div className="player-profile-identity">
          <div className="player-profile-portrait-wrap">
            <PlayerAvatar name={playerName} size="large" />
            <span className="player-profile-live-mark" aria-hidden="true" />
          </div>
          <div className="player-profile-copy">
            <span className="player-profile-kicker">CORE PLAYER FILE</span>
            <h1>{playerName}</h1>
            <div className="player-profile-meta">
              <span>
                <MapPin size={13} />
                {profile?.nationality ?? "Nationality not listed"}
              </span>
              <span>
                <Crosshair size={13} />
                {profile?.role ?? lineups[0]?.position ?? "Competitive player"}
              </span>
              {profile?.born && (
                <span>
                  <CalendarDays size={13} />
                  Born {profile.born}
                </span>
              )}
            </div>
            <div className="player-profile-teamline">
              {team && <TeamLogo team={team} size="small" teams={teams} />}
              <span>
                <small>REPRESENTING</small>
                <b>
                  {currentTeam ?? lineups[0]?.teamName ?? "Team not listed"}
                </b>
              </span>
              {team && (
                <Link
                  className="player-profile-team-link"
                  to={`/teams/${team.id}`}
                >
                  Team profile <ArrowUpRight size={14} />
                </Link>
              )}
            </div>
          </div>
        </div>
        <aside
          className="player-profile-highlight"
          aria-label="Player highlights"
        >
          <small>PLAYER SNAPSHOT</small>
          {profile?.kieRanking ? (
            <div className="player-profile-highlight-stat">
              <span>KIE RANK</span>
              <b>#{profile.kieRanking.rank}</b>
              <small>{profile.kieRanking.points.toLocaleString()} points</small>
            </div>
          ) : profile?.stats ? (
            <div className="player-profile-highlight-stat">
              <span>CAREER FINISHES</span>
              <b>{profile.stats.totalFinishes.toLocaleString()}</b>
              <small>
                Across {profile.stats.matches.toLocaleString()} matches
              </small>
            </div>
          ) : (
            <div className="player-profile-highlight-empty">
              Ranking and career highlights appear when verified records are
              available.
            </div>
          )}
          {team && (
            <Link to={`/teams/${team.id}`} className="player-profile-cta">
              View team <ArrowUpRight size={14} />
            </Link>
          )}
        </aside>
      </header>
      {profile?.kieRanking && (
        <>
          <SectionHeading
            title="KIE player ranking"
            action={<span className="result-count">Latest listed ranking</span>}
          />
          <div className="player-stat-grid kie-player-stat-grid">
            <Card>
              <small>KIE RANK</small>
              <b>#{profile.kieRanking.rank}</b>
              <span>Decay-adjusted leaderboard position</span>
            </Card>
            <Card>
              <small>KIE POINTS</small>
              <b>{profile.kieRanking.points.toLocaleString()}</b>
              <span>Current ranking points</span>
            </Card>
            <Card>
              <small>KIE ELIMS</small>
              <b>{profile.kieRanking.eliminations.toLocaleString()}</b>
              <span>Eliminations on the ranking board</span>
            </Card>
            <Card>
              <small>RANK MOVEMENT</small>
              <b>{profile.kieRanking.change}</b>
              <span>Since the prior ranking</span>
            </Card>
          </div>
        </>
      )}
      {profile?.stats ? (
        <>
          <SectionHeading
            title="Career stats"
            action={<span className="result-count">Career hitboard</span>}
          />
          <div className="player-stat-grid">
            <Card>
              <small>TOTAL FINISHES</small>
              <b>{profile.stats.totalFinishes.toLocaleString()}</b>
              <span>Tracked across listed matches</span>
            </Card>
            <Card>
              <small>MATCHES</small>
              <b>{profile.stats.matches.toLocaleString()}</b>
              <span>Career hitboard</span>
            </Card>
            <Card>
              <small>FINISHES PER MATCH</small>
              <b>{profile.stats.finishesPerMatch.toFixed(2)}</b>
              <span>Overall rate</span>
            </Card>
            <Card>
              <small>FINALS FINISHES</small>
              <b>{profile.stats.finalsFinishes.toLocaleString()}</b>
              <span>Finishes in finals</span>
            </Card>
          </div>
          {profile.hitboardSplit && (
            <Card className="hitboard-splits">
              <div>
                <small>BGIS</small>
                <b>{profile.hitboardSplit.bgis}</b>
              </div>
              <div>
                <small>BMPS</small>
                <b>{profile.hitboardSplit.bmps}</b>
              </div>
              <div>
                <small>BMSD</small>
                <b>{profile.hitboardSplit.bmsd}</b>
              </div>
              <div>
                <small>GLOBAL & INTERNATIONAL</small>
                <b>{profile.hitboardSplit.global ?? "—"}</b>
              </div>
              <p>Finishes by competition group on the official hitboard.</p>
            </Card>
          )}
        </>
      ) : (
        <>
          <SectionHeading title="Career stats" />
          <Card className="profile-note-card">
            <p>
              This player is included in the KIE ranking, but does not appear on
              the currently published global career hitboard. Career totals are
              not shown to avoid mixing event-only stats with career totals.
            </p>
          </Card>
        </>
      )}
      {profile?.eventStats?.length ? (
        <>
          <SectionHeading
            title="Tournament statistics"
            action={
              <span className="result-count">
                Event data · not career totals
              </span>
            }
          />
          <Card className="profile-results">
            <div
              className="player-history-scroll"
              data-horizontal-scroll="true"
            >
              <table className="player-history-table event-stats-table">
                <thead>
                  <tr>
                    <th>Tournament</th>
                    <th>Stage</th>
                    <th>Matches</th>
                    <th>Finishes</th>
                    <th>FPM</th>
                    <th>Knocks</th>
                    <th>Headshots</th>
                    <th>Grenade finishes</th>
                    <th>Powerplay finishes</th>
                    <th>Avg survival</th>
                    <th>Team contribution</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.eventStats.map((stat) => (
                    <tr key={`${stat.event}-${stat.stage}`}>
                      <td>
                        <b>{stat.event}</b>
                      </td>
                      <td>{stat.stage}</td>
                      <td>{stat.matches}</td>
                      <td>{stat.finishes}</td>
                      <td>{stat.fpm.toFixed(2)}</td>
                      <td>{stat.knocks ?? "—"}</td>
                      <td>{stat.headshots ?? "—"}</td>
                      <td>{stat.grenadeFinishes ?? "—"}</td>
                      <td>{stat.powerplayFinishes ?? "—"}</td>
                      <td>
                        {stat.avgSurvivalSeconds
                          ? `${Math.floor(stat.avgSurvivalSeconds / 60)}:${String(stat.avgSurvivalSeconds % 60).padStart(2, "0")}`
                          : "—"}
                      </td>
                      <td>{stat.teamContribution ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : null}
      <SectionHeading
        title="Achievements"
        action={
          <span className="result-count">
            {profile?.results?.length
              ? `${profile.results.length} results`
              : "Team results are labelled"}
          </span>
        }
      />
      {profile?.results?.length ? (
        <Card className="profile-results">
          <div className="player-history-scroll" data-horizontal-scroll="true">
            <table className="player-history-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Place</th>
                  <th>Tournament</th>
                  <th>Team</th>
                  <th>Prize</th>
                </tr>
              </thead>
              <tbody>
                {profile.results.map((result) => (
                  <tr key={`${result.date}-${result.event}`}>
                    <td>{result.date}</td>
                    <td>
                      <b>{result.place}</b>
                    </td>
                    <td>{result.event}</td>
                    <td>{result.team}</td>
                    <td>{result.prize}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      ) : profile?.achievements.length ? (
        <Card className="profile-results">
          {profile.achievements.map((achievement, index) => (
            <div
              className="profile-result-row profile-achievement"
              key={`${achievement.event}-${achievement.year}-${index}`}
            >
              <span className="profile-result-rank">
                <Trophy size={15} />
              </span>
              <span>
                <b>
                  {achievement.title} · {achievement.event}
                </b>
                <small>
                  {achievement.year}
                  {achievement.detail ? ` · ${achievement.detail}` : ""}
                </small>
              </span>
              <em>{achievement.distinction ?? "Team result"}</em>
            </div>
          ))}
        </Card>
      ) : (
        <Card className="profile-note-card">
          <p>
            No tournament result rows are currently loaded for this player. The
            KIE leaderboard record and rank movement above are available for
            this profile.
          </p>
        </Card>
      )}
      {profile?.awards?.length ? (
        <>
          <SectionHeading
            title="Awards"
            action={
              <span className="result-count">
                {profile.awards.length} awards
              </span>
            }
          />
          <Card className="profile-results">
            <div
              className="player-history-scroll"
              data-horizontal-scroll="true"
            >
              <table className="player-history-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Award</th>
                    <th>Tournament</th>
                    <th>Team</th>
                    <th>Prize</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.awards.map((award) => (
                    <tr key={`${award.date}-${award.event}-${award.award}`}>
                      <td>{award.date}</td>
                      <td>
                        <b>{award.award}</b>
                      </td>
                      <td>{award.event}</td>
                      <td>{award.team}</td>
                      <td>{award.prize}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : null}
      {profile?.history?.length ? (
        <>
          <SectionHeading title="Team history" />
          <Card className="profile-results">
            <div
              className="player-history-scroll"
              data-horizontal-scroll="true"
            >
              <table className="player-history-table">
                <thead>
                  <tr>
                    <th>Joined</th>
                    <th>Left</th>
                    <th>Team</th>
                  </tr>
                </thead>
                <tbody>
                  {profile.history.map((entry) => (
                    <tr key={`${entry.join}-${entry.team}`}>
                      <td>{entry.join}</td>
                      <td>{entry.leave}</td>
                      <td>
                        <b>{entry.team}</b>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </>
      ) : null}
      {lineups.length > 0 && (
        <>
          <SectionHeading title="Registered lineups" />
          <Card className="profile-results">
            {lineups.map(({ event, teamName, position, roster }) => (
              <Link
                className="profile-result-row"
                to={`/tournaments/${event.id}`}
                key={`${event.id}-${teamName}`}
              >
                <span className="profile-result-rank">
                  <Users size={15} />
                </span>
                <span>
                  <b>{teamName}</b>
                  <small>
                    {event.name} · {position}
                    {roster.captain?.toLowerCase() === playerName.toLowerCase()
                      ? " · Captain"
                      : ""}
                  </small>
                </span>
                <ChevronRight size={16} />
              </Link>
            ))}
          </Card>
        </>
      )}
    </div>
  );
}
