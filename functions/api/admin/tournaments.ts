import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../_utils";
import {
  boundedInteger,
  jsonResponse,
  errorResponse,
  requireAuth,
  logAudit,
} from "../../_utils";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { request, env } = context;
  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;

  const url = new URL(request.url);
  const search = (url.searchParams.get("search") ?? "").trim().slice(0, 100);
  const status = url.searchParams.get("status");
  const published = url.searchParams.get("published");
  const limit = boundedInteger(url.searchParams.get("limit"), 20, 200, 1);
  const offset = boundedInteger(url.searchParams.get("offset"), 0, 100_000);
  const conditions = ["1 = 1"];
  const values: unknown[] = [];

  if (search) {
    conditions.push("(name LIKE ? OR edition_label LIKE ? OR id LIKE ?)");
    const term = `%${search}%`;
    values.push(term, term, term);
  }
  if (["Live now", "Upcoming", "Completed"].includes(status ?? "")) {
    conditions.push("status = ?");
    values.push(status);
  }
  if (["0", "1", "true", "false"].includes(published ?? "")) {
    conditions.push("published = ?");
    values.push(published === "1" || published === "true" ? 1 : 0);
  }

  const where = conditions.join(" AND ");
  try {
    const [{ results }, total] = await Promise.all([
      env.DB.prepare(`
        SELECT id, name, edition_label, game, date, location, prize,
               status, published, tier, created_at, updated_at
        FROM tournaments
        WHERE ${where}
        ORDER BY updated_at DESC, name ASC
        LIMIT ? OFFSET ?
      `)
        .bind(...values, limit, offset)
        .all(),
      env.DB.prepare(`SELECT COUNT(*) AS total FROM tournaments WHERE ${where}`)
        .bind(...values)
        .first(),
    ]);

    return jsonResponse({
      tournaments: results,
      total: Number(total?.total ?? 0),
      limit,
      offset,
    });
  } catch (error) {
    console.error("Get admin tournaments error:", error);
    return errorResponse("Failed to fetch tournaments", 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env } = context;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) {
    return authResult;
  }

  const user = authResult;

  try {
    const body = await request.json();
    const {
      id,
      name,
      edition_label,
      archive_series,
      archive_year,
      is_archive_edition,
      game,
      date,
      start_date,
      end_date,
      location,
      prize,
      status,
      color,
      source_url,
      source_label,
      last_verified_at,
      data_status,
      data_notes,
      as_of,
      reference_urls,
      teams_count,
      tier,
      winner,
      runner_up,
      points,
      description,
      mark,
      logo_url,
      organizer,
      format,
      format_detail,
      broadcast,
      stages_count,
      matches_count,
      third_place,
      season,
      competition_mode,
      event_type,
      confirmed_teams,
      scoring_rules
    } = body;

    if (!id || !name || !game || !date || !location || !prize || !status || !color || !source_url || !source_label || !description || !mark || !organizer || !format || !format_detail || !broadcast) {
      return errorResponse('Missing required fields', 400);
    }

    // Check if tournament exists
    const existing = await env.DB.prepare('SELECT * FROM tournaments WHERE id = ?').bind(id).first();
    const isUpdate = !!existing;

    const now = Math.floor(Date.now() / 1000);
    const referenceUrlsJson = reference_urls ? JSON.stringify(reference_urls) : null;

    if (isUpdate) {
      await env.DB.prepare(`
        UPDATE tournaments SET
          name = ?, edition_label = ?, archive_series = ?, archive_year = ?,
          is_archive_edition = ?, game = ?, date = ?, start_date = ?, end_date = ?,
          location = ?, prize = ?, status = ?, color = ?, source_url = ?, source_label = ?,
          last_verified_at = ?, data_status = ?, data_notes = ?, as_of = ?,
          reference_urls = ?, teams_count = ?, tier = ?, winner = ?, runner_up = ?,
          points = ?, description = ?, mark = ?, logo_url = ?, organizer = ?,
          format = ?, format_detail = ?, broadcast = ?, stages_count = ?, matches_count = ?,
          third_place = ?, season = ?, competition_mode = ?, event_type = ?,
          confirmed_teams = ?, updated_at = ?, updated_by = ?
        WHERE id = ?
      `).bind(
        name, edition_label, archive_series, archive_year,
        is_archive_edition ? 1 : 0, game, date, start_date, end_date,
        location, prize, status, color, source_url, source_label,
        last_verified_at, data_status, data_notes, as_of,
        referenceUrlsJson, teams_count, tier, winner, runner_up,
        points, description, mark, logo_url, organizer,
        format, format_detail, broadcast, stages_count, matches_count,
        third_place, season, competition_mode, event_type,
        confirmed_teams, now, user.id, id
      ).run();

      await logAudit(env.DB, 'tournament', id, 'update', existing, body, user.id, request);
    } else {
      await env.DB.prepare(`
        INSERT INTO tournaments (
          id, name, edition_label, archive_series, archive_year, is_archive_edition,
          game, date, start_date, end_date, location, prize, status, color,
          source_url, source_label, last_verified_at, data_status, data_notes, as_of,
          reference_urls, teams_count, tier, winner, runner_up, points, description,
          mark, logo_url, organizer, format, format_detail, broadcast, stages_count,
          matches_count, third_place, season, competition_mode, event_type,
          confirmed_teams, created_at, updated_at, created_by, updated_by
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `).bind(
        id, name, edition_label, archive_series, archive_year, is_archive_edition ? 1 : 0,
        game, date, start_date, end_date, location, prize, status, color,
        source_url, source_label, last_verified_at, data_status, data_notes, as_of,
        referenceUrlsJson, teams_count, tier, winner, runner_up,
        points, description, mark, logo_url, organizer,
        format, format_detail, broadcast, stages_count, matches_count,
        third_place, season, competition_mode, event_type,
        confirmed_teams, now, now, user.id, user.id
      ).run();

      await logAudit(env.DB, 'tournament', id, 'create', null, body, user.id, request);
    }

    // Handle scoring rules if provided
    if (scoring_rules) {
      const { elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes } = scoring_rules;
      const placementJson = JSON.stringify(placement_points_by_rank);
      const tieBreakersJson = tie_breakers ? JSON.stringify(tie_breakers) : null;

      await env.DB.prepare(`
        INSERT INTO tournament_scoring_rules (tournament_id, elimination_points_per_finish, placement_points_by_rank, tie_breakers, notes, updated_at, updated_by)
        VALUES (?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(tournament_id) DO UPDATE SET
          elimination_points_per_finish = excluded.elimination_points_per_finish,
          placement_points_by_rank = excluded.placement_points_by_rank,
          tie_breakers = excluded.tie_breakers,
          notes = excluded.notes,
          updated_at = excluded.updated_at,
          updated_by = excluded.updated_by
      `).bind(id, elimination_points_per_finish, placementJson, tieBreakersJson, notes, now, user.id).run();
    }

    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error('Save tournament error:', e);
    return errorResponse('Failed to save tournament', 500);
  }
};
