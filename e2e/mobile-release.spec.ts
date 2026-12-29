import { expect, test } from "@playwright/test";

const id = "skyesports-championship-2026";
const fixture = {
  tournaments: [
    { id, name: "Skyesports Championship 2026", status: "Live now" },
  ],
  teams: [],
  players: [],
  articles: [],
  matches: [],
  standings: [],
};
test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => route.fulfill({ json: fixture }));
  await page.emulateMedia({ reducedMotion: "reduce" });
});
test("live results are accessible from Home; switching tabs resets scroll", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/");
  const live = page.getByRole("link", { name: "Live Standings", exact: true });
  await expect(live).toBeVisible();
  await live.click();
  await expect(page).toHaveURL(/#results$/);
  await expect(page.locator("#results")).toBeVisible();
  await expect
    .poll(() =>
      page.locator("#results").evaluate((el) => el.getBoundingClientRect().top),
    )
    .toBeLessThan(300);
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Teams" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Teams", exact: true }),
  ).toBeVisible();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(20);
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Home" })
    .click();
  await expect.poll(() => page.evaluate(() => window.scrollY)).toBeLessThan(20);
});
test("old API payload shows an honest unavailable stage state", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.route("**/api/tournaments/*/matches?**", (route) =>
    route.fulfill({
      json: {
        matches: [
          {
            id: "legacy-completed",
            stage_name: "The Gauntlet",
            stage_id: "gauntlet",
          },
        ],
      },
    }),
  );
  await page.goto("/tournaments/" + id + "#results");
  await expect(
    page.getByText(
      "Match-wise results temporarily unavailable. Check overall standings.",
    ),
  ).toBeVisible();
});
test("player heading and profile fit the narrow device", async ({ page }) => {
  test.setTimeout(120_000);
  for (const width of [360, 375, 768]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/players/jonathan");
    await expect(page.locator("main h1")).toBeVisible();
    expect(
      await page
        .locator(".player-profile-hero")
        .evaluate((el) => el.scrollWidth - el.clientWidth),
    ).toBeLessThanOrEqual(1);
  }
});
