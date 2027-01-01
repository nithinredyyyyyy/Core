import { expect, test } from "@playwright/test";

for (const width of [320, 390, 1366]) {
  test(`verified format progression stays readable at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 844 });
    await page.route("https://**/*", (route) => route.abort());
    await page.route("**/api/**", (route) =>
      route.fulfill({
        json: {
          standings: [],
          stage_standings: [],
          stage_feed_complete: true,
          tournaments: [],
        },
      }),
    );
    await page.goto("/tournaments/skyesports-championship-2026", {
      waitUntil: "domcontentloaded",
    });
    const section = page.getByRole("region", {
      name: "Qualification progression",
    });
    await expect(section).toBeVisible();
    await expect(section).toContainText(
      "The Gauntlet: ranks 13–16 → The Vanguard",
    );
    await expect(section).toContainText(
      "The Vanguard: ranks 5–16 → Final Survival",
    );
    await expect(section).toContainText(
      "The Final Survival: ranks 5–16 → Eliminated",
    );
    await expect(section).toContainText("Smash Point");
    expect(
      await section.evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
    ).toBe(true);
  });
}

test("another tournament displays saved reviewed rules, and does not invent unknown rules", async ({
  page,
}) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) =>
    route.fulfill({
      json: {
        tournaments: [],
        standings: [],
        stage_standings: [],
        stage_feed_complete: true,
        progression: route.request().url().includes("/cegc-2026/standings")
          ? [
              {
                source: "Fixture Stage",
                destination: "Fixture Final",
                start: 1,
                count: 2,
                field: 16,
                matches: 6,
                recordedTeams: ["Fixture Alpha", "Fixture Beta"],
              },
            ]
          : [],
      },
    }),
  );
  await page.goto("/tournaments/cegc-2026", { waitUntil: "domcontentloaded" });
  const section = page.getByRole("region", {
    name: "Qualification progression",
  });
  await expect(section).toContainText(
    "Fixture Stage: ranks 1–2 → Fixture Final",
  );
  await expect(section).toContainText(
    "Recorded qualifiers: Fixture Alpha, Fixture Beta",
  );
  await page.goto("/tournaments/bgis-2023", { waitUntil: "domcontentloaded" });
  await expect(section).toContainText(
    "Stage advancement rules have not been verified",
  );
  await expect(section).not.toContainText("Fixture Alpha");
});
