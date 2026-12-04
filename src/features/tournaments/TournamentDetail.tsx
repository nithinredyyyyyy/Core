import {
  useState,
  Suspense,
  useMemo,
} from "react";
import { useParams, Link } from "react-router-dom";
import {
  ChevronLeft,
  ChevronDown,
  CalendarDays,
  Compass,
  Heart,
  Share,
  ArrowUpRight,
  BarChart2,
  Trophy,
  Users,
  Gamepad2,
} from "lucide-react";
import {
  tournaments,
  tournamentAwards,
  tournamentMatchCoverage,
  tournamentMatches,
  tournamentMatchStandings,
  tournamentNews,
  tournamentParticipants,
  tournamentPlayerStats,
  tournamentPrizes,
  tournamentRosters,
  tournamentScoringRules,
  tournamentSchedules,
  tournamentStageStandings,
  tournamentStandings,
  type TournamentParticipant,
  type TournamentStanding,
} from "../../data";
import {
  Card,
  SectionHeading,
  DataNotice,
  EmptyPage,
  PageLoading,
  TeamLogoBadge,
  TournamentLogo,
  countryFlags,
} from "../ui";
import { StoryExportModal } from "../../components/StoryExportModal";
import { BGIS2026Detail } from "../../components/BGIS2026Detail";

function ordinal(n: number): string {
  const suffixes = ["th", "st", "nd", "rd"];
  const v = n % 100;
  return n + (suffixes[(v - 20) % 10] || suffixes[v] || suffixes[0]);
}

function formatTiebreaker(tb: string): string {
  switch (tb) {
    case "wins":
      return "Total WWCD count";
    case "placementPoints":
      return "Total placement points";
    case "eliminations":
      return "Total elimination points";
    case "lastMatchHeadToHead":
      return "Last match rank head-to-head";
    default:
      return tb;
  }
}

function groupPlacementPoints(
  placementPointsByRank: Record<string, number>,
): Array<{ label: string; points: number }> {
  const entries = Object.entries(placementPointsByRank).map(
    ([rank, points]) => ({
      rank: Number(rank),
      points,
    }),
  );
  entries.sort((a, b) => a.rank - b.rank);

  const groups: Array<{ label: string; points: number }> = [];
  let currentGroup: { start: number; end: number; points: number } | null = null;

  for (const entry of entries) {
    if (
      currentGroup &&
      currentGroup.points === entry.points &&
      currentGroup.end + 1 === entry.rank
    ) {
      currentGroup.end = entry.rank;
    } else {
      if (currentGroup) {
        groups.push({
          label:
            currentGroup.start === currentGroup.end
              ? `${ordinal(currentGroup.start)}`
              : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
          points: currentGroup.points,
        });
      }
      currentGroup = {
        start: entry.rank,
        end: entry.rank,
        points: entry.points,
      };
    }
  }
  if (currentGroup) {
    groups.push({
      label:
        currentGroup.start === currentGroup.end
          ? `${ordinal(currentGroup.start)}`
          : `${ordinal(currentGroup.start)}–${ordinal(currentGroup.end)}`,
      points: currentGroup.points,
    });
  }
  return groups;
}

function formatTournamentDateRange(start: string, end?: string): string {
  const format = (value: string, includeYear: boolean) => {
    const date = new Date(`${value}T00:00:00Z`);
    if (!Number.isFinite(date.getTime())) return value;
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      ...(includeYear ? { year: "numeric" } : {}),
      timeZone: "UTC",
    }).format(date);
  };
  if (!end) return format(start, true);
  const startDate = new Date(`${start}T00:00:00Z`);
  const endDate = new Date(`${end}T00:00:00Z`);
  if (
    !Number.isFinite(startDate.getTime()) ||
    !Number.isFinite(endDate.getTime())
  ) {
    return `${start} – ${end}`;
  }
  const sameMonth =
    startDate.getUTCFullYear() === endDate.getUTCFullYear() &&
    startDate.getUTCMonth() === endDate.getUTCMonth();
  if (sameMonth) {
    const month = new Intl.DateTimeFormat("en", {
      month: "short",
      timeZone: "UTC",
    }).format(startDate);
    return `${month} ${startDate.getUTCDate()}–${endDate.getUTCDate()}, ${endDate.getUTCFullYear()}`;
  }
  return `${format(start, false)} – ${format(end, true)}`;
}

function buildStageResultsFromSeed(tournamentId: string) {
  const stageStandings = tournamentStageStandings[tournamentId] ?? [];
  const schedules = tournamentSchedules[tournamentId] ?? [];
  const scheduleByStage = new Map(schedules.map((s) => [s.stage, s]));
  return stageStandings.map(({ stage, standings }) => {
    const schedule = scheduleByStage.get(stage);
    return {
      title: stage,
      date: schedule?.dateLabel ?? "",
      views: [
        {
          label: "Standings",
          rows: standings,
          note: "",
        },
      ],
    };
  });
}

function TournamentParticipantList({
  tournamentId,
  entries,
}: {
  tournamentId: string;
  entries: TournamentParticipant[];
}) {
  const findEntry = (name: string) =>
    entries.find((entry) =>
      [
        entry.name,
        entry.name.replace(/^iQOO\s/, ""),
        entry.name.replace(/^GoSolo\s/, ""),
      ].includes(name),
    );
  return (
    <div className="participant-list" data-horizontal-scroll="true">
      <table className="participant-table">
        <thead>
          <tr>
            <th scope="col">TEAM</th>
            <th scope="col">REGION</th>
            <th scope="col">QUALIFIED VIA</th>
            <th scope="col">ROSTER</th>
          </tr>
        </thead>
        <tbody>
          {entries.map((entry, index) => {
            const known = findEntry(entry.name);
            const roster = tournamentRosters[tournamentId]?.[known?.name ?? entry.name];
            return (
              <tr key={`${tournamentId}-${entry.name}-${index}`}>
                <td className="participant-team">
                  <TeamLogoBadge
                    name={entry.name}
                    logoUrl={known?.logoUrl ?? entry.logoUrl}
                    initials={entry.name
                      .split(/\s+/)
                      .map((p) => p[0])
                      .join("")
                      .slice(0, 2)}
                    size="small"
                  />
                  <span>
                    <b>{entry.name}</b>
                    {known && known.id !== entry.name && (
                      <small> ({known.id})</small>
                    )}
                  </span>
                </td>
                <td className="participant-region">{entry.region}</td>
                <td className="participant-qualifier">{entry.qualifier}</td>
                <td className="participant-roster">
                  {roster?.starters?.map((starter, i) => (
                    <span
                      key={`${starter}-${i}`}
                      className="roster-tag"
                    >
                      {starter}
                    </span>
                  ))}
                  {roster?.substitutes?.map((sub, i) => (
                    <span
                      key={`${sub}-${i}`}
                      className="roster-tag roster-sub"
                    >
                      {sub}
                    </span>
                  ))}
                  {!roster?.starters?.length &&
                    !roster?.substitutes?.length && (
                      <em>Not published</em>
                    )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

function ResultSubsection({
  title,
  id,
  rows,
  note,
}: {
  title: string;
  id: string;
  rows: TournamentStanding[];
  note: string;
}) {
  if (!rows.length) {
    return (
      <Card className="detail-main wiki-section" id={id}>
        <h2 className="wiki-heading">{title}</h2>
        <p className="wiki-empty">{note}</p>
      </Card>
    );
  }
  return (
    <Card className="detail-main wiki-section" id={id}>
      <h2 className="wiki-heading">{title}</h2>
      <div className="result-table-wrap" data-horizontal-scroll="true">
        <table className="result-table">
          <thead>
            <tr>
              <th scope="col" className="rank-col">#</th>
              <th scope="col" className="team-col">TEAM</th>
              <th scope="col" className="num-col">WWCD</th>
              <th scope="col" className="num-col">PLACEMENT</th>
              <th scope="col" className="num-col">ELIMS</th>
              <th scope="col" className="total-col">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${row.rank}-${row.name}`}>
                <td className="rank-cell">{row.rank}</td>
                <td className="team-cell">
                  {findKnownTeam(row.name) ? (
                    <Link to={`/teams/${findKnownTeam(row.name)!.id}`}>
                      <TeamLogoBadge
                        name={row.name}
                        logoUrl={findKnownTeam(row.name)?.logoUrl}
                        initials={row.name
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)}
                        size="small"
                      />
                      <b>{row.name}</b>
                    </Link>
                  ) : (
                    <span>
                      <TeamLogoBadge
                        name={row.name}
                        logoUrl={undefined}
                        initials={row.name
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)}
                        size="small"
                      />
                      <b>{row.name}</b>
                    </span>
                  )}
                </td>
                <td className="num-cell">{row.wins ?? "—"}</td>
                <td className="num-cell">{row.placementPoints ?? "—"}</td>
                <td className="num-cell">{row.eliminations ?? "—"}</td>
                <td className="total-cell">
                  <b>{row.points ?? "—"}</b>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="wiki-empty">{note}</p>
    </Card>
  );
}

function TournamentStageResults({
  stages,
}: {
  stages: Array<{
    title: string;
    date: string;
    views: Array<{
      label: string;
      rows: TournamentStanding[];
      note: string;
    }>;
  }>;
}) {
  if (!stages.length) return null;
  return (
    <div className="stage-results-section">
      <h2 className="wiki-heading">Stage results</h2>
      {stages.map((stage, stageIndex) => (
        <Card
          key={`${stage.title}-${stageIndex}`}
          className="stage-results-card"
          id={`stage-results-stage-${stageIndex}`}
        >
          <div className="stage-results-header">
            <div>
              <small className="stage-date">{stage.date}</small>
              <b className="stage-title">{stage.title}</b>
            </div>
          </div>
          {stage.views.map((view, viewIndex) => (
            <div
              key={`${stage.title}-${view.label}-${viewIndex}`}
              className="stage-view"
            >
              {stage.views.length > 1 && (
                <h3 className="stage-view-label">{view.label}</h3>
              )}
              <div className="result-table-wrap" data-horizontal-scroll="true">
                <table className="result-table">
                  <thead>
                    <tr>
                      <th scope="col" className="rank-col">#</th>
                      <th scope="col" className="team-col">TEAM</th>
                      <th scope="col" className="num-col">WWCD</th>
                      <th scope="col" className="num-col">PLACEMENT</th>
                      <th scope="col" className="num-col">ELIMS</th>
                      <th scope="col" className="total-col">TOTAL</th>
                    </tr>
                  </thead>
                  <tbody>
                    {view.rows.map((row) => (
                      <tr key={`${row.rank}-${row.name}`}>
                        <td className="rank-cell">{row.rank}</td>
                        <td className="team-cell">
                          {findKnownTeam(row.name) ? (
                            <Link to={`/teams/${findKnownTeam(row.name)!.id}`}>
                              <TeamLogoBadge
                                name={row.name}
                                logoUrl={findKnownTeam(row.name)?.logoUrl}
                                initials={row.name
                                  .split(/\s+/)
                                  .map((p) => p[0])
                                  .join("")
                                  .slice(0, 2)}
                                size="small"
                              />
                              <b>{row.name}</b>
                            </Link>
                          ) : (
                            <span>
                              <TeamLogoBadge
                                name={row.name}
                                logoUrl={undefined}
                                initials={row.name
                                  .split(/\s+/)
                                  .map((p) => p[0])
                                  .join("")
                                  .slice(0, 2)}
                                size="small"
                              />
                              <b>{row.name}</b>
                            </span>
                          )}
                        </td>
                        <td className="num-cell">{row.wins ?? "—"}</td>
                        <td className="num-cell">{row.placementPoints ?? "—"}</td>
                        <td className="num-cell">{row.eliminations ?? "—"}</td>
                        <td className="total-cell">
                          <b>{row.points ?? "—"}</b>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              {view.note && <p className="wiki-empty">{view.note}</p>}
            </div>
          ))}
        </Card>
      ))}
    </div>
  );
}

function TournamentMatchResultsSection({
  matches,
  coverage,
  standings,
  expectedMatchCount,
  scoringRules,
}: {
  matches: Array<{
    id: string;
    matchNumber: number;
    stage: string;
    map: string;
    date: string;
    group?: string;
    matchNumber: number;
    stage: string;
    map: string;
    date: string;
    group?: string;
    teamResults: Array<{
      teamName: string;
      placement: number;
      eliminations: number;
      placementPoints: number;
      totalPoints: number;
      wwcd?: boolean;
    }>;
  }>;
  coverage?: { total: number; completed: number; progress: number };
  standings: TournamentStanding[];
  expectedMatchCount?: number;
  scoringRules?: {
    placementPointsByRank?: Record<string, number>;
    eliminationPointsPerFinish?: number;
    tieBreakers?: string[];
  };
}) {
  const matchGroups = useMemo(() => {
    const groups: Record<string, typeof matches> = {};
    for (const match of matches) {
      (groups[match.stage] ??= []).push(match);
    }
    return groups;
  }, [matches]);

  if (!matches.length && !coverage) return null;

  const parsePlacementPoints = (
    placement: number,
    rules?: typeof scoringRules,
  ): number => {
    if (!rules?.placementPointsByRank) return 0;
    const entry = Object.entries(rules.placementPointsByRank).find(
      ([rank]) => Number(rank) === placement,
    );
    return entry ? entry[1] : 0;
  };

  return (
    <Card className="detail-main wiki-section" id="match-results">
      <h2 className="wiki-heading">Match results</h2>
      {coverage && (
        <div className="match-coverage-bar">
          <div className="match-coverage-progress">
            <i
              style={{
                width: `${coverage.progress}%`,
              }}
            />
          </div>
          <span className="match-coverage-text">
            {coverage.completed} of {coverage.total} matches
            {expectedMatchCount && ` (expected ${expectedMatchCount})`}
            · {Math.round(coverage.progress)}% complete
          </span>
        </div>
      )}
      {Object.entries(matchGroups).map(([stage, stageMatches]) => (
        <div key={stage} className="match-stage-group">
          <h3 className="match-stage-title">
            {stage} · {stageMatches.length} match{stageMatches.length !== 1 ? "es" : ""}
          </h3>
          {stageMatches.map((match) => (
            <details key={match.id} className="match-result-card">
              <summary className="match-result-summary">
                <span className="match-meta">
                  <b>Match {match.matchNumber}</b>
                  <small>{match.map}</small>
                  {match.group && <small>Group {match.group}</small>}
                  <small>{match.date}</small>
                </span>
                <ChevronDown size={15} aria-hidden="true" />
              </summary>
              <div className="match-result-body">
                <div className="result-table-wrap" data-horizontal-scroll="true">
                  <table className="result-table">
                    <thead>
                      <tr>
                        <th scope="col" className="rank-col">#</th>
                        <th scope="col" className="team-col">TEAM</th>
                        <th scope="col" className="num-col">WWCD</th>
                        <th scope="col" className="num-col">ELIMS</th>
                        <th scope="col" className="num-col">PLACE</th>
                        <th scope="col" className="total-col">PTS</th>
                      </tr>
                    </thead>
                    <tbody>
                      {[...match.teamResults].sort((a, b) => a.placement - b.placement).map((row, index) => (
                        <tr key={`${match.id}-${index}-${row.teamName}`}>
                          <td className="rank-cell">{row.placement}</td>
                          <td className="team-cell">
                            {findKnownTeam(row.teamName) ? (
                              <Link to={`/teams/${findKnownTeam(row.teamName)!.id}`}>
                                <TeamLogoBadge
                                  name={row.teamName}
                                  logoUrl={findKnownTeam(row.teamName)?.logoUrl}
                                  initials={row.teamName
                                    .split(/\s+/)
                                    .map((p) => p[0])
                                    .join("")
                                    .slice(0, 2)}
                                  size="small"
                                />
                                <b>{row.teamName}</b>
                              </Link>
                            ) : (
                              <span>
                                <TeamLogoBadge
                                  name={row.teamName}
                                  logoUrl={undefined}
                                  initials={row.teamName
                                    .split(/\s+/)
                                    .map((p) => p[0])
                                    .join("")
                                    .slice(0, 2)}
                                  size="small"
                                />
                                <b>{row.teamName}</b>
                              </span>
                            )}
                          </td>
                          <td className="num-cell">{row.wwcd ? "✓" : "—"}</td>
                          <td className="num-cell">{row.eliminations}</td>
                          <td className="num-cell">{parsePlacementPoints(row.placement, scoringRules)}</td>
                          <td className="total-cell">
                            <b>{row.totalPoints}</b>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {standings.length > 0 && (
                  <div className="match-standings-snapshot">
                    <h4>Standings after match {match.matchNumber}</h4>
                    <div className="result-table-wrap" data-horizontal-scroll="true">
                      <table className="result-table">
                        <thead>
                          <tr>
                            <th scope="col" className="rank-col">#</th>
                            <th scope="col" className="team-col">TEAM</th>
                            <th scope="col" className="num-col">WWCD</th>
                            <th scope="col" className="num-col">PLACEMENT</th>
                            <th scope="col" className="num-col">ELIMS</th>
                            <th scope="col" className="total-col">TOTAL</th>
                          </tr>
                        </thead>
                        <tbody>
                          {standings.map((row) => (
                            <tr key={`${match.id}-${row.rank}-${row.name}`}>
                              <td className="rank-cell">{row.rank}</td>
                              <td className="team-cell">
                                {findKnownTeam(row.name) ? (
                                  <Link to={`/teams/${findKnownTeam(row.name)!.id}`}>
                                    <TeamLogoBadge
                                      name={row.name}
                                      logoUrl={findKnownTeam(row.name)?.logoUrl}
                                      initials={row.name
                                        .split(/\s+/)
                                        .map((p) => p[0])
                                        .join("")
                                        .slice(0, 2)}
                                      size="small"
                                    />
                                    <b>{row.name}</b>
                                  </Link>
                                ) : (
                                  <span>
                                    <TeamLogoBadge
                                      name={row.name}
                                      logoUrl={undefined}
                                      initials={row.name
                                        .split(/\s+/)
                                        .map((p) => p[0])
                                        .join("")
                                        .slice(0, 2)}
                                      size="small"
                                    />
                                    <b>{row.name}</b>
                                  </span>
                                )}
                              </td>
                              <td className="num-cell">{row.wins ?? "—"}</td>
                              <td className="num-cell">{row.placementPoints ?? "—"}</td>
                              <td className="num-cell">{row.eliminations ?? "—"}</td>
                              <td className="total-cell">
                                <b>{row.points ?? "—"}</b>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                )}
              </div>
            </details>
          ))}
        </div>
      ))}
    </Card>
  );
}

function BroadcastStandings({
  title,
  subtitle,
  dateLabel,
  rows,
}: {
  title: string;
  subtitle: string;
  dateLabel: string;
  rows: TournamentStanding[];
}) {
  const countryRegions = new Set(
    rows
      .map((row) => findKnownTeam(row.name)?.region)
      .filter((region): region is string => Boolean(region)),
  );
  const showCountryFlags = countryRegions.size > 1;

  const statusForRow = (
    row: TournamentStanding,
  ): "advance" | "lastchance" | "eliminated" | undefined => {
    const rank = row.rank;
    if (rank <= 8) return "advance";
    if (rank <= 16) return "lastchance";
    return "eliminated";
  };

  const getCountryFlag = (region: string | undefined): string => {
    if (!region) return "";
    const flag = countryFlags[region];
    if (flag) return flag;
    return "";
  };

  const getTeamLogo = (row: TournamentStanding): string | undefined => {
    const team = findKnownTeam(row.name);
    const participant = tournamentParticipants["cegc-2026"]?.find(
      (entry) =>
        entry.name === row.name ||
        (row.name === "Team Tamilas" && entry.name === "iQOO Team Tamilas") ||
        (row.name === "Revenant XSpark" &&
          entry.name === "iQOO Revenant XSpark") ||
        (row.name === "Orangutan" && entry.name === "iQOO Orangutan") ||
        (row.name === "Epigrotive Gaming" &&
          entry.name === "GoSolo Epigrotive Gaming") ||
        (row.name === "Rapid Chaos Esports" &&
          entry.name === "GoSolo Rapid Chaos") ||
        (row.name === "Higgboson Esports" &&
          entry.name === "GoSolo Higgboson") ||
        (row.name === "8Bit" && entry.name === "iQOO 8Bit"),
    );
    return team?.logoUrl ?? participant?.logoUrl;
  };

  if (!rows.length) return null;

  return (
    <section className="broadcast-theme" id="broadcast-standings">
      <div className="broadcast-title-block">
        <img
          src="/assets/tournaments/pmgc-2026.webp"
          alt="PMGC 2026 logo"
          className="broadcast-event-logo"
        />
        <h2 className="broadcast-main-title">{title}</h2>
        <h3 className="broadcast-subtitle">{subtitle}</h3>
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginTop: 8,
          }}
        >
          <span className="broadcast-date-pill">{dateLabel}</span>
          <span className="broadcast-day-label">DAY 1</span>
        </div>
      </div>
      <div className="broadcast-table-wrap">
        <table className="broadcast-table" aria-label="Broadcast standings">
          <thead>
            <tr>
              <th className="rank-col">#</th>
              {showCountryFlags && <th className="flag-col">FLAG</th>}
              <th className="logo-col">LOGO</th>
              <th className="team-col">TEAM</th>
              <th className="num-col">MATCHES</th>
              <th className="num-col">WWCD</th>
              <th className="num-col">PLACEMENT</th>
              <th className="num-col">FINISHES</th>
              <th className="total-col">TOTAL</th>
              <th style={{ width: 20 }}>STATUS</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => {
              const team = findKnownTeam(row.name);
              const region = team?.region;
              const flag = getCountryFlag(region);
              const logoUrl = getTeamLogo(row);
              const status = statusForRow(row);
              const isLast = index === rows.length - 1;
              return (
                <tr
                  key={`${row.rank}-${row.name}`}
                  style={{
                    borderBottom: isLast ? "none" : "4px solid #0b6bbf",
                  }}
                >
                  <td className="rank-cell">{row.rank}</td>
                  {showCountryFlags && (
                    <td className="flag-cell" style={{ paddingRight: 0 }}>
                      <span style={{ fontSize: 16, lineHeight: 1 }}>
                        {flag}
                      </span>
                    </td>
                  )}
                  <td className="logo-cell" style={{ paddingRight: 0 }}>
                    {logoUrl ? (
                      <img
                        src={logoUrl}
                        alt={row.name}
                        className="team-logo-sm"
                        loading="lazy"
                      />
                    ) : (
                      <span
                        style={{
                          width: 28,
                          height: 28,
                          display: "inline-flex",
                          alignItems: "center",
                          justifyContent: "center",
                          borderRadius: 6,
                          background: "#f0f1f3",
                          fontSize: 10,
                          fontWeight: 700,
                        }}
                      >
                        {row.name
                          .split(/\s+/)
                          .map((p) => p[0])
                          .join("")
                          .slice(0, 2)
                          .toUpperCase()}
                      </span>
                    )}
                  </td>
                  <td className="team-cell">
                    <div className="team-display">
                      <span className="team-name">
                        {row.name.toUpperCase()}
                      </span>
                    </div>
                  </td>
                  <td className="num-cell">{row.matchesPlayed ?? "—"}</td>
                  <td className="num-cell">{row.wins ?? "—"}</td>
                  <td className="num-cell">{row.placementPoints ?? "—"}</td>
                  <td className="num-cell">{row.eliminations ?? "—"}</td>
                  <td className="total-cell">{row.points ?? "—"}</td>
                  <td>
                    {status && (
                      <span className={`broadcast-status-strip ${status}`}>
                        {status === "advance"
                          ? "GRAND FINALS"
                          : status === "lastchance"
                          ? "MOVE TO LAST CHANCE"
                          : "ELIMINATED"}
                      </span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </section>
  );
}

export function TournamentDetail({
  favorites,
  toggleFavorite,
}: {
  favorites: string[];
  toggleFavorite: (id: string) => void;
}) {
  const [storyExportOpen, setStoryExportOpen] = useState(false);

  const { id = "" } = useParams();
  const item = tournaments.find((entry) => entry.id === id);
  if (!item)
    return (
      <EmptyPage
        title="Tournament not found"
        description="This event may have moved or ended."
      />
    );
  if (item.id === "bgis-2026")
    return (
      <Suspense fallback={<PageLoading />}>
        <BGIS2026Detail
          item={item}
          favorite={favorites.includes(item.id)}
          onFavorite={() => toggleFavorite(item.id)}
        />
      </Suspense>
    );
  const standings: TournamentStanding[] = tournamentStandings[item.id] ?? [];
  const prizeRows = tournamentPrizes[item.id] ?? [];
  const participants = tournamentParticipants[item.id] ?? [];
  const matchResults = tournamentMatches[item.id] ?? [];
  const matchStandings = tournamentMatchStandings[item.id] ?? [];
  const matchCoverage = tournamentMatchCoverage[item.id];
  const playerStats = tournamentPlayerStats[item.id] ?? [];
  const awards = tournamentAwards[item.id] ?? [];
  const newsReferences = tournamentNews[item.id] ?? [];
  const legacyRelatedArticles = articles.filter((article) =>
    item.id === "bmic-2026"
      ? article.id === "bmic-international"
      : item.id === "bmsd-2026"
      ? article.id === "soul-bmsd-champions"
      : item.id === "google-play-arena-2026"
      ? article.id === "google-play-arena-launch"
      : false,
  );
  const importedArticles = newsReferences.flatMap((reference) => {
    const article = reference.articleId
      ? articles.find((entry) => entry.id === reference.articleId)
      : undefined;
    return article ? [article] : [];
  });
  const relatedArticles = [
    ...new Map(
      [...legacyRelatedArticles, ...importedArticles].map((article) => [
        article.id,
        article,
      ]),
    ).values(),
  ];
  const defaultSchedule: [string, string, string][] =
    item.id === "cegc-2025"
      ? [
          [
            "Luna Open Qualifier",
            "Oct 21–22, 2025",
            "Open qualifier; the leading team advanced to the semi-finals.",
          ],
          [
            "Closed Qualifier",
            "Oct 23–24, 2025",
            "Three teams advanced from the closed qualifier to the semi-finals.",
          ],
          [
            "Semi-Finals",
            "Nov 4–7, 2025",
            "Twenty-four teams played 16 matches each. The top eight advanced directly to the Grand Finals; the rest moved to the Last Chance Qualifier.",
          ],
          [
            "Last Chance Qualifier",
            "Nov 8–11, 2025",
            "Sixteen teams contested 24 matches for the final eight Grand Finals places.",
          ],
          [
            "Grand Finals",
            "Nov 14–16 · Chennai LAN",
            "Sixteen teams played for the ₹50 lakh prize pool. The Smash Rule was activated; Team SouL won on Match 16 after reaching the target-point threshold.",
          ],
        ]
      : item.id === "bmic-2025"
      ? [
          [
            "Matchday 1",
            "Oct 31, 2025",
            "Six matches opened the 16-team international finals.",
          ],
          [
            "Matchday 2",
            "Nov 1, 2025",
            "Six matches contributed to the overall standings.",
          ],
          [
            "Matchday 3",
            "Nov 2, 2025",
            "The final six matches decided the champion and PMGC qualification.",
          ],
        ]
      : item.id === "bmps-2026"
      ? [
          [
            "Round 1",
            "May 6 onward · detailed match dates vary",
            "Opening stage of the 64-team series.",
          ],
          [
            "Round 2",
            "May · detailed match dates vary",
            "Teams progress through the second qualifying stage.",
          ],
          [
            "Round 3",
            "May · detailed match dates vary",
            "The field narrows ahead of the final qualification stages.",
          ],
          [
            "Round 4",
            "May · detailed match dates vary",
            "The top eight from Group A qualify directly for Grand Finals.",
          ],
          [
            "Survival Stage",
            "Jun 2–5",
            "Thirty-two teams compete for advancement.",
          ],
          [
            "Semi Finals",
            "Jun 9–12",
            "The top six teams qualify for Grand Finals.",
          ],
          [
            "Last Chance",
            "Jun 13–14",
            "Sixteen teams play 12 matches; the top two qualify for Grand Finals.",
          ],
          [
            "Grand Finals",
            "Jun 19–21",
            "Sixteen teams play 18 matches at Jaipur Exhibition & Convention Centre. GodLike Esports finish first on 162 points.",
          ],
        ]
      : item.id === "bgms-2026"
      ? [
          [
            "League · Week 1",
            "Aug 10–13",
            "The 26-team league opens with four matchdays.",
          ],
          [
            "Bounty Weekend",
            "Aug 14–16",
            "A special weekend stage follows the opening league week.",
          ],
          [
            "League · Week 2",
            "Aug 17–20",
            "Teams continue the league campaign over four matchdays.",
          ],
          [
            "Super Weekend 1",
            "Aug 21–23",
            "The first super weekend adds to cumulative league standings.",
          ],
          [
            "League · Week 3",
            "Aug 24–27",
            "Teams play the final league week.",
          ],
          [
            "Super Weekend 2",
            "Aug 28–30",
            "The second super weekend completes the league standings.",
          ],
          [
            "Playoffs",
            "Aug 31–Sep 2",
            "The playoff stage determines the finalists.",
          ],
          [
            "Grand Finals",
            "Sep 4–6",
            "The final stage decides the Season 5 champion. Nebula Esports finish first.",
          ],
        ]
      : item.id === "bmic-2026"
      ? [
          [
            "Matchday 1",
            "Oct 30",
            "Six Squads TPP matches across the scheduled map rotation.",
          ],
          [
            "Matchday 2",
            "Oct 31",
            "Six matches continue the cumulative overall standings.",
          ],
          [
            "Matchday 3",
            "Nov 1",
            "The final six matches decide the champion and PMGC qualification.",
          ],
        ]
      : item.id === "bmsd-2026"
      ? [
          [
            "League stages",
            "Sep 22–Oct 8",
            "The 48-team field progresses through the opening league stages.",
          ],
          [
            "Playoffs & qualification",
            "Oct 9–15",
            "Teams compete for places in the final stage.",
          ],
          [
            "Grand Finals",
            "Oct 16–18",
            "The final 18 matches decide the title. Team SouL wins with 155 points.",
          ],
        ]
      : item.id === "pmgc-2026" ||
        item.id === "google-play-arena-2026"
      ? []
      : item.isArchiveEdition
      ? []
      : [[item.name, item.date, item.formatDetail]];
  const schedule: [string, string, string][] = tournamentSchedules[item.id]
    ? tournamentSchedules[item.id].map((stage) => [
        stage.stage,
        stage.dateLabel ??
          formatTournamentDateRange(stage.startDate, stage.endDate),
        stage.detail ?? "",
      ])
    : defaultSchedule;
  const stageResults: Array<{
    title: string;
    date: string;
    views: Array<{
      label: string;
      rows: TournamentStanding[];
      note: string;
    }>;
  }> = buildStageResultsFromSeed(item.id);
  return (
    <div className="page-content tournament-detail-page">
      <Link to="/tournaments" className="back-link">
        <ChevronLeft size={16} />
        All tournaments
      </Link>
      <div className={`event-identity ${item.color}`}>
        <TournamentLogo item={item} size="large" />
        <div className="event-identity-copy">
          <span
            className={`status-label status-${(item.status ?? "").toLowerCase().replaceAll(" ", "-")}`}
          >
            <i />
            {item.status ?? "—"}
          </span>
          {item.archiveYear && (
            <span className="event-edition-year">
              {item.archiveSeries} · {item.archiveYear}
            </span>
          )}
          <h1>{item.name}</h1>
          <p>
            <CalendarDays size={14} />
            {item.date}
            <i /> <Compass size={14} />
            {item.location}
          </p>
        </div>
        <button
          className={`button ${favorites.includes(item.id) ? "button-primary" : "button-secondary"} event-save`}
          onClick={() => toggleFavorite(item.id)}
        >
          <Heart
            size={16}
            fill={favorites.includes(item.id) ? "currentColor" : "none"}
          />
          {favorites.includes(item.id) ? "Saved" : "Save event"}
        </button>
      </div>
      <DataNotice />
      <div className="event-stats-grid">
        <Card>
          <small>GAME</small>
          <b>{item.game}</b>
          <span>{item.competitionMode ?? item.format}</span>
        </Card>
        <Card>
          <small>PRIZE POOL</small>
          <b>{item.prize}</b>
          <span>
            {item.status === "Completed"
              ? "Awarded purse"
              : "Announced prize pool"}
          </span>
        </Card>
        <Card>
          <small>PARTICIPANTS</small>
          <b>{item.teams ? `${item.teams} teams` : "—"}</b>
          <span>
            {item.status === "Completed" ? "Final field" : "Registered teams"}
          </span>
        </Card>
        <Card>
          <small>STAGES</small>
          <b>{item.stages ?? "—"}</b>
          <span>
            {item.season ? `Season ${item.season}` : "Tournament stages"}
          </span>
        </Card>
        <Card>
          <small>MATCHES</small>
          <b>{item.matches ?? "—"}</b>
          <span>
            {item.status === "Completed"
              ? "Completed matches"
              : item.status === "Live now"
              ? "Matches listed"
              : "Scheduled so far"}
          </span>
        </Card>
        <Card>
          <small>ORGANIZER</small>
          <b>{item.organizer}</b>
          <span>{item.eventType ?? "Event organizer"}</span>
        </Card>
      </div>
      <div className="detail-grid">
        <div className="event-detail-main">
          <Card className="detail-main wiki-section" id="about">
            <h2 className="wiki-heading">About</h2>
            <p className="body-copy">{item.description}</p>
            <div className="event-format-panel">
              <TournamentLogo item={item} />
              <div>
                <small>TOURNAMENT</small>
                <b>{item.name}</b>
                <p>
                  {item.game} · {item.organizer} · {item.location}
                </p>
              </div>
            </div>
          </Card>
          <Card className="detail-main wiki-section" id="format">
            <h2 className="wiki-heading">Format</h2>
            <div className="detail-facts">
              <div>
                <small>FORMAT</small>
                <b>{item.format}</b>
              </div>
              <div>
                <small>GAME MODE</small>
                <b>{item.competitionMode ?? `${item.game} squads`}</b>
              </div>
              <div>
                <small>EVENT TYPE</small>
                <b>{item.eventType ?? "—"}</b>
              </div>
            </div>
            <p className="body-copy">{item.formatDetail} </p>
            {tournamentScoringRules[item.id] && (
              <details className="format-scoring-card">
                <summary>
                  <h3 className="wiki-subheading">Scoring rules</h3>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="format-scoring-list">
                  {tournamentScoringRules[item.id]?.placementPointsByRank &&
                    groupPlacementPoints(
                      tournamentScoringRules[item.id].placementPointsByRank,
                    ).map((group) => (
                      <div className="format-scoring-row" key={group.label}>
                        <span>Placement {group.label}</span>
                        <span>{group.points} pts</span>
                      </div>
                    ))}
                  {tournamentScoringRules[item.id]
                    ?.eliminationPointsPerFinish !== undefined && (
                    <div className="format-scoring-row">
                      <span>Elimination per finish</span>
                      <span>
                        {
                          tournamentScoringRules[item.id]
                            .eliminationPointsPerFinish
                        }{" "}
                        pts
                      </span>
                    </div>
                  )}
                  <div className="format-scoring-row">
                    <span>Tie-breakers</span>
                    <span>
                      {tournamentScoringRules[item.id]?.tieBreakers?.map(
                        (tb, i) => (
                          <span key={tb}>
                            {i + 1}. {formatTiebreaker(tb)}
                            {i <
                            (tournamentScoringRules[item.id]?.tieBreakers
                              ?.length ?? 0) -
                              1
                              ? " · "
                              : ""}
                          </span>
                        ),
                      )}
                    </span>
                  </div>
                  {tournamentScoringRules[item.id]?.notes && (
                    <div className="format-scoring-row">
                      <span>Notes</span>
                      <span>{tournamentScoringRules[item.id].notes}</span>
                    </div>
                  )}
                </div>
              </details>
            )}
            <div className="format-extra">
              <span>
                <small>ORGANIZER</small>
                <b>{item.organizer}</b>
              </span>
              <span>
                <small>LIVE COVERAGE</small>
                <b>{item.broadcast}</b>
              </span>
            </div>
          </Card>
          {schedule.length > 0 && (
            <Card className="detail-main wiki-section" id="schedule">
              <h2 className="wiki-heading">Tournament schedule</h2>
              <div className="event-timeline">
                {schedule.map(([stage, date, detail], index) => (
                  <article
                    className="event-timeline-row"
                    key={`${stage}-${index}`}
                  >
                    <span className="event-timeline-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <div className="event-timeline-content">
                      <div>
                        <b>{stage}</b>
                        <small>{date}</small>
                      </div>
                      <p>{detail}</p>
                      {stageResults[index] && (
                        <a
                          className="stage-results-link"
                          href={`#stage-results-stage-${index}`}
                        >
                          View stage results
                        </a>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            </Card>
          )}
          <Card className="detail-main wiki-section" id="prize-pool">
            <h2 className="wiki-heading">Prize pool</h2>
            <div className="prize-pool-total">
              <span className="prize-icon">
                <Trophy size={21} />
              </span>
              <span>
                <small>TOTAL PRIZE POOL</small>
                <b>{item.prize}</b>
              </span>
            </div>
            {prizeRows.length > 0 && (
              <details className="prize-distribution-card">
                <summary>
                  <h3 className="wiki-subheading">Prize distribution</h3>
                  <ChevronDown size={15} aria-hidden="true" />
                </summary>
                <div className="distribution-table">
                  <div className="distribution-row distribution-head">
                    <span>PLACE / AWARD</span>
                    <span>AMOUNT</span>
                  </div>
                  {prizeRows.map((row) => (
                    <div className="distribution-row" key={row.place}>
                      <span>
                        <b>{row.place}</b>
                      </span>
                      <span>{row.amount}</span>
                    </div>
                  ))}
                </div>
                <p className="fine-print">
                  Amounts are included only for listed placements and awards.
                </p>
              </details>
            )}
          </Card>
          {(participants.length > 0 || Boolean(item.confirmedTeams)) && (
            <Card className="detail-main wiki-section" id="participants">
              <h2 className="wiki-heading">Participants</h2>
              <p className="body-copy">
                {item.teams
                  ? `${item.teams} teams in the tournament field.`
                  : "The confirmed participant count has not been published."}
              </p>
              {participants.length ? (
                <TournamentParticipantList
                  tournamentId={item.id}
                  entries={participants}
                />
              ) : item.confirmedTeams ? (
                <div className="qualification-progress">
                  <div>
                    <b>
                      {item.confirmedTeams} of {item.teams} team slots filled
                    </b>
                    <span>
                      Team names have not been confirmed in the available
                      listings.
                    </span>
                  </div>
                  <div className="progress-track">
                    <i
                      style={{
                        width: `${Math.round((item.confirmedTeams / item.teams!) * 100)}%`,
                      }}
                    />
                  </div>
                </div>
              ) : (
                <p className="wiki-empty">
                  Participant names are not published yet.
                </p>
              )}
            </Card>
          )}
          {item.id === "pmgc-2026" && (
            <BroadcastStandings
              title="GROUP STAGE"
              subtitle="OVERALL STANDINGS"
              dateLabel="Nov 23 – Dec 13, 2026 · Istanbul, Turkey"
              rows={tournamentStandings[item.id] ?? []}
            />
          )}
          {standings.length > 0 && (
            <Card className="detail-main wiki-section" id="results">
              <h2 className="wiki-heading">Results</h2>
              {item.status === "Live now" && item.asOf && (
                <p className="results-snapshot-note" role="note">
                  {item.asOf}. Match totals and team points reflect the latest
                  available stage snapshot; this page is not a live feed.
                </p>
              )}
              <div className="story-export-button-row">
                <button
                  className="button button-secondary story-export-btn"
                  onClick={() => setStoryExportOpen(true)}
                >
                  <Share size={16} /> Export Story
                </button>
                <Link
                  to={`/tournaments/${item.id}/analytics`}
                  className="button button-secondary story-export-btn"
                >
                  <BarChart2 size={16} /> Analytics
                </Link>
              </div>
              {stageResults.length > 0 && (
                <TournamentStageResults stages={stageResults} />
              )}
              {playerStats.length > 0 && (
                <div className="results-statistics">
                  <h3 className="wiki-subheading">Player statistics</h3>
                  <div className="stat-player-list">
                    {playerStats.map((stat) => (
                      <div
                        className="stat-player-row"
                        key={`${stat.playerName}-${stat.teamName}`}
                      >
                        <span>
                          <b>{stat.playerName}</b>
                          <small>{stat.teamName}</small>
                        </span>
                        <span>
                          {stat.finishes} finishes · {stat.matches} matches
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
              <ResultSubsection
                title={
                  item.status === "Completed"
                    ? item.isArchiveEdition
                      ? "Final podium"
                      : "Grand Finals standings"
                    : "Tournament standings"
                }
                id="result-finals"
                rows={item.status === "Completed" ? standings : []}
                note={
                  item.status === "Completed"
                    ? item.winner
                      ? `Champion: ${item.winner}${item.runnerUp ? ` · Runner-up: ${item.runnerUp}` : ""}. Complete match standings were not available for this archive page.`
                      : "Final standings are not available yet."
                    : `Standings will appear as matches are completed. Tournament dates: ${item.date}.`
                }
              />
            </Card>
          )}
          <TournamentMatchResultsSection
            matches={matchResults}
            coverage={matchCoverage}
            standings={matchStandings}
            expectedMatchCount={item.matches}
            scoringRules={tournamentScoringRules[item.id]}
          />
          {awards.length > 0 && (
            <Card className="detail-main wiki-section" id="awards">
              <h2 className="wiki-heading">Awards</h2>
              <div className="tournament-award-list">
                {awards.map((award) => (
                  <div
                    className="tournament-award-row"
                    key={`${award.award}-${award.player ?? ""}-${award.team ?? ""}`}
                  >
                    <span>
                      <b>{award.award}</b>
                      {(award.player || award.team) && (
                        <small>
                          {[award.player, award.team]
                            .filter(Boolean)
                            .join(" · ")}
                        </small>
                      )}
                    </span>
                    {award.prize && <b>{award.prize}</b>}
                  </div>
                ))}
              </div>
            </Card>
          )}
          {newsReferences.length > 0 && (
            <Card className="detail-main wiki-section" id="tournament-news">
              <h2 className="wiki-heading">Tournament news</h2>
              <div className="tournament-news-list">
                {newsReferences.map((reference) => (
                  <div className="tournament-news-row" key={reference.url}>
                    <span>
                      <b>{reference.title}</b>
                      {reference.summary && <small>{reference.summary}</small>}
                    </span>
                  </div>
                ))}
              </div>
            </Card>
          )}
          {relatedArticles.length > 0 && (
            <Card className="detail-main">
              <SectionHeading title="Related story" />
              {relatedArticles.map((article) => (
                <Link
                  key={article.id}
                  to={`/news/${article.id}`}
                  className="article-row article-featured"
                >
                  <span className="article-thumb">
                    <span className="article-icon">📰</span>
                  </span>
                  <span className="article-copy">
                    <small>{article.category}</small>
                    <b>{article.title}</b>
                    <span>
                      {article.date} · {article.readTime}
                    </span>
                  </span>
                  <ArrowUpRight size={15} className="article-arrow" />
                </Link>
              ))}
            </Card>
          )}
        </div>
        <Card className="detail-side event-info-card">
          <span className="card-overline">ON THIS PAGE</span>
          <nav className="event-toc">
            <a href="#about">About</a>
            <a href="#format">Format</a>
            {schedule.length > 0 && <a href="#schedule">Tournament schedule</a>}
            <a href="#prize-pool">Prize pool</a>
            {(participants.length > 0 || Boolean(item.confirmedTeams)) && (
              <a href="#participants">Participants</a>
            )}
            {standings.length > 0 && <a href="#results">Results</a>}
            {matchResults.length > 0 && (
              <a href="#match-results">Match results</a>
            )}
            {awards.length > 0 && <a href="#awards">Awards</a>}
            {newsReferences.length > 0 && (
              <a href="#tournament-news">Tournament news</a>
            )}
            {standings.length > 0 && (
              <a href="#result-finals">Final standings</a>
            )}
          </nav>
          <span className="card-overline event-info-label">
            EVENT INFORMATION
          </span>
          <div className="detail-side-line">
            <CalendarDays size={17} />
            <span>
              <small>Dates</small>
              <b>{item.date}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Compass size={17} />
            <span>
              <small>Location</small>
              <b>{item.location}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Trophy size={17} />
            <span>
              <small>Prize pool</small>
              <b>{item.prize}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Users size={17} />
            <span>
              <small>Field size</small>
              <b>{item.teams ? `${item.teams} teams` : "—"}</b>
            </span>
          </div>
          <div className="detail-side-line">
            <Gamepad2 size={17} />
            <span>
              <small>Game</small>
              <b>{item.game}</b>
            </span>
          </div>
          <div className="event-side-note">
            <b>Stay in the loop</b>
            <p>Save this event to keep it in your CORE favorites.</p>
            <button
              className={`button ${favorites.includes(item.id) ? "button-primary" : "button-secondary"} full-button`}
              onClick={() => toggleFavorite(item.id)}
            >
              <Heart
                size={15}
                fill={favorites.includes(item.id) ? "currentColor" : "none"}
              />
              {favorites.includes(item.id)
                ? "Saved to favorites"
                : "Save event"}
            </button>
          </div>
        </Card>
      </div>
      <StoryExportModal
        isOpen={storyExportOpen}
        onClose={() => setStoryExportOpen(false)}
        tournamentId={item.id}
        tournamentName={item.name}
        stages={
          stageResults.length > 0
            ? stageResults.map((s) => ({
                label: s.title,
                standings: s.views[0]?.rows ?? [],
              }))
            : standings.length > 0
            ? [{ label: "Overall standings", standings }]
            : []
        }
        logoUrl={item.logoUrl}
      />
    </div>
  );
}