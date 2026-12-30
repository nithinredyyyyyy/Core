import {
  articles,
  teams,
  tournaments,
  tournamentStandings,
  tournamentMatches,
} from "./data.ts";
import { playerProfiles } from "./data/players.ts";
import { canonicalBaseUrl } from "./seo-config.ts";
import { indexPlayers } from "./utils/playerIdentity.ts";

export function playerRouteSlug(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const playerIndex = indexPlayers(playerProfiles);

function getPlayerPaths(): string[] {
  return playerProfiles.flatMap((profile) => {
    const slug = playerRouteSlug(profile.name);
    // Keep existing human-readable URLs when the name uniquely identifies
    // this profile. Colliding IGN/alias routes must use the stable record ID.
    if (slug && playerIndex.route(slug) === profile)
      return [`/players/${slug}`];
    if (playerIndex.route(profile.id) === profile)
      return [`/players/${encodeURIComponent(profile.id)}`];
    return [];
  });
}

function getMatchIds(): string[] {
  const matchIds = new Set<string>();
  for (const [, matches] of Object.entries(tournamentMatches)) {
    for (const match of matches) {
      matchIds.add(match.id);
    }
  }
  return Array.from(matchIds);
}

function getTeamVsTeamPaths(): string[] {
  const paths = new Set<string>();
  for (const [, standings] of Object.entries(tournamentStandings)) {
    const teamNames = standings.map((s) => s.name);
    for (let i = 0; i < teamNames.length; i++) {
      for (let j = i + 1; j < teamNames.length; j++) {
        const t1 = teams.find((t) => t.name === teamNames[i]);
        const t2 = teams.find((t) => t.name === teamNames[j]);
        if (t1 && t2) {
          paths.add(`/teams/${t1.id}/vs/${t2.id}`);
        }
      }
    }
  }
  return Array.from(paths);
}

export function getSitemapPaths(): string[] {
  return Array.from(
    new Set([
      "/",
      "/tournaments",
      "/teams",
      "/rankings",
      "/news",
      "/calendar",
      "/search",
      "/favorites",
      "/pickems",
      "/teams/compare",
      ...tournaments.map((item) => `/tournaments/${item.id}`),
      ...tournaments.map((item) => `/tournaments/${item.id}/analytics`),
      ...teams.map((item) => `/teams/${item.id}`),
      ...getTeamVsTeamPaths(),
      ...getMatchIds().map((id) => `/matches/${id}`),
      ...getPlayerPaths(),
      ...articles.map((item) => `/news/${item.id}`),
    ]),
  );
}

export function sitemapRouteExists(path: string): boolean {
  if (
    [
      "/",
      "/tournaments",
      "/teams",
      "/rankings",
      "/news",
      "/calendar",
      "/search",
      "/favorites",
      "/pickems",
      "/teams/compare",
    ].includes(path)
  )
    return true;
  const pathParts = path.split("/").filter(Boolean);
  const section = pathParts[0];
  const id = pathParts[1];
  const subRoute = pathParts[2];
  const opponentId = pathParts[3];
  if (section === "tournaments") {
    if (subRoute === "analytics") {
      return tournaments.some((item) => item.id === id);
    }
    return tournaments.some((item) => item.id === id);
  }
  if (section === "teams") {
    if (id === "compare") return true;
    if (subRoute === "vs" && opponentId) {
      return (
        teams.some((t) => t.id === id) && teams.some((t) => t.id === opponentId)
      );
    }
    return teams.some((item) => item.id === id);
  }
  if (section === "news") return articles.some((item) => item.id === id);
  if (section === "players") {
    if (!id || subRoute) return false;
    try {
      return Boolean(playerIndex.route(decodeURIComponent(id)));
    } catch {
      return false;
    }
  }
  if (section === "matches") return getMatchIds().includes(id);
  return false;
}

export function buildSitemapXml(): string {
  const urls = getSitemapPaths()
    .map((path) => `  <url><loc>${canonicalBaseUrl}${path}</loc></url>`)
    .join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}
