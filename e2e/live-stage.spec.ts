import { expect, test } from "@playwright/test";

test("live score feed fills the real stage tab without filling future stages", async ({
  page,
}) => {
  const id = "skyesports-championship-2026";
  await page.clock.setFixedTime(new Date("2026-12-31T07:00:00Z"));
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
  await page.goto("/tournaments", { waitUntil: "domcontentloaded" });
  await page.getByRole("button", { name: "Ongoing", exact: true }).click();
  const card = page
    .locator(".tournament-card")
    .filter({ hasText: "Skyesports Championship 2026" });
  await expect(card.getByText("Between stages", { exact: true })).toBeVisible();
  await page.goto("/tournaments/" + id, { waitUntil: "domcontentloaded" });
  await expect(page.locator(".event-identity .status-label")).toHaveText(
    "Between stages",
  );
  await expect(page.locator(".tournament-data-notice")).toContainText(
    "Between stages",
  );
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
    page
      .getByRole("tabpanel")
      .getByText(/Vanguard lineup pending verification/),
  ).toBeVisible();
  await expect(page.getByRole("tabpanel")).not.toContainText(
    "12 confirmed entrants",
  );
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

test("story export follows the selected stage and never exports an empty future stage", async ({
  page,
}) => {
  const id = "skyesports-championship-2026";
  await page.clock.setFixedTime(new Date("2026-12-31T07:00:00Z"));
  const gauntlet = Array.from({ length: 16 }, (_, i) => ({
    rank: i + 1,
    team_name: "Gauntlet Test " + (i + 1),
    total_points: 200 - i * 5,
    matches_played: 24,
    stage_id: "gauntlet",
    stage_name: "The Gauntlet",
    scored_matches: 24,
    latest_published_at: 1798876800,
  }));
  const vanguard = Array.from({ length: 16 }, (_, i) => ({
    rank: i + 1,
    team_name: "Vanguard Test " + (i + 1),
    total_points: 30 - i,
    matches_played: 1,
    stage_id: "vanguard",
    stage_name: "The Vanguard",
    scored_matches: 1,
    latest_published_at: 1798873200,
  }));
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => {
    const url = new URL(route.request().url());
    if (url.pathname.endsWith("/standings")) {
      return route.fulfill({
        json: {
          standings: [...gauntlet, ...vanguard],
          stage_standings: [...gauntlet, ...vanguard],
          stage_feed_complete: true,
        },
      });
    }
    return route.fulfill({
      json: {
        tournaments: [
          { id, name: "Skyesports Championship 2026", status: "live" },
        ],
      },
    });
  });
  await page.goto("/tournaments/" + id);
  await expect(
    page
      .getByRole("tabpanel", { name: "The Gauntlet" })
      .getByText("Gauntlet Test 1", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(/Between stages · Next: The Vanguard/),
  ).toBeVisible();
  await expect(page.getByText(/Verified Gauntlet advancement/)).toBeVisible();
  const gauntletTime = page.getByText(
    /The Gauntlet · 24 scored matches · Last score published/,
  );
  await expect(gauntletTime).toBeVisible();
  const gauntletText = await gauntletTime.innerText();
  await expect(
    page.getByText(
      /The Vanguard: Gauntlet Test 13, Gauntlet Test 14, Gauntlet Test 15, Gauntlet Test 16/,
    ),
  ).toBeVisible();
  const exportButton = page.getByRole("button", { name: "Export Story" });
  await exportButton.click();
  const dialog = page.getByRole("dialog", { name: "Story export" });
  const poster = dialog.locator(".story-poster");
  await expect(
    dialog.getByLabel("Standings up to").locator("option:checked"),
  ).toHaveText("The Gauntlet");
  await expect(
    poster.getByText("Gauntlet Test 1", { exact: true }),
  ).toBeVisible();
  await expect(
    poster.getByText("Vanguard Test 1", { exact: true }),
  ).toHaveCount(0);
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "The Vanguard" }).click();
  await expect(
    page.getByRole("tabpanel").getByText("Vanguard Test 1", { exact: true }),
  ).toBeVisible();
  const vanguardTime = page.getByText(
    /The Vanguard · 1 scored match · Last score published/,
  );
  await expect(vanguardTime).toBeVisible();
  expect(await vanguardTime.innerText()).not.toBe(
    gauntletText.replace(
      "The Gauntlet · 24 scored matches",
      "The Vanguard · 1 scored match",
    ),
  );
  await exportButton.click();
  await expect(
    dialog.getByLabel("Standings up to").locator("option:checked"),
  ).toHaveText("The Vanguard");
  await expect(
    poster.getByText("Vanguard Test 1", { exact: true }),
  ).toBeVisible();
  await expect(
    poster.getByText("Gauntlet Test 1", { exact: true }),
  ).toHaveCount(0);
  await expect(poster.locator(".poster-meta")).toContainText("1 match played");
  await expect(
    poster.getByText(/Qualification zones · provisional/),
  ).toBeVisible();
  await page.keyboard.press("Escape");
  await page.getByRole("tab", { name: "The Conquest" }).click();
  await expect(exportButton).toBeDisabled();
  await expect(
    page.getByText(/No published standings to export for The Conquest/),
  ).toBeVisible();
});

test("cold standby recovers on explicit standings retry even for completed events", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = "skyesports-championship-2026";
  let available = false;
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => {
    if (new URL(r.request().url()).pathname.endsWith("/standings")) {
      if (!available) return r.abort("internetdisconnected");
      const row = {
        rank: 1,
        team_name: "Verified Recovery Team",
        matches_played: 24,
        total_points: 206,
        stage_id: "gauntlet",
        stage_name: "The Gauntlet",
      };
      return r.fulfill({
        json: { standings: [row], stage_standings: [row] },
      });
    }
    return r.fulfill({
      json: {
        tournaments: [
          { id, name: "Skyesports Championship 2026", status: "completed" },
        ],
      },
    });
  });
  await page.setViewportSize({ width: 320, height: 680 });
  await page.goto("/tournaments/" + id + "#results");
  const retry = page.getByRole("button", { name: "Retry standings" });
  await expect(retry).toBeVisible({ timeout: 25000 });
  expect((await retry.boundingBox())?.height).toBeGreaterThanOrEqual(44);
  available = true;
  await retry.click();
  await expect(
    page
      .getByRole("tabpanel", { name: "The Gauntlet" })
      .getByText("Verified Recovery Team"),
  ).toBeVisible({ timeout: 25000 });
  await expect(retry).toHaveCount(0);
});

test("warm standings retain the previous verified snapshot and recover on reconnect", async ({
  page,
}) => {
  test.setTimeout(120_000);
  const id = "skyesports-championship-2026";
  let networkUp = true;
  let points = 206;
  let calls = 0;
  await page.route("https://**/*", (r) => r.abort());
  await page.route("**/api/**", (r) => {
    if (new URL(r.request().url()).pathname.endsWith("/standings")) {
      calls++;
      if (!networkUp) return r.abort("internetdisconnected");
      const row = {
        rank: 1,
        team_name: "Verified Recovery Team",
        matches_played: 24,
        total_points: points,
        stage_id: "gauntlet",
        stage_name: "The Gauntlet",
      };
      return r.fulfill({
        json: { standings: [row], stage_standings: [row] },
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
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tournaments/" + id + "#results");
  const panel = page.getByRole("tabpanel", { name: "The Gauntlet" });
  await expect(panel.getByText("206", { exact: true })).toBeVisible();
  networkUp = false;
  await page.evaluate(() =>
    document.dispatchEvent(new Event("visibilitychange")),
  );
  await expect(
    page.getByRole("button", { name: "Retry standings" }),
  ).toBeVisible();
  await expect(panel.getByText("206", { exact: true })).toBeVisible();
  const previousCalls = calls;
  networkUp = true;
  points = 210;
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(panel.getByText("210", { exact: true })).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Retry standings" }),
  ).toHaveCount(0);
  expect(calls).toBe(previousCalls + 1);
});
