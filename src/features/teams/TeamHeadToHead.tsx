import { Link, useParams } from "react-router-dom";
import { ChevronLeft } from "lucide-react";
import {
  teams,
  tournaments,
  tournamentStandings,
  tournamentStageStandings,
  tournamentAwards,
} from "../../data";
import { SectionHeading, Card, EmptyPage } from "../../features/ui";
import {
  calculateTeamEarnings,
  getTeamEarningsDisplay,
} from "../../utils/teamEarnings";

function TeamHeadToHead() {
  const { id: team1, opponentId: team2 } = useParams<{
    id: string;
    opponentId: string;
  }>();
  const t1 = team1 ? teams.find((t) => t.id === team1) : null;
  const t2 = team2 ? teams.find((t) => t.id === team2) : null;

  if (!team1 || !team2 || !t1 || !t2) {
    return (
      <EmptyPage
        title="Teams not found"
        description="Select two teams from the teams page to compare them."
      />
    );
  }

  if (team1 === team2) {
    return (
      <EmptyPage
        title="Same team selected"
        description="Please select two different teams to compare."
      />
    );
  }

  // Find common tournaments
  const commonTournaments: Array<{
    id: string;
    name: string;
    t1Rank: number | null;
    t2Rank: number | null;
    t1Stage: string | null;
    t2Stage: string | null;
    winner: "t1" | "t2" | "tie" | null;
  }> = [];

  for (const [tid, standings] of Object.entries(tournamentStandings)) {
    const s1 = standings.find((s) => s.name === t1.name);
    const s2 = standings.find((s) => s.name === t2.name);
    if (s1 || s2) {
      const tournamentName = tournaments.find((t) => t.id === tid)?.name ?? tid;
      commonTournaments.push({
        id: tid,
        name: tournamentName,
        t1Rank: s1?.rank ?? null,
        t2Rank: s2?.rank ?? null,
        t1Stage: null,
        t2Stage: null,
        winner:
          s1 && s2
            ? s1.rank < s2.rank
              ? "t1"
              : s2.rank < s1.rank
                ? "t2"
                : "tie"
            : s1
              ? "t1"
              : "t2",
      });
    }
  }

  // Try to get stage-level data
  for (const ct of commonTournaments) {
    const stages = tournamentStageStandings[ct.id];
    if (stages) {
      for (const stage of stages) {
        const s1 = stage.standings.find((s) => s.name === t1.name);
        const s2 = stage.standings.find((s) => s.name === t2.name);
        if (s1 && !ct.t1Stage) ct.t1Stage = `${stage.stage} #${s1.rank}`;
        if (s2 && !ct.t2Stage) ct.t2Stage = `${stage.stage} #${s2.rank}`;
      }
    }
  }

  // Sort by most recent (approximate by tournament ID or just reverse)
  commonTournaments.reverse();

  // Head-to-head summary
  const t1Wins = commonTournaments.filter((c) => c.winner === "t1").length;
  const t2Wins = commonTournaments.filter((c) => c.winner === "t2").length;
  const ties = commonTournaments.filter((c) => c.winner === "tie").length;

  // Team prizes using accurate calculation
  const t1Earnings = calculateTeamEarnings(t1.name);
  const t2Earnings = calculateTeamEarnings(t2.name);

  const t1Prizes = t1Earnings.earningsByEvent.map((e) => ({
    tournament: e.tournamentName,
    place: e.place,
    amount: e.amountFormatted,
  }));

  const t2Prizes = t2Earnings.earningsByEvent.map((e) => ({
    tournament: e.tournamentName,
    place: e.place,
    amount: e.amountFormatted,
  }));

  // Team awards
  const getTeamAwards = (teamName: string) => {
    const awards: Array<{
      tournament: string;
      award: string;
      player?: string;
      prize?: string;
    }> = [];
    for (const [tid, awardList] of Object.entries(tournamentAwards)) {
      const tournamentName = tournaments.find((t) => t.id === tid)?.name ?? tid;
      for (const a of awardList) {
        if (a.team?.toLowerCase().includes(teamName.toLowerCase())) {
          awards.push({
            tournament: tournamentName,
            award: a.award,
            player: a.player,
            prize: a.prize,
          });
        }
      }
    }
    return awards;
  };

  const t1Awards = getTeamAwards(t1.name);
  const t2Awards = getTeamAwards(t2.name);

  return (
    <div className="page-content compare-page">
      <Link to="/teams" className="back-link">
        <ChevronLeft size={16} />
        Back to teams
      </Link>

      <h1 className="comparison-title">
        {t1.name} vs {t2.name}
      </h1>
      <div className="compare-header">
        <div className="team-side">
          <Link to={`/teams/${t1.id}`} className="team-link">
            <div className="team-avatar">
              <span className="team-logo-wrapper">
                {t1.logoUrl ? (
                  <img
                    src={t1.logoUrl}
                    alt={t1.name}
                    className="team-logo-large"
                  />
                ) : (
                  <b className="team-initials-large">{t1.initials}</b>
                )}
              </span>
            </div>
            <div className="team-info">
              <b>{t1.name}</b>
              <span>
                {t1.region} ·{" "}
                {t1.kieRanked
                  ? `#${t1.rank} KIE · ${t1.points.toLocaleString()} pts`
                  : "No KIE ranking"}
              </span>
            </div>
          </Link>
        </div>

        <div className="vs-divider">
          <span className="vs-badge">VS</span>
          <div className="h2h-summary">
            <span>
              <b>{t1Wins}</b> wins
            </span>
            <span>
              <b>{ties}</b> ties
            </span>
            <span>
              <b>{t2Wins}</b> wins
            </span>
          </div>
        </div>

        <div className="team-side">
          <Link to={`/teams/${t2.id}`} className="team-link">
            <div className="team-info right">
              <b>{t2.name}</b>
              <span>
                {t2.region} ·{" "}
                {t2.kieRanked
                  ? `#${t2.rank} KIE · ${t2.points.toLocaleString()} pts`
                  : "No KIE ranking"}
              </span>
            </div>
            <div className="team-avatar">
              <span className="team-logo-wrapper">
                {t2.logoUrl ? (
                  <img
                    src={t2.logoUrl}
                    alt={t2.name}
                    className="team-logo-large"
                  />
                ) : (
                  <b className="team-initials-large">{t2.initials}</b>
                )}
              </span>
            </div>
          </Link>
        </div>
      </div>

      <div className="compare-stats">
        <Card>
          <SectionHeading title="Overall Stats Comparison" />
          <div className="stat-comparison-grid">
            <div className="stat-row">
              <span className="stat-label">Current KIE Rank</span>
              <div className="stat-values">
                <span
                  className={`stat-value ${t1.kieRanked && t2.kieRanked && t1.rank < t2.rank ? "better" : ""}`}
                >
                  {t1.kieRanked ? `#${t1.rank}` : "—"}
                </span>
                <span className="stat-separator">—</span>
                <span
                  className={`stat-value ${t1.kieRanked && t2.kieRanked && t2.rank < t1.rank ? "better" : ""}`}
                >
                  {t2.kieRanked ? `#${t2.rank}` : "—"}
                </span>
              </div>
            </div>
            <div className="stat-row">
              <span className="stat-label">KIE Points</span>
              <div className="stat-values">
                <span
                  className={`stat-value ${t1.kieRanked && t2.kieRanked && t1.points > t2.points ? "better" : ""}`}
                >
                  {t1.kieRanked ? t1.points.toLocaleString() : "—"}
                </span>
                <span className="stat-separator">—</span>
                <span
                  className={`stat-value ${t1.kieRanked && t2.kieRanked && t2.points > t1.points ? "better" : ""}`}
                >
                  {t2.kieRanked ? t2.points.toLocaleString() : "—"}
                </span>
              </div>
            </div>
            <div className="stat-row">
              <span className="stat-label">Region</span>
              <div className="stat-values">
                <span>{t1.region}</span>
                <span className="stat-separator">—</span>
                <span>{t2.region}</span>
              </div>
            </div>
            <div className="stat-row">
              <span className="stat-label">Game</span>
              <div className="stat-values">
                <span>{t1.game}</span>
                <span className="stat-separator">—</span>
                <span>{t2.game}</span>
              </div>
            </div>
            <div className="stat-row">
              <span className="stat-label">Career Earnings</span>
              <div className="stat-values">
                <span
                  className={`stat-value ${t1Earnings.totalEarnings > t2Earnings.totalEarnings ? "better" : ""}`}
                >
                  {getTeamEarningsDisplay(t1Earnings.totalEarnings)}
                </span>
                <span className="stat-separator">—</span>
                <span
                  className={`stat-value ${t2Earnings.totalEarnings > t1Earnings.totalEarnings ? "better" : ""}`}
                >
                  {getTeamEarningsDisplay(t2Earnings.totalEarnings)}
                </span>
              </div>
            </div>
          </div>
        </Card>
      </div>

      {commonTournaments.length > 0 && (
        <Card>
          <SectionHeading
            title="Head-to-Head Tournament History"
            action={
              <span className="result-count">
                {commonTournaments.length} common tournaments
              </span>
            }
          />
          <div className="h2h-table-wrap" data-horizontal-scroll="true">
            <table aria-label="Head-to-head tournament history">
              <thead>
                <tr>
                  <th scope="col">Tournament</th>
                  <th scope="col">{t1.name}</th>
                  <th scope="col">{t2.name}</th>
                  <th scope="col">Advantage</th>
                </tr>
              </thead>
              <tbody>
                {commonTournaments.map((ct) => (
                  <tr key={ct.id}>
                    <td>
                      <Link
                        to={`/tournaments/${ct.id}`}
                        className="tournament-link"
                      >
                        {ct.name}
                      </Link>
                    </td>
                    <td>
                      {ct.t1Rank ? (
                        <>
                          <b>#{ct.t1Rank}</b>
                          {ct.t1Stage && <small> · {ct.t1Stage}</small>}
                        </>
                      ) : (
                        <span className="did-not-play">DNP</span>
                      )}
                    </td>
                    <td>
                      {ct.t2Rank ? (
                        <>
                          <b>#{ct.t2Rank}</b>
                          {ct.t2Stage && <small> · {ct.t2Stage}</small>}
                        </>
                      ) : (
                        <span className="did-not-play">DNP</span>
                      )}
                    </td>
                    <td>
                      {ct.winner === "t1" && (
                        <span className="advantage-badge t1">{t1.name}</span>
                      )}
                      {ct.winner === "t2" && (
                        <span className="advantage-badge t2">{t2.name}</span>
                      )}
                      {ct.winner === "tie" && (
                        <span className="advantage-badge tie">Tie</span>
                      )}
                      {ct.winner === null && (
                        <span className="advantage-badge na">N/A</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {(t1Prizes.length > 0 || t2Prizes.length > 0) && (
        <Card>
          <SectionHeading title="Prize Winnings" />
          <div className="prize-comparison">
            <div className="prize-column">
              <h4>{t1.name}</h4>
              {t1Prizes.length > 0 ? (
                <ul>
                  {t1Prizes.map((p, i) => (
                    <li key={i}>
                      <span>{p.place}</span>
                      <span>{p.amount}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-data">No prize data</p>
              )}
            </div>
            <div className="prize-column">
              <h4>{t2.name}</h4>
              {t2Prizes.length > 0 ? (
                <ul>
                  {t2Prizes.map((p, i) => (
                    <li key={i}>
                      <span>{p.place}</span>
                      <span>{p.amount}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-data">No prize data</p>
              )}
            </div>
          </div>
        </Card>
      )}

      {(t1Awards.length > 0 || t2Awards.length > 0) && (
        <Card>
          <SectionHeading title="Team Awards" />
          <div className="awards-comparison">
            <div className="awards-column">
              <h4>{t1.name}</h4>
              {t1Awards.length > 0 ? (
                <ul>
                  {t1Awards.map((a, i) => (
                    <li key={i}>
                      <b>{a.award}</b>
                      <span>{a.tournament}</span>
                      {a.player && <span>{a.player}</span>}
                      {a.prize && <span>{a.prize}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-data">No awards</p>
              )}
            </div>
            <div className="awards-column">
              <h4>{t2.name}</h4>
              {t2Awards.length > 0 ? (
                <ul>
                  {t2Awards.map((a, i) => (
                    <li key={i}>
                      <b>{a.award}</b>
                      <span>{a.tournament}</span>
                      {a.player && <span>{a.player}</span>}
                      {a.prize && <span>{a.prize}</span>}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="no-data">No awards</p>
              )}
            </div>
          </div>
        </Card>
      )}
    </div>
  );
}

export default TeamHeadToHead;
