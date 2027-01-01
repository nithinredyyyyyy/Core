import { requireAuth, type Env as AdminApiEnv } from "../functions/_utils";
import { importLatestArticles, type NewsSchedulerEnv } from "./news-feed";
import { onRequestPost as loginPost } from "../functions/api/auth/login";
import { onRequestGet as sessionGet } from "../functions/api/auth/session";
import { onRequestPost as logoutPost } from "../functions/api/auth/logout";
import { onRequestGet as dashboardGet } from "../functions/api/admin/dashboard";
import {
  onRequestGet as adminTournamentsGet,
  onRequestPost as adminTournamentsPost,
} from "../functions/api/admin/tournaments";
import {
  onRequestGet as adminNewsGet,
  onRequestPost as adminNewsPost,
} from "../functions/api/admin/news";
import {
  onRequestGet as adminAutomationGet,
  onRequestPost as adminAutomationPost,
} from "../functions/api/admin/automation";
import * as adminTournamentId from "../functions/api/admin/tournaments/[id]";
import * as adminTournamentMatches from "../functions/api/admin/tournaments/[id]/matches";
import * as adminTournamentMatchResults from "../functions/api/admin/tournaments/[id]/match-results";
import * as adminTournamentRecalc from "../functions/api/admin/tournaments/[id]/recalculate-standings";
import * as adminTournamentStages from "../functions/api/admin/tournaments/[id]/stages";
import * as adminTournamentGroups from "../functions/api/admin/tournaments/[id]/groups";
import * as adminTournamentSeeds from "../functions/api/admin/tournaments/[id]/seeds";
import * as adminTournamentProgression from "../functions/api/admin/tournaments/[id]/progression";
import * as adminTournamentAllocate from "../functions/api/admin/tournaments/[id]/allocate";
import * as adminTournamentReseed from "../functions/api/admin/tournaments/[id]/reseed";
import * as adminTournamentPreview from "../functions/api/admin/tournaments/[id]/preview";
import * as adminTournamentAdvance from "../functions/api/admin/tournaments/[id]/advance";
import * as adminTournamentFormatSeeds from "../functions/api/admin/tournaments/[id]/format-seeds";
import * as adminTournamentSmashPreview from "../functions/api/admin/tournaments/[id]/smash-preview";
import * as adminTournamentProgRuns from "../functions/api/admin/tournaments/[id]/progression-runs";
import * as adminTournamentProgRunId from "../functions/api/admin/tournaments/[id]/progression-runs/[runId]";
import * as adminMatchResults from "../functions/api/admin/matches/[matchId]/results";
import * as publicTournamentId from "../functions/api/tournaments/[id]";
import * as publicTournamentStandings from "../functions/api/tournaments/[id]/standings";
import * as publicTournamentMatches from "../functions/api/tournaments/[id]/matches";
import * as adminAuditLogs from "../functions/api/admin/audit-logs";
import * as adminPlayers from "../functions/api/admin/players";
import * as adminTeams from "../functions/api/admin/teams";
import * as publicTournaments from "../functions/api/tournaments/index";
import * as publicTeams from "../functions/api/teams/index";
import * as publicTeamId from "../functions/api/teams/[id]";
import * as publicPlayers from "../functions/api/players/index";
import * as publicNews from "../functions/api/news/index";

interface Env extends NewsSchedulerEnv {
  ASSETS: {
    fetch(request: Request): Promise<Response>;
  };
  API_READ_LIMITER: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
  API_MUTATION_LIMITER: {
    limit(options: { key: string }): Promise<{ success: boolean }>;
  };
}

const PAGES_API_ORIGIN = "https://ludex-cmn.pages.dev";

export default {
  scheduled(
    _controller: { cron: string },
    env: Env,
    context: { waitUntil(promise: Promise<unknown>): void },
  ): void {
    context.waitUntil(importLatestArticles(env));
  },
  async fetch(request: Request, env: Env): Promise<Response> {
    const url = new URL(request.url);

    if (url.protocol === "http:") {
      url.protocol = "https:";
      return Response.redirect(url.toString(), 308);
    }

    if (url.pathname.startsWith("/api/")) {
      const origin = request.headers.get("Origin");
      const isMutation = !["GET", "HEAD", "OPTIONS"].includes(request.method);
      const fetchSite = request.headers.get("Sec-Fetch-Site");
      if (
        isMutation &&
        ((origin && origin !== url.origin) || fetchSite === "cross-site")
      ) {
        return Response.json({ error: "Forbidden origin" }, { status: 403 });
      }

      const rateLimiter = isMutation
        ? env.API_MUTATION_LIMITER
        : env.API_READ_LIMITER;
      const clientKey = request.headers.get("CF-Connecting-IP") || "unknown";
      const rate = await rateLimiter.limit({ key: clientKey });
      if (!rate.success) {
        return Response.json(
          { error: "Too many requests. Please try again shortly." },
          { status: 429, headers: { "Retry-After": "60" } },
        );
      }

      // Standalone Worker dispatch bypasses Pages middleware. Protect all
      // admin reads and mutations, including unknown or proxied admin routes.
      if (
        url.pathname === "/api/admin" ||
        url.pathname.startsWith("/api/admin/")
      ) {
        const authorization = await requireAuth(
          request,
          env as unknown as AdminApiEnv,
        );
        if (authorization instanceof Response) return authorization;
      }

      const dispatchMethod = (
        mod: Record<string, ((ctx: never) => Promise<Response>) | undefined>,
        params: Record<string, string>,
      ) => {
        const methodKey = `onRequest${request.method[0]}${request.method.slice(1).toLowerCase()}`;
        const handler = mod[methodKey] ?? mod.onRequest;
        if (handler) {
          return handler({ request, env, params } as never);
        }
        return null;
      };

      if (url.pathname === "/api/auth/login" && request.method === "POST") {
        return loginPost({ request, env } as never);
      }
      if (url.pathname === "/api/auth/session" && request.method === "GET") {
        return sessionGet({ request, env } as never);
      }
      if (url.pathname === "/api/auth/logout" && request.method === "POST") {
        return logoutPost({ request, env } as never);
      }
      if (url.pathname === "/api/admin/dashboard" && request.method === "GET") {
        return dashboardGet({ request, env } as never);
      }
      if (url.pathname === "/api/admin/tournaments") {
        if (request.method === "GET") {
          return adminTournamentsGet({ request, env } as never);
        }
        if (request.method === "POST") {
          return adminTournamentsPost({ request, env } as never);
        }
      }
      if (url.pathname === "/api/news" && request.method === "GET") {
        return dispatchMethod(publicNews as never, {})!;
      }
      if (url.pathname === "/api/tournaments" && request.method === "GET") {
        return publicTournaments.onRequestGet({
          request,
          env,
          params: {},
        } as never);
      }
      if (url.pathname === "/api/teams" && request.method === "GET") {
        return dispatchMethod(publicTeams as never, {})!;
      }
      const publicTeamMatch = url.pathname.match(/^\/api\/teams\/([^/]+)$/);
      if (publicTeamMatch && request.method === "GET") {
        const [, id] = publicTeamMatch;
        const res = dispatchMethod(publicTeamId as never, { id });
        if (res) return res;
      }
      if (url.pathname === "/api/players" && request.method === "GET") {
        return dispatchMethod(publicPlayers as never, {})!;
      }
      if (
        url.pathname === "/api/admin/audit-logs" &&
        request.method === "GET"
      ) {
        return dispatchMethod(adminAuditLogs as never, {})!;
      }
      if (url.pathname === "/api/admin/players") {
        const res = dispatchMethod(adminPlayers as never, {});
        if (res) return res;
      }
      if (url.pathname === "/api/admin/teams") {
        const res = dispatchMethod(adminTeams as never, {});
        if (res) return res;
      }
      if (url.pathname === "/api/admin/news") {
        if (request.method === "GET") {
          return adminNewsGet({ request, env, params: {} } as never);
        }
        if (request.method === "POST") {
          return adminNewsPost({ request, env, params: {} } as never);
        }
      }
      if (url.pathname === "/api/admin/automation") {
        if (request.method === "GET") {
          return adminAutomationGet({ request, env } as never);
        }
        if (request.method === "POST") {
          return adminAutomationPost({ request, env } as never);
        }
      }

      const progRunMatch = url.pathname.match(
        /^\/api\/admin\/tournaments\/([^/]+)\/progression-runs\/([^/]+)$/,
      );
      if (progRunMatch) {
        const [, id, runId] = progRunMatch;
        const res = dispatchMethod(adminTournamentProgRunId as never, {
          id,
          runId,
        });
        if (res) return res;
      }

      const tournamentMatch = url.pathname.match(
        /^\/api\/admin\/tournaments\/([^/]+)(?:\/([^/]+))?$/,
      );
      if (tournamentMatch) {
        const [, id, sub] = tournamentMatch;
        const subRoutes: Record<string, unknown> = {
          matches: adminTournamentMatches,
          "match-results": adminTournamentMatchResults,
          "recalculate-standings": adminTournamentRecalc,
          stages: adminTournamentStages,
          groups: adminTournamentGroups,
          seeds: adminTournamentSeeds,
          progression: adminTournamentProgression,
          allocate: adminTournamentAllocate,
          reseed: adminTournamentReseed,
          preview: adminTournamentPreview,
          advance: adminTournamentAdvance,
          "format-seeds": adminTournamentFormatSeeds,
          "smash-preview": adminTournamentSmashPreview,
          "progression-runs": adminTournamentProgRuns,
        };
        const mod = !sub ? adminTournamentId : (subRoutes[sub] ?? null);
        if (mod) {
          const res = dispatchMethod(mod as never, { id });
          if (res) return res;
        }
      }

      const publicTournamentMatch = url.pathname.match(
        /^\/api\/tournaments\/([^/]+)(?:\/(standings|matches))?$/,
      );
      if (publicTournamentMatch) {
        const [, id, sub] = publicTournamentMatch;
        const mod = !sub
          ? publicTournamentId
          : sub === "standings"
            ? publicTournamentStandings
            : publicTournamentMatches;
        const res = dispatchMethod(mod as never, { id });
        if (res) return res;
      }

      const matchResultsMatch = url.pathname.match(
        /^\/api\/admin\/matches\/([^/]+)\/results$/,
      );
      if (matchResultsMatch) {
        const [, matchId] = matchResultsMatch;
        const res = dispatchMethod(adminMatchResults as never, { matchId });
        if (res) return res;
      }

      // Do not forward an administrator session to another origin for an
      // unrecognized admin endpoint or unsupported method.
      if (
        url.pathname === "/api/admin" ||
        url.pathname.startsWith("/api/admin/")
      ) {
        return Response.json(
          { error: "Admin endpoint not found" },
          { status: 404 },
        );
      }

      const upstreamUrl = new URL(
        `${url.pathname}${url.search}`,
        PAGES_API_ORIGIN,
      );
      try {
        const upstream = await fetch(new Request(upstreamUrl, request));
        const headers = new Headers(upstream.headers);
        headers.set("Cache-Control", "no-store");
        headers.set(
          "Strict-Transport-Security",
          "max-age=31536000; includeSubDomains; preload",
        );
        headers.set("X-Content-Type-Options", "nosniff");
        return new Response(upstream.body, {
          status: upstream.status,
          statusText: upstream.statusText,
          headers,
        });
      } catch {
        return Response.json(
          { error: "API backend is unavailable" },
          { status: 502 },
        );
      }
    }

    const assetResponse = await env.ASSETS.fetch(request);
    const isStaticAssetPath =
      url.pathname.startsWith("/assets/") || /\.[a-z0-9]+$/i.test(url.pathname);
    if (
      isStaticAssetPath &&
      assetResponse.headers.get("Content-Type")?.includes("text/html")
    ) {
      return new Response("Static asset not found", {
        status: 404,
        headers: {
          "Cache-Control": "no-store",
          "Content-Type": "text/plain; charset=utf-8",
          "X-Content-Type-Options": "nosniff",
        },
      });
    }

    return assetResponse;
  },
};
