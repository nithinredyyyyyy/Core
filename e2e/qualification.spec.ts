import { expect, test } from "@playwright/test";

test("admin preview reads the saved API schema without writing and history shows the recorded qualifier", async ({
  page,
}) => {
  test.setTimeout(120000);
  const writes: string[] = [];
  const run = {
    id: "recorded",
    stage_id: "semi",
    advanced_at: 1700000000,
    advanced_count: 1,
    user_name: "Fixture admin",
    preview: 0,
  };
  const responses: Record<string, unknown> = {
    session: { user: { id: "tester", name: "Test Admin", role: "admin" } },
    stages: {
      stages: [
        { id: "semi", stage_name: "Semi" },
        { id: "final", stage_name: "Final" },
      ],
    },
    groups: { groups: [] },
    teams: { teams: [] },
    progression: {
      progression_rules: [
        {
          id: "rule",
          from_stage_id: "semi",
          to_stage_id: "final",
          advance_count: 1,
          condition_type: "top_n",
          group_id: null,
          tie_breakers: [],
        },
      ],
    },
    "match-results": {
      match_results: ["Alpha", "Beta"].map((team_name, index) => ({
        team_id: team_name,
        team_name,
        match_id: "one",
        stage_id: "semi",
        placement: index + 1,
        placement_points: 5 - index,
        eliminations: 2,
        total_points: 7 - index,
        status: "published",
      })),
    },
    "progression-runs": { progression_runs: [run], total: 1 },
    recorded: {
      progression_run: {
        ...run,
        teams: [{ team_id: "Alpha", team_name: "Alpha", points: 7 }],
      },
    },
  };
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => {
    const request = route.request();
    if (request.method() !== "GET") writes.push(request.method());
    const key = new URL(request.url()).pathname.split("/").at(-1)!;
    return route.fulfill({ json: responses[key] ?? {} });
  });
  await page.goto("/admin/tournaments/cup/preview");
  const stage = page.locator("#preview-stage");
  await expect(stage).toBeVisible({ timeout: 30000 });
  await stage.selectOption("semi");
  await expect(
    page
      .locator(".admin-form-group")
      .filter({ hasText: "Published Matches" })
      .locator(".admin-form-value"),
  ).toHaveText("1");
  await page.getByRole("button", { name: "Run Preview" }).click();
  await expect(
    page.locator(".admin-preview-rule-result tbody tr").first(),
  ).toContainText("Alpha");
  await page.goto("/admin/tournaments/cup/history");
  await expect(page.getByTitle("View Details")).toBeVisible({ timeout: 30000 });
  await page.getByTitle("View Details").click();
  await expect(page.locator(".admin-modal")).toContainText("Alpha");
  expect(writes).toEqual([]);
});
