import {
  applyKieTeamRankings,
  articles as seedArticles,
  teams as seedTeams,
  tournaments as seedTournaments,
  type Article,
  type Team,
  type Tournament,
  type TournamentStanding,
} from "../data";
import { getTeamCountry } from "../data/current.ts";
import type { TournamentStatus } from "../data/tournament-types";
import { isNativePublicApi, readNativePublicApi } from "./nativePublicApi";

type Row = Record<string, unknown>;

export class ApiError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "ApiError";
  }
}

function apiUrl(path: string): string {
  // The Workers frontend proxies /api/* to the Pages Functions backend.
  // Keeping requests same-origin avoids cross-domain cookies and CORS issues.
  return path;
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (isNativePublicApi()) {
    if (init?.method && init.method.toUpperCase() !== "GET") {
      throw new ApiError("Native public API is read-only");
    }
    try {
      return await readNativePublicApi<T>(path, init?.signal);
    } catch (error) {
      if (init?.signal?.aborted) throw error;
      throw new ApiError(
        error instanceof Error ? error.message : "Network request failed",
      );
    }
  }
  const controller = new AbortController();
  const relayAbort = () => controller.abort(init?.signal?.reason);
  if (init?.signal?.aborted) relayAbort();
  else init?.signal?.addEventListener("abort", relayAbort, { once: true });
  const timeout = setTimeout(
    () =>
      controller.abort(
        new DOMException("Network request timed out", "TimeoutError"),
      ),
    15000,
  );
  try {
    let response: Response;
    try {
      response = await fetch(apiUrl(path), {
        credentials: "include",
        ...init,
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          ...(init?.headers ?? {}),
        },
      });
    } catch (error) {
      if (init?.signal?.aborted) throw error;
      throw new ApiError(
        controller.signal.aborted
          ? "Network request timed out"
          : "Network request failed",
      );
    }
    if (!response.ok) throw new ApiError(`Request failed (${response.status})`);
    const contentType = response.headers.get("content-type") ?? "";
    if (!contentType.includes("application/json"))
      throw new ApiError("Unexpected response format");
    try {
      return (await response.json()) as T;
    } catch {
      throw new ApiError(
        controller.signal.aborted
          ? "Network request timed out"
          : "Invalid JSON response",
      );
    }
  } finally {
    clearTimeout(timeout);
    init?.signal?.removeEventListener("abort", relayAbort);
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

export function mergeCatalog<
  T extends { id: string; name?: string; title?: string },
>(seed: T[], live: T[]): T[] {
  const merged = [...seed];
  const indexById = new Map(seed.map((item, index) => [item.id, index]));
  const indexByLabel = new Map<string, number>();
  const getLabel = (item: T) =>
    (item.name ?? item.title ?? "").toLowerCase().trim();

  seed.forEach((item, index) => {
    const label = getLabel(item);
    if (label && !indexByLabel.has(label)) indexByLabel.set(label, index);
  });

  for (const item of live) {
    const label = getLabel(item);
    const existingIndex =
      indexById.get(item.id) ?? (label ? indexByLabel.get(label) : undefined);
    if (existingIndex !== undefined) {
      const previous = merged[existingIndex];
      merged[existingIndex] = { ...previous, ...item };
      indexById.set(item.id, existingIndex);
      const updatedLabel = getLabel(merged[existingIndex]);
      if (updatedLabel) indexByLabel.set(updatedLabel, existingIndex);
      continue;
    }

    const newIndex = merged.push(item) - 1;
    indexById.set(item.id, newIndex);
    if (label) indexByLabel.set(label, newIndex);
  }

  return merged;
}

const label = (value: string): string =>
  value.replace(/[-_]+/g, " ").replace(/\b\w/g, (char) => char.toUpperCase());

const mark = (name: string): string =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 3)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

const toStatus = (value: unknown): TournamentStatus => {
  const status = text(value).trim().toLowerCase();
  if (status === "live now" || status === "ongoing" || status === "live")
    return "Live now";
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
    country:
      getTeamCountry(name, text(row.country) || undefined) ||
      text(row.country) ||
      undefined,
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

function countField(key: "teams" | "stages" | "matches", raw: unknown) {
  if (
    typeof raw !== "number" &&
    (typeof raw !== "string" || !/^\d+$/.test(raw.trim()))
  )
    return {};
  const count = Number(raw);
  return Number.isSafeInteger(count) && count >= 0 ? { [key]: count } : {};
}

export function mapTournamentRow(row: Row, index = 0): Tournament {
  const name = text(row.name, "Untitled tournament");
  const startDate = text(row.start_date ?? row.startDate);
  const endDate = text(row.end_date ?? row.endDate);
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
    ...(startDate && { startDate }),
    ...(endDate && { endDate }),
    location: text(row.location, "India"),
    prize: text(row.prize_pool ?? row.prize, "Not announced"),
    status: toStatus(row.status),
    color: text(row.color, "rose"),
    mark: text(row.mark) || mark(name),
    logoUrl: text(row.logo_url ?? row.logoUrl) || undefined,
    organizer: text(row.organizer, "CORE Esports"),
    format: text(row.format_overview ?? row.format, "Tournament"),
    formatDetail: text(
      row.format_detail ?? row.formatDetail ?? row.format_overview,
      text(row.description),
    ),
    broadcast: text(row.broadcast, "Details to be announced"),
    sourceUrl: text(row.source_url),
    sourceLabel: text(row.source_name, "CORE Esports archive"),
    lastVerifiedAt: text(row.last_verified_at ?? row.updated_date) || undefined,
    dataStatus: (() => {
      const status = text(row.data_status).toLowerCase();
      return status === "verified" ||
        status === "partially_verified" ||
        status === "pending_verification"
        ? status
        : undefined;
    })(),
    dataNotes: text(row.data_notes ?? row.dataNotes) || undefined,
    asOf: text(row.as_of ?? row.asOf) || undefined,
    description: text(row.description, name),
    referenceUrls,
    ...countField("teams", row.teams ?? row.teams_count ?? row.max_teams),
    tier: text(row.tier) || undefined,
    season: startDate ? startDate.slice(0, 4) : undefined,
    ...countField("stages", row.stages ?? row.stages_count),
    ...countField("matches", row.matches ?? row.matches_count),
    winner: text(row.winner) || undefined,
    runnerUp: text(row.runner_up ?? row.runnerUp) || undefined,
    thirdPlace: text(row.third_place ?? row.thirdPlace) || undefined,
    points: row.points != null ? number(row.points) : undefined,
    // Legacy D1 rows default to zero even when edition metadata is absent.
    ...(row.archive_series ||
    row.archiveSeries ||
    row.archive_year ||
    row.archiveYear ||
    row.is_archive_edition === 1 ||
    row.is_archive_edition === true ||
    row.isArchiveEdition != null
      ? {
          archiveSeries:
            text(row.archive_series ?? row.archiveSeries) || undefined,
          editionLabel:
            text(row.edition_label ?? row.editionLabel) || undefined,
          archiveYear:
            String(row.archive_year ?? row.archiveYear ?? "") || undefined,
          isArchiveEdition: [1, true].includes(
            (row.is_archive_edition ?? row.isArchiveEdition) as
              number | boolean,
          ),
        }
      : {}),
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
    readTime: text(row.read_time ?? row.readTime, "3 min read"),
    summary: text(row.summary) || content.slice(0, 180),
    content: content || undefined,
    sourceUrl: text(row.source_url) || text(row.sourceUrl),
    sourceLabel:
      text(row.source_label) ||
      text(row.source_name) ||
      text(row.sourceLabel) ||
      "CORE Esports",
  };
}

export async function fetchTeams(): Promise<Team[]> {
  const data = await request<{ teams?: Row[] }>("/api/teams?limit=200");
  const liveTeams = (data.teams ?? []).map((row, index) =>
    mapTeamRow(row, index),
  );
  return applyKieTeamRankings(mergeCatalog(seedTeams, liveTeams));
}

export async function fetchTournaments(): Promise<Tournament[]> {
  const data = await request<{ tournaments?: Row[] }>(
    "/api/tournaments?limit=200",
  );
  const liveTournaments = (data.tournaments ?? []).map((row, index) => ({
    ...mapTournamentRow(row, index),
    feedStatusVerified: [
      "live now",
      "ongoing",
      "live",
      "upcoming",
      "completed",
    ].includes(text(row.status).trim().toLowerCase()),
  }));
  return mergeCatalog(seedTournaments, liveTournaments);
}

export async function fetchPublishedMatches(
  id: string,
  signal: AbortSignal,
  stageId?: string,
  groupId?: string,
) {
  const matches: import("./publishedMatches").PublishedMatch[] = [];
  const scope =
    (stageId ? "&stage_id=" + encodeURIComponent(stageId) : "") +
    (groupId ? "&group_id=" + encodeURIComponent(groupId) : "");
  for (let offset = 0; ; offset += 200) {
    const data = await request<{ matches: typeof matches }>(
      `/api/tournaments/${encodeURIComponent(id)}/matches?status=completed&include_results=1&limit=200&offset=${offset}${scope}`,
      { signal },
    );
    if (!Array.isArray(data.matches)) throw new ApiError("Missing matches");
    if (data.matches.some((match) => !Array.isArray(match.teamResults))) {
      throw new ApiError(
        "Published match details are not available from this API",
      );
    }
    matches.push(
      ...data.matches.filter(
        (m) => m.stage_id && m.stage_name && m.teamResults?.length,
      ),
    );
    if (data.matches.length < 200) return matches;
    if (offset >= 100000) throw new ApiError("Incomplete match list");
  }
}

export type LiveStageStanding = {
  stage: string;
  stageId: string;
  group: string;
  groupId: string;
  rows: TournamentStanding[];
  scoredMatches?: number;
  latestPublishedAt?: string;
};
import type { PublicProgressionRule } from "../components/TournamentProgression";
export type TournamentResults = {
  calculatedAt?: string;
  stageFeedAvailable: boolean;
  rows: TournamentStanding[];
  stages: LiveStageStanding[];
  progression?: PublicProgressionRule[];
};

function mapStanding(row: Row, index: number): TournamentStanding {
  return {
    rank: number(row.rank, index + 1),
    name: text(row.team_name, "Unknown team"),
    logoUrl: text(row.logo_url) || undefined,
    points: number(row.total_points),
    wins: number(row.wwcd_count),
    placementPoints: number(row.placement_points_total),
    eliminations:
      row.eliminations_total == null
        ? undefined
        : number(row.eliminations_total),
    matchesPlayed: number(row.matches_played),
  };
}

export function mapTournamentResults(data: {
  standings?: Row[];
  stage_standings?: Row[];
  stage_feed_complete?: boolean;
  progression?: PublicProgressionRule[];
}): TournamentResults {
  const grouped = new Map<string, LiveStageStanding>();
  const returned = data.standings ?? [];
  const timestamps = returned
    .map((row) => row.calculated_at)
    .map((value) => {
      // D1 stores Unix seconds, while some compatible feeds use ISO dates.
      if (
        typeof value === "number" ||
        (typeof value === "string" && /^\d{10,13}$/.test(value))
      ) {
        const epoch = Number(value);
        return epoch < 1e12 ? epoch * 1000 : epoch;
      }
      if (typeof value !== "string" || !value) return NaN;
      return Date.parse(
        /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/.test(value)
          ? value.replace(" ", "T") + "Z"
          : value,
      );
    })
    .filter((value) => Number.isFinite(value) && value > 0 && value < 8.64e15);
  const calculatedAt = timestamps.length
    ? new Date(Math.max(...timestamps)).toISOString()
    : undefined;

  for (const row of data.stage_standings ?? []) {
    const stage = text(row.stage_name);
    if (!stage) continue;
    const group = text(row.group_name);
    const key = JSON.stringify([
      text(row.stage_id, stage),
      text(row.group_id, group),
    ]);
    const entry: LiveStageStanding = grouped.get(key) ?? {
      stage,
      stageId: text(row.stage_id),
      group,
      groupId: text(row.group_id),
      rows: [],
    };
    const scored = number(row.scored_matches);
    const epoch = number(row.latest_published_at);
    if (Number.isSafeInteger(scored) && scored > 0)
      entry.scoredMatches = scored;
    if (Number.isFinite(epoch) && epoch > 0 && epoch < 8.64e12) {
      entry.latestPublishedAt = new Date(epoch * 1000).toISOString();
    }
    entry.rows.push(mapStanding(row, entry.rows.length));
    grouped.set(key, entry);
  }
  return {
    rows: returned.map(mapStanding),
    calculatedAt,
    stageFeedAvailable:
      Array.isArray(data.stage_standings) && data.stage_feed_complete !== false,
    stages: [...grouped.values()],
    progression: Array.isArray(data.progression) ? data.progression : undefined,
  };
}

// Coalesce simultaneous public reads of the same tournament, including the
// React StrictMode mount cycle. Never share across tournament IDs or keep a
// failed/stale result cached; the regular visible-only polling still refreshes.
const pendingTournamentResults = new Map<string, Promise<TournamentResults>>();

export function fetchTournamentResults(
  tournamentId: string,
): Promise<TournamentResults> {
  const pending = pendingTournamentResults.get(tournamentId);
  if (pending) return pending;
  const fetchResult = request<{
    standings?: Row[];
    stage_standings?: Row[];
    stage_feed_complete?: boolean;
    progression?: PublicProgressionRule[];
  }>(
    `/api/tournaments/${encodeURIComponent(tournamentId)}/standings?limit=200&include_stages=1`,
  )
    .then(mapTournamentResults)
    .finally(() => {
      pendingTournamentResults.delete(tournamentId);
    });
  pendingTournamentResults.set(tournamentId, fetchResult);
  return fetchResult;
}

export async function fetchTournamentStandingsSnapshot(
  tournamentId: string,
): Promise<{ rows: TournamentStanding[]; calculatedAt?: string }> {
  const data = await request<{ standings?: Row[] }>(
    `/api/tournaments/${encodeURIComponent(tournamentId)}/standings?limit=200`,
  );
  const { rows, calculatedAt } = mapTournamentResults(data);
  return { rows, calculatedAt };
}

export async function fetchTournamentStandings(
  tournamentId: string,
): Promise<TournamentStanding[]> {
  const data = await request<{ standings?: Row[] }>(
    `/api/tournaments/${encodeURIComponent(tournamentId)}/standings?limit=200`,
  );
  return mapTournamentResults(data).rows;
}

export async function fetchArticles(): Promise<Article[]> {
  const data = await request<{ articles?: Row[] }>(
    "/api/news?published=true&limit=100",
  );
  const liveArticles = (data.articles ?? []).map((row, index) =>
    mapArticleRow(row, index),
  );
  return mergeCatalog(seedArticles, liveArticles).sort((left, right) => {
    const leftDate = Date.parse(left.date);
    const rightDate = Date.parse(right.date);
    return (
      (Number.isFinite(rightDate) ? rightDate : 0) -
      (Number.isFinite(leftDate) ? leftDate : 0)
    );
  });
}
