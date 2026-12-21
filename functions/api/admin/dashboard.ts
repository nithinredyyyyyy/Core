import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import { jsonResponse, errorResponse, requireAuth } from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  try {
    const [
      tournamentsCount,
      teamsCount,
      playersCount,
      matchesCount,
      publishedTournaments,
      liveTournaments,
      upcomingTournaments,
      completedTournaments,
      pendingResults,
      pendingNews
    ] = await Promise.all([
      env.DB.prepare('SELECT COUNT(*) as count FROM tournaments').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM teams').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM players').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM matches').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE published = 1').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Live now"').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Upcoming"').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM tournaments WHERE status = "Completed"').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM match_results WHERE status = "draft"').bind().first(),
      env.DB.prepare('SELECT COUNT(*) as count FROM news_articles WHERE published = 0').bind().first(),
    ]);

    // Recent activity
    const recentActivity = await env.DB.prepare(`
      SELECT al.*, au.name as user_name
      FROM audit_logs al
      LEFT JOIN admin_users au ON al.user_id = au.id
      ORDER BY al.created_at DESC
      LIMIT 10
    `).bind().all();

    const activity = recentActivity.results.map((log: any) => ({
      ...log,
      old_values: log.old_values ? JSON.parse(log.old_values) : null,
      new_values: log.new_values ? JSON.parse(log.new_values) : null,
    }));

    return jsonResponse({
      stats: {
        tournaments: tournamentsCount?.count || 0,
        teams: teamsCount?.count || 0,
        players: playersCount?.count || 0,
        matches: matchesCount?.count || 0,
        published_tournaments: publishedTournaments?.count || 0,
        live_tournaments: liveTournaments?.count || 0,
        upcoming_tournaments: upcomingTournaments?.count || 0,
        completed_tournaments: completedTournaments?.count || 0,
        pending_results: pendingResults?.count || 0,
        pending_news: pendingNews?.count || 0,
      },
      recent_activity: activity
    });
  } catch (e) {
    console.error('Dashboard stats error:', e);
    return errorResponse('Failed to fetch dashboard stats', 500);
  }
};
