import { forwardRef, useEffect, useState } from "react";
import { teams } from "../data";
import {
  findKnownTeam,
  getCountryFlag,
  localTeamLogo,
  resolveTeamCountry,
} from "../features/ui/TeamLogo";
import { Trophy } from "lucide-react";

type Standing = {
  rank: number;
  name: string;
  points?: number;
  wins?: number;
  matchesPlayed?: number;
  placementPoints?: number;
  eliminations?: number;
  trend?: "up" | "down" | "same";
};

type Props = {
  standings: Standing[];
  tournamentName: string;
  groupTitle: string;
  stageLabel: string;
  logoUrl?: string;
};

export const StandingsStoryCard = forwardRef<HTMLDivElement, Props>(
  function StandingsStoryCard(
    {
      standings,
      tournamentName,
      groupTitle,
      stageLabel,
      logoUrl,
    },
    ref,
  ) {
    const [imagesLoaded, setImagesLoaded] = useState(false);

    useEffect(() => {
      const refObj = ref as React.RefObject<HTMLDivElement> | null;
      const imgs = (refObj?.current?.querySelectorAll("img") ??
        []) as Element[];
      let loadedCount = 0;
      const total = imgs.length;
      if (total === 0) {
        setImagesLoaded(true);
        return;
      }
      const onLoad = () => {
        loadedCount++;
        if (loadedCount >= total) setImagesLoaded(true);
      };
      imgs.forEach((img) => {
        if ((img as HTMLImageElement).complete) onLoad();
        else {
          img.addEventListener("load", onLoad);
          img.addEventListener("error", onLoad);
        }
      });
      return () => {
        imgs.forEach((img) =>
          (img as HTMLImageElement).removeEventListener("load", onLoad),
        );
        imgs.forEach((img) =>
          (img as HTMLImageElement).removeEventListener("error", onLoad),
        );
      };
    }, [standings, ref]);

    const teamLogoMap = new Map<string, string | undefined>();
    teams.forEach((t) => {
      teamLogoMap.set(t.name, t.logoUrl);
    });

    const getLogo = (name: string): string | undefined => {
      return localTeamLogo(name, teams) ?? teamLogoMap.get(name);
    };


    return (
      <div
        ref={ref}
        className="story-card"
        style={{ opacity: imagesLoaded ? 1 : 0 }}
      >
        {/* Animated background */}
        <div className="story-card-bg" />
        <div className="story-card-glow" />

        <div className="story-card-header">
          <img
            src="/images/core-symbol-red.png"
            alt="CORE"
            className="story-core-mark"
          />
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={tournamentName}
              className="story-event-logo"
              loading="eager"
            />
          ) : (
            <div className="story-event-logo-placeholder">
              <Trophy size={32} />
            </div>
          )}
          <div className="story-card-title-block">
            <span className="story-pill">
              {stageLabel === "Final standings"
                ? "FINAL STANDINGS"
                : "LIVE STANDINGS"}
            </span>
            <h1 className="story-event-name">{tournamentName}</h1>
            <h2 className="story-group-title">{groupTitle}</h2>
            <span className="story-stage-label">{stageLabel}</span>
          </div>
        </div>

        <div className="story-table-wrap">
          <table className="story-table">
            <thead>
              <tr>
                <th className="col-rank">#</th>
                <th className="col-squad">TEAM</th>
                <th className="col-num">MP</th>
                <th className="col-num">WWCD</th>
                <th className="col-num">PLACE</th>
                <th className="col-num">ELIMS</th>
                <th className="col-total">TOTAL</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => {
                const logo = getLogo(row.name);
                const country = resolveTeamCountry(
                  row.name,
                  findKnownTeam(row.name, teams)?.country,
                );
                const flag = getCountryFlag(country);
                const initials = row.name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                return (
                  <tr
                    key={`${row.rank}-${row.name}`}
                    className={`rank-row rank-${row.rank <= 8 ? "gf" : row.rank <= 16 ? "lc" : "elim"}${row.rank <= 3 ? ` podium-${row.rank}` : ""}`}
                  >
                    <td className="col-rank-cell">
                      <span className="rank-number">{row.rank}</span>
                      <span className="rank-indicator" />
                    </td>
                    <td className="col-squad-cell">
                      <div className="squad-row">
                        {flag && (
                          <span
                            className="story-team-flag"
                            title={country}
                            aria-label={country}
                          >
                            {flag}
                          </span>
                        )}
                        {logo ? (
                          <img
                            src={logo}
                            alt={row.name}
                            className="story-team-logo"
                            loading="eager"
                          />
                        ) : (
                          <span className="story-initials">{initials}</span>
                        )}
                        <span className="squad-tag">{row.name}</span>
                      </div>
                    </td>
                    <td className="col-num-cell">{row.matchesPlayed ?? "—"}</td>
                    <td className="col-num-cell">{row.wins ?? "—"}</td>
                    <td className="col-num-cell">
                      {row.placementPoints ?? "—"}
                    </td>
                    <td className="col-num-cell">{row.eliminations ?? "—"}</td>
                    <td className="col-total-cell">{row.points ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="story-card-footer">
          <div className="footer-left">
            <img
              src="/images/core-wordmark-red.png"
              alt="Core Esports"
              className="story-core-logo"
            />
            <span className="story-follow">FOLLOW LIVE AT COREESPORTS.GG</span>
          </div>
        </div>
      </div>
    );
  },
);
