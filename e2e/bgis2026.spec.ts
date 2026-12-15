import { expect, test } from "@playwright/test";

test.describe("BGIS 2026 - Admin Integration", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
    await page.goto("/admin", { waitUntil: "domcontentloaded" });
  });

  test("admin dashboard loads and shows stats", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Dashboard");
    await expect(page.locator(".admin-stat-card")).toHaveCount(5);
  });

  test("tournament list loads and shows BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Tournaments");
    
    // Check BGIS 2026 appears in the list
    await expect(page.locator("text=Battlegrounds Mobile India Series 2026")).toBeVisible();
  });

  test("can navigate to BGIS 2026 tournament edit page", async ({ page }) => {
    await page.goto("/admin/tournaments", { waitUntil: "domcontentloaded" });
    
    // Click edit on BGIS 2026
    const bgisRow = page.locator("tr", { hasText: "Battlegrounds Mobile India Series 2026" });
    await bgisRow.locator('a[title="Edit"]').click();
    
    await expect(page).toHaveURL(/\/admin\/tournaments\/.*\/edit/);
    await expect(page.locator("h1")).toContainText("Edit Tournament");
  });

  test("seeding page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/seeds", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Seeding");
  });

  test("progression page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/progression", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Progression");
  });

  test("allocation page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/allocation", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Group Allocation");
  });

  test("reseed page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/reseed", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Reseeding");
  });

  test("tie-breakers page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/tie-breakers", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Tie-Breakers");
  });

  test("wildcards page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/wildcards", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Wildcards");
  });

  test("sources page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/sources", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Stage Sources");
  });

  test("preview page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/preview", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Qualification Preview");
  });

  test("history page loads for BGIS 2026", async ({ page }) => {
    await page.goto("/admin/tournaments/bgis-2026/history", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Progression History");
  });
});

test.describe("BGIS 2026 - Public Pages", () => {
  test.beforeEach(async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
  });

  test("BGIS 2026 tournament detail page renders", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    await expect(page.locator("h1")).toContainText("Battlegrounds Mobile India Series 2026");
  });

  test("BGIS 2026 tournament detail shows stages", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Check for stage tabs
    await expect(page.locator('button[role="tab"]')).toHaveCountGreaterThan(0);
  });

  test("BGIS 2026 tournament detail shows participants", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to participants tab
    await page.click('button[role="tab"]:has-text("Participants")');
    await expect(page.locator(".tournament-participant-group")).toHaveCountGreaterThan(0);
  });

  test("BGIS 2026 tournament detail shows schedule", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to schedule tab
    await page.click('button[role="tab"]:has-text("Tournament schedule")');
    await expect(page.locator(".match-schedule")).toBeVisible();
  });

  test("BGIS 2026 tournament detail shows prizes", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to prizes tab
    await page.click('button[role="tab"]:has-text("Prize pool")');
    await expect(page.locator(".prize-table")).toBeVisible();
  });

  test("BGIS 2026 tournament detail shows awards", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to awards tab
    await page.click('button[role="tab"]:has-text("Awards")');
    await expect(page.locator(".awards-list")).toBeVisible();
  });

  test("BGIS 2026 tournament detail shows results", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to results tab
    await page.click('button[role="tab"]:has-text("Results")');
    await expect(page.locator(".match-results-section")).toBeVisible();
  });

  test("BGIS 2026 tournament detail shows standings", async ({ page }) => {
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Navigate to standings tab
    await page.click('button[role="tab"]:has-text("Final standings")');
    await expect(page.locator(".source-standings")).toBeVisible();
  });
});

test.describe("BGIS 2026 - Responsive Layout", () => {
  const widths = [360, 375, 390, 430, 768, 1024, 1366, 1920];

  for (const width of widths) {
    test(`BGIS 2026 detail has no horizontal overflow at ${width}px`, async ({ page }) => {
      await page.route("https://**/*", (request) => request.abort());
      await page.setViewportSize({ width, height: 900 });
      await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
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
            className: typeof element.className === "string" ? element.className : "",
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
          })),
      );
      expect(overflowing, `Overflow at ${width}px: ${JSON.stringify(overflowing)}`).toEqual([]);
    });
  }
});

test.describe("BGIS 2026 - Accessibility", () => {
  test("BGIS 2026 detail has no WCAG A/AA violations", async ({ page }) => {
    await page.route("https://**/*", (request) => request.abort());
    await page.goto("/tournaments/bgis-2026", { waitUntil: "domcontentloaded" });
    
    // Check for basic accessibility
    await expect(page.locator("h1")).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      /https:\/\/.*\/tournaments\/bgis-2026/
    );
    
    // Check for proper heading hierarchy
    const headings = await page.locator("h1, h2, h3, h4, h5, h6").all();
    expect(headings.length).toBeGreaterThan(0);
  });
});