import { forwardRef, useState } from "react";
import { teams } from "../data";
import { localTeamLogo } from "../features/ui/TeamLogo";
import { Trophy } from "lucide-react";
import {
  posterThemes,
  resolvePosterTheme,
  type PosterThemeId,
} from "./storyPosterThemes";
import type { CSSProperties } from "react";
import type {
  PosterQualification,
  QualificationMarker,
} from "./posterQualification";

export type StoryStanding = {
  rank: number;
  name: string;
  logoUrl?: string;
  points?: number;
  wins?: number;
  matchesPlayed?: number;
  placementPoints?: number;
  eliminations?: number;
  qualification?: QualificationMarker;
};

export type StoryPosterProps = {
  standings: StoryStanding[];
  tournamentName: string;
  groupTitle: string;
  stageLabel: string;
  logoUrl?: string;
  pageLabel?: string;
  themeId?: PosterThemeId;
  qualification?: Pick<PosterQualification, "caption" | "legend">;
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

// Each theme has a genuinely different native SVG motif. Keep decorative
// geometry near the edges so even long titles retain a clean, readable field.
const icePaths = stripePatches.map((patch) => ({
  d: patchLines(patch),
  stroke: patch.stroke,
}));

function polygonPath(points: readonly Point[]) {
  return `M${points.map(([x, y]) => `${x},${y}`).join("L")}Z`;
}

function hexagonPath(x: number, y: number, radius: number) {
  return polygonPath(
    Array.from({ length: 6 }, (_, i) => {
      const radians = (Math.PI / 3) * i;
      return [
        x + Math.cos(radians) * radius,
        y + Math.sin(radians) * radius,
      ] as const;
    }),
  );
}

function PosterBackdrop({ themeId }: { themeId: PosterThemeId }) {
  const theme = posterThemes[themeId];
  const [strong, soft, quiet] = theme.stripeColors;
  const stroke = (
    d: string,
    color: string,
    width = 8,
    key?: string | number,
  ) => (
    <path
      key={key}
      d={d}
      fill="none"
      stroke={color}
      strokeWidth={width}
      strokeLinecap="butt"
      strokeLinejoin="miter"
    />
  );
  const fill = (d: string, color: string, key?: string | number) => (
    <path key={key} d={d} fill={color} />
  );

  return (
    <svg
      className="poster-background"
      data-poster-motif={theme.motif}
      viewBox="0 0 1080 1350"
      preserveAspectRatio="none"
      aria-hidden="true"
      focusable="false"
    >
      {themeId === "skyesports" &&
        icePaths.map((path, index) =>
          stroke(path.d, theme.stripeColors[index % 3], path.stroke, index),
        )}
      {themeId === "bgis" && (
        <>
          {/* Trophy-inspired folded ribbons and gold medal outlines. */}
          {fill("M0 0H385L260 125L0 300Z", soft)}
          {fill("M0 0H205L0 230Z", strong)}
          {fill("M1080 0H715L826 120L1080 300Z", soft)}
          {fill("M1080 0H894L1080 235Z", strong)}
          {stroke("M-25 260L250 20H440M1105 260L830 20H640", quiet, 10)}
          {stroke("M-25 310L210 142L282 75M1105 310L870 142L798 75", strong, 5)}
          {stroke("M0 657L152 503M1080 657L928 503", quiet, 14)}
          {fill("M0 1350V1100L300 1350Z", soft)}
          {fill("M1080 1350V1100L780 1350Z", soft)}
          {stroke("M-40 1095L314 1350M1120 1095L766 1350", strong, 24)}
          {stroke("M-10 1160L256 1350M1090 1160L824 1350", quiet, 9)}
          {stroke("M360 1350L540 1210L720 1350", soft, 22)}
        </>
      )}
      {themeId === "bgms" && (
        <>
          {/* Electronic arena: routed circuit traces with small signal nodes. */}
          {fill("M0 0H315L235 80V130L0 350Z", soft)}
          {fill("M1080 0H815L875 80V145L1080 350Z", quiet)}
          {stroke(
            "M0 72H160L212 124H292M0 142H108L205 239H280M0 214H57L130 287V388",
            strong,
            7,
          )}
          {stroke(
            "M1080 72H920L868 124H788M1080 142H972L875 239H800M1080 214H1023L950 287V388",
            quiet,
            7,
          )}
          {stroke(
            "M0 480H80L132 532V720L68 784H0M1080 465H1008L952 521V720L1016 784H1080",
            soft,
            9,
          )}
          {stroke(
            "M0 1184H145L220 1259H356M0 1242H110L182 1314H460",
            strong,
            7,
          )}
          {stroke(
            "M1080 1184H935L860 1259H724M1080 1242H970L898 1314H620",
            quiet,
            7,
          )}
          {[
            [292, 124],
            [280, 239],
            [130, 388],
            [788, 124],
            [800, 239],
            [950, 388],
            [356, 1259],
            [724, 1259],
          ].map(([x, y], i) => (
            <circle
              key={i}
              cx={x}
              cy={y}
              r="10"
              fill={i % 2 ? quiet : strong}
              stroke="white"
              strokeWidth="3"
            />
          ))}
          {stroke(
            "M372 0L405 33H675L708 0M398 1350L440 1308H640L682 1350",
            soft,
            6,
          )}
        </>
      )}
      {themeId === "bmps" && (
        <>
          {/* Speed slashes and sawtooth arena geometry, no recycled stripe texture. */}
          {fill("M0 0H285L0 360Z", soft)}
          {fill("M1080 0H815L1080 350Z", quiet)}
          {[0, 1, 2, 3].map((i) =>
            fill(
              `M${-95 + i * 66} 0L${-47 + i * 66} 0L${-330 + i * 66} 355L${-379 + i * 66} 355Z`,
              i % 2 ? soft : strong,
              `l${i}`,
            ),
          )}
          {[0, 1, 2, 3].map((i) =>
            fill(
              `M${950 + i * 64} 0L${997 + i * 64} 0L${1280 + i * 64} 355L${1233 + i * 64} 355Z`,
              i % 2 ? quiet : strong,
              `r${i}`,
            ),
          )}
          {stroke("M0 365L155 175M1080 365L925 175", strong, 15)}
          {stroke("M0 520L110 389M1080 520L970 389", soft, 14)}
          {fill("M0 1350V1040L255 1350Z", soft)}
          {fill("M1080 1350V1040L825 1350Z", quiet)}
          {stroke("M0 1115L200 1350M1080 1115L880 1350", strong, 20)}
          {stroke("M0 1170L148 1350M1080 1170L932 1350", quiet, 11)}
          {stroke(
            "M310 1350L395 1248L480 1350M600 1350L685 1248L770 1350",
            soft,
            15,
          )}
        </>
      )}
      {themeId === "bmsd" && (
        <>
          {/* Hexagonal field grid with a subtle tactical, topographic rhythm. */}
          {fill("M0 0H245L160 210L0 320Z", soft)}
          {fill("M1080 0H835L920 210L1080 320Z", soft)}
          {[
            [0, 35, 100],
            [0, 208, 100],
            [150, 122, 100],
            [1080, 35, 100],
            [1080, 208, 100],
            [930, 122, 100],
            [0, 1190, 100],
            [150, 1277, 100],
            [1080, 1190, 100],
            [930, 1277, 100],
          ].map(([x, y, r], i) =>
            stroke(hexagonPath(x, y, r), i % 3 === 0 ? strong : quiet, 9, i),
          )}
          {stroke(
            "M-45 325L105 411V583L-45 669M1125 325L975 411V583L1125 669",
            soft,
            12,
          )}
          {stroke(
            "M-45 755L105 841V1013L-45 1099M1125 755L975 841V1013L1125 1099",
            soft,
            12,
          )}
          {stroke("M380 1350L460 1305H620L700 1350", strong, 7)}
        </>
      )}
      {themeId === "global" && (
        <>
          {/* Art-deco championship crown: concentric arches and metallic rays. */}
          {[106, 170, 234, 298].map((r, i) =>
            stroke(
              `M${540 - r} 0A${r} ${r} 0 0 0 ${540 + r} 0`,
              i % 2 ? soft : strong,
              8,
              `arch${i}`,
            ),
          )}
          {fill("M0 0H218L0 394Z", soft)}
          {fill("M1080 0H862L1080 394Z", soft)}
          {stroke(
            "M-40 350L190 0M-8 410L265 0M1120 350L890 0M1088 410L815 0",
            strong,
            10,
          )}
          {stroke("M24 0V510M1056 0V510", quiet, 12)}
          {stroke("M-10 1000V1350H280M1090 1000V1350H800", quiet, 13)}
          {[120, 188, 256].map((r, i) =>
            stroke(
              `M${540 - r} 1350A${r} ${r} 0 0 1 ${540 + r} 1350`,
              i % 2 ? soft : strong,
              9,
              `base${i}`,
            ),
          )}
          {stroke("M0 1135L220 1350M1080 1135L860 1350", strong, 14)}
          {stroke("M0 1210L140 1350M1080 1210L940 1350", soft, 13)}
        </>
      )}
      {themeId === "core" && (
        <>
          {/* CORE fallback: clean diamond-grid accents, distinct from event artwork. */}
          {[
            [30, 65],
            [170, 205],
            [1050, 65],
            [910, 205],
            [30, 1195],
            [170, 1335],
            [1050, 1195],
            [910, 1335],
          ].map(([x, y], i) =>
            stroke(
              polygonPath([
                [x, y - 110],
                [x + 110, y],
                [x, y + 110],
                [x - 110, y],
              ]),
              i % 2 ? quiet : strong,
              15,
              i,
            ),
          )}
          {stroke("M0 430L150 580L0 730M1080 430L930 580L1080 730", soft, 12)}
          {stroke(
            "M0 740L150 890L0 1040M1080 740L930 890L1080 1040",
            quiet,
            12,
          )}
          {stroke("M410 0L540 130L670 0M410 1350L540 1220L670 1350", soft, 8)}
        </>
      )}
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
    qualification,
    themeId = resolvePosterTheme(tournamentName),
    format,
  },
  ref,
) {
  const [eventLogoFailed, setEventLogoFailed] = useState(false);
  const isStory = format === "9:16";
  const theme = posterThemes[themeId];
  const palette = {
    "--poster-blue": theme.accent,
    "--poster-header": theme.header,
    "--poster-total-header": theme.totalHeader,
    "--poster-total-tint": theme.totalTint,
    "--poster-meta": theme.meta,
  } as CSSProperties;
  return (
    <div
      ref={ref}
      data-poster-theme={themeId}
      style={palette}
      className={`${isStory ? "story-card" : "story-card-4x5"} story-poster ${isStory ? "poster-story" : "poster-post"} ${standings.length >= 12 ? "poster-dense" : "poster-compact"} ${qualification ? "poster-with-qualification" : ""}`}
    >
      <PosterBackdrop themeId={themeId} />
      <header className="poster-masthead">
        <div className="poster-kicker">
          <span /> CORE ESPORTS
          <br /> TOURNAMENT COVERAGE
        </div>
        <div className="poster-brand">
          <img
            src="/images/core-wordmark-red.png"
            alt="CORE Esports stamp"
            loading="eager"
          />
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
              <tr
                key={`${row.rank}-${row.name}`}
                data-qualification-zone={row.qualification?.tone}
              >
                <td
                  className="poster-rank"
                  aria-label={
                    row.qualification
                      ? `Rank ${row.rank} · ${row.qualification.label}`
                      : undefined
                  }
                >
                  {row.rank}
                </td>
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
      {qualification && (
        <aside
          className="poster-qualification"
          aria-label={qualification.caption}
        >
          <b>{qualification.caption}</b>
          <div className="poster-qualification-legend">
            {qualification.legend.map((band) => (
              <span key={band.label} data-qualification-zone={band.tone}>
                <i aria-hidden="true" />
                {band.label}
              </span>
            ))}
          </div>
        </aside>
      )}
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
