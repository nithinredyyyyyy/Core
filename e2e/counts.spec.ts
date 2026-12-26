import { expect, test } from "@playwright/test";
test.beforeEach(({ page }) => {
  page.on("pageerror", (error) => console.error(error.message));
});
test.setTimeout(120_000);
test.use({ viewport: { width: 375, height: 812 } });
test("published counts survive sparse API data and failed refresh", async ({
  page,
}) => {
  await page.route("**/api/**", (route) => route.abort());
  const id = "skyesports-championship-2026";
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/tournaments?*", (route) =>
    route.fulfill({
      json: {
        tournaments: [
          { id, name: "Skyesports Championship 2026", status: "upcoming" },
        ],
      },
    }),
  );
  await page.goto("/tournaments/" + id);
  const counts = page.locator(
    "small:is(:text-is('PARTICIPANTS'),:text-is('STAGES'),:text-is('MATCHES')) + b",
  );
  await expect(counts).toHaveText(["28 teams", "5", "84"], { timeout: 25000 });
  await page.route("**/api/tournaments?*", (route) => route.abort());
  await page.reload();
  await expect(counts).toHaveText(["28 teams", "5", "84"], { timeout: 25000 });
  await page.goto("/tournaments/pmgc-2020");
  await expect(counts).toHaveText(["24 teams", "1", "20"], { timeout: 25000 });
  const selector = page.locator(".stage-match-choice select");
  await expect(selector.locator("option")).toHaveCount(21);
  await selector.selectOption({ index: 1 });
  const panel = page.locator("#stage-results-current");
  await expect(panel.locator("h3")).toContainText("Match");
  await expect(panel.locator(".standing-team-name").first()).toHaveText(
    "Four Angry Men",
  );
  await selector.selectOption({ index: 0 });
  await expect(panel.locator("h3")).toHaveText("Grand Finals");
});
test("dashboard waits for the catalogue", async ({ page }) => {
  await page.route("**/api/**", (route) => route.abort());
  let release!: () => void;
  const gate = new Promise<void>((resolve) => {
    release = resolve;
  });
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/tournaments?*", async (route) => {
    await gate;
    await route.fulfill({ json: { tournaments: [] } });
  });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const count = page.locator(".hero-stat-value").last();
  await expect(count).toHaveText("\u2026");
  release();
  await expect(count).toHaveText(/^[\d,]+$/);
});

test("team matches link to results and statistics use recorded games", async ({
  page,
}) => {
  await page.route("**/api/**", (route) => route.abort());
  await page.route("https://**/*", (route) => route.abort());
  await page.goto("/teams/soul");
  await expect(page.getByText("TITLE RATE", { exact: true })).toBeVisible({
    timeout: 25000,
  });
  await page.getByRole("button", { name: "Stats", exact: true }).click();
  await expect(page.locator(".team-stat-card b").first()).toHaveText(
    /^[1-9][0-9]*$/,
  );
  await page.getByRole("button", { name: "Matches", exact: true }).click();
  await page.locator('a[href^="/matches/"]').first().click();
  await expect(page.locator(".match-page")).toBeVisible();
});

test("published Smash Rule finish outranks an ordinary points feed", async ({
  page,
}) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => route.abort());
  await page.route("**/standings?*", (route) =>
    route.fulfill({
      json: {
        standings: [
          {
            team_name: "AK Gold Esports",
            rank: 1,
            total_points: 94,
            matches_played: 12,
          },
        ],
      },
    }),
  );
  await page.goto("/tournaments/pmgo-2026-s2");
  await expect(
    page.locator("#stage-results-current .standing-team-name").first(),
  ).toHaveText("Wolves Esports", { timeout: 25000 });
  await expect(page.locator("#result-finals")).toHaveCount(0);
  await expect(
    page.getByRole("link", { name: "Final standings", exact: true }),
  ).toHaveAttribute("href", "#stage-results-stage-0");
});
