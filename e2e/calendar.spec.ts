import { expect, test } from "@playwright/test";

for (const width of [375, 1440]) {
  test("published schedule and archive at " + width, async ({ page }) => {
    await page.setViewportSize({ width, height: 850 });
    await page.clock.setFixedTime(new Date(2026, 11, 26, 12));
    await page.route("https://**/*", (route) => route.abort());
    await page.route("**/api/**", (route) => route.abort());
    await page.route("**/api/tournaments?*", (route) =>
      route.fulfill({
        json: {
          tournaments: [
            {
              id: "pmgc-2020",
              name: "PMGC 2020",
              status: "Completed",
              archive_series: null,
              archive_year: null,
              is_archive_edition: 0,
            },
          ],
        },
      }),
    );
    await page.goto("/calendar");
    await page
      .getByRole("button", { name: "December 27, scheduled events" })
      .click();
    await expect(page.locator(".event-list")).toContainText("The Gauntlet");
    await page.getByRole("button", { name: "Next month" }).click();
    await page
      .getByRole("button", { name: "January 7, scheduled events" })
      .click();
    await page
      .locator(".event-list a")
      .filter({ hasText: "Final Survival" })
      .click();
    await expect(page.locator("#stage-results-current")).toContainText(
      "16 confirmed entrants",
    );
    await expect(
      page.locator(".stage-results-tabs").first().getByRole("tab"),
    ).toHaveCount(5);
    await page.goto("/tournaments");
    await page.getByRole("combobox", { name: "Year" }).selectOption("2020");
    await expect(
      page.locator('a[href="/tournaments/pmgc-2020"]').first(),
    ).toBeVisible();
  });
}
