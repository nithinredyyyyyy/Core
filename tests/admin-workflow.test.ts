import { onRequestGet as publicMatches } from "../functions/api/tournaments/[id]/matches";
import { onRequestPost as createMatch } from "../functions/api/admin/tournaments/[id]/matches";
import {
  stagePoints,
  type PublishedMatch,
} from "../src/utils/publishedMatches";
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

it("creates a validated stage match and keeps an unassigned draft unchanged", async () => {
  const body = {
    stage_id: "semi",
    match_number: 2,
    date: "2026-12-28",
    map: "Rondo",
  };
  expect(
    (await createMatch(context({ ...body, stage_id: "not-in-cup" }))).status,
  ).toBe(404);
  expect((await createMatch(context(body))).status).toBe(200);
  expect(
    db
      .prepare("SELECT stage_id,published FROM matches WHERE match_number=2")
      .get(),
  ).toMatchObject({ stage_id: "semi", published: 0 });
  db.exec("UPDATE matches SET stage_id=NULL WHERE id='m1'");
  const res = await publish(
    context({ match_id: "m1", results: [{ team_id: "a", placement: 1 }] }),
  );
  expect(res.status).toBe(400);
  expect(
    db.prepare("SELECT stage_id,published FROM matches WHERE id='m1'").get(),
  ).toMatchObject({ stage_id: null, published: 0 });
});

it("separates placement order from points and reads only public completed scores", async () => {
  // Isolated test vector from secondary reporting, never tournament records.
  const eliminations = [19, 8, 7, 5, 5, 2, 3, 2, 6, 11, 7, 3, 5, 10, 6, 1];
  const table = [10, 6, 5, 4, 3, 2, 1, 1];
  const points = Object.fromEntries(table.map((v, i) => [i + 1, v]));
  db.prepare(
    "UPDATE tournament_scoring_rules SET elimination_points_per_finish=1,placement_points_by_rank=?",
  ).run(JSON.stringify(points));
  db.exec("UPDATE tournaments SET published=1");
  const rows = eliminations.map((kills, i) => {
    const team_id = "fixture-" + (i + 1);
    db.prepare(
      "INSERT INTO teams(id,name,game,region,initials,accent,published) VALUES (?,?,'Game','X','X','X',1)",
    ).run(team_id, team_id);
    return { team_id, placement: i + 1, eliminations: kills };
  });
  const read = async () => {
    const ctx = context() as { request: Request };
    ctx.request = new Request(
      "http://localhost/test?status=completed&include_results=1",
    );
    const response = await publicMatches(ctx as never);
    expect(response.status).toBe(200);
    return ((await response.json()) as { matches: PublishedMatch[] }).matches;
  };
  expect(await read()).toEqual([]);
  expect(
    (await publish(context({ match_id: "m1", results: rows }))).status,
  ).toBe(200);
  const matches = await read();
  expect(matches).toHaveLength(1);
  expect(matches[0].stage_name).toBe("Semi");
  const totals = stagePoints(matches);
  expect(totals).toHaveLength(16);
  expect(totals.reduce((n, r) => n + r.eliminations!, 0)).toBe(100);
  expect(totals.reduce((n, r) => n + r.placementPoints!, 0)).toBe(32);
  expect(totals.reduce((n, r) => n + r.points!, 0)).toBe(132);
  expect(totals.reduce((n, r) => n + r.wins!, 0)).toBe(1);
  expect(totals.find((r) => r.name === "fixture-10")?.rank).toBeLessThan(10);
  expect(
    matches[0].teamResults.find((r) => r.teamId === "fixture-10")?.placement,
  ).toBe(10);
  db.exec(
    "UPDATE teams SET published=0 WHERE id='fixture-3'; UPDATE match_results SET status='draft' WHERE team_id='fixture-4'",
  );
  expect((await read())[0].teamResults).toHaveLength(14);
  db.exec("UPDATE matches SET published=0");
  expect(await read()).toEqual([]);
});

import { parseBoard, providers } from "../src/utils/scoreboard";
it("previews manual files without LPDB access and refuses ambiguous input", () => {
  expect(providers.lpdb).toBeUndefined();
  const ids = new Set(["a", "b"]);
  const rows = parseBoard(
    "team_id,placement,eliminations\nb,2,9\na,1,2",
    ids,
    2,
  );
  expect(rows[0].team_id).toBe("a");
  expect(parseBoard(JSON.stringify(rows), ids, 2)).toEqual(rows);
  expect(parseBoard("a\t1\t2\nb\t2\t9", ids, 2)).toEqual(rows);
  for (const text of [
    "",
    "a,1,2",
    "a,1,2\na,2,9",
    "a,1,2\nx,2,9",
    "a,2,2\nb,3,9",
    "a,1,-1\nb,2,9",
  ])
    expect(() => parseBoard(text, ids, 2)).toThrow();
});
it("imports once with attribution, recalculates and protects existing scores", async () => {
  const source = {
    url: "https://liquipedia.net/pubgmobile/Example",
    observedAt: "2024-01-01T00:00:00Z",
    size: 2,
    stage: "semi",
    group: null,
  };
  const results = parseBoard("b,2,9,0,21\na,1,2,0,9", new Set(["a", "b"]), 2);
  const body = { match_id: "m1", results, source };
  for (const bad of [
    { url: "" },
    { url: "http://example.org" },
    { size: 3 },
    { stage: null },
    { observedAt: "" },
  ])
    expect(
      (await publish(context({ ...body, source: { ...source, ...bad } })))
        .status,
    ).toBeGreaterThanOrEqual(400);
  results[0].total_points = 42;
  expect((await publish(context(body))).status).toBe(409);
  expect(db.prepare("SELECT * FROM match_results").all()).toHaveLength(0);
  results[0].total_points = 9;
  expect((await publish(context(body))).status).toBe(200);
  expect(await (await publish(context(body))).json()).toMatchObject({
    duplicate: true,
  });
  results[0].eliminations = 1;
  results[0].total_points = 7;
  expect((await publish(context(body))).status).toBe(409);
  expect(
    db
      .prepare(
        "SELECT total_points FROM overall_standings ORDER BY total_points DESC",
      )
      .all(),
  ).toEqual([{ total_points: 21 }, { total_points: 9 }]);
  expect(db.prepare("SELECT new_values FROM audit_logs").all()).toEqual([
    { new_values: expect.stringContaining(source.url) },
  ]);
});

it("separates two published stages and ignores draft and unrelated archive matches", async () => {
  db.exec(`
    INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date,display_order)
    VALUES ('vanguard','cup','Vanguard','2027-01-02',1);
    UPDATE tournaments SET published=1 WHERE id='cup';
    UPDATE teams SET published=1 WHERE id IN ('a','b');
    UPDATE matches SET status='completed',published=1 WHERE id='m1';
    INSERT INTO matches(id,tournament_id,stage_id,match_number,date,map,status,published)
    VALUES ('m2','cup','vanguard',1,'2027-01-02','Map','completed',1),
    ('draft','cup','vanguard',2,'2027-01-02','Map','completed',0);
    INSERT INTO match_results(id,match_id,team_id,placement,wwcd,eliminations,placement_points,elimination_points,total_points,status)
    VALUES ('r1','m1','a',1,1,5,10,5,15,'published'),
    ('r2','m2','a',2,0,2,6,2,8,'published'),
    ('r3','m2','b',1,1,5,10,5,15,'published'),
    ('r4','draft','a',1,1,100,10,100,110,'published');
    UPDATE match_results SET published_at=1798876800 WHERE id='r1';
    UPDATE match_results SET published_at=1798873200 WHERE id IN ('r2','r3');
    INSERT INTO tournaments(id,name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast)
    SELECT 'archive',name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast FROM tournaments WHERE id='cup';
    INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date)
    VALUES ('archive-stage','archive','Vanguard','2025-01-02');
    INSERT INTO matches(id,tournament_id,stage_id,match_number,date,map,status,published)
    VALUES ('archive-match','archive','archive-stage',1,'2025-01-02','Map','completed',1);
    INSERT INTO match_results(id,match_id,team_id,placement,wwcd,eliminations,placement_points,elimination_points,total_points,status)
    VALUES ('archive-result','archive-match','a',1,1,100,10,100,110,'published');
  `);
  const response = await publicStandings({
    env: { DB },
    params: { id: "cup" },
    request: new Request("http://localhost/test?include_stages=1"),
  } as never);
  expect(response.status).toBe(200);
  const data = await response.json();
  expect(data.stage_feed_complete).toBe(true);
  expect(
    data.stage_standings.map((row: Record<string, unknown>) => [
      row.stage_id,
      row.scored_matches,
      row.latest_published_at,
    ]),
  ).toEqual([
    ["semi", 1, 1798876800],
    ["vanguard", 1, 1798873200],
    ["vanguard", 1, 1798873200],
  ]);
  expect(
    data.stage_standings.map((row: Record<string, unknown>) => [
      row.stage_id,
      row.team_id,
      row.matches_played,
      row.total_points,
    ]),
  ).toEqual([
    ["semi", "a", 1, 15],
    ["vanguard", "b", 1, 15],
    ["vanguard", "a", 1, 8],
  ]);
});

it("replays the five-stage Skyesports format in a disposable database with independent rank bands and accumulated seeds", async () => {
  db.exec(readFileSync("migrations/0008_rank_range_progression.sql", "utf8"));
  const names = [
    "The Gauntlet",
    "The Vanguard",
    "The Conquest",
    "The Final Survival",
    "The Grand Finals",
  ];
  const ids = ["g", "v", "c", "s", "f"];
  names.forEach((name, i) =>
    db
      .prepare(
        "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date,display_order) VALUES (?,'cup',?,'2027-01-01',?)",
      )
      .run(ids[i], name, i + 1),
  );
  const field = Array.from({ length: 16 }, (_, i) => `fixture-g-${i + 1}`);
  const invites = Array.from({ length: 12 }, (_, i) => `fixture-v-${i + 1}`);
  for (const team of [...field, ...invites])
    db.prepare(
      "INSERT INTO teams(id,name,game,region,initials,accent) VALUES (?,?,'Game','X','F','X')",
    ).run(team, team);
  function seed(stage: string, teams: string[]) {
    teams.forEach((team, i) =>
      db
        .prepare(
          "INSERT INTO tournament_seeds(id,tournament_id,stage_id,team_id,seed_number) VALUES (?,'cup',?,?,?)",
        )
        .run(`${stage}-${team}`, stage, team, i + 1),
    );
  }
  seed("g", field);
  seed("v", invites);
  const { formatPreset } = await import("../src/lib/seeding/formatProgression");
  const rules = formatPreset(
    "skyesports-championship-2026",
    names.map((stage_name, i) => ({ id: ids[i], stage_name })),
  )!;
  expect(rules).toHaveLength(7);
  expect((await saveRules(context({ rules }))).status).toBe(200);
  const saved = await (await listRules(context())).json();
  expect(saved.progression_rules).toHaveLength(7);
  expect(
    saved.progression_rules.every(
      (x: { condition_type: string }) => x.condition_type === "rank_range",
    ),
  ).toBe(true);
  expect(
    (await advance(context({ stage_id: "g", preview: true }))).status,
  ).toBe(409);
  function scores(stage: string, teams: string[], count: number) {
    for (let n = 1; n <= count; n++) {
      const match = `${stage}-${n}`;
      db.prepare(
        "INSERT INTO matches(id,tournament_id,stage_id,match_number,date,map,status,published) VALUES (?,'cup',?,?,'2027-01-01','Map','completed',1)",
      ).run(match, stage, n);
      teams.forEach((team, i) =>
        db
          .prepare(
            "INSERT INTO match_results(id,match_id,team_id,placement,wwcd,eliminations,placement_points,elimination_points,total_points,status) VALUES (?,?,?,?,?,?,?,?,?,'published')",
          )
          .run(
            `${match}-${team}`,
            match,
            team,
            i + 1,
            i === 0 ? 1 : 0,
            16 - i,
            i === 0 ? 10 : 0,
            16 - i,
            100 - i,
          ),
      );
    }
  }
  function seeded(stage: string) {
    return (
      db
        .prepare(
          "SELECT team_id FROM tournament_seeds WHERE stage_id=? ORDER BY seed_number",
        )
        .all(stage) as { team_id: string }[]
    ).map((row) => row.team_id);
  }
  async function run(stage: string) {
    const n = db
      .prepare("SELECT count(*) AS n FROM tournament_advancement")
      .get()!.n;
    const response = await advance(context({ stage_id: stage, preview: true }));
    expect(response.status).toBe(200);
    const plan = await response.json();
    expect(
      db.prepare("SELECT count(*) AS n FROM tournament_advancement").get()!.n,
    ).toBe(n);
    expect(
      (await advance(context({ stage_id: stage, expected_preview: "stale" })))
        .status,
    ).toBe(409);
    const apply = await advance(
      context({ stage_id: stage, expected_preview: plan.preview_revision }),
    );
    expect(apply.status).toBe(200);
    expect(
      (
        await advance(
          context({ stage_id: stage, expected_preview: plan.preview_revision }),
        )
      ).status,
    ).toBe(409);
    return (await apply.json()).advanced;
  }
  scores("g", field, 24);
  const gauntlet = await run("g");
  expect(
    gauntlet
      .find((run: { to_stage: string }) => run.to_stage === "v")
      .teams.map((team: { team_id: string; rank: number }) => [
        team.team_id,
        team.rank,
      ]),
  ).toEqual(field.slice(12).map((id, i) => [id, i + 13]));
  expect(seeded("v")).toEqual([...invites, ...field.slice(12)]);
  expect(seeded("c")).toEqual(field.slice(0, 12));
  scores("v", seeded("v"), 12);
  await run("v");
  expect(seeded("c")).toEqual([...field.slice(0, 12), ...invites.slice(0, 4)]);
  expect(seeded("s")).toEqual([...invites.slice(4), ...field.slice(12)]);
  scores("c", seeded("c"), 18);
  await run("c");
  expect(seeded("f")).toEqual(field.slice(0, 12));
  expect(seeded("s")).toEqual([
    ...invites.slice(4),
    ...field.slice(12),
    ...invites.slice(0, 4),
  ]);
  scores("s", seeded("s"), 6);
  await run("s");
  expect(seeded("f")).toEqual([...field.slice(0, 12), ...invites.slice(4, 8)]);
  expect(new Set(seeded("f")).size).toBe(16);
  expect(
    db.prepare("SELECT COUNT(*) AS n FROM tournament_advancement").get()!.n,
  ).toBe(52);
  expect(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM match_results WHERE status='published'",
      )
      .get()!.n,
  ).toBe(960);
  expect(
    db.prepare("SELECT COUNT(*) AS n FROM overall_standings").get()!.n,
  ).toBe(0);
  db.exec("UPDATE tournaments SET published=1 WHERE id='cup'");
  const publicContext = context() as any;
  publicContext.request = new Request("http://localhost/test?include_stages=1");
  const live = await (await publicStandings(publicContext)).json();
  expect(live.progression).toHaveLength(7);
  expect(
    live.progression.every(
      (rule: { recordedTeams: string[]; count: number }) =>
        rule.recordedTeams.length === rule.count,
    ),
  ).toBe(true);
});

it("verified initial seed setup refuses unknown identities and preserves all published results", async () => {
  db.exec(readFileSync("migrations/0008_rank_range_progression.sql", "utf8"));
  db.exec(
    "INSERT INTO tournaments(id,name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast,published) SELECT 'skyesports-championship-2026',name,game,date,location,prize,status,color,source_url,source_label,description,mark,organizer,format,format_detail,broadcast,1 FROM tournaments WHERE id='cup'",
  );
  const tournament = "skyesports-championship-2026";
  db.prepare(
    "INSERT INTO tournament_stages(id,tournament_id,stage_name,start_date,display_order) VALUES ('qa-g',?,'The Gauntlet','2026-12-28',1),('qa-v',?,'The Vanguard','2027-01-02',2)",
  ).run(tournament, tournament);
  const names = [
    "Team SouL",
    "Orangutan",
    "Genesis Esports",
    "Team Apex Gaming",
    "Nebula Esports",
    "Revenant XSpark",
    "Vasista Esports",
    "Epigrotive Gaming",
    "Welt Esports",
    "Team Tamilas",
    "Wyld Fangs",
    "Unsigned Esports",
    "Thunder Hawks",
    "8Bit",
    "K9 Esports",
    "Santa Esports",
  ];
  const invites = [
    "Naqsh Esports",
    "Myth Official",
    "VR1 Esports",
    "Veltrik",
    "Rapid Chaos Esports",
    "Zero Ark Official",
    "Team Aryan",
    "Learn From Past",
    "Team Areeb",
    "Higgboson Esports",
    "GG Esports",
    "Crux Requiem",
  ];
  const add = (name: string, id: string) =>
    db
      .prepare(
        "INSERT INTO teams(id,name,game,region,initials,accent) VALUES (?,?,'Game','X','F','X')",
      )
      .run(id, name);
  names.forEach((name, i) => add(name, `seed-g-${i}`));
  for (let n = 1; n <= 24; n++) {
    db.prepare(
      "INSERT INTO matches(id,tournament_id,stage_id,match_number,date,map,status,published) VALUES (?,?,'qa-g',?,'2026-12-28','Map','completed',1)",
    ).run(`seed-match-${n}`, tournament, n);
    names.forEach((_, i) =>
      db
        .prepare(
          "INSERT INTO match_results(id,match_id,team_id,placement,eliminations,total_points,status) VALUES (?,?,?,?,0,10,'published')",
        )
        .run(`seed-r-${n}-${i}`, `seed-match-${n}`, `seed-g-${i}`, i + 1),
    );
  }
  const { onRequestPost: setup } =
    await import("../functions/api/admin/tournaments/[id]/format-seeds");
  const incomplete = await (
    await setup(context({ preview: true }, tournament))
  ).json();
  expect(incomplete.blockers).toHaveLength(12);
  expect(
    (
      await setup(
        context({ expected_preview: incomplete.preview_revision }, tournament),
      )
    ).status,
  ).toBe(409);
  expect(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM tournament_seeds WHERE tournament_id=?",
      )
      .get(tournament)!.n,
  ).toBe(0);
  invites.forEach((name, i) => add(name, `seed-v-${i}`));
  const preview = await (
    await setup(context({ preview: true }, tournament))
  ).json();
  expect(preview.blockers).toEqual([]);
  expect(
    preview.seed_plans.map((p: { seeds: unknown[] }) => p.seeds.length),
  ).toEqual([16, 12]);
  expect(
    (
      await setup(
        context({ expected_preview: preview.preview_revision }, tournament),
      )
    ).status,
  ).toBe(200);
  expect(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM tournament_seeds WHERE tournament_id=?",
      )
      .get(tournament)!.n,
  ).toBe(28);
  expect(db.prepare("SELECT COUNT(*) AS n FROM match_results").get()!.n).toBe(
    384,
  );
  expect(
    db
      .prepare(
        "SELECT COUNT(*) AS n FROM tournament_advancement WHERE tournament_id=?",
      )
      .get(tournament)!.n,
  ).toBe(0);
  const retry = await (
    await setup(context({ preview: true }, tournament))
  ).json();
  expect(retry.blockers).toEqual([]);
  expect(
    retry.seed_plans.every((p: { seeds: unknown[] }) => p.seeds.length === 0),
  ).toBe(true);
});
