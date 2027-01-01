import { expect, test } from "@playwright/test";

const widths = [320, 360, 375, 390, 430, 768, 1024, 1366, 1920];
const routes = ["/", "/tournaments/cegc-2026", "/rankings"];

test("BGIS detail fits at tablet width", async ({ page }) => {
  await page.route("https://**/*", (request) => request.abort());
  await page.setViewportSize({ width: 768, height: 900 });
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
        tag: element.tagName,
        parent: element.parentElement?.outerHTML.slice(0, 600),
        html: element.outerHTML.slice(0, 400),
        clientWidth: element.clientWidth,
        scrollWidth: element.scrollWidth,
      })),
  );
  expect(overflowing, JSON.stringify(overflowing)).toEqual([]);
});

for (const width of widths) {
  for (const route of routes) {
    test(`${route} has no unintended inner overflow at ${width}px`, async ({
      page,
    }) => {
      await page.route("https://**/*", (request) => request.abort());
      await page.setViewportSize({ width, height: 900 });
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1")).toBeVisible();
      const overflowing = await page.evaluate(() =>
        [...document.querySelectorAll<HTMLElement>("body *")]
          .filter((element) => element.scrollWidth > element.clientWidth + 1)
          .filter((element) => !element.closest("[data-horizontal-scroll]"))
          .filter((element) => {
            const style = getComputedStyle(element);
            const visuallyHiddenHeader =
              element.tagName === "THEAD" &&
              style.position === "absolute" &&
              style.clipPath !== "none";
            const intentionalEllipsis =
              style.textOverflow === "ellipsis" && style.overflow === "hidden";
            return !visuallyHiddenHeader && !intentionalEllipsis;
          })
          .map((element) => ({
            tag: element.tagName.toLowerCase(),
            className:
              typeof element.className === "string" ? element.className : "",
            clientWidth: element.clientWidth,
            scrollWidth: element.scrollWidth,
          })),
      );
      expect(overflowing, JSON.stringify(overflowing)).toEqual([]);
    });
  }
}

test("PMGC 2023 detail renders without React key warnings", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("https://**/*", (request) => request.abort());
  test.setTimeout(180_000);
  await page.route("https://**/*", (request) => request.abort());
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (
      ["warning", "error"].includes(message.type()) &&
      /unique "key" prop|same key/i.test(message.text())
    ) {
      warnings.push(message.text());
    }
  });
  await page.goto("/tournaments/pmgc-2023", { waitUntil: "domcontentloaded" });
  await expect(
    page.getByRole("heading", { name: "PUBG Mobile Global Championship 2023" }),
  ).toBeVisible();
  await expect.poll(() => warnings).toEqual([]);
});

test("every tournament detail route renders without React key warnings", async ({
  page,
}) => {
  test.setTimeout(180_000);
  await page.route("https://**/*", (request) => request.abort());
  const warnings: string[] = [];
  page.on("console", (message) => {
    if (
      ["warning", "error"].includes(message.type()) &&
      /unique "key" prop|same key/i.test(message.text())
    ) {
      warnings.push(message.text());
    }
  });
  await page.goto("/tournaments", { waitUntil: "domcontentloaded" });
  const links = await page
    .locator(".tournament-card .tournament-title")
    .evaluateAll((anchors) =>
      anchors
        .map((anchor) => (anchor as HTMLAnchorElement).getAttribute("href"))
        .filter((href): href is string => Boolean(href)),
    );
  for (const route of links) {
    await page.goto(route, { waitUntil: "domcontentloaded", timeout: 15000 });
    await expect(page.locator("h1")).toBeVisible({ timeout: 10000 });
    expect(warnings, `React key warning on ${route}`).toEqual([]);
  }
});

test("mobile navigation exposes More and follows a screen destination", async ({
  page,
}) => {
  await page.route("https://**/*", (request) => request.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  const mobileNavigation = page.getByRole("navigation", {
    name: "Mobile navigation",
  });
  await expect(mobileNavigation).toBeVisible();
  await mobileNavigation.getByRole("button", { name: "More" }).click();
  await expect(page.locator("#mobile-more-menu")).toBeVisible();
  await page
    .locator("#mobile-more-menu")
    .getByRole("link", { name: "Pick'ems" })
    .click();
  await expect(
    page.getByRole("heading", { name: "Pick'ems", exact: true }),
  ).toBeVisible();
});

test("search page uses its main search field without the header duplicate", async ({
  page,
}) => {
  await page.route("https://**/*", (request) => request.abort());
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/search", { waitUntil: "domcontentloaded" });
  await expect(page.locator(".global-search")).toHaveCount(0);
  await expect(page.locator("#search-page-input")).toBeFocused();
  expect(
    await page
      .locator(".search-hero")
      .evaluate((el) => el.scrollWidth <= el.clientWidth + 1),
  ).toBe(true);
});

for (const width of [320, 390]) {
  for (const route of [
    "/",
    "/search",
    "/teams",
    "/rankings",
    "/points",
    "/calendar",
  ]) {
    test(`core mobile pages stay within narrow viewports: ${route} at ${width}px`, async ({
      page,
    }) => {
      await page.route("https://**/*", (request) => request.abort());
      await page.setViewportSize({ width, height: 844 });
      await page.goto(route, { waitUntil: "domcontentloaded" });
      await expect(page.locator("h1").first()).toBeVisible();
      if (route === "/") {
        await expect(
          page.locator(".featured-tournament-content"),
        ).toBeVisible();
        await expect(
          page.locator(".kpi-scroll-container .hero-stat-item"),
        ).toHaveCount(4);
        const heroLayout = await page.evaluate(() => {
          const content = document.querySelector(
            ".featured-tournament .featured-tournament-content",
          );
          const date = document.querySelector(
            ".featured-tournament .featured-tournament-heading p",
          );
          const kpis = document.querySelector(
            ".dashboard-page .kpi-scroll-container",
          );
          if (!content || !date || !kpis) return null;
          return {
            contentWidth: content.getBoundingClientRect().width,
            contentColumns: getComputedStyle(content).gridTemplateColumns,
            contentDisplay: getComputedStyle(content).display,
            kpiOverflow: kpis.scrollWidth > kpis.clientWidth + 1,
            kpiColumns: getComputedStyle(kpis).gridTemplateColumns,
            dateClipped:
              date.scrollHeight > date.clientHeight + 1 ||
              getComputedStyle(date).whiteSpace === "nowrap",
          };
        });
        if (heroLayout) {
          expect(heroLayout.dateClipped).toBe(false);
          expect(heroLayout.contentDisplay).toBe("grid");
          expect(heroLayout.contentWidth).toBeLessThanOrEqual(width);
          expect(heroLayout.contentColumns.trim().split(/\s+/)).toHaveLength(1);
          expect(heroLayout.kpiOverflow).toBe(false);
          expect(heroLayout.kpiColumns.trim().split(/\s+/)).toHaveLength(2);
        }
        const topTeamsCard = page.locator(".home-team-card-modern").first();
        await expect(topTeamsCard).toBeVisible();
        await expect(topTeamsCard).toHaveCSS("display", "grid");
      }
      if (route === "/rankings") {
        await expect(page.locator(".kie-team-table")).toBeVisible();
        await expect(
          page.locator('.ranking-range-tabs[aria-label="Filter by region"]'),
        ).toHaveCount(0);
        const tableFitsViewport = await page.evaluate(() => {
          const scroll = document.querySelector(".rankings-page .table-scroll");
          const table = scroll?.querySelector("table");
          return Boolean(
            scroll &&
            table &&
            table.getBoundingClientRect().width <= scroll.clientWidth + 1 &&
            getComputedStyle(scroll).overflowX === "hidden",
          );
        });
        expect(tableFitsViewport).toBe(true);
      }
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
      expect(overflowing, `${route} overflows at ${width}px`).toEqual([]);
    });
  }
}
