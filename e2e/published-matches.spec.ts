import { test, expect } from "@playwright/test";
test.setTimeout(120000);
test("a published game shows finish order independently of provisional stage points", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 840 });
  const id = "skyesports-championship-2026";
  const teams = [
    {
      teamId: "a",
      teamName: "Alpha Example",
      placement: 1,
      wwcd: 1,
      eliminations: 0,
      placementPoints: 10,
      bonusPoints: 0,
      totalPoints: 10,
    },
    {
      teamId: "b",
      teamName: "Beta Example",
      placement: 2,
      wwcd: 0,
      eliminations: 10,
      placementPoints: 6,
      bonusPoints: 0,
      totalPoints: 16,
    },
  ];
  const fixture = {
    id: "first",
    stage_id: "stage-1",
    stage_name: "The Gauntlet",
    match_number: 1,
    date: "2026-12-28",
    map: "Rondo",
    teamResults: teams,
  };
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => {
    const url = new URL(r.request().url());
    if (
      url.pathname.endsWith("/matches") &&
      url.searchParams.get("include_results") === "1"
    )
      return r.fulfill({
        json: {
          matches: [
            fixture,
            {
              ...fixture,
              id: "other",
              stage_id: "second",
              stage_name: "The Vanguard",
              teamResults: [{ ...teams[0], teamName: "Other Stage" }],
            },
          ],
        },
      });
    return r.fulfill({
      json: {
        standings: [],
        tournaments: [
          { id, status: "Live now", name: "Skyesports Championship 2026" },
        ],
      },
    });
  });
  await page.goto("/tournaments/" + id);
  const names = page.locator("#stage-results-current .standing-team-name");
  await expect(names).toHaveText(["Beta Example", "Alpha Example"], {
    timeout: 25000,
  });
  await page.locator(".stage-match-choice select").selectOption("first");
  await expect(names).toHaveText(["Alpha Example", "Beta Example"]);
  await page.getByRole("tab", { name: /Vanguard/i }).click();
  await expect(names).toHaveText(["Other Stage"]);
});

test("admin selects an explicit stage and cannot overwrite the unassigned draft", async ({
  page,
}) => {
  const id = "cup";
  const stages = [{ id: "semi", stage_name: "Semi" }];
  const matches = [
    {
      id: "draft",
      date: "2026-12-27",
      map: "Rondo",
      match_number: 1,
      status: "scheduled",
      stage_id: null as string | null,
    },
  ];
  const writes: string[] = [];
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => {
    const req = r.request();
    const key = new URL(req.url()).pathname.split("/").at(-1)!;
    if (req.method() !== "GET") {
      writes.push(key);
      if (key === "match-results") {
        expect(req.postDataJSON().results[0].total_points).toBe(13);
        return r.fulfill({ json: { success: true } });
      }
      expect(key).toBe("matches");
      expect(req.postDataJSON()).toEqual({
        stage_id: "semi",
        match_number: 2,
        map: "Rondo",
        date: "2026-12-28",
      });
      matches.push({ ...req.postDataJSON(), id: "new", status: "scheduled" });
      return r.fulfill({ json: { id: "new" } });
    }
    const responses: Record<string, unknown> = {
      session: { user: { id: "tester", name: "Tester", role: "admin" } },
      teams: { teams: [{ id: "a", name: "Alpha" }] },
      seeds: { seeds: [{ team_id: "a", stage_id: "semi", seed_number: 1 }] },
      cup: {
        tournament: {
          id,
          stages,
          scoring_rules: {
            placement_points_by_rank: { "1": 10 },
            elimination_points_per_finish: 1,
          },
        },
      },
      matches: { matches },
      "match-results": { match_results: [] },
    };
    return r.fulfill({ json: responses[key] ?? {} });
  });
  await page.goto("/admin/tournaments/cup/matches");
  await page.getByLabel("Select match").selectOption("draft");
  await expect(page.getByText(/Unassigned draft/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: /Publish results/ }),
  ).toHaveCount(0);
  await page.getByLabel("Stage", { exact: false }).first().selectOption("semi");
  await page.getByLabel("Match number").fill("2");
  await page.getByLabel("Date", { exact: true }).fill("2026-12-28");
  await page.getByLabel("Map", { exact: false }).first().selectOption("Rondo");
  await page.getByRole("button", { name: "Create match" }).click();
  await expect(page.getByLabel("Team for row 1")).toHaveValue("a");
  await expect(page.getByLabel("Placement", { exact: true })).toHaveValue("");
  await page.getByText(/Import scoreboard/).click();
  await page
    .getByLabel("Source URL")
    .fill("https://liquipedia.net/pubgmobile/Example");
  await page.getByLabel(/Observed at/).fill("2024-01-01T10:00");
  await page.getByLabel("Expected teams").fill("1");
  await page.getByLabel("Scoreboard text").fill("a,1,3");
  await expect(page.getByText(/3 eliminations · 13 points/)).toBeVisible();
  expect(writes).toEqual(["matches"]);
  await page.getByText("Confirm reviewed scoreboard").click();
  await page.getByText("Publish imported scoreboard").click();
  await expect.poll(() => writes).toEqual(["matches", "match-results"]);
});
