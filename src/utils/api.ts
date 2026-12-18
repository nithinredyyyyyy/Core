import type { Article, Team, Tournament } from "../data";
import type { TournamentStatus } from "../data/tournament-types";

type Row = Record<string, unknown>;

const PAGES_API_BASE = "https://ludex-cmn.pages.dev";

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function apiUrl(path: string): string {
  // On Cloudflare Workers preview domains, /api/* is not routed to Pages
  // Functions, so fall back to the Pages deployment which serves the
  // Functions bindings (DB, assets, etc.).
  if (typeof window !== "undefined" && window.location.hostname.endsWith(".workers.dev")) {
    return `${PAGES_API_BASE}${path}`;
  }
  return path;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let response: Response;
  try {
    response = await fetch(apiUrl(path), {
      credentials: "include",
      ...init,
      headers: {
        Accept: "application/json",
        ...(init?.headers ?? {}),
      },
    });
  } catch {
    throw new ApiError("Network request failed");
  }

  if (!response.ok) {
    throw new ApiError(`Request failed (${response.status})`);
  }

  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) {
    throw new ApiError("Unexpected response format");
  }

  try {
    return (await response.json()) as T;
  } catch {
    throw new ApiError("Invalid JSON response");
  }
}

const text = (value: unknown, fallback = ""): string =>
  typeof value === "string" ? value : fallback;

const number = (value: unknown, fallback = 0): number => {
  const parsed = typeof value === "number" ? value : Number(value);
  return Number.isFinite(parsed) ? parsed : fallback;
};

const jsonArray = (value: unknown): unknown[] => {
  if (Array.isArray(value)) return value;
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  }
  return [];
};

const label = (value: string): string =>
  value
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

const mark = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const toStatus = (value: unknown): TournamentStatus => {
  const status = text(value).toLowerCase();
  if (status === "ongoing" || status === "live") return "Live now";
  if (status === "upcoming") return "Upcoming";
  return "Completed";
};

const formatDate = (value: string): string => {
  const date = new Date(value);
  if (!Number.isFinite(date.getTime())) return value;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
};

export function mapTeamRow(row: Row, index = 0): Team {
  const name = text(row.name, "Unknown team");
  const highlights = jsonArray(row.highlights)
    .map((entry) => text(entry))
    .filter(Boolean);
  return {
    id: text(row.id) || `team-${index}`,
    name,
    game: text(row.game, "BGMI"),
    region: text(row.region, "India"),
    points: number(row.points ?? row.total_points),
    rank: number(row.rank, index + 1),
    trend: text(row.trend, "—"),
    initials: text(row.initials) || mark(name),
    accent: text(row.accent, "rose"),
    highlights,
    logoUrl: text(row.logo_url ?? row.logoUrl) || undefined,
    earnings:
      row.career_earnings != null
        ? number(row.career_earnings)
        : row.earnings != null
          ? number(row.earnings)
          : undefined,
  };
}

export function mapTournamentRow(row: Row, index = 0): Tournament {
  const name = text(row.name, "Untitled tournament");
  const startDate = text(row.start_date);
  const endDate = text(row.end_date);
  const date =
    startDate && endDate
      ? `${formatDate(startDate)} – ${formatDate(endDate)}`
      : startDate
        ? formatDate(startDate)
        : text(row.date);
  const referenceUrls = jsonArray(row.reference_urls)
    .map((entry) => text(entry))
    .filter(Boolean);
  return {
    id: text(row.id) || `tournament-${index}`,
    name,
    game: text(row.game, "BGMI"),
    date,
    startDate: startDate || undefined,
    endDate: endDate || undefined,
    location: text(row.location, "India"),
    prize: text(row.prize_pool ?? row.prize, "TBA"),
    status: toStatus(row.status),
    color: text(row.color, "rose"),
    mark: text(row.mark) || mark(name),
    logoUrl: text(row.logo_url ?? row.logoUrl) || undefined,
    organizer: text(row.organizer, "CORE Esports"),
    format: text(row.format_overview ?? row.format, "Tournament"),
    formatDetail: text(row.format_overview ?? row.format_detail, text(row.description)),
    broadcast: text(row.broadcast, "Details to be announced"),
    sourceUrl: text(row.source_url, "#"),
    sourceLabel: text(row.source_name, "CORE Esports archive"),
    description: text(row.description, name),
    referenceUrls,
    teams: row.max_teams != null ? number(row.max_teams) : undefined,
    tier: text(row.tier) || undefined,
    season: startDate ? startDate.slice(0, 4) : undefined,
    stages: row.stages != null ? number(row.stages) : undefined,
    matches: row.matches != null ? number(row.matches) : undefined,
    winner: text(row.winner) || undefined,
    runnerUp: text(row.runner_up ?? row.runnerUp) || undefined,
    thirdPlace: text(row.third_place ?? row.thirdPlace) || undefined,
    points: row.points != null ? number(row.points) : undefined,
    archiveSeries: text(row.archive_series) || undefined,
    editionLabel: text(row.edition_label) || undefined,
    archiveYear: text(row.archive_year) || undefined,
    isArchiveEdition: row.is_archive_edition === 1 || row.is_archive_edition === true,
  };
}

export function mapArticleRow(row: Row, index = 0): Article {
  const content = text(row.content);
  const category = label(text(row.category, "news"));
  return {
    id: text(row.id) || `article-${index}`,
    title: text(row.title, "CORE Esports update"),
    category,
    date: text(row.date ?? row.created_date).slice(0, 10),
    readTime: text(row.read_time, "3 min read"),
    summary: text(row.summary) || content.slice(0, 180),
    sourceUrl: text(row.source_url, "#"),
    sourceLabel: text(row.source_name, "CORE Esports"),
  };
}

export async function fetchTeams(): Promise<Team[]> {
  const data = await request<{ teams?: Row[] }>("/api/teams?limit=200");
  return (data.teams ?? []).map((row, index) => mapTeamRow(row, index));
}

export async function fetchTournaments(): Promise<Tournament[]> {
  const data = await request<{ tournaments?: Row[] }>(
    "/api/tournaments?limit=200",
  );
  return (data.tournaments ?? []).map((row, index) =>
    mapTournamentRow(row, index),
  );
}

export async function fetchArticles(): Promise<Article[]> {
  const data = await request<{ articles?: Row[] }>(
    "/api/news?published=true&limit=100",
  );
  return (data.articles ?? []).map((row, index) => mapArticleRow(row, index));
}