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

export const StandingsStoryCard = forwardRef<HTMLDivElement, Props>(
  function StandingsStoryCard(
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

    const getMovement = (
      row: Standing,
    ): { value: number; color: string } | null => {
      const prev = prevMap.get(row.rank);
      if (prev === undefined || prev === null) return null;
      const diff = (row.points ?? 0) - prev;
      if (diff === 0) return null;
      return { value: diff, color: diff > 0 ? "#8BC34A" : "#EE2B3B" };
    };

    return (
      <div
        ref={ref}
        className="story-card"
        style={{ opacity: imagesLoaded ? 1 : 0 }}
      >
        <div className="story-card-header">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt={tournamentName}
              className="story-event-logo"
              loading="eager"
            />
          ) : null}
          <div className="story-card-title-block">
            <span className="story-pill">STANDINGS</span>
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
                <th className="col-squad">SQUAD</th>
                <th className="col-num">MP</th>
                <th className="col-num">WWCD</th>
                <th className="col-num">ELIMS</th>
                <th className="col-num">PLACE</th>
                <th className="col-total">TOTAL</th>
                <th className="col-move">+/-</th>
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
                const movement = getMovement(row);

                return (
                  <tr key={`${row.rank}-${row.name}`}>
                    <td className="col-rank-cell">{row.rank}</td>
                    <td className="col-squad-cell">
                      <div className="squad-row">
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
                    <td className="col-num-cell">{row.eliminations ?? "—"}</td>
                    <td className="col-num-cell">
                      {row.placementPoints ?? "—"}
                    </td>
                    <td className="col-total-cell">{row.points ?? "—"}</td>
                    <td className="col-move-cell">
                      {movement ? (
                        <span
                          className="move-pill"
                          style={{ backgroundColor: movement.color }}
                        >
                          {movement.value > 0 ? "+" : ""}
                          {movement.value}
                        </span>
                      ) : (
                        <span className="move-pill move-neutral">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <div className="story-legend">
          <span className="legend-item" style={{ borderLeftColor: "#8BC34A" }}>
            GRAND FINALS
          </span>
          <span className="legend-item" style={{ borderLeftColor: "#FFB74D" }}>
            LAST CHANCE
          </span>
          <span className="legend-item" style={{ borderLeftColor: "#EE2B3B" }}>
            ELIMINATED
          </span>
        </div>

        <div className="story-card-footer">
          <img
            src="/images/core-logo.svg"
            alt="Core Esports"
            className="story-core-logo"
          />
          <span className="story-follow">FOLLOW LIVE AT COREESPORTS.GG</span>
        </div>
      </div>
    );
  },
);
