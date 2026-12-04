import { useState } from "react";
import { type Team } from "../../data";

export const countryFlags: Record<string, string> = {
  India: "🇮🇳",
  "South Korea": "🇰🇷",
  Korea: "🇰🇷",
  Japan: "🇯🇵",
  Thailand: "🇹🇭",
  Indonesia: "🇮🇩",
  Vietnam: "🇻🇳",
  China: "🇨🇳",
  Brazil: "🇧🇷",
  Turkey: "🇹🇷",
  France: "🇫🇷",
  "United States": "🇺🇸",
  "Saudi Arabia": "🇸🇦",
};

export function localTeamLogo(name: string, teams: Team[]): string | undefined {
  const localTeamLogoFiles: Record<string, string> = (() => {
    const map: Record<string, string> = {};
    for (const team of teams) {
      if (team.logoUrl && !team.logoUrl.startsWith("http")) {
        const match = team.logoUrl.match(/^\/images\/team-logos\/(.+)$/);
        if (match) {
          map[team.name] = match[1];
        }
      }
    }
    return map;
  })();

  const filename =
    localTeamLogoFiles[name] ??
    Object.entries(localTeamLogoFiles).find(
      ([key]) => key.toLowerCase() === name.toLowerCase(),
    )?.[1];
  if (!filename) return undefined;
  const encodedPath = filename.split("/").map(encodeURIComponent).join("/");
  return `/images/team-logos/${encodedPath}`;
}

export function findKnownTeam(name: string, teams: Team[]) {
  return teams.find(
    (entry) =>
      entry.name === name ||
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
  const resolvedLogoUrl = localTeamLogo(name, teams) ?? logoUrl;
  const flag = country ? countryFlags[country] : undefined;
  const badge = (
    <span className={`team-logo team-logo-${size} ${accent}`}>
      {resolvedLogoUrl && !failed ? (
        <img
          src={resolvedLogoUrl}
          alt={`${name} logo`}
          width={dimensions}
          height={dimensions}
          decoding="async"
          style={{ visibility: loaded ? "visible" : "hidden" }}
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
        />
      ) : null}
      {!resolvedLogoUrl || failed || !loaded ? (
        <b
          style={{
            visibility: resolvedLogoUrl && !failed ? "hidden" : undefined,
          }}
        >
          {initials}
        </b>
      ) : null}
    </span>
  );
  return flag ? (
    <span className="team-logo-country">
      <span className="team-country-flag" title={country} aria-label={country}>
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
      accent={team.accent}
      size={size}
      teams={teams}
    />
  );
}