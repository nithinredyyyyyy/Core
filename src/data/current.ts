import seed from "./current-seed.json" with { type: "json" };
import type { Tournament } from "./tournament-types.ts";

type Row = Record<string, unknown>;
type Seed = {
  tournaments: Row[];
  teams: Row[];
  players: Row[];
  news_articles: Row[];
};

const source = seed as unknown as Seed;
const text = (value: unknown, fallback = "") =>
  typeof value === "string" ? value : fallback;
const number = (value: unknown, fallback = 0) =>
  typeof value === "number" ? value : fallback;
const json = (value: unknown) => {
  if (typeof value !== "string") return [] as Row[];
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed) ? (parsed as Row[]) : [];
  } catch {
    return [] as Row[];
  }
};
const label = (value: unknown) =>
  text(value)
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());
const mark = (name: string) =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

export const currentTournaments: Tournament[] = source.tournaments
  .filter((row) => text(row.source_url))
  .map((row) => {
    const status = text(row.status);
    const stages = json(row.stages);
    return {
      id: text(row.id),
      name: text(row.name, "Untitled tournament"),
      game: text(row.game, "BGMI"),
      date: `${text(row.start_date)}${row.end_date ? ` – ${text(row.end_date)}` : ""}`,
      startDate: text(row.start_date),
      endDate: text(row.end_date),
      location: text(row.location, "India"),
      prize: text(row.prize_pool, "TBA"),
      status:
        status === "ongoing"
          ? "Live now"
          : status === "upcoming"
            ? "Upcoming"
            : "Completed",
      color: "rose",
      sourceUrl: text(row.source_url, "#"),
      sourceLabel: text(row.source_name, "CORE Esports archive"),
      description: text(row.description, text(row.name)),
      mark: mark(text(row.name)),
      logoUrl: text(row.logo_url) || undefined,
      organizer: text(row.organizer, "CORE Esports"),
      format: text(row.format_overview, text(row.format, "Tournament")),
      formatDetail: text(row.format_overview, text(row.description)),
      broadcast: text(row.broadcast, "Details to be announced"),
      teams: number(row.max_teams),
      stages: stages.length,
      tier: text(row.tier, "A-Tier"),
      season: text(row.start_date).slice(0, 4),
      competitionMode: "Squads TPP",
      eventType: "LAN",
    };
  });

export type CurrentTeam = {
  id: string;
  name: string;
  game: string;
  region: string;
  points: number;
  rank: number;
  trend: string;
  initials: string;
  accent: string;
  highlights: string[];
  logoUrl?: string;
};

export const currentTeams: CurrentTeam[] = [...source.teams]
  .sort((left, right) => number(right.total_points) - number(left.total_points))
  .map((row, index) => {
    const name = text(row.name, "Unknown team");
    return {
      id: text(row.id),
      name,
      game: text(row.game, "BGMI"),
      region: text(row.region, "India"),
      points: number(row.total_points),
      rank: index + 1,
      trend: "—",
      initials: mark(name).slice(0, 3),
      accent: "rose",
      highlights: [],
      logoUrl: text(row.logo_url) || undefined,
    };
  });

export const currentArticles = source.news_articles.map((row) => ({
  id: text(row.id),
  title: text(row.title, "CORE Esports update"),
  category: label(row.category || "news"),
  date: text(row.created_date).slice(0, 10),
  readTime: "3 min read",
  summary: text(row.summary, text(row.content).slice(0, 180)),
  sourceUrl: text(row.source_url, "#"),
  sourceLabel: text(row.source_name, "CORE Esports"),
}));

export const currentEvents = currentTournaments.map((tournament) => ({
  id: tournament.id,
  day: tournament.startDate?.slice(8, 10) || "—",
  month: tournament.startDate?.slice(5, 7) || "—",
  title: tournament.name,
  meta: `${tournament.game} · ${tournament.status}`,
  sourceUrl: tournament.sourceUrl,
}));
