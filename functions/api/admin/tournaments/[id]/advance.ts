import type { PagesFunction } from "@cloudflare/workers-types";
import type { Env } from "../../../../_utils";
import {
  jsonResponse,
  errorResponse,
  requireAuth,
  generateId,
} from "../../../../_utils";
import {
  requireTournament,
  requireStage,
  validateRuleInputs,
} from "../../../../validation";

import {
  computeTeamStats,
  hasUnresolvedCutoff,
  previewQualification,
} from "../../../../../src/lib/seeding/advancement";
import type {
  MatchResult,
  ProgressionRule,
} from "../../../../../src/lib/seeding/types";
import { completedFieldError, planDestinationSeeds, formatPreset, sameFormatRules, type ExistingSeed } from "../../../../../src/lib/seeding/formatProgression";

export const onRequestPost: PagesFunction<Env> = async (context) => {
  const { request, env, params } = context;
  const tournamentId = params.id as string;

  const authResult = await requireAuth(request, env);
  if (authResult instanceof Response) return authResult;
  const user = authResult;

  const t = await requireTournament(env, tournamentId);
  if (!t.ok) return t.response;

  try {
    const body = (await request.json()) as {
      stage_id?: string;
      from_stage_id?: string;
      to_stage_id?: string;
      preview?: boolean;
      expected_preview?: string;
    };
    const stageId = body.stage_id ?? body.from_stage_id;
    if (!stageId) return errorResponse("A source stage is required", 400);
    const stage = await requireStage(env, tournamentId, stageId);
    if (!stage.ok) return stage.response;

    const db = env.DB;
    const saved = await db
      .prepare(
        "SELECT * FROM tournament_progression_rules WHERE tournament_id = ? AND from_stage_id = ? ORDER BY to_stage_id, created_at, id",
      )
      .bind(tournamentId, stageId)
      .all<
        Omit<ProgressionRule, "tie_breakers"> & {
          tie_breakers: string | null;
          wildcard_mode?: ProgressionRule["condition_type"];
        }
      >();
    const rules: ProgressionRule[] = saved.results.map((row) => ({
      ...row,
      condition_type: row.rank_start != null ? "rank_range" : (row.wildcard_mode ?? row.condition_type),
      tie_breakers: row.tie_breakers ? JSON.parse(row.tie_breakers) : null,
      sources: null,
    }));
    if (
      !rules.length ||
      (body.to_stage_id &&
        rules.some((rule) => rule.to_stage_id !== body.to_stage_id))
    ) {
      return errorResponse(
        "Save the source stage rules before computing advancement",
        409,
      );
    }
    const stages = await db
      .prepare("SELECT id, stage_name, display_order FROM tournament_stages WHERE tournament_id = ?")
      .bind(tournamentId)
      .all<{ id: string; stage_name: string; display_order: number }>();
    const groups = await db
      .prepare(
        "SELECT id FROM tournament_groups WHERE tournament_id = ? AND stage_id = ?",
      )
      .bind(tournamentId, stageId)
      .all<{ id: string }>();
    const errors = validateRuleInputs(
      rules,
      new Set(stages.results.map((s) => s.id)),
      new Set(groups.results.map((g) => g.id)),
    );
    if (errors.length) return errorResponse(errors[0].message, 400);
    if(tournamentId==="skyesports-championship-2026"){const preset=formatPreset(tournamentId,stages.results);if(!preset||!sameFormatRules(rules,preset.filter(rule=>rule.from_stage_id===stageId)))return errorResponse("Saved stage rules do not match the verified Skyesports format",409);}
    const order = new Map(stages.results.map(stage => [stage.id, stage.display_order]));
    if (rules.some(rule => rule.condition_type === "rank_range" && !(order.get(rule.to_stage_id)! > order.get(rule.from_stage_id)!))) return errorResponse("Rank range destination must follow its source stage",409);
    const unfinished = await db
      .prepare(
        "SELECT id FROM matches WHERE tournament_id = ? AND stage_id = ? AND status <> 'cancelled' AND (status <> 'completed' OR published <> 1 OR NOT EXISTS (SELECT 1 FROM match_results WHERE match_id = matches.id AND status = 'published')) LIMIT 1",
      )
      .bind(tournamentId, stageId)
      .first();
    const rankedRanges = rules.filter(rule => rule.condition_type === "rank_range");
    if (unfinished && (!body.preview || rankedRanges.length))
      return errorResponse(
        "Publish all scheduled stage matches before advancement",
        409,
      );
    const rows = await db
      .prepare(
        "SELECT mr.*, m.stage_id, m.group_id, m.match_number, m.date AS match_date, t.name AS team_name FROM matches m JOIN match_results mr ON mr.match_id=m.id JOIN teams t ON t.id=mr.team_id WHERE m.tournament_id=? AND m.stage_id=? AND m.status='completed' AND m.published=1 AND mr.status='published'",
      )
      .bind(tournamentId, stageId)
      .all<MatchResult & { team_name: string }>();
    if (rankedRanges.length) {
      const seeds = await db.prepare("SELECT team_id FROM tournament_seeds WHERE tournament_id=? AND stage_id=?").bind(tournamentId, stageId).all<{ team_id: string }>();
      const issue = completedFieldError(rankedRanges[0], rows.results, seeds.results.map(seed => seed.team_id));
      if (issue) return errorResponse(issue, 409);
    }
    const stats = computeTeamStats({
      stageId,
      results: rows.results,
      teams: rows.results.map((row) => ({
        id: row.team_id,
        name: row.team_name,
      })),
    });
    const advanced = previewQualification({ stats, rules });
    if (body.preview && !rankedRanges.length) return jsonResponse({ preview: true, advanced });
    const automatic = advanced.filter((run) => run.condition_type !== "manual");
    if (
      !automatic.length ||
      automatic.some((run) => {
        const rule = rules.find((entry) => entry.id === run.rule_id)!;
        return (
          run.teams.length !==
          rule.advance_count +
            (rule.condition_type === "top_n_by_group_plus_wildcards"
              ? (rule.wildcard_count ?? 0)
              : 0)
        );
      })
    )
      return errorResponse(
        "Insufficient published results for the saved automatic rules",
        409,
      );
    if (
      automatic.some((run) =>
        hasUnresolvedCutoff(
          run,
          stats,
          rules.find((rule) => rule.id === run.rule_id)!,
        ),
      )
    ) {
      return errorResponse(
        "Qualification cutoff is tied. Review tie-breakers before recording advancement.",
        409,
      );
    }
    const seedPlans: { stage_id: string; seeds: ExistingSeed[] }[] = [];
    for (const run of automatic.filter(entry => entry.condition_type === "rank_range")) {
      const existing = await db.prepare("SELECT team_id, seed_number, group_id FROM tournament_seeds WHERE tournament_id=? AND stage_id=? ORDER BY seed_number").bind(tournamentId, run.to_stage).all<ExistingSeed>();
      const declared = await db.prepare("SELECT DISTINCT CASE WHEN from_stage_id=? THEN expected_teams ELSE destination_teams END AS capacity FROM tournament_progression_rules WHERE tournament_id=? AND (from_stage_id=? OR to_stage_id=?) AND rank_start IS NOT NULL").bind(run.to_stage,tournamentId,run.to_stage,run.to_stage).all<{capacity:number}>();
      if (declared.results.length !== 1) return errorResponse("Conflicting or absent destination field sizes",409);
      let seeds: ExistingSeed[];
      try { seeds = planDestinationSeeds(existing.results, run.teams, declared.results[0].capacity); } catch (error) { return errorResponse(error instanceof Error ? error.message : "Invalid destination seeds", 409); }
      if (seeds.length) {
        const started = await db.prepare("SELECT id FROM matches WHERE tournament_id=? AND stage_id=? AND (status IN ('live','completed') OR published=1) LIMIT 1").bind(tournamentId, run.to_stage).first();
        if (started) return errorResponse("Destination stage has started; review its seeds manually", 409);
      }
      seedPlans.push({ stage_id: run.to_stage, seeds });
    }
    let previewRevision: string | undefined;
    if (rankedRanges.length) {
      const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(JSON.stringify({ advanced, seedPlans })));
      previewRevision = Array.from(new Uint8Array(bytes), byte => byte.toString(16).padStart(2, "0")).join("");
      if (!body.preview && body.expected_preview !== previewRevision) return errorResponse("Preview the current qualification and seed plan before recording", 409);
    }
    if (body.preview) return jsonResponse({ preview: true, advanced, stats, seed_plans: seedPlans, preview_revision: previewRevision });
    const prior = await db
      .prepare(
        "SELECT id FROM tournament_advancement WHERE tournament_id=? AND from_stage_id=? LIMIT 1",
      )
      .bind(tournamentId, stageId)
      .first();
    if (prior)
      return errorResponse(
        "This stage already has recorded advancements. Review its history first.",
        409,
      );
    const now = Math.floor(Date.now() / 1000);
    const statements = automatic.flatMap((run) => {
      const runId = generateId();
      return [
        ...run.teams.map((team) =>
          db
            .prepare(
              "INSERT INTO tournament_advancement (id,tournament_id,team_id,from_stage_id,to_stage_id,advanced_at,created_by) VALUES (?,?,?,?,?,?,?)",
            )
            .bind(
              generateId(),
              tournamentId,
              team.team_id,
              stageId,
              run.to_stage,
              now,
              user.id,
            ),
        ),
        db
          .prepare(
            "INSERT INTO tournament_progression_runs (id,tournament_id,stage_id,rule_id,advanced_at,advanced_count,preview,created_by) VALUES (?,?,?,?,?,?,0,?)",
          )
          .bind(
            runId,
            tournamentId,
            stageId,
            run.rule_id,
            now,
            run.teams.length,
            user.id,
          ),
        db
          .prepare(
            "INSERT INTO audit_logs (id,entity_type,entity_id,action,new_values,user_id) VALUES (?,'tournament_progression',?,'advance',?,?)",
          )
          .bind(generateId(), runId, JSON.stringify(run), user.id),
      ];
    });
    for (const plan of seedPlans) {
      for (const seed of plan.seeds) statements.push(db.prepare("INSERT INTO tournament_seeds (id,tournament_id,stage_id,group_id,team_id,seed_number,created_at,updated_at,created_by,updated_by) VALUES (?,?,?,NULL,?,?,?,?,?,?)").bind(generateId(),tournamentId,plan.stage_id,seed.team_id,seed.seed_number,now,now,user.id,user.id));
    }
    await db.batch(statements);
    return jsonResponse({
      success: true,
      advanced,
      seeded_count: seedPlans.reduce((sum, plan) => sum + plan.seeds.length, 0),
      advanced_count: automatic.reduce((sum, run) => sum + run.teams.length, 0),
    });
  } catch (e) {
    console.error("Advance error:", e);
    return errorResponse("Failed to advance teams", 500);
  }
};
