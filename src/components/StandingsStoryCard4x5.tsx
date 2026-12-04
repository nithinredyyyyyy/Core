import { forwardRef, useEffect, useState } from "react";
import { teams } from "../data";

type Standing = {
  rank: number;
  name: string;
  points?: number;
  wins?: number;
  placementPoints?: number;
  eliminations?: number;
  matchesPlayed?: number;
};

type Props = {
  standings: Standing[];
  tournamentName: string;
  groupTitle: string;
  stageLabel: string;
  logoUrl?: string;
  previousStandings?: Standing[];
};

export const StandingsStoryCard4x5 = forwardRef<HTMLDivElement, Props>(
  function StandingsStoryCard4x5(
    {
      standings,
      tournamentName,
      groupTitle,
      stageLabel,
      logoUrl,
      previousStandings,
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
      return teamLogoMap.get(name);
    };

    const prevMap = new Map<number, number>();
    if (previousStandings) {
      previousStandings.forEach((s) => {
        prevMap.set(s.rank, s.points ?? 0);
      });
    }

    const getStatus = (rank: number): { label: string; color: string; bg: string } => {
      if (rank <= 8) return { label: "GRAND FINALS", color: "#8BC34A", bg: "rgba(139, 195, 74, 0.15)" };
      if (rank <= 16) return { label: "LAST CHANCE", color: "#FFB74D", bg: "rgba(255, 183, 77, 0.15)" };
      return { label: "ELIMINATED", color: "#EE2B3B", bg: "rgba(238, 43, 59, 0.15)" };
    };

    return (
      <div
        ref={ref}
        className="story-card-4x5"
        style={{ opacity: imagesLoaded ? 1 : 0 }}
      >
        {/* Background watermark */}
        <div className="story-card-bg-4x5" />
        
        <div className="story-card-header-4x5">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={tournamentName}
              className="story-event-logo-4x5"
              loading="eager"
            />
          ) : null}
          <div className="story-card-title-block-4x5">
            <span className="story-pill-4x5">STANDINGS</span>
            <h1 className="story-event-name-4x5">{tournamentName}</h1>
            <h2 className="story-group-title-4x5">{groupTitle}</h2>
            <span className="story-stage-label-4x5">{stageLabel}</span>
          </div>
        </div>

        <div className="story-table-wrap-4x5">
          <table className="story-table-4x5">
            <thead>
              <tr>
                <th className="col-rank">#</th>
                <th className="col-squad">TEAM</th>
                <th className="col-num">MP</th>
                <th className="col-num">WWCD</th>
                <th className="col-num">ELIMS</th>
                <th className="col-num">PLACE</th>
                <th className="col-total">TOTAL</th>
                <th className="col-status">STATUS</th>
              </tr>
            </thead>
            <tbody>
              {standings.map((row) => {
                const logo = getLogo(row.name);
                const initials = row.name
                  .split(/\s+/)
                  .map((p) => p[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase();
                const status = getStatus(row.rank);

                return (
                  <tr key={`${row.rank}-${row.name}`} style={{ backgroundColor: status.bg }}>
                    <td className="col-rank-cell">{row.rank}</td>
                    <td className="col-squad-cell">
                      <div className="squad-row-4x5">
                        {logo ? (
                          <img
                            src={logo}
                            alt={row.name}
                            className="story-team-logo-4x5"
                            loading="eager"
                          />
                        ) : (
                          <span className="story-initials-4x5">{initials}</span>
                        )}
                        <span className="squad-tag-4x5">{row.name}</span>
                      </div>
                    </td>
                    <td className="col-num-cell">{row.matchesPlayed ?? "—"}</td>
                    <td className="col-num-cell">{row.wins ?? "—"}</td>
                    <td className="col-num-cell">{row.eliminations ?? "—"}</td>
                    <td className="col-num-cell">
                      {row.placementPoints ?? "—"}
                    </td>
                    <td className="col-total-cell">{row.points ?? "—"}</td>
                    <td className="col-status-cell">
                      <span className="status-pill-4x5" style={{ backgroundColor: status.color }}>
                        {status.label}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="story-card-footer-4x5">
          <div className="footer-left-4x5">
            <img
              src="/images/core-logo.svg"
              alt="Core Esports"
              className="story-core-logo-4x5"
            />
            <span className="story-follow-4x5">FOLLOW LIVE AT COREESPORTS.GG</span>
          </div>
          <div className="footer-right-4x5">
            <span className="story-date-4x5">Generated {new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </div>
    );
  },
);