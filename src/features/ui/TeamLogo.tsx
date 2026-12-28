import { useState } from "react";
import { type Team } from "../../data";
import { getTeamCountry } from "../../data/current";
import pubgmOfficialAssets from "../../data/pubgm-official-assets.json" with { type: "json" };
import teamLogoFiles from "../../data/team-logo-files.json";

const teamLogoFileSet = new Set(teamLogoFiles);
const officialPubgmTeamLogos = (
  pubgmOfficialAssets as unknown as {
    teams: { name: string; logoPath: string | null }[];
  }
).teams;
const teamLogoAliases: Record<string, string> = {
  "cincinnati kids": "cincinati kids.png",
  drx: "KIWOOM DRX.png",
  riotnations: "riotnationz.png",
  "all gamers": "All Gamers Global.png",
  "all gamers esports": "All Gamers Global.png",
  iqoorntx: "revenant-xspark.webp",
  rntx: "revenant-xspark.webp",
  "ns redforce": "nongshim-redforce.png",
  dplus: "dplus-kia.png",
};

function normalizeTeamLogoName(value: string): string {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\b(?:iqoo|gosolo|team|esports?|gaming|official)\b/g, "")
    .replace(/[^a-z0-9]/g, "");
}

function findTeamLogoFile(name: string): string | undefined {
  const alias = teamLogoAliases[name.trim().toLowerCase()];
  if (alias && teamLogoFileSet.has(alias)) return alias;
  const normalizedName = normalizeTeamLogoName(name);
  const candidates = teamLogoFiles.filter(
    (file) =>
      normalizeTeamLogoName(file.replace(/\.[^.]+$/, "")) === normalizedName,
  );
  if (!candidates.length) return undefined;
  return candidates.sort((a, b) => {
    const aExact =
      a.replace(/\.[^.]+$/, "").toLowerCase() === name.toLowerCase();
    const bExact =
      b.replace(/\.[^.]+$/, "").toLowerCase() === name.toLowerCase();
    return (
      Number(bExact) - Number(aExact) ||
      a.length - b.length ||
      a.localeCompare(b)
    );
  })[0];
}

export const countryFlags: Record<string, string> = {
  Argentina: "🇦🇷",
  Bangladesh: "🇧🇩",
  Egypt: "🇪🇬",
  France: "🇫🇷",
  Germany: "🇩🇪",
  Guatemala: "🇬🇹",
  India: "🇮🇳",
  Iraq: "🇮🇶",
  Kazakhstan: "🇰🇿",
  Kyrgyzstan: "🇰🇬",
  Malaysia: "🇲🇾",
  Mexico: "🇲🇽",
  Mongolia: "🇲🇳",
  Morocco: "🇲🇦",
  Myanmar: "🇲🇲",
  Nepal: "🇳🇵",
  Pakistan: "🇵🇰",
  Philippines: "🇵🇭",
  Romania: "🇷🇴",
  Sweden: "🇸🇪",
  Russia: "🇷🇺",
  "South Africa": "🇿🇦",
  "Saudi Arabia": "🇸🇦",
  "South Korea": "🇰🇷",
  Serbia: "🇷🇸",
  Belarus: "🇧🇾",
  Montenegro: "🇲🇪",
  Colombia: "🇨🇴",
  Korea: "🇰🇷",
  Japan: "🇯🇵",
  Thailand: "🇹🇭",
  Indonesia: "🇮🇩",
  Vietnam: "🇻🇳",
  China: "🇨🇳",
  Brazil: "🇧🇷",
  Türkiye: "🇹🇷",
  Turkey: "🇹🇷",
  Ukraine: "🇺🇦",
  "United Arab Emirates": "🇦🇪",
  "United Kingdom": "🇬🇧",
  "United States": "🇺🇸",
  Uzbekistan: "🇺🇿",
  "European Union": "🇪🇺",
};

export function resolveTeamCountry(
  name: string,
  fallback?: string,
): string | undefined {
  return (
    getTeamCountry(name, fallback) ?? (getCountryFlag(name) ? name : fallback)
  );
}

export function getCountryFlag(country?: string): string | undefined {
  if (!country) return undefined;
  const aliases: Record<string, string> = {
    "Korea, Republic of": "South Korea",
    "Republic of Korea": "South Korea",
    "Korea (Republic of)": "South Korea",
    Turkey: "Türkiye",
    "United States of America": "United States",
  };
  return countryFlags[country] ?? countryFlags[aliases[country] ?? ""];
}

const logoIndex = new WeakMap<Team[], Map<string, string>>();

export function localTeamLogo(name: string, teams: Team[]): string | undefined {
  const suppliedTeamLogos: Record<string, string> = {
    "mahi clutchers": "Mahi Clutchers.png",
    "team ok": "Team OK.png",
    "thunder hawks": "Thunder Hawks.png",
    "8bit": "8bit.png",
    "team 8bit": "8bit.png",
    "iqoo 8bit": "8bit.png",
    "unsigned esports": "Unsigned Esports.png",
  };
  const suppliedLogo = suppliedTeamLogos[name.trim().toLowerCase()];
  if (suppliedLogo) {
    return `/images/team-logos/${encodeURIComponent(suppliedLogo)}`;
  }

  let index = logoIndex.get(teams);
  if (!index) {
    index = new Map();
    for (const team of teams) {
      const file = team.logoUrl?.match(/^\/images\/team-logos\/(.+)$/)?.[1];
      if (file) {
        index.set(team.name, file);
        const lower = team.name.toLowerCase();
        if (!index.has(lower)) index.set(lower, file);
      }
    }
    logoIndex.set(teams, index);
  }
  const mappedFilename = index.get(name) ?? index.get(name.toLowerCase());
  const filename =
    suppliedTeamLogos[name.trim().toLowerCase()] ??
    (mappedFilename && teamLogoFileSet.has(mappedFilename)
      ? mappedFilename
      : undefined) ??
    findTeamLogoFile(name);
  if (filename) {
    const encodedPath = filename.split("/").map(encodeURIComponent).join("/");
    return `/images/team-logos/${encodedPath}`;
  }

  const normalizedName = normalizeTeamLogoName(name);
  const officialLogo = officialPubgmTeamLogos.find(
    (team) =>
      team.logoPath && normalizeTeamLogoName(team.name) === normalizedName,
  );
  return officialLogo?.logoPath ?? undefined;
}

export function findKnownTeam(name: string, teams: Team[]) {
  const normalizedName = normalizeTeamLogoName(name);
  return teams.find(
    (entry) =>
      entry.name === name ||
      normalizeTeamLogoName(entry.name) === normalizedName ||
      (entry.id === "8bit" && name === "iQOO 8Bit") ||
      (entry.name === "Team Tamilas" && name === "iQOO Team Tamilas") ||
      (entry.name === "Revenant XSpark" && name === "iQOO Revenant XSpark") ||
      (entry.name === "Orangutan" && name === "iQOO Orangutan"),
  );
}

interface TeamLogoBadgeProps {
  name: string;
  logoUrl?: string;
  initials: string;
  country?: string;
  accent?: string;
  size?: "small" | "normal" | "large";
  teams: Team[];
}

export function TeamLogoBadge({
  name,
  logoUrl,
  initials,
  country,
  accent = "rose",
  size = "normal",
  teams,
}: TeamLogoBadgeProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const dimensions = size === "small" ? 26 : size === "large" ? 48 : 40;
  const resolvedLogoUrl =
    localTeamLogo(name, teams) ??
    (logoUrl?.startsWith("/images/team-logos/") ? undefined : logoUrl);
  const resolvedCountry = resolveTeamCountry(name, country);
  const flag = getCountryFlag(resolvedCountry);
  const badge = (
    <span className={`team-logo team-logo-${size} ${accent}`}>
      {resolvedLogoUrl && !failed ? (
        <img
          src={resolvedLogoUrl}
          alt={`${name} logo`}
          width={dimensions}
          height={dimensions}
          loading={size === "large" ? "eager" : "lazy"}
          decoding="async"
          style={{ visibility: loaded ? "visible" : "hidden" }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {!resolvedLogoUrl || failed || !loaded ? (
        <b
          style={{
            visibility:
              resolvedLogoUrl && !failed && loaded ? "hidden" : undefined,
          }}
        >
          {initials}
        </b>
      ) : null}
    </span>
  );
  return flag ? (
    <span className="team-logo-country">
      <span
        className="team-country-flag"
        title={resolvedCountry}
        aria-label={resolvedCountry}
      >
        {flag}
      </span>
      {badge}
    </span>
  ) : (
    badge
  );
}

interface TeamLogoProps {
  team: Team;
  size?: "small" | "normal" | "large";
  teams: Team[];
}

export function TeamLogo({ team, size = "normal", teams }: TeamLogoProps) {
  return (
    <TeamLogoBadge
      name={team.name}
      logoUrl={team.logoUrl}
      initials={team.initials}
      country={team.country}
      accent={team.accent}
      size={size}
      teams={teams}
    />
  );
}
