import type { PagesFunction } from "@cloudflare/workers-types";
import { importLatestArticles } from "../../../worker/news-feed";
import type { Env } from "../../_utils";
import { errorResponse, jsonResponse, logAudit, requireAuth } from "../../_utils";

const normalizeTeam = (value: string) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "")
    .replace(/^(?:(?:team|iqoo|kiwoom))+/g, "")
    .replace(/(?:(?:esports|esport|gaming|official))+$/g, "");

export const onRequestGet: PagesFunction<Env> = async ({ request, env }) => {
  const user = await requireAuth(request, env);
  if (user instanceof Response) return user;

  try {
    const [teamRows, missingPlayerImages, incompleteTournaments, newsDrafts, thinPublishedNews, lastRun] =
      await Promise.all([
        env.DB.prepare("SELECT name, logo_url FROM teams WHERE published = 1").all(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM players WHERE published = 1 AND (logo_url IS NULL OR trim(logo_url) = '')").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM tournaments WHERE published = 1 AND (start_date IS NULL OR end_date IS NULL OR source_url IS NULL OR trim(source_url) = '')").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM news_articles WHERE published = 0").first(),
        env.DB.prepare("SELECT COUNT(*) AS count FROM news_articles WHERE published = 1 AND (content IS NULL OR length(trim(content)) < 300)").first(),
        env.DB.prepare("SELECT created_at, new_values FROM audit_logs WHERE entity_type = 'automation' ORDER BY created_at DESC LIMIT 1").first(),
      ]);

    const teamNames = (teamRows.results ?? []) as { name: string; logo_url: string | null }[];
    const teamKeys = new Map<string, number>();
    for (const team of teamNames) {
      const key = normalizeTeam(team.name);
      if (key) teamKeys.set(key, (teamKeys.get(key) ?? 0) + 1);
    }
    const duplicateTeamGroups = [...teamKeys.values()].filter((count) => count > 1).length;
    const missingTeamImages = teamNames.filter((team) => !team.logo_url?.trim()).length;
    const count = (row: unknown) => Number((row as { count?: number } | null)?.count ?? 0);

    return jsonResponse({
      schedule: "News feed scan every six hours",
      last_run: lastRun ?? null,
      checks: [
        { key: "duplicate-teams", label: "Duplicate team name groups", count: duplicateTeamGroups, status: duplicateTeamGroups ? "review" : "ok" },
        { key: "team-logos", label: "Published teams missing a logo", count: missingTeamImages, status: missingTeamImages ? "review" : "ok" },
        { key: "player-images", label: "Published players missing an image", count: count(missingPlayerImages), status: count(missingPlayerImages) ? "review" : "ok" },
        { key: "tournament-fields", label: "Published tournaments missing dates or a source", count: count(incompleteTournaments), status: count(incompleteTournaments) ? "review" : "ok" },
        { key: "news-drafts", label: "News drafts awaiting review", count: count(newsDrafts), status: count(newsDrafts) ? "review" : "ok" },
        { key: "news-reports", label: "Published news without a detailed report", count: count(thinPublishedNews), status: count(thinPublishedNews) ? "review" : "ok" },
      ],
    });
  } catch (error) {
    console.error("Automation health check failed", error);
    return errorResponse("Could not load automation health checks", 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async ({ request, env }) => {
  const user = await requireAuth(request, env);
  if (user instanceof Response) return user;
  if (user.role.toLowerCase() !== "admin") {
    return errorResponse("Admin access is required to run imports", 403);
  }

  try {
    const insertedDrafts = await importLatestArticles(env);
    const details = {
      job: "news-feed-import",
      insertedDrafts,
      completedAt: new Date().toISOString(),
    };
    await logAudit(env.DB, "automation", "news-feed-import", "run", null, details, user.id, request);
    return jsonResponse({ success: true, ...details });
  } catch (error) {
    console.error("Manual news import failed", error);
    return errorResponse("News scan failed", 500);
  }
};
