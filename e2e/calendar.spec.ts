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
      .getByRole("button", { name: "December 28, scheduled events" })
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
    const stage = page.locator("#stage-results-current");
    // A failed match feed must not erase independently confirmed entrants.
    await expect(stage).toContainText(
      "Match-wise results temporarily unavailable.",
      { timeout: 20_000 },
    );
    await expect(stage).toContainText("16 confirmed entrants");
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

test("kickoff keeps stage navigation, search and predictions in sync", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2026, 11, 28, 12));
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => r.abort());
  const id = "skyesports-championship-2026";
  let status = "Upcoming";
  await page.route("**/api/tournaments?*", (r) =>
    r.fulfill({
      json: {
        tournaments: [{ id, status, name: "Skyesports Championship 2026" }],
      },
    }),
  );
  await page.goto("/");
  await expect(page.locator(".event-list")).toContainText("The Gauntlet");
  await page.goto("/pickems");
  await expect(page.locator("#pickems-event option:checked")).toContainText(
    "Skyesports",
  );
  await expect(page.locator(".pickems-page")).not.toContainText("live now");
  const predictionLists = page.locator(".pickem-answer-list");
  await expect(predictionLists).toHaveCount(2);
  for (const list of await predictionLists.all()) {
    await expect(list.getByRole("button")).toHaveCount(28);
    await expect(list.getByText("SNT", { exact: true })).toHaveCount(1);
  }
  status = "Live now";
  await page.goto("/pickems");
  await expect(page.locator(".pickems-page .status-label")).toHaveText(
    "Live now",
    { timeout: 20000 },
  );
  await page.goto("/search");
  await page.locator("input:visible").first().fill("Gauntlet");
  await page
    .locator('a[href="/tournaments/' + id + '"]')
    .first()
    .click();
  await expect(page.locator("#schedule")).toContainText(
    "Rondo / Erangel / Erangel / Erangel / Miramar / Miramar",
  );
  await expect(
    page.getByRole("link", { name: "KICK /skyesports" }),
  ).toHaveAttribute("href", "https://kick.com/skyesports");
  const gauntlet = page.locator(".tournament-participant-group").filter({
    has: page.getByRole("heading", { name: /The Gauntlet/ }),
  });
  const vanguard = page.locator(".tournament-participant-group").filter({
    has: page.getByRole("heading", { name: /The Vanguard/ }),
  });
  await expect(gauntlet.locator(".participant-roster")).toHaveCount(16);
  await expect(vanguard.locator(".participant-roster")).toHaveCount(16);
  for (const tag of ["IQOORNTX", "GOSOLOEG"])
    await expect(
      gauntlet
        .locator(".participant-roster summary")
        .getByText(tag, { exact: true }),
    ).toBeVisible();
  for (const tag of ["AX", "GOSOLOHB", "IQOO8BIT", "REALME TAG"])
    await expect(
      vanguard
        .locator(".participant-roster summary")
        .getByText(tag, { exact: true }),
    ).toBeVisible();
  for (const team of [
    "Team Apex Gaming",
    "Orangutan",
    "Team Tamilas",
    "Revenant XSpark",
  ]) {
    await expect(
      gauntlet
        .locator(".participant-roster")
        .getByAltText(team + " logo", { exact: true }),
    ).toBeVisible();
  }
  await expect(page.locator(".event-identity")).toContainText("Live now");
  await expect(
    page.getByRole("tablist", { name: "Tournament stages" }).getByRole("tab"),
  ).toHaveCount(5);
});
