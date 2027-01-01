import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import {
  jsonResponse,
  errorResponse,
  requireAuth,
  logAudit,
  generateId,
} from "../../../../_utils";
import { requireTournament, validateRuleInputs } from "../../../../validation";

import { formatPreset, sameFormatRules } from "../../../../../src/lib/seeding/formatProgression";

export const onRequestGet: PagesFunction<Env> = async (context) => {
  const { env, params } = context;
  const tournamentId = params.id as string;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const rules = await env.DB.prepare(
      "SELECT * FROM tournament_progression_rules WHERE tournament_id = ? ORDER BY from_stage_id, to_stage_id, created_at, id",
    )
      .bind(tournamentId)
      .all();

    return jsonResponse({
      progression_rules: rules.results.map((r: any) => ({
        ...r,
        condition_type: r.rank_start != null ? "rank_range" : (r.wildcard_mode ?? r.condition_type),
        tie_breakers: r.tie_breakers ? JSON.parse(r.tie_breakers) : [],
        sources: [],
      })),
    });
  } catch (e) {
    console.error("Get progression rules error:", e);
    return errorResponse("Failed to fetch progression rules", 500);
  }
};

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const body = await request.json();
    if (Array.isArray(body.rules)) {
      const db = env.DB;
      const stages = await db
        .prepare("SELECT id, stage_name, display_order FROM tournament_stages WHERE tournament_id=?")
        .bind(tournamentId)
        .all<{ id: string; stage_name: string; display_order: number }>();
      const groups = await db
        .prepare(
          "SELECT id, stage_id FROM tournament_groups WHERE tournament_id=?",
        )
        .bind(tournamentId)
        .all<{ id: string; stage_id: string }>();
      const problems = validateRuleInputs(
        body.rules,
        new Set(stages.results.map((s) => s.id)),
        new Set(groups.results.map((g) => g.id)),
      );
      if (problems.length) return errorResponse(problems[0].message, 400);
      if(tournamentId==="skyesports-championship-2026" && body.rules.length){const preset=formatPreset(tournamentId,stages.results);if(!preset||!sameFormatRules(body.rules,preset))return errorResponse("Use the full verified Skyesports stage format. Review organizer changes before adjusting it.",409);}
      const order = new Map(stages.results.map(stage=>[stage.id,stage.display_order]));
      if (body.rules.some((rule:any)=>rule.condition_type === "rank_range" && !(order.get(rule.to_stage_id)! > order.get(rule.from_stage_id)!))) return errorResponse("Rank range destination must follow its source in the tournament format",400);
      const current = await db
        .prepare(
          "SELECT * FROM tournament_progression_rules WHERE tournament_id=?",
        )
        .bind(tournamentId)
        .all();
      const existing = new Map(
        current.results.map((row) => [
          row.id,
          {
            ...row,
            condition_type: row.rank_start != null ? "rank_range" : (row.wildcard_mode ?? row.condition_type),
          } as Record<string, unknown>,
        ]),
      );
      const advancedModes = [
        "top_n_by_group_plus_wildcards",
        "cross_group_wildcards",
      ];
      if (
        body.rules.some((rule: any) =>
          advancedModes.includes(rule.condition_type),
        )
      ) {
        const columns = await db
          .prepare("PRAGMA table_info(tournament_progression_rules)")
          .all();
        if (!columns.results.some((column) => column.name === "wildcard_mode"))
          return errorResponse("Wildcard rules require migration 0007", 409);
      }
      if (body.rules.some((rule: any) => rule.condition_type === "rank_range")) {
        const columns = await db.prepare("PRAGMA table_info(tournament_progression_rules)").all();
        if (!["rank_start", "expected_teams", "matches_per_team", "destination_teams"].every(name => columns.results.some(column => column.name === name))) return errorResponse("Rank-range rules require migration 0008", 409);
      }
      const removed = new Set<string>(body.removed_rule_ids ?? []);
      const retained = new Set(
        body.rules.map((rule: any) => rule.id).filter(Boolean),
      );
      if (
        [...existing.keys()].some(
          (id) => !retained.has(id) && !removed.has(String(id)),
        ) ||
        [...removed].some((id) => !existing.has(id) || retained.has(id))
      ) {
        return errorResponse(
          "Rules changed. Reload the editor before saving.",
          409,
        );
      }
      const now = Math.floor(Date.now() / 1000);
      const statements = [];
      for (const id of removed) {
        const linked = await db
          .prepare(
            "SELECT id FROM tournament_progression_runs WHERE rule_id=? UNION ALL SELECT id FROM tournament_stage_sources WHERE rule_id=? LIMIT 1",
          )
          .bind(id, id)
          .first();
        if (linked)
          return errorResponse(
            "A rule with saved history or sources cannot be removed",
            409,
          );
        statements.push(
          db
            .prepare(
              "DELETE FROM tournament_progression_rules WHERE id=? AND tournament_id=?",
            )
            .bind(id, tournamentId),
        );
      }
      for (const rule of body.rules) {
        const wildcard = advancedModes.includes(rule.condition_type);
        const rankRange = rule.condition_type === "rank_range";
        if (rule.condition_type === "cross_group_wildcards" && rule.group_id)
          return errorResponse(
            "Cross-group rules must not specify a group",
            400,
          );
        if (rule.id) {
          const saved = existing.get(rule.id);
          if (
            !saved ||
            [
              "from_stage_id",
              "to_stage_id",
              "group_id",
              "condition_type",
              ...(rule.condition_type === "cross_group_wildcards"
                ? []
                : ["advance_count"]),
            ].some((key) => saved[key] !== rule[key])
          )
            return errorResponse("Reload changed rules before saving", 409);
          if (rankRange && (["rank_start", "expected_teams", "matches_per_team", "destination_teams"].some(key => saved[key] !== rule[key]) || JSON.stringify(saved.tie_breakers ? JSON.parse(String(saved.tie_breakers)) : []) !== JSON.stringify(rule.tie_breakers ?? []))) return errorResponse("Remove and re-add an unused rank-range rule to change its verified format.", 409);
          if (
            wildcard &&
            (saved.advance_count !== rule.advance_count ||
              (rule.wildcard_count != null &&
                saved.wildcard_count !== rule.wildcard_count))
          ) {
            const run = await db
              .prepare(
                "SELECT id FROM tournament_progression_runs WHERE rule_id=? LIMIT 1",
              )
              .bind(rule.id)
              .first();
            if (run)
              return errorResponse(
                "Cannot edit wildcards after recorded advancement",
                409,
              );
            statements.push(
              db
                .prepare(
                  "UPDATE tournament_progression_rules SET advance_count=?,wildcard_count=?,updated_at=?,updated_by=? WHERE tournament_id=? AND id=?",
                )
                .bind(
                  rule.advance_count,
                  rule.wildcard_count ?? saved.wildcard_count,
                  now,
                  user.id,
                  tournamentId,
                  rule.id,
                ),
            );
          }
          continue;
        }
        if (
          rule.group_id &&
          !groups.results.some(
            (g) => g.id === rule.group_id && g.stage_id === rule.from_stage_id,
          )
        )
          return errorResponse("Group must belong to the source stage", 400);
        const ruleId = generateId();
        statements.push(
          db
            .prepare(
              "INSERT INTO tournament_progression_rules (id,tournament_id,from_stage_id,to_stage_id,advance_count,condition_type,group_id,created_at,updated_at,created_by,updated_by,tie_breakers) VALUES (?,?,?,?,?,?,?,?,?,?,?,?)",
            )
            .bind(
              ruleId,
              tournamentId,
              rule.from_stage_id,
              rule.to_stage_id,
              rule.advance_count,
              wildcard || rankRange ? "manual" : rule.condition_type,
              rule.group_id ?? null,
              now,
              now,
              user.id,
              user.id,
              rule.tie_breakers ? JSON.stringify(rule.tie_breakers) : null,
            ),
        );
        if (rankRange) statements.push(db.prepare("UPDATE tournament_progression_rules SET rank_start=?,expected_teams=?,matches_per_team=?,destination_teams=? WHERE id=? AND tournament_id=?").bind(rule.rank_start,rule.expected_teams,rule.matches_per_team,rule.destination_teams,ruleId,tournamentId));
        if (wildcard)
          statements.push(
            db
              .prepare(
                "UPDATE tournament_progression_rules SET wildcard_mode=?,wildcard_count=? WHERE id=? AND tournament_id=?",
              )
              .bind(
                rule.condition_type,
                rule.wildcard_count ?? 0,
                ruleId,
                tournamentId,
              ),
          );
      }
      if (statements.length) {
        statements.push(
          db
            .prepare(
              "INSERT INTO audit_logs(id,entity_type,entity_id,action,new_values,user_id) VALUES (?,'tournament_progression_rule',?,'save',?,?)",
            )
            .bind(generateId(), tournamentId, JSON.stringify(body), user.id),
        );
        await db.batch(statements);
      }
      return jsonResponse({ success: true });
    }
    const {
      from_stage_id,
      to_stage_id,
      advance_count,
      condition_type,
      group_id,
      wildcard_count,
      tie_breakers,
    } = body;

    if (!from_stage_id || !to_stage_id || !advance_count || !condition_type) {
      return errorResponse(
        "from_stage_id, to_stage_id, advance_count and condition_type are required",
        400,
      );
    }

    if (tournamentId === "skyesports-championship-2026") return errorResponse("Use the verified Skyesports rules editor",409);
    if (condition_type === "rank_range") return errorResponse("Save rank ranges through the verified rules editor", 400);
    if (
      ["top_n_by_group_plus_wildcards", "cross_group_wildcards"].includes(
        condition_type,
      )
    )
      return errorResponse("Save wildcard rules through the rules editor", 400);
    const id = generateId();
    const now = Math.floor(Date.now() / 1000);

    await env.DB.prepare(
      `
      INSERT INTO tournament_progression_rules (id, tournament_id, from_stage_id, to_stage_id, advance_count, condition_type, group_id, wildcard_count, tie_breakers, created_at, updated_at, created_by, updated_by)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `,
    )
      .bind(
        id,
        tournamentId,
        from_stage_id,
        to_stage_id,
        advance_count,
        condition_type,
        group_id || null,
        wildcard_count || 0,
        tie_breakers ? JSON.stringify(tie_breakers) : null,
        now,
        now,
        user.id,
        user.id,
      )
      .run();

    await logAudit(
      env.DB,
      "tournament_progression_rule",
      id,
      "create",
      null,
      body,
      user.id,
      request,
    );
    return jsonResponse({ success: true, id });
  } catch (e) {
    console.error("Create progression rule error:", e);
    return errorResponse("Failed to create progression rule", 500);
  }
};
