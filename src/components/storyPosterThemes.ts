/** CORE editorial palettes, independent of the organisers' official brand guides. */
export type PosterThemeId =
  "core" | "skyesports" | "bgis" | "bgms" | "bmps" | "bmsd" | "global";

type PosterTheme = {
  label: string;
  accent: string;
  header: string;
  totalHeader: string;
  totalTint: string;
  meta: string;
  stripeColors: readonly [string, string, string];
  motif: string;
};

export const posterThemes: Record<PosterThemeId, PosterTheme> = {
  core: {
    label: "CORE red",
    accent: "#c8102e",
    header: "#11151c",
    totalHeader: "#a40d26",
    totalTint: "#fff0f2",
    meta: "#8b1930",
    stripeColors: ["#f2e2e5", "#f7e9ed", "#e9eaed"],
    motif: "diamond-grid",
  },
  skyesports: {
    label: "Skyesports · Ice blue",
    accent: "#006fb8",
    header: "#090b0e",
    totalHeader: "#005b96",
    totalTint: "#eef7ff",
    meta: "#142b54",
    stripeColors: ["#d8e5f3", "#eef4fc", "#e2ebf7"],
    motif: "ice-shards",
  },
  bgis: {
    label: "BGIS · Championship gold",
    accent: "#c19531",
    header: "#22252a",
    totalHeader: "#805200",
    totalTint: "#fff6df",
    meta: "#805200",
    stripeColors: ["#e3d4ae", "#f8edce", "#eee7d8"],
    motif: "championship-ribbons",
  },
  bgms: {
    label: "BGMS · Electric violet",
    accent: "#5664df",
    header: "#24183f",
    totalHeader: "#49319a",
    totalTint: "#f1edff",
    meta: "#49319a",
    stripeColors: ["#dcd0f1", "#d4e1fc", "#f0e9fb"],
    motif: "circuit-pulse",
  },
  bmps: {
    label: "BMPS · Crimson arena",
    accent: "#d43e27",
    header: "#291c1a",
    totalHeader: "#a03120",
    totalTint: "#fff0e9",
    meta: "#993523",
    stripeColors: ["#f2cdc6", "#fae5db", "#e9d8d4"],
    motif: "arena-speed",
  },
  bmsd: {
    label: "BMSD · Emerald showdown",
    accent: "#148f82",
    header: "#14312f",
    totalHeader: "#11665f",
    totalTint: "#e8faf5",
    meta: "#11665f",
    stripeColors: ["#c9e5dc", "#e4f4ed", "#d5e4e5"],
    motif: "hex-field",
  },
  global: {
    label: "Global · Metallic gold",
    accent: "#a98435",
    header: "#171717",
    totalHeader: "#765820",
    totalTint: "#f7f0da",
    meta: "#765820",
    stripeColors: ["#dcccab", "#f2e5c5", "#e5dfd2"],
    motif: "art-deco-crown",
  },
};

/** Match both title and URL slug, with CORE as a safe default for new events. */
export function resolvePosterTheme(
  tournamentName: string,
  tournamentId = "",
): PosterThemeId {
  const value = `${tournamentName} ${tournamentId}`
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ");
  if (/\bsky\s?esports\b/.test(value)) return "skyesports";
  if (/\bbgis\b|battlegrounds mobile india series/.test(value)) return "bgis";
  if (/\bbgms\b|(?:battlegrounds mobile india|bgmi) masters series/.test(value))
    return "bgms";
  if (/\bbmps\b|battlegrounds mobile india pro series/.test(value))
    return "bmps";
  if (/\bbmsd\b|battlegrounds mobile india showdown/.test(value)) return "bmsd";
  if (
    /\b(?:pmgc|pmwc|bmic)\b|pubg mobile (?:global championship|world cup)|battlegrounds mobile india international cup/.test(
      value,
    )
  )
    return "global";
  return "core";
}
