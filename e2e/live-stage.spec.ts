import { expect, test } from "@playwright/test";

test("live score feed fills the real stage tab without filling future stages", async ({
  page,
}) => {
  const id = "skyesports-championship-2026";
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => route.abort());
  await page.route("**/api/tournaments?*", (route) =>
    route.fulfill({
      json: {
        tournaments: [
          { id, name: "Skyesports Championship 2026", status: "live" },
        ],
      },
    }),
  );
  const row = {
    rank: 1,
    team_name: "Unsigned Esports",
    total_points: 137,
    matches_played: 16,
    wwcd_count: 4,
    placement_points_total: 61,
    eliminations_total: 76,
  };
  await page.route("**/api/tournaments/" + id + "/standings?*", (route) =>
    route.fulfill({
      json: {
        standings: [row],
        stage_standings: [
          { ...row, stage_id: "stage1", stage_name: "The Gauntlet" },
        ],
      },
    }),
  );
  await page.goto("/tournaments/" + id, { waitUntil: "domcontentloaded" });
  const panel = page.getByRole("tabpanel", { name: "The Gauntlet" });
  await expect(
    panel.getByText("Unsigned Esports", { exact: true }),
  ).toBeVisible({ timeout: 25000 });
  await expect(panel.getByText("137", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "The Vanguard" }).click();
  await expect(
    page.getByRole("tabpanel").getByText(/Standings will appear/),
  ).toBeVisible();
  await expect(
    page.getByRole("tabpanel").getByText("Unsigned Esports", { exact: true }),
  ).toHaveCount(0);
});

test("stage feed is authoritative and match details load on demand", async ({
  page,
}) => {
  const id = "skyesports-championship-2026";
  let matchRequests = 0;
  const row = {
    rank: 1,
    team_name: "Unsigned Esports",
    total_points: 137,
    matches_played: 16,
    calculated_at: 1798608539,
  };
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => {
    const url = new URL(r.request().url());
    if (url.pathname.endsWith("/standings"))
      return r.fulfill({
        json: {
          standings: [row],
          stage_standings: [
            { ...row, stage_id: "gauntlet", stage_name: "The Gauntlet" },
          ],
          stage_feed_complete: true,
        },
      });
    if (url.pathname.endsWith("/matches")) {
      matchRequests++;
      expect(url.searchParams.get("stage_id")).toBe("gauntlet");
      return r.fulfill({
        json: {
          matches: [
            {
              id: "match16",
              stage_id: "gauntlet",
              stage_name: "The Gauntlet",
              match_number: 16,
              date: "2026-12-29",
              map: "Miramar",
              teamResults: [
                {
                  teamId: "w",
                  teamName: "Welt Esports",
                  placement: 1,
                  wwcd: 1,
                  placementPoints: 10,
                  eliminations: 8,
                  bonusPoints: 0,
                  totalPoints: 18,
                },
              ],
            },
          ],
        },
      });
    }
    return r.fulfill({
      json: {
        tournaments: [
          { id, name: "Skyesports Championship 2026", status: "live" },
        ],
      },
    });
  });
  await page.setViewportSize({ width: 375, height: 840 });
  await page.goto("/tournaments/" + id);
  const panel = page.getByRole("tabpanel", { name: "The Gauntlet" });
  await expect(panel.getByText("137", { exact: true })).toBeVisible();
  await expect(page.getByText(/Standings calculated/)).toBeVisible();
  expect(matchRequests).toBe(0);
  await panel.getByRole("button", { name: "Match details" }).click();
  await expect(panel.getByLabel("Results")).toBeVisible();
  // Authoritative aggregate should stay unchanged until a specific game is chosen.
  await expect(panel.getByText("137", { exact: true })).toBeVisible();
  await panel.getByLabel("Results").selectOption("match16");
  await expect(panel.getByText("18", { exact: true })).toBeVisible();
  await page.getByRole("tab", { name: "The Vanguard" }).click();
  await expect(
    page.getByRole("tabpanel").getByText(/Standings will appear/),
  ).toBeVisible();
  expect(matchRequests).toBe(1);
});
