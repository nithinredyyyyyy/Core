import { forwardRef, useState } from "react";
import { teams } from "../data";
import { localTeamLogo } from "../features/ui/TeamLogo";
import { Trophy } from "lucide-react";

export type StoryStanding = {
  rank: number;
  name: string;
  logoUrl?: string;
  points?: number;
  wins?: number;
  matchesPlayed?: number;
  placementPoints?: number;
  eliminations?: number;
};

export type StoryPosterProps = {
  standings: StoryStanding[];
  tournamentName: string;
  groupTitle: string;
  stageLabel: string;
  logoUrl?: string;
  pageLabel?: string;
};

function TeamMark({ row }: { row: StoryStanding }) {
  const logo = localTeamLogo(row.name, teams) ?? row.logoUrl;
  const [failed, setFailed] = useState(false);
  const initials = row.name
    .split(/\s+/)
    .map((p) => p[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();
  return logo && !failed ? (
    <img
      className="poster-team-mark"
      src={logo}
      alt={row.name}
      loading="eager"
      onError={() => setFailed(true)}
    />
  ) : (
    <span className="poster-team-mark poster-initials" aria-label={row.name}>
      {initials}
    </span>
  );
}

export const StoryPoster = forwardRef<
  HTMLDivElement,
  StoryPosterProps & { format: "9:16" | "4:5" }
>(function StoryPoster(
  {
    standings,
    tournamentName,
    groupTitle,
    stageLabel,
    logoUrl,
    pageLabel,
    format,
  },
  ref,
) {
  const [eventLogoFailed, setEventLogoFailed] = useState(false);
  const isStory = format === "9:16";
  return (
    <div
      ref={ref}
      className={`${isStory ? "story-card" : "story-card-4x5"} story-poster ${isStory ? "poster-story" : "poster-post"}`}
    >
      <header className="poster-masthead">
        <div className="poster-kicker">
          <span /> CORE ESPORTS
          <br /> TOURNAMENT COVERAGE
        </div>
        <img
          src="/images/core-wordmark-red.png"
          alt="Core Esports"
          className="poster-brand"
          loading="eager"
        />
        {logoUrl && !eventLogoFailed ? (
          <img
            src={logoUrl}
            alt={tournamentName}
            className="poster-event-logo"
            loading="eager"
            onError={() => setEventLogoFailed(true)}
          />
        ) : (
          <span className="poster-event-fallback">
            <Trophy size={68} />
          </span>
        )}
        <h1 className="poster-event-name">{tournamentName}</h1>
        <h2 className="poster-stage-title">{groupTitle}</h2>
        <div className="poster-meta">
          <span>{stageLabel}</span>
          {pageLabel && <span>{pageLabel}</span>}
        </div>
      </header>
      <div className="poster-table-wrap">
        <table className="poster-table" aria-label={groupTitle}>
          <thead>
            <tr>
              <th scope="col">#</th>
              <th scope="col">TEAM</th>
              <th scope="col">MATCHES</th>
              <th scope="col">WWCD</th>
              <th scope="col">PLACE</th>
              <th scope="col">FINISHES</th>
              <th scope="col">TOTAL</th>
            </tr>
          </thead>
          <tbody>
            {standings.map((row) => (
              <tr key={`${row.rank}-${row.name}`}>
                <td className="poster-rank">{row.rank}</td>
                <td className="poster-team">
                  <div className="poster-team-content">
                    <TeamMark row={row} />
                    <span>{row.name}</span>
                  </div>
                </td>
                <td>{row.matchesPlayed ?? "—"}</td>
                <td>{row.wins ?? "—"}</td>
                <td>{row.placementPoints ?? "—"}</td>
                <td>{row.eliminations ?? "—"}</td>
                <td className="poster-total">{row.points ?? "—"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <footer className="poster-footer">
        <img
          src="/images/core-symbol-red.png"
          alt=""
          className="poster-footer-symbol"
          loading="eager"
        />
        <span>CORE ESPORTS</span>
        <span className="poster-footer-right">
          MATCH RESULTS • STANDINGS • ESPORTS
        </span>
      </footer>
    </div>
  );
});
