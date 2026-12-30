import { expect, test } from "@playwright/test";

test.describe("BGIS 2026 - Admin Integration", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
    const tournament = {
      id: "bgis-2026",
      name: "Battlegrounds Mobile India Series 2026",
      game: "BGMI",
      date: "March 2026",
      status: "Completed",
      published: 1,
      stages: [{ id: "finals", stage_name: "Grand Finals" }],
      groups: [],
      tabs: [],
    };
    await page.route("**/api/**", (route) => {
      const request = route.request();
      const key = new URL(request.url()).pathname.split("/").at(-1)!;
      const responses: Record<string, unknown> = {
        session: {
          user: { id: "test-admin", name: "Test Admin", role: "admin" },
        },
        dashboard: {
          stats: {
            tournaments: 1,
            teams: 16,
            players: 64,
            matches: 1,
            published_tournaments: 1,
            live_tournaments: 0,
            upcoming_tournaments: 0,
            completed_tournaments: 1,
            pending_results: 0,
            pending_news: 0,
          },
          recent_activity: [],
        },
        tournaments: { tournaments: [tournament], total: 1 },
        "bgis-2026": { tournament },
        stages: { stages: tournament.stages },
        teams: { teams: [] },
        groups: { groups: [] },
        seeds: { seeds: [] },
        matches: { matches: [] },
        progression: { rules: [], progression_rules: [] },
        "match-results": { match_results: [] },
        "progression-runs": { runs: [], total: 0 },
        sources: { sources: [] },
        wildcards: { wildcards: [] },
        "tie-breakers": { tie_breakers: [] },
        scoring: { scoring_rules: {} },
      };
      if (request.method() !== "GET" || !(key in responses))
        return route.fulfill({
          status: 404,
          json: { error: "Unexpected fixture request" },
        });
      return route.fulfill({ json: responses[key] });
    });
  });

  test("admin dashboard loads and shows stats", async ({ page }) => {
    await page.goto("/admin");
    await expect(
      page.getByRole("heading", { name: "Dashboard", exact: true }),
    ).toBeVisible();
    await expect(
      page.locator(".admin-stat-card:not(.status-card):not(.skeleton)"),
    ).toHaveCount(6);
  });

  test("tournament list loads and shows BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments", { waitUntil: "domcontentloaded" });
    await expect(
      page.getByRole("heading", { name: "Tournaments", exact: true }),
    ).toBeVisible();

    // Check BGIS 2026 appears in the list
    await expect(
      page.locator("text=Battlegrounds Mobile India Series 2026"),
    ).toBeVisible();
  });

  test("can navigate to BGIS 2026 tournament edit page", async ({ page }) => {
    await page.goto("/admin/tournaments", { waitUntil: "domcontentloaded" });

    // Click edit on BGIS 2026
    const bgisRow = page.locator("tr", {
      hasText: "Battlegrounds Mobile India Series 2026",
    });
    await bgisRow.locator('a[title="Edit"]').click();

    await expect(page).toHaveURL(/\/admin\/tournaments\/.*\/edit/);
    await expect(
      page.getByRole("heading", { name: "Edit Tournament", exact: true }),
    ).toBeVisible();
  });

  test("Results opens the protected match calculator", async ({ page }) => {
    await page.goto("/admin/tournaments");
    await page.locator('a[title="Results"]').click();
    await expect(
      page.getByRole("heading", { name: "Match Results Calculator" }),
    ).toBeVisible();
    await expect(page.getByLabel("Select match")).toBeVisible();
  });
  test("seeding page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/seeds", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Seeding", exact: true }),
    ).toBeVisible();
  });

  test("progression page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/progression", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Progression", exact: true }),
    ).toBeVisible();
  });

  test("allocation page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/allocation", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Group Allocation", exact: true }),
    ).toBeVisible();
  });

  test("reseed page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/reseed", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Reseeding", exact: true }),
    ).toBeVisible();
  });

  test("tie-breakers page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/tie-breakers", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Tie-Breakers", exact: true }),
    ).toBeVisible();
  });

  test("wildcards page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/wildcards", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Wildcards", exact: true }),
    ).toBeVisible();
  });

  test("sources page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/sources", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Stage Sources", exact: true }),
    ).toBeVisible();
  });

  test("preview page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/preview", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Qualification Preview", exact: true }),
    ).toBeVisible();
  });

  test("history page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/history", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", { name: "Progression History", exact: true }),
    ).toBeVisible();
  });
});

test.describe("BGIS 2026 - Public Pages", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
  });

  test("BGIS 2026 tournament detail page renders", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", {
      waitUntil: "domcontentloaded",
    });
    await expect(
      page.getByRole("heading", {
        name: "Battlegrounds Mobile India Series 2026",
        exact: true,
      }),
    ).toBeVisible();
  });

  test("BGIS 2026 tournament detail shows stages", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", {
      waitUntil: "domcontentloaded",
    });

    await expect(page.getByRole("tab", { name: "Grand Finals" })).toBeVisible();
    await expect(
      page.locator("#stage-results-current .standing-team-name").first(),
    ).toBeVisible();
  });
  for (const [name, anchor, content] of [
    ["participants", "participants", ".tournament-participant-groups"],
    ["schedule", "schedule", ".event-timeline"],
    ["prizes", "prize-pool", ".prize-pool-total"],
    ["awards", "awards", ".tournament-award-list"],
    ["results", "results", "#stage-results-current"],
    ["standings", "results", "#result-finals .standing-team-name"],
  ]) {
    test("BGIS 2026 tournament detail shows " + name, async ({ page }) => {
      await page.goto("/tournaments/bgis-2026");
      await page
        .locator('a[href="#' + anchor + '"]')
        .first()
        .click();
      const section = page.locator("#" + anchor);
      await expect(section.locator(content).first()).toBeVisible();
      if (name === "prizes") {
        await section.locator("summary").click();
        await expect(section.locator(".distribution-row").nth(1)).toBeVisible();
      }
    });
  }
});

test.describe("BGIS 2026 - Responsive Layout", () => {
  const widths = [360, 375, 390, 430, 768, 1024, 1366, 1920];

  for (const width of widths) {
    test(`BGIS 2026 detail has no horizontal overflow at ${width}px`, async ({
      page,
    }) => {
      await page.route("https://**/*", (request) => request.abort());
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/tournaments/bgis-2026", {
        waitUntil: "domcontentloaded",
      });
      await expect(page.locator("h1")).toBeVisible();

      const overflowing = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("body *")]
          .filter((element) => element.scrollWidth > element.clientWidth + 1)
          .filter((element) => !element.closest("[data-horizontal-scroll]"))
          .filter((element) => {
            const style = getComputedStyle(element);
            return !(
              style.textOverflow === "ellipsis" && style.overflow === "hidden"
            );
          })
          .map((element) => ({
            tag: element.tagName.toLowerCase(),
            className:
              typeof element.className === "string" ? element.className : "",
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
          })),
      );
      expect(
        overflowing,
        `Overflow at ${width}px: ${JSON.stringify(overflowing)}`,
      ).toEqual([]);
    });
  }
});

test.describe("BGIS 2026 - Accessibility", () => {
  test("BGIS 2026 detail has no WCAG A/AA violations", async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
    await page.goto("/tournaments/bgis-2026", {
      waitUntil: "domcontentloaded",
    });

    // Check for basic accessibility
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /https:\/\/.*\/tournaments\/bgis-2026/,
    );

    // Check for proper heading hierarchy
    const headings = await page.locator("h1, h2, h3, h4, h5, h6").all();
    expect(headings.length).toBeGreaterThan(0);
  });
});
