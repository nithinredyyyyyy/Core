import { officialStage } from "../src/data/skyesports2026";
import { onRequestGet as publicDetail } from "../functions/api/tournaments/[id]";
import { onRequestGet as listRules } from "../functions/api/admin/tournaments/[id]/progression";
import { onRequestGet as publicStandings } from "../functions/api/tournaments/[id]/standings";
import { onRequestPost as saveRules } from "../functions/api/admin/tournaments/[id]/progression";
import { onRequestPost as advance } from "../functions/api/admin/tournaments/[id]/advance";
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
const { DatabaseSync } = createRequire(import.meta.url)(
  "node:sqlite",
) as typeof import("node:sqlite");
import { beforeEach, afterEach, expect, it, vi } from "vitest";
import {
  onRequestPost as publish,
  onRequestGet as readResults,
} from "../functions/api/admin/tournaments/[id]/match-results";
import { onRequestPost as preview } from "../functions/api/admin/tournaments/[id]/preview";
import { onRequestGet as history } from "../functions/api/admin/tournaments/[id]/progression-runs";
import { onRequestGet as detail } from "../functions/api/admin/tournaments/[id]/progression-runs/[runId]";

vi.mock("../functions/_utils", async (importOriginal) => ({
  ...(await importOriginal<typeof import("../functions/_utils")>()),
  requireAuth: async () => ({ id: "tester" }),
}));

let db: InstanceType<typeof DatabaseSync>;
const DB = {
  prepare(sql: string) {
    const stmt = db.prepare(sql);
    return {
      all: () => ({ results: stmt.all() }),
      bind(...values: (number | string | null)[]) {
        return {
          first: () => stmt.get(...values),
          all: () => ({ results: stmt.all(...values) }),
          run: () => stmt.run(...values),
        };
      },
    };
  },
  batch(commands: { run: () => unknown }[]) {
    db.exec("BEGIN");
    try {
      commands.forEach((cmd) => cmd.run());
      db.exec("COMMIT");
    } catch (error) {
      db.exec("ROLLBACK");
      throw error;
    }
  },
};
function context(body?: unknown, id = "cup") {
  return {
    env: { DB },
    params: { id, runId: "run" },
    request: new Request(
      "http://localhost/test",
      body ? { method: "POST", body: JSON.stringify(body) } : {},
    ),
  } as never;
}
beforeEach(() => {
  db = new DatabaseSync(":memory:");
  for (const name of [
    "0001_initial_schema",
    "0003_tournament_tabs",
    "0004_seeding_progression",
    "0005_progression_engine_extensions",
  ]) {
    db.exec(readFileSync("migrations/" + name + ".sql", "utf8"));
  }
  db.exec(`
    INSERT INTO admin_users(id,email,password_hash,name) VALUES ('tester','test@example.invalid','unused','Fixture');
    INSERT INTO tournaments(id,name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast)
    VALUES ('cup','Cup','Game','2026-12-27','X','X','Upcoming','X','X','X','X','X','X','X','X','X');
    INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date) VALUES ('semi','cup','Semi','2026-12-27');
    INSERT INTO teams(id,name,game,region,initials,accent) VALUES ('a','Alpha','Game','X','A','X'),('b','Beta','Game','X','B','X');
    INSERT INTO matches(id,tournament_id,stage_id,match_number,date,map) VALUES ('m1','cup','semi',1,'2026-12-27','Map');
    INSERT INTO tournament_scoring_rules(tournament_id,elimination_points_per_finish,placement_points_by_rank) VALUES ('cup',2,'{"1":5,"2":3}');
  `);
});
afterEach(() => db.close());

it("publishes calculated totals, corrects the same match, and audits each publish", async () => {
  const body = {
    match_id: "m1",
    results: [
      {
        team_id: "a",
        placement: 1,
        eliminations: 2,
        bonus_points: 1,
        total_points: 999,
      },
      { team_id: "b", placement: 2, eliminations: 4 },
    ],
  };
  expect((await publish(context(body))).status).toBe(200);
  const data = await (await readResults(context())).json();
  expect(data.match_results[0]).toMatchObject({
    total_points: 10,
    wwcd: 1,
    stage_id: "semi",
  });
  expect(
    db.prepare("SELECT team_id FROM overall_standings WHERE rank=1").get(),
  ).toMatchObject({ team_id: "b" });
  body.results[0].eliminations = 6;
  expect((await publish(context(body))).status).toBe(200);
  expect(
    db.prepare("SELECT * FROM overall_standings WHERE rank=1").get(),
  ).toMatchObject({
    team_id: "a",
    matches_played: 1,
    total_points: 18,
    rank_movement: 1,
  });
  expect(
    db
      .prepare(
        "SELECT * FROM audit_logs WHERE action='publish_and_recalculate'",
      )
      .all(),
  ).toHaveLength(2);
});
it("rejects malformed and duplicate rows before publication", async () => {
  const row = { team_id: "a", placement: 1, eliminations: 2 };
  for (const results of [[null], [row, row], [{ ...row, eliminations: 0.5 }]]) {
    expect((await publish(context({ match_id: "m1", results }))).status).toBe(
      400,
    );
  }
  expect(db.prepare("SELECT * FROM match_results").all()).toHaveLength(0);
});
it("leaves run history unchanged on preview and returns the existing run", async () => {
  db.exec(
    "INSERT INTO tournament_progression_runs(id,tournament_id,stage_id,advanced_count,created_by) VALUES ('run','cup','semi',4,'tester')",
  );
  expect((await preview(context({ stage_id: "semi" }))).status).toBe(200);
  const page = await (await history(context())).json();
  expect(page.total).toBe(1);
  expect(page.progression_runs[0]).toMatchObject({
    id: "run",
    user_name: "Fixture",
  });
  expect(
    (await (await detail(context())).json()).progression_run.advanced_count,
  ).toBe(4);
  expect(db.prepare("SELECT * FROM audit_logs").all()).toHaveLength(0);
});

it("computes from saved rules and records qualifiers and an immutable snapshot exactly once", async () => {
  db.exec(
    "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date) VALUES ('final','cup','Final','2026-12-28')",
  );
  const rule = {
    from_stage_id: "semi",
    to_stage_id: "final",
    group_id: null,
    condition_type: "top_n",
    advance_count: 1,
  };
  expect((await saveRules(context({ rules: [rule, rule] }))).status).toBe(400);
  expect((await saveRules(context({ rules: [rule] }))).status).toBe(200);
  const stage = { stage_id: "semi" };
  expect((await advance(context(stage))).status).toBe(409);
  await publish(
    context({
      match_id: "m1",
      results: [
        { team_id: "a", placement: 1, eliminations: 2 },
        { team_id: "b", placement: 2, eliminations: 4 },
      ],
    }),
  );
  const dry = await (
    await advance(context({ ...stage, preview: true }))
  ).json();
  expect(dry.advanced[0].teams[0].team_id).toBe("b");
  expect(
    db.prepare("SELECT * FROM tournament_progression_runs").all(),
  ).toHaveLength(0);
  const response = await (await advance(context(stage))).json();
  expect(response.advanced).toEqual(dry.advanced);
  expect((await advance(context(stage))).status).toBe(409);
  expect(
    db.prepare("SELECT team_id FROM tournament_advancement").all(),
  ).toEqual([{ team_id: "b" }]);
  const run = db.prepare("SELECT id FROM tournament_progression_runs").get();
  const request = context() as any;
  request.params.runId = run!.id;
  const recorded = await (await detail(request)).json();
  expect(recorded.progression_run.teams).toEqual(dry.advanced[0].teams);
});

it("uses configured elimination and placement tie-breakers in order", async () => {
  const body = {
    match_id: "m1",
    results: [
      { team_id: "a", placement: 1, eliminations: 1 },
      { team_id: "b", placement: 2, eliminations: 2 },
    ],
  };
  for (const [key, expected] of [
    ["eliminations", "b"],
    ["lastMatchHeadToHead", "a"],
    ["wins", "a"],
  ]) {
    db.prepare("UPDATE tournament_scoring_rules SET tie_breakers=?").run(
      JSON.stringify([key]),
    );
    expect((await publish(context(body))).status).toBe(200);
    expect(
      db.prepare("SELECT team_id FROM overall_standings WHERE rank=1").get(),
    ).toMatchObject({ team_id: expected });
  }
});
it("rolls back publication and scoring on an audit write failure", async () => {
  vi.spyOn(console, "error").mockImplementation(() => {});
  db.exec(
    "CREATE TRIGGER reject_audit BEFORE INSERT ON audit_logs BEGIN SELECT RAISE(ABORT,'test'); END",
  );
  const response = await publish(
    context({
      match_id: "m1",
      results: [{ team_id: "a", placement: 1, eliminations: 1 }],
    }),
  );
  expect(response.status).toBe(500);
  expect(db.prepare("SELECT * FROM match_results").all()).toHaveLength(0);
  expect(db.prepare("SELECT * FROM overall_standings").all()).toHaveLength(0);
  expect(db.prepare("SELECT status FROM matches").get()).toMatchObject({
    status: "scheduled",
  });
});

it("reports actual eliminations separately from weighted elimination points", async () => {
  db.exec("UPDATE tournaments SET published=1");
  await publish(
    context({
      match_id: "m1",
      results: [{ team_id: "a", placement: 1, eliminations: 3 }],
    }),
  );
  const data = await (await publicStandings(context())).json();
  expect(data.standings[0]).toMatchObject({
    eliminations_total: 3,
    elimination_points_total: 6,
  });
});

it("does not use alphabetical team IDs to break a qualification cutoff", async () => {
  db.exec(
    "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date) VALUES ('final','cup','Final','2026-12-28')",
  );
  const rule = {
    from_stage_id: "semi",
    to_stage_id: "final",
    group_id: null,
    condition_type: "top_n",
    advance_count: 1,
    tie_breakers: [{ key: "wwcd_count", direction: "desc" }],
  };
  expect((await saveRules(context({ rules: [rule] }))).status).toBe(200);
  await publish(
    context({
      match_id: "m1",
      results: [
        { team_id: "a", placement: 2, eliminations: 1 },
        { team_id: "b", placement: 3, eliminations: 2, bonus_points: 1 },
      ],
    }),
  );
  const response = await advance(context({ stage_id: "semi" }));
  expect(response.status).toBe(409);
  expect((await response.json()).error).toContain("cutoff");
  expect(
    db.prepare("SELECT * FROM tournament_progression_runs").all(),
  ).toHaveLength(0);
});

it("preserves legacy rules through 0007 and round-trips extra group wildcards", async () => {
  db.exec(
    "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date) VALUES ('final','cup','Final','2026-12-28'),('other','cup','Other','2026-12-29')",
  );
  db.exec(
    "INSERT INTO tournament_groups(id,tournament_id,stage_id,group_name) VALUES ('red','cup','semi','Red')",
  );
  db.exec("UPDATE matches SET group_id='red'");
  const legacy = {
    from_stage_id: "semi",
    to_stage_id: "other",
    condition_type: "manual",
    group_id: null,
    advance_count: 1,
  };
  const rule = {
    from_stage_id: "semi",
    to_stage_id: "final",
    condition_type: "top_n_by_group_plus_wildcards",
    group_id: "red",
    advance_count: 1,
    wildcard_count: 0,
  };
  expect((await saveRules(context({ rules: [legacy] }))).status).toBe(200);
  const [prior] = (await (await listRules(context())).json()).progression_rules;
  expect((await saveRules(context({ rules: [prior, rule] }))).status).toBe(409);
  db.exec(readFileSync("migrations/0007_wildcard_modes.sql", "utf8"));
  expect((await saveRules(context({ rules: [prior, rule] }))).status).toBe(200);
  const saved = (await (await listRules(context())).json()).progression_rules;
  expect(saved).toContainEqual(
    expect.objectContaining({ id: prior.id, condition_type: "manual" }),
  );
  const group = saved.find((item: any) => item.group_id === "red");
  expect(group.condition_type).toBe(rule.condition_type);
  group.wildcard_count = 1;
  expect((await saveRules(context({ rules: saved }))).status).toBe(200);
  expect(
    db
      .prepare(
        "SELECT condition_type,wildcard_count FROM tournament_progression_rules WHERE id=?",
      )
      .get(group.id),
  ).toMatchObject({ condition_type: "manual", wildcard_count: 1 });
  await publish(
    context({
      match_id: "m1",
      results: [
        { team_id: "a", placement: 1, eliminations: 2 },
        { team_id: "b", placement: 2, eliminations: 0 },
      ],
    }),
  );
  const run = await (await advance(context({ stage_id: "semi" }))).json();
  expect(run.advanced_count).toBe(2);
  group.wildcard_count = 0;
  expect((await saveRules(context({ rules: saved }))).status).toBe(409);
  expect(db.prepare("PRAGMA foreign_key_check").all()).toEqual([]);
});
it("uses the saved cross-group quota after a reload", async () => {
  db.exec(readFileSync("migrations/0007_wildcard_modes.sql", "utf8"));
  db.exec(
    "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date) VALUES ('final','cup','Final','2026-12-28')",
  );
  const rule = {
    from_stage_id: "semi",
    to_stage_id: "final",
    condition_type: "cross_group_wildcards",
    group_id: null,
    advance_count: 1,
  };
  expect((await saveRules(context({ rules: [rule] }))).status).toBe(200);
  const saved = (await (await listRules(context())).json()).progression_rules;
  saved[0].advance_count = 2;
  expect((await saveRules(context({ rules: saved }))).status).toBe(200);
  const persisted = (await (await listRules(context())).json())
    .progression_rules;
  expect(persisted[0]).toMatchObject({
    condition_type: rule.condition_type,
    advance_count: 2,
  });
});

it("prepares all five Skyesports stages once without changing a draft match", () => {
  const id = "skyesports-championship-2026";
  const sql = readFileSync("scripts/prepare-skyesports-stages.sql", "utf8");
  db.prepare(
    "INSERT INTO tournaments(id,name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast,stages_count) SELECT ?,name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast,5 FROM tournaments WHERE id='cup'",
  ).run(id);
  db.prepare(
    "INSERT INTO matches(id,tournament_id,match_number,date,map) VALUES ('draft',?,1,'2026-12-27','Map')",
  ).run(id);
  db.exec(sql);
  db.exec(sql);
  const expected = JSON.parse(
    readFileSync("src/data/tournament-updates.json", "utf8"),
  ).find(
    (t: { tournament: { id: string } }) => t.tournament.id === id,
  ).schedule;
  const stages = db
    .prepare(
      "SELECT stage_name AS stage,start_date AS startDate,end_date AS endDate FROM tournament_stages WHERE tournament_id=? ORDER BY display_order",
    )
    .all(id);
  expect(stages).toHaveLength(5);
  expect(
    expected.map((s: { stage: string }) => ({
      ...s,
      stage: officialStage(id, s.stage),
    })),
  ).toMatchObject(stages);
  expect(stages[4].stage).toBe("The Grand Finals");
  expect(
    db.prepare("SELECT stage_id,published FROM matches WHERE id='draft'").get(),
  ).toMatchObject({ stage_id: null, published: 0 });
});

it("keeps draft match links separate from published participants", async () => {
  db.exec(
    "UPDATE tournaments SET published=1,teams_count=2,stages_count=1 WHERE id='cup'; INSERT INTO match_teams(id,match_id,team_id) VALUES ('link','m1','a'); UPDATE teams SET published=1 WHERE id='a'",
  );
  const read = async () =>
    (
      (await (await publicDetail(context())).json()) as {
        tournament: Record<string, unknown>;
      }
    ).tournament;
  expect(await read()).toMatchObject({
    teams: 2,
    stagesCount: 1,
    matchLinkedParticipantCount: 0,
    participants: [],
  });
  db.exec("UPDATE matches SET published=1 WHERE id='m1'");
  expect(await read()).toMatchObject({
    teams: 2,
    matchLinkedParticipantCount: 1,
  });
});
