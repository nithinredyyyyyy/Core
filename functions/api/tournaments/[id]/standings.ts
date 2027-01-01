import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../_utils";
import { boundedInteger, errorResponse, jsonResponse } from "../../../_utils";

export const onRequestGet: PagesFunction<Env> = async ({
  request,
  env,
  params,
}) => {
  const tournamentId = params.id as string;
  const url = new URL(request.url);
  const limit = boundedInteger(url.searchParams.get("limit"), 100, 200, 1);
  const offset = boundedInteger(url.searchParams.get("offset"), 0, 100_000);

  try {
    const tournament = await env.DB.prepare(
      "SELECT id FROM tournaments WHERE id = ? AND published = 1",
    )
      .bind(tournamentId)
      .first();
    if (!tournament) return errorResponse("Tournament not found", 404);

    const { results } = await env.DB.prepare(
      `
      WITH published_eliminations AS (
        SELECT mr.team_id, SUM(mr.eliminations) AS eliminations_total
        FROM matches m INDEXED BY idx_matches_tournament
        CROSS JOIN match_results mr INDEXED BY idx_match_results_match
        WHERE m.tournament_id = ? AND m.published = 1 AND m.status = 'completed'
          AND mr.match_id = m.id AND mr.status = 'published'
        GROUP BY mr.team_id
      )
      SELECT os.rank, os.matches_played, os.wwcd_count,
             os.placement_points_total, os.elimination_points_total,
             pe.eliminations_total,
             os.total_points, os.recent_form, os.rank_movement,
             os.calculated_at, t.id AS team_id, t.name AS team_name,
             t.initials, t.accent, t.logo_url, t.region
      FROM overall_standings os
      JOIN tournaments tr ON tr.id = os.tournament_id AND tr.published = 1
      JOIN teams t ON t.id = os.team_id AND t.published = 1
      LEFT JOIN published_eliminations pe ON pe.team_id = os.team_id
      WHERE os.tournament_id = ?
      ORDER BY os.rank ASC
      LIMIT ? OFFSET ?
    `,
    )
      .bind(tournamentId, tournamentId, limit, offset)
      .all();

    const standings = results.map((result) => {
      const row = result as Record<string, unknown>;
      const recentForm = row.recent_form;
      let parsedRecentForm: unknown[] = [];
      if (typeof recentForm === "string") {
        try {
          const parsed: unknown = JSON.parse(recentForm);
          if (Array.isArray(parsed)) parsedRecentForm = parsed;
        } catch {
          parsedRecentForm = [];
        }
      }
      return { ...row, recent_form: parsedRecentForm };
    });

    // Fetch stage/group standings only for callers that request them. Scope the
    // join to this event so an active stage cannot cause scans of the archive.
    let stageStandings: unknown[] = [];
    let stageFeedComplete = false;
    let progression: {source:string;destination:string;start:number;count:number;field:number;matches:number;recordedTeams:string[]}[] = [];
    if (url.searchParams.get("include_stages") === "1") {
      try {
        const scoring = await env.DB.prepare(
          "SELECT tie_breakers FROM tournament_scoring_rules WHERE tournament_id = ?",
        )
          .bind(tournamentId)
          .first<{ tie_breakers: string | null }>();
        const expressions = new Map([
          ["wins", "wwcd_count DESC"],
          ["placementPoints", "placement_points_total DESC"],
          ["eliminations", "eliminations_total DESC"],
          ["lastMatchHeadToHead", "last_placement ASC"],
        ]);
        let configured: unknown = ["wins", "placementPoints", "eliminations"];
        try {
          if (scoring?.tie_breakers)
            configured = JSON.parse(scoring.tie_breakers);
        } catch {
          /* Keep the default ordering for invalid legacy settings. */
        }
        const sortRules =
          Array.isArray(configured) &&
          configured.every((key) => expressions.has(key))
            ? configured.map((key) => expressions.get(key))
            : [
                "wwcd_count DESC",
                "placement_points_total DESC",
                "eliminations_total DESC",
              ];
        const order = ["total_points DESC", ...sortRules, "team_id ASC"].join(
          ", ",
        );
        const staged = await env.DB.prepare(
          `
        WITH scoped AS (
          SELECT m.stage_id, m.group_id, m.id AS match_id, mr.team_id,
                 mr.placement, mr.wwcd, mr.placement_points, mr.elimination_points,
                 mr.eliminations,mr.total_points,mr.published_at,
                 DENSE_RANK() OVER (PARTITION BY m.stage_id,m.group_id ORDER BY m.date DESC,m.match_number DESC) AS recency
          FROM matches m INDEXED BY idx_matches_tournament
          CROSS JOIN match_results mr INDEXED BY idx_match_results_match
          WHERE m.tournament_id=? AND m.stage_id IS NOT NULL AND m.status='completed'
            AND m.published=1 AND mr.match_id=m.id AND mr.status='published'
        ), totals AS (
          SELECT stage_id,group_id,team_id,COUNT(*) AS matches_played,SUM(wwcd) AS wwcd_count,
                 SUM(placement_points) AS placement_points_total,SUM(elimination_points) AS elimination_points_total,
                 SUM(eliminations) AS eliminations_total,SUM(total_points) AS total_points,
                 MAX(CASE WHEN recency=1 THEN placement END) AS latest
          FROM scoped GROUP BY stage_id,group_id,team_id
        ), recent AS (
          SELECT stage_id,group_id,
                 COUNT(DISTINCT CASE WHEN recency=1 THEN match_id END) AS latest_matches,
                 COUNT(DISTINCT match_id) AS scored_matches,
                 MAX(published_at) AS latest_published_at
          FROM scoped GROUP BY stage_id,group_id
        ), comparable AS (
          SELECT totals.*,recent.scored_matches,recent.latest_published_at,CASE WHEN recent.latest_matches=1
             AND COUNT(latest) OVER(PARTITION BY totals.stage_id,totals.group_id,total_points)=COUNT(*) OVER(PARTITION BY totals.stage_id,totals.group_id,total_points)
             THEN latest END AS last_placement
          FROM totals JOIN recent ON recent.stage_id=totals.stage_id AND recent.group_id IS totals.group_id
        ), ranked AS (
          SELECT *,ROW_NUMBER() OVER(PARTITION BY stage_id,group_id ORDER BY ${order}) AS rank FROM comparable
        )
        SELECT ranked.rank,ranked.stage_id,s.stage_name,ranked.group_id,g.group_name,
          ranked.matches_played,ranked.wwcd_count,ranked.placement_points_total,ranked.elimination_points_total,
          ranked.eliminations_total,ranked.total_points,ranked.scored_matches,ranked.latest_published_at,
          t.id AS team_id,t.name AS team_name,t.logo_url
        FROM ranked JOIN tournament_stages s ON s.id=ranked.stage_id AND s.tournament_id=?
        LEFT JOIN tournament_groups g ON g.id=ranked.group_id AND g.stage_id=ranked.stage_id
        JOIN teams t ON t.id=ranked.team_id AND t.published=1
        ORDER BY s.display_order,g.group_name,ranked.rank LIMIT 2001
      `,
        )
          .bind(tournamentId, tournamentId)
          .all();
        // A truncated response would misrepresent qualification, so never show it.
        if (staged.results.length <= 2000) {
          stageStandings = staged.results;
          stageFeedComplete = true;
        }
      } catch (stageError) {
        console.error("Get stage standings error:", stageError);
      }
    }
    if (url.searchParams.get("include_stages") === "1") {
      try {
        // SELECT r.* also works on pre-0008 databases; omit private record fields.
        const saved = await env.DB.prepare("SELECT r.*,fs.stage_name AS source,ts.stage_name AS destination FROM tournament_progression_rules r JOIN tournament_stages fs ON fs.id=r.from_stage_id AND fs.tournament_id=r.tournament_id JOIN tournament_stages ts ON ts.id=r.to_stage_id AND ts.tournament_id=r.tournament_id WHERE r.tournament_id=? ORDER BY fs.display_order,ts.display_order LIMIT 201").bind(tournamentId).all<{source:string;destination:string;from_stage_id:string;to_stage_id:string;rank_start?:number;advance_count:number;expected_teams?:number;matches_per_team?:number}>();
        const configured = saved.results.filter(rule => Number.isInteger(rule.rank_start) && Number.isInteger(rule.expected_teams) && Number.isInteger(rule.matches_per_team) && rule.rank_start! > 0 && rule.advance_count > 0 && rule.rank_start! + rule.advance_count - 1 <= rule.expected_teams! && rule.matches_per_team! > 0);
        if (saved.results.length <= 200 && configured.length) {
          const recorded = await env.DB.prepare("SELECT a.from_stage_id,a.to_stage_id,t.name FROM tournament_advancement a JOIN teams t ON t.id=a.team_id AND t.published=1 WHERE a.tournament_id=? ORDER BY t.name LIMIT 4001").bind(tournamentId).all<{from_stage_id:string;to_stage_id:string;name:string}>();
          if (recorded.results.length <= 4000) progression = configured.map(rule => ({ source:rule.source,destination:rule.destination,start:rule.rank_start!,count:rule.advance_count,field:rule.expected_teams!,matches:rule.matches_per_team!,recordedTeams:recorded.results.filter(a=>a.from_stage_id===rule.from_stage_id && a.to_stage_id===rule.to_stage_id).map(a=>a.name) })).sort((a,b)=>a.source===b.source?a.start-b.start:0);
        }
      } catch (error) { console.error("Get public progression error:",error); }
    }
    return jsonResponse({
      standings,
      limit,
      offset,
      stage_standings: stageStandings,
      stage_feed_complete: stageFeedComplete,
      progression,
    });
  } catch (error) {
    console.error("Get public tournament standings error:", error);
    return errorResponse("Failed to fetch standings", 500);
  }
};
