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
