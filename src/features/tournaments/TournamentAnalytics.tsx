import { Link, useParams } from "react-router-dom";
import { useMemo } from "react";
import {
  ChevronLeft,
  TrendingUp,
  TrendingDown,
  Minus,
  Target,
  Award,
  Zap,
  Brain,
  BarChart2,
} from "lucide-react";
import {
  teams,
  tournaments,
  tournamentStandings,
  tournamentStageStandings,
  tournamentScoringRules,
  tournamentSchedules,
  type Team,
} from "../../data";
import { SectionHeading, Card, EmptyPage, PageHeader } from "../../features/ui";

function TournamentAnalytics() {
  const { id = "" } = useParams();
  const tournament = tournaments.find((t) => t.id === id);
  const tournamentData = tournamentStandings[id];
  const stages = tournamentStageStandings[id];
  const scoring = tournamentScoringRules[id];
  const schedules = tournamentSchedules[id];

  // Get all teams in this tournament (empty if no data)
  const allTeams = useMemo(
    () => (tournamentData ? tournamentData.map((s) => s.name) : []),
    [tournamentData],
  );
  const teamObjs = useMemo(
    () =>
      allTeams
        .map((name) => teams.find((t) => t.name === name))
        .filter((t): t is Team => Boolean(t)),
    [allTeams],
  );

  // Form guide: recent performance across tournaments
  const formGuide = useMemo(() => {
    if (!tournamentData) return [];
    const standingEntries = Object.entries(tournamentStandings);
    return allTeams
      .map((teamName) => {
        const recentFinishes = standingEntries
          .flatMap(([tid, list]) => {
            const entry = list.find((st) => st.name === teamName);
            if (!entry || typeof entry.rank !== "number") return [];
            const eventName =
              tournaments.find((t) => t.id === tid)?.name ?? tid;
            return [{ tournament: eventName, rank: entry.rank }];
          })
          .slice(-5);

        // Calculate form score: lower rank = better, recent weighted more
        let formScore = 0;
        let weight = 5;
        for (const rt of recentFinishes) {
          formScore += (20 - rt.rank) * weight; // 1st place = 19 points
          weight--;
        }

        // Trend: compare first half vs second half of recent tournaments
        const mid = Math.floor(recentFinishes.length / 2);
        const firstHalf = recentFinishes.slice(0, mid);
        const secondHalf = recentFinishes.slice(mid);
        const firstAvg = firstHalf.length
          ? firstHalf.reduce((a, b) => a + b.rank, 0) / firstHalf.length
          : 0;
        const secondAvg = secondHalf.length
          ? secondHalf.reduce((a, b) => a + b.rank, 0) / secondHalf.length
          : 0;
        const trend =
          secondAvg < firstAvg
            ? "improving"
            : secondAvg > firstAvg
              ? "declining"
              : "stable";

        return {
          teamName,
          formScore,
          recentTournaments: recentFinishes,
          trend,
          avgRank: recentFinishes.length
            ? recentFinishes.reduce((a, b) => a + b.rank, 0) /
              recentFinishes.length
            : 0,
        };
      })
      .sort((a, b) => b.formScore - a.formScore);
  }, [allTeams, tournamentData]);

  // Prediction: win probability based on form, KIE ranking, head-to-head
  const predictions = useMemo(() => {
    if (!tournamentData) return [];
    const totalFormScore = formGuide.reduce((a, b) => a + b.formScore, 0) || 1;
    return formGuide
      .map((fg) => {
        const team = teamObjs.find((t) => t.name === fg.teamName);
        const kieRank = team?.rank || 999;
        const kiePoints = team?.points || 0;

        // Win probability model
        // Factors: form score (40%), KIE rank inverse (30%), KIE points (20%), consistency (10%)
        const formFactor = (fg.formScore / totalFormScore) * 0.4;
        const rankFactor = (1 - Math.min(kieRank, 50) / 50) * 0.3;
        const pointsFactor = Math.min(kiePoints / 10000, 1) * 0.2;
        const consistencyFactor = (1 - Math.min(fg.avgRank, 20) / 20) * 0.1;

        let winProb =
          (formFactor + rankFactor + pointsFactor + consistencyFactor) * 100;
        winProb = Math.max(0.1, Math.min(99.9, winProb));

        // Podium probability
        const podiumProb = Math.max(0.1, Math.min(99.9, winProb * 1.8));

        return {
          teamName: fg.teamName,
          winProbability: winProb,
          podiumProbability: podiumProb,
          formScore: fg.formScore,
          trend: fg.trend,
          kieRank,
          kiePoints,
        };
      })
      .sort((a, b) => b.winProbability - a.winProbability);
  }, [formGuide, teamObjs, tournamentData]);

  // Stage-by-stage analysis
  const stageAnalysis = useMemo(() => {
    if (!stages) return [];
    return stages.map((stage, idx) => {
      const standings = stage.standings;
      const totalPoints = standings.reduce((a, b) => a + (b.points || 0), 0);
      const avgPoints = standings.length ? totalPoints / standings.length : 0;
      const topTeam = standings[0];
      const firstPoints = standings[0]?.points;
      const lastPoints = standings[standings.length - 1]?.points;
      const spread =
        firstPoints !== undefined && lastPoints !== undefined
          ? firstPoints - lastPoints
          : 0;

      return {
        stage: stage.stage,
        order: idx + 1,
        teams: standings.length,
        avgPoints,
        spread,
        topTeam: topTeam?.name,
        topPoints: topTeam?.points,
        competitiveness:
          spread < avgPoints * 0.3
            ? "tight"
            : spread < avgPoints * 0.6
              ? "moderate"
              : "blowout",
      };
    });
  }, [stages]);

  if (!tournamentData?.length) {
    return tournament ? (
      <div className="page-content analytics-page">
        <Link to={`/tournaments/${id}`} className="back-link">
          <ChevronLeft size={16} />
          Back to tournament
        </Link>
        <PageHeader
          eyebrow="TOURNAMENT ANALYTICS"
          title={`${tournament.name} — Analytics`}
          description="Detailed analytics are not available yet. View current results on the tournament page."
        />
        <Card className="empty-state">
          <b>No analytics available yet</b>
          <p>Check back when detailed analytics have been prepared.</p>
        </Card>
      </div>
    ) : (
      <EmptyPage
        title="Tournament not found"
        description="Analytics not available for this tournament."
      />
    );
  }

  return (
    <div className="page-content analytics-page">
      <Link to={`/tournaments/${id}`} className="back-link">
        <ChevronLeft size={16} />
        Back to tournament
      </Link>

      <PageHeader
        eyebrow="TOURNAMENT ANALYTICS"
        title={`${tournament?.name ?? id.toUpperCase()} — Form Guide & Predictions`}
        description="Data-driven insights: recent form, win probabilities, stage competitiveness"
      />

      {/* Win Probability Leaderboard */}
      <Card>
        <SectionHeading
          title="Win Probability"
          action={
            <span className="result-count">
              Based on form, KIE ranking & consistency
            </span>
          }
        />
        <div className="prediction-table-wrap" data-horizontal-scroll="true">
          <table aria-label="Win probability predictions">
            <thead>
              <tr>
                <th scope="col">#</th>
                <th scope="col">TEAM</th>
                <th scope="col" className="prob-col">
                  <Target size={14} /> WIN %
                </th>
                <th scope="col" className="prob-col">
                  <Award size={14} /> PODIUM %
                </th>
                <th scope="col" className="form-col">
                  <TrendingUp size={14} /> FORM
                </th>
                <th scope="col" className="rank-col">
                  <BarChart2 size={14} /> KIE RANK
                </th>
              </tr>
            </thead>
            <tbody>
              {predictions.slice(0, 16).map((p, idx) => (
                <tr
                  key={p.teamName}
                  className={idx === 0 ? "favorite" : idx < 3 ? "podium" : ""}
                >
                  <td className="rank-cell">{idx + 1}</td>
                  <td className="team-cell">
                    {(() => {
                      const teamObj = teamObjs.find(
                        (t) => t.name === p.teamName,
                      );
                      return teamObj ? (
                        <Link
                          to={`/teams/${teamObj.id}`}
                          className="team-link-inline"
                        >
                          <b>{p.teamName}</b>
                        </Link>
                      ) : (
                        <span className="team-link-inline">
                          <b>{p.teamName}</b>
                        </span>
                      );
                    })()}
                  </td>
                  <td className="prob-cell">
                    <div className="probability-bar">
                      <div
                        className="prob-fill"
                        style={{ width: `${p.winProbability}%` }}
                      />
                      <span className="prob-value">
                        {p.winProbability.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="prob-cell">
                    <div className="probability-bar podium">
                      <div
                        className="prob-fill"
                        style={{ width: `${p.podiumProbability}%` }}
                      />
                      <span className="prob-value">
                        {p.podiumProbability.toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="form-cell">
                    <span className={`trend-badge ${p.trend}`}>
                      {p.trend === "improving" && <TrendingUp size={12} />}
                      {p.trend === "declining" && <TrendingDown size={12} />}
                      {p.trend === "stable" && <Minus size={12} />}
                      {p.trend}
                    </span>
                  </td>
                  <td className="rank-cell">#{p.kieRank}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Form Guide */}
      <Card>
        <SectionHeading title="Form Guide (Last 5 Tournaments)" />
        <div className="form-guide-grid">
          {formGuide.slice(0, 12).map((fg) => (
            <div key={fg.teamName} className="form-card">
              {(() => {
                const teamObj = teamObjs.find((t) => t.name === fg.teamName);
                const trendIcon = (
                  <span className={`trend-indicator ${fg.trend}`}>
                    {fg.trend === "improving" && <TrendingUp size={12} />}
                    {fg.trend === "declining" && <TrendingDown size={12} />}
                    {fg.trend === "stable" && <Minus size={12} />}
                  </span>
                );
                return teamObj ? (
                  <Link
                    to={`/teams/${teamObj.id}`}
                    className="form-team-header"
                  >
                    <b>{fg.teamName}</b>
                    {trendIcon}
                  </Link>
                ) : (
                  <div className="form-team-header">
                    <b>{fg.teamName}</b>
                    {trendIcon}
                  </div>
                );
              })()}
              <div className="form-recent">
                {fg.recentTournaments.map((rt, i) => (
                  <div key={i} className="form-tournament">
                    <span className="form-rank" data-rank={rt?.rank ?? ""}>
                      {rt?.rank ? `#${rt.rank}` : "DNP"}
                    </span>
                    <span className="form-tourney-name">
                      {rt?.tournament || "—"}
                    </span>
                  </div>
                ))}
              </div>
              <div className="form-stats">
                <span>Avg Rank: {fg.avgRank.toFixed(1)}</span>
                <span>Form Score: {fg.formScore}</span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Stage Competitiveness */}
      {stageAnalysis.length > 0 && (
        <Card>
          <SectionHeading
            title="Stage Competitiveness"
            action={<Brain size={16} />}
          />
          <div className="stage-analysis-grid">
            {stageAnalysis.map((sa) => (
              <div
                key={sa.stage}
                className={`stage-card ${sa.competitiveness}`}
              >
                <div className="stage-header">
                  <b>{sa.stage}</b>
                  <span
                    className={`competitiveness-badge ${sa.competitiveness}`}
                  >
                    {sa.competitiveness}
                  </span>
                </div>
                <div className="stage-metrics">
                  <div className="metric">
                    <Zap size={14} />
                    <span>Avg Pts: {sa.avgPoints.toFixed(0)}</span>
                  </div>
                  <div className="metric">
                    <Target size={14} />
                    <span>Spread: {sa.spread}</span>
                  </div>
                  <div className="metric">
                    <Award size={14} />
                    <span>Leader: {sa.topTeam}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Scoring Rules Impact */}
      {scoring && (
        <Card>
          <SectionHeading title="Scoring Rules Impact" />
          <div className="scoring-analysis">
            <div className="scoring-rule">
              <b>Elimination Points:</b> {scoring.eliminationPointsPerFinish}{" "}
              per kill
            </div>
            <div className="scoring-rule">
              <b>Placement Points:</b>
              <ul>
                {Object.entries(scoring.placementPointsByRank).map(
                  ([rank, pts]) => (
                    <li key={rank}>
                      <b>{rank}:</b> {pts} pts
                    </li>
                  ),
                )}
              </ul>
            </div>
            <div className="scoring-rule">
              <b>Tiebreakers:</b>{" "}
              {scoring.tieBreakers?.join(" > ") || "Standard"}
            </div>
            {scoring.notes && (
              <div className="scoring-notes">
                <small>{scoring.notes}</small>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Schedule Analysis */}
      {schedules && schedules.length > 0 && (
        <Card>
          <SectionHeading title="Schedule & Format" />
          <div className="schedule-analysis">
            {schedules.map((s, idx) => (
              <div key={idx} className="schedule-item">
                <div className="schedule-stage">
                  <b>
                    Stage {idx + 1}: {s.stage}
                  </b>
                  {s.dateLabel && <span>{s.dateLabel}</span>}
                </div>
                {s.detail && <p className="schedule-detail">{s.detail}</p>}
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}

export default TournamentAnalytics;
