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

// Irregular, pale striped shapes inspired by the supplied editorial poster.
type Point = readonly [number, number];
type StripePatch = {
  corners: readonly Point[];
  angle: number;
  spacing: number;
  stroke: number;
  color: string;
};

const stripePatches: readonly StripePatch[] = [
  {
    corners: [
      [-45, -25],
      [317, -25],
      [235, 168],
      [-45, 280],
    ],
    angle: -64,
    spacing: 27,
    stroke: 18,
    color: "#e9eaed",
  },
  {
    corners: [
      [350, -28],
      [801, -28],
      [901, 113],
      [383, 75],
    ],
    angle: -11,
    spacing: 24,
    stroke: 16,
    color: "#eeeff1",
  },
  {
    corners: [
      [890, -35],
      [1150, 25],
      [1120, 318],
      [846, 245],
    ],
    angle: -43,
    spacing: 24,
    stroke: 15,
    color: "#ebeced",
  },
  {
    corners: [
      [905, 22],
      [1136, 99],
      [1036, 236],
      [857, 151],
    ],
    angle: 43,
    spacing: 30,
    stroke: 11,
    color: "#f0f1f2",
  },
  {
    corners: [
      [246, 87],
      [461, 114],
      [548, 340],
      [183, 378],
    ],
    angle: 74,
    spacing: 25,
    stroke: 15,
    color: "#eff0f1",
  },
  {
    corners: [
      [595, 97],
      [798, 75],
      [945, 399],
      [708, 387],
    ],
    angle: 47,
    spacing: 30,
    stroke: 20,
    color: "#eaebee",
  },
  {
    corners: [
      [-45, 290],
      [130, 261],
      [214, 426],
      [12, 527],
    ],
    angle: 32,
    spacing: 24,
    stroke: 16,
    color: "#e9eaed",
  },
  {
    corners: [
      [875, 335],
      [1125, 300],
      [1132, 557],
      [952, 599],
    ],
    angle: -19,
    spacing: 27,
    stroke: 17,
    color: "#ededef",
  },
  {
    corners: [
      [-40, 620],
      [194, 546],
      [230, 762],
      [-26, 862],
    ],
    angle: -5,
    spacing: 26,
    stroke: 17,
    color: "#e9eaed",
  },
  {
    corners: [
      [863, 596],
      [1150, 691],
      [1138, 1007],
      [967, 976],
    ],
    angle: -69,
    spacing: 31,
    stroke: 18,
    color: "#eff0f1",
  },
  {
    corners: [
      [-28, 878],
      [218, 955],
      [176, 1275],
      [-38, 1320],
    ],
    angle: 28,
    spacing: 24,
    stroke: 14,
    color: "#e9eaed",
  },
  {
    corners: [
      [272, 1059],
      [653, 1062],
      [552, 1380],
      [98, 1390],
    ],
    angle: -49,
    spacing: 30,
    stroke: 21,
    color: "#e9eaed",
  },
  {
    corners: [
      [620, 1023],
      [905, 1038],
      [1109, 1390],
      [564, 1384],
    ],
    angle: 51,
    spacing: 26,
    stroke: 18,
    color: "#eeeff1",
  },
  {
    corners: [
      [1000, 1009],
      [1125, 994],
      [1125, 1353],
      [973, 1313],
    ],
    angle: -80,
    spacing: 25,
    stroke: 15,
    color: "#e8e9ec",
  },
];

// Clip each stripe mathematically instead of using an external background image.
// This makes the geometric texture export reliably in the PNG clone.
function patchLines(patch: StripePatch): string {
  const radians = (patch.angle * Math.PI) / 180;
  const normal = [-Math.sin(radians), Math.cos(radians)] as const;
  const projection = (p: Point) => p[0] * normal[0] + p[1] * normal[1];
  const offsets = patch.corners.map(projection);
  const min = Math.min(...offsets);
  const max = Math.max(...offsets);
  const lines: string[] = [];
  for (
    let value = min + patch.spacing / 2;
    value < max;
    value += patch.spacing
  ) {
    const intersections: Point[] = [];
    for (let index = 0; index < patch.corners.length; index++) {
      const start = patch.corners[index];
      const end = patch.corners[(index + 1) % patch.corners.length];
      const a = projection(start);
      const b = projection(end);
      if ((a <= value && b > value) || (b <= value && a > value)) {
        const ratio = (value - a) / (b - a);
        intersections.push([
          start[0] + ratio * (end[0] - start[0]),
          start[1] + ratio * (end[1] - start[1]),
        ]);
      }
    }
    if (intersections.length >= 2) {
      const [a, b] = intersections;
      lines.push(
        `M${a[0].toFixed(1)} ${a[1].toFixed(1)}L${b[0].toFixed(1)} ${b[1].toFixed(1)}`,
      );
    }
  }
  return lines.join(" ");
}

const backdropPaths = stripePatches.map((patch) => ({
  d: patchLines(patch),
  color: patch.color,
  stroke: patch.stroke,
}));

function PosterBackdrop() {
  return (
    <svg
      className="poster-background"
      viewBox="0 0 1080 1350"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {backdropPaths.map((path, index) => (
        <path
          key={index}
          d={path.d}
          fill="none"
          stroke={path.color}
          strokeWidth={path.stroke}
          strokeLinecap="butt"
        />
      ))}
    </svg>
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
      className={`${isStory ? "story-card" : "story-card-4x5"} story-poster ${isStory ? "poster-story" : "poster-post"} ${standings.length >= 12 ? "poster-dense" : "poster-compact"}`}
    >
      <PosterBackdrop />
      <header className="poster-masthead">
        <div className="poster-kicker">
          <span /> CORE ESPORTS
          <br /> TOURNAMENT COVERAGE
        </div>
        <div className="poster-brand">
          <img src="/images/core-symbol-red.png" alt="" loading="eager" />
          <span>Core Esports</span>
        </div>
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
