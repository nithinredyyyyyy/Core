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
  await page.clock.setFixedTime(new Date("2026-12-30T07:00:00Z"));
  await page.goto("/");
  const live = page.getByRole("link", { name: "Live Standings", exact: true });
  await expect(live).toBeVisible({ timeout: 20_000 });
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
  ).toBeVisible({ timeout: 25000 });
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

test("Home displays unverified saved status during an API outage and retries", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date("2026-12-30T07:00:00Z"));
  let available = false;
  await page.route("**/api/tournaments?**", (route) =>
    available
      ? route.fulfill({ json: fixture })
      : route.fulfill({ status: 500, json: { error: "Database unavailable" } }),
  );
  await page.goto("/");
  await expect(
    page.getByText("Live status unavailable", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText(
      "Live data is temporarily unavailable. Showing saved information.",
    ),
  ).toBeVisible();
  await expect(
    page
      .getByRole("region", { name: /Featured tournament/ })
      .getByText("STATUS UNVERIFIED", { exact: true }),
  ).toBeVisible();
  await expect(page.getByText("No live events", { exact: true })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", { name: "Live Standings", exact: true }),
  ).toHaveCount(0);
  available = true;
  await page.getByRole("button", { name: "Retry", exact: true }).click();
  await expect(
    page.getByRole("link", { name: "Live Standings", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Live status unavailable", { exact: true }),
  ).toHaveCount(0);
});

test("Privacy Policy is reachable through mobile navigation and profile", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.goto("/");
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("button", { name: "More" })
    .click();
  await page
    .getByRole("navigation", { name: "Mobile navigation" })
    .getByRole("link", { name: "Privacy Policy" })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page.getByRole("heading", { name: "Privacy Policy", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "Deleting local information" }),
  ).toBeVisible();
  await expect(
    page.getByRole("link", { name: "coreesports@zohomail.in", exact: true }),
  ).toHaveAttribute("href", "mailto:coreesports@zohomail.in");
  await page
    .getByRole("region", { name: "Privacy policy" })
    .getByRole("link", { name: "My profile" })
    .click();
  await expect(page).toHaveURL(/\/profile$/);
  await expect(
    page.getByRole("link", { name: "Privacy Policy", exact: true }).first(),
  ).toBeVisible();
});

test("iOS native text inputs stay at least 16px without removing user zoom", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.evaluate(() => {
    document.documentElement.dataset.nativePlatform = "ios";
  });
  const headerSearch = page.getByRole("textbox", {
    name: "Search CORE ESPORTS",
  });
  await expect(headerSearch).toBeVisible();
  expect(
    await headerSearch.evaluate((element) =>
      parseFloat(getComputedStyle(element).fontSize),
    ),
  ).toBeGreaterThanOrEqual(16);
  await page.goto("/search");
  await page.evaluate(() => {
    document.documentElement.dataset.nativePlatform = "ios";
  });
  const search = page.getByRole("textbox", {
    name: "Search tournaments, teams, players, and news",
  });
  await expect(search).toBeVisible();
  expect(
    await search.evaluate((element) =>
      parseFloat(getComputedStyle(element).fontSize),
    ),
  ).toBeGreaterThanOrEqual(16);
  await search.fill("PMGC");
  await expect(search).toHaveValue("PMGC");
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth - window.innerWidth,
    ),
  ).toBeLessThanOrEqual(1);
  const viewport = await page
    .locator('meta[name="viewport"]')
    .getAttribute("content");
  expect(viewport).not.toMatch(/user-scalable=no|maximum-scale=1(?:[, ]|$)/);
});

test("iOS system appearance changes preserve readable dashboard and web colors", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await page.emulateMedia({ colorScheme: "dark" });
  const body = page.locator("body");
  const lightBackground = await body.evaluate(
    (el) => getComputedStyle(el).backgroundColor,
  );
  await page.evaluate(() => {
    document.documentElement.dataset.nativePlatform = "ios";
  });
  await expect(body).toHaveCSS("background-color", "rgb(16, 23, 34)");
  await expect(
    page.getByRole("heading", { name: "CORE ESPORTS", exact: true }),
  ).toHaveCSS("color", "rgb(232, 237, 244)");
  await expect(page.locator(".featured-tournament-heading h2")).toHaveCSS(
    "color",
    "rgb(232, 237, 244)",
  );
  await expect(page.locator(".mobile-brand .core-brand-dark")).toBeVisible();
  await expect(page.locator(".mobile-brand .core-brand-light")).toBeHidden();
  await expect(page.locator(".hero-brand .core-brand-dark")).toBeVisible();
  await expect(page.locator(".mobile-nav")).toHaveCSS(
    "background-color",
    "rgb(23, 32, 44)",
  );
  await page.emulateMedia({ colorScheme: "light" });
  await expect(body).toHaveCSS("background-color", lightBackground);
  await expect(page.locator(".mobile-brand .core-brand-light")).toBeVisible();
  await expect(page.locator(".mobile-brand .core-brand-dark")).toBeHidden();
});

test("iOS enlarged page keeps mobile navigation and privacy accessible", async ({
  page,
}) => {
  for (const width of [375, 430]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await page.evaluate(() => {
      const root = document.documentElement;
      root.dataset.nativePlatform = "ios";
      root.setAttribute("data-ios-large-text", "");
      // Match the native Dynamic Type bridge without scaling the viewport.
      root.style.setProperty("--ios-text-scale", "2");
    });
    const nav = page.getByRole("navigation", { name: "Mobile navigation" });
    await expect(nav).toHaveCSS("display", "grid");
    await expect(nav.getByRole("link", { name: "Home" })).toHaveCSS(
      "font-size",
      "22px",
    );
    const bounds = await nav.boundingBox();
    expect(bounds?.x).toBeGreaterThanOrEqual(0);
    expect((bounds?.x ?? 0) + (bounds?.width ?? 0)).toBeLessThanOrEqual(
      width + 1,
    );
    expect((bounds?.y ?? 0) + (bounds?.height ?? 0)).toBeLessThanOrEqual(901);
    const heading = page.locator(".featured-tournament-heading");
    const headingBounds = await heading.boundingBox();
    expect(
      (headingBounds?.x ?? 0) + (headingBounds?.width ?? 0),
    ).toBeLessThanOrEqual(width + 1);
    await nav.getByRole("button", { name: "More" }).click();
    await nav.getByRole("link", { name: "Privacy Policy" }).click();
    await expect(page).toHaveURL(/\/privacy$/);
    await expect(
      page.getByRole("heading", { name: "Privacy Policy", exact: true }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth - window.innerWidth,
      ),
    ).toBeLessThanOrEqual(1);
  }
});

test("iOS dark tournament cards retain readable title and metadata", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/tournaments");
  await page.evaluate(() => {
    document.documentElement.dataset.nativePlatform = "ios";
  });
  await page.emulateMedia({ colorScheme: "dark" });
  const card = page.locator(".tournament-card").first();
  await expect(card.locator(".tournament-title")).toHaveCSS(
    "color",
    "rgb(232, 237, 244)",
  );
  await expect(card.locator(".meta-line").first()).toHaveCSS(
    "color",
    "rgb(170, 180, 195)",
  );
  await page.emulateMedia({ colorScheme: "light" });
  await expect(card.locator(".tournament-title")).not.toHaveCSS(
    "color",
    "rgb(232, 237, 244)",
  );
});

test("iOS maximum text keeps both poster previews scrollable and full size artwork untouched", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.route("**/api/**", (route) => route.abort());
  await page.goto("/tournaments/pmwc-2026");
  await page.evaluate(() => {
    document.documentElement.dataset.nativePlatform = "ios";
    document.documentElement.setAttribute("data-ios-large-text", "");
    document.documentElement.style.setProperty("--ios-text-scale", "2");
  });
  await page.emulateMedia({ colorScheme: "dark" });
  await page.getByRole("button", { name: "Export Story" }).click();
  const dialog = page.getByRole("dialog", { name: "Story export" });
  const preview = dialog.locator(".story-preview-wrap");
  const card = dialog.locator(".story-poster");
  await expect(dialog).toBeVisible();
  await expect(
    dialog.getByRole("button", { name: "4:5", exact: true }),
  ).toHaveCSS("color", "rgb(232, 237, 244)");
  for (const [layout, height] of [
    ["9:16", 1920],
    ["4:5", 1350],
  ] as const) {
    await dialog.getByRole("button", { name: layout, exact: true }).click();
    await preview.scrollIntoViewIfNeeded();
    const box = await preview.boundingBox();
    expect(box?.height).toBeGreaterThanOrEqual(260);
    const geometry = await card.evaluate((el) => ({
      width: (el as HTMLElement).offsetWidth,
      height: (el as HTMLElement).offsetHeight,
      rendered: el.getBoundingClientRect().width,
    }));
    expect(geometry).toMatchObject({ width: 1080, height });
    expect(geometry.rendered).toBeGreaterThan(100);
  }
  await dialog.getByRole("button", { name: "Close", exact: true }).click();
  await expect(dialog).toHaveCount(0);
});

test("match center filters confirmed live events without crowding narrow screen", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date("2026-12-30T07:00:00Z"));
  await page.goto("/");
  const center = page.getByRole("region", { name: "Match center" });
  await expect(center).toBeVisible();
  const live = center.getByRole("button", { name: "Live", exact: true });
  await live.click();
  await expect(live).toHaveAttribute("aria-pressed", "true");
  await expect(
    center.getByRole("link", { name: /Skyesports Championship 2026/ }),
  ).toBeVisible();
  await expect(center.getByText("Live event", { exact: true })).toBeVisible();
  await expect(
    center.getByRole("link", { name: /Skyesports Championship 2026/ }),
  ).toHaveAttribute("href", /#results$/);
  await page.setViewportSize({ width: 320, height: 720 });
  expect(
    await center.evaluate((el) => el.scrollWidth - el.clientWidth),
  ).toBeLessThanOrEqual(1);
  await center.getByRole("button", { name: "Upcoming", exact: true }).click();
  await expect(
    center.getByRole("button", { name: "Upcoming", exact: true }),
  ).toHaveAttribute("aria-pressed", "true");
});

test("followed event updates appear in app without device notifications", async ({
  page,
}) => {
  await page.addInitScript((eventId) => {
    localStorage.setItem("core-favorites", JSON.stringify([eventId]));
    localStorage.setItem(
      "core-viewer-preferences",
      JSON.stringify({ tournamentAlerts: true }),
    );
    localStorage.setItem(
      "core-viewer-alert-snapshot",
      JSON.stringify({
        teams: {},
        tournaments: { [eventId]: "Upcoming" },
        history: [],
      }),
    );
  }, id);
  await page.goto("/profile");
  await expect(
    page
      .getByRole("list", { name: "Recent followed updates" })
      .getByText("Skyesports Championship 2026: Live now", { exact: true }),
  ).toBeVisible({ timeout: 25000 });
  await expect(
    page.getByText(/Background push alerts are not enabled/),
  ).toBeVisible();
});

test("Match center refresh shows the checked time and recovers from an outage", async ({
  page,
}) => {
  let available = true;
  let requests = 0;
  await page.route("**/api/tournaments?**", (route) => {
    requests++;
    return available
      ? route.fulfill({ json: fixture })
      : route.fulfill({ status: 503, json: { error: "Unavailable" } });
  });
  await page.goto("/");
  const center = page.getByRole("region", { name: "Match center" });
  const refresh = center.getByRole("button", { name: "Refresh event status" });
  await expect(center.getByText(/Last checked .* IST/)).toBeVisible({
    timeout: 25_000,
  });
  const initial = requests;
  available = false;
  await refresh.click();
  await expect(center.getByText(/Live status unavailable/)).toBeVisible({
    timeout: 25_000,
  });
  await expect(center.getByText(/Last checked .* IST/)).toBeVisible();
  expect(requests).toBe(initial + 1);
  available = true;
  await refresh.click();
  await expect(center.getByText(/Live status unavailable/)).toHaveCount(0, {
    timeout: 25_000,
  });
  await expect(center.getByText(/Last checked .* IST/)).toBeVisible();
  expect(requests).toBe(initial + 2);
});

test("home uses upcoming stage rather than misleading live badge on a rest day", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.clock.setFixedTime(new Date("2026-12-31T07:00:00Z"));
  await page.goto("/");
  const feature = page.getByRole("region", { name: /Featured tournament/ });
  await expect(
    feature.getByText("BETWEEN STAGES", { exact: true }),
  ).toBeVisible({ timeout: 60_000 });
  await expect(feature.locator(".live-indicator")).toHaveClass(/upcoming/);
  await expect(feature.locator(".live-indicator")).toHaveCSS(
    "color",
    "rgb(118, 84, 24)",
  );
  await expect(
    feature.getByText("The Vanguard", { exact: true }),
  ).toBeVisible();
  await expect(feature.getByText(/Next scheduled stage/)).toBeVisible();
  for (const link of await page
    .getByRole("navigation", { name: "Footer navigation" })
    .getByRole("link")
    .all()) {
    const box = await link.boundingBox();
    expect(box?.width).toBeGreaterThanOrEqual(44);
    expect(box?.height).toBeGreaterThanOrEqual(44);
  }
  await expect(
    feature.getByRole("link", { name: "View Standings", exact: true }),
  ).toHaveAttribute("href", /#results$/);
  await expect(feature.getByText("LIVE NOW", { exact: true })).toHaveCount(0);
  const center = page.getByRole("region", { name: "Match center" });
  await center.getByRole("button", { name: "Live", exact: true }).click();
  await expect(center.getByText("No live events are listed.")).toBeVisible();
});

test("mobile results actions and export preview remain accessible at narrow widths", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await page.route("**/api/**", (route) => route.abort());
  for (const width of [320, 390]) {
    await page.setViewportSize({ width, height: 844 });
    await page.goto("/tournaments/pmwc-2026#results");
    const results = page.locator("#results");
    const exportButton = results.getByRole("button", { name: "Export Story" });
    const analytics = results.getByRole("link", { name: "Analytics" });
    await expect(exportButton).toBeVisible();
    for (const button of [exportButton, analytics]) {
      const box = await button.boundingBox();
      expect(box?.height).toBeGreaterThanOrEqual(44);
      expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(width + 1);
    }
    await exportButton.click();
    const dialog = page.getByRole("dialog", { name: "Story export" });
    await expect(dialog).toBeVisible();
    await expect(dialog.locator("#story-stage option").first()).toHaveText(
      "Group Stage · Group A",
    );
    for (const [layout, height] of [
      ["9:16", 1920],
      ["4:5", 1350],
    ] as const) {
      await dialog.getByRole("button", { name: layout, exact: true }).click();
      const poster = dialog.locator(".story-poster");
      await expect
        .poll(() => poster.evaluate((el) => el.getBoundingClientRect().width))
        .toBeGreaterThan(160);
      const dimensions = await poster.evaluate((el) => ({
        width: (el as HTMLElement).offsetWidth,
        height: (el as HTMLElement).offsetHeight,
      }));
      expect(dimensions).toEqual({ width: 1080, height });
    }
    await expect(
      dialog.getByRole("button", { name: "Download", exact: true }),
    ).toBeVisible();
    await dialog.getByRole("button", { name: "Close", exact: true }).click();
  }
});
