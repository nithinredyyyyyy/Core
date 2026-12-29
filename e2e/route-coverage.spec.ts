import { expect, test } from "@playwright/test";
import { canonicalBaseUrl } from "../src/seo-config";

const widths = [360, 375, 390, 430, 768, 1024, 1366, 1920];

for (const width of widths)
  test(
    "every sitemap route renders without console errors or unintended horizontal overflow at " +
      width +
      "px",
    async ({ page }) => {
      test.setTimeout(900_000);
      await page.emulateMedia({ reducedMotion: "reduce" });
      // The Vite test server has no D1 backend. Use the bundled historical records.
      await page.route("**/api/**", (route) =>
        route.fulfill({
          json: {
            tournaments: [],
            teams: [],
            players: [],
            matches: [],
            standings: [],
            articles: [],
            news: [],
          },
        }),
      );
      await page.route("https://**/*", (request) => request.abort());
      const browserIssues: string[] = [];
      let blockedExternalResources = 0;
      page.on("console", (message) => {
        if (["warning", "error"].includes(message.type())) {
          if (
            message.type() === "error" &&
            message.text() === "Failed to load resource: net::ERR_FAILED"
          ) {
            blockedExternalResources += 1;
          } else {
            browserIssues.push(`${message.type()}: ${message.text()}`);
          }
        }
      });
      page.on("pageerror", (error) => browserIssues.push(error.message));

      const sitemapResponse = await page.request.get("/sitemap.xml");
      expect(sitemapResponse.ok()).toBe(true);
      const sitemap = await sitemapResponse.text();
      const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
        (match) => new URL(match[1]),
      );
      expect(urls.every((url) => url.origin === canonicalBaseUrl)).toBe(true);
      const routes = urls.map((url) => url.pathname + url.search);
      expect(routes.length).toBeGreaterThan(100);
      expect(new Set(routes).size).toBe(routes.length);

      await page.setViewportSize({ width, height: 900 });
      // Exercise all sitemap entries through BrowserRouter. Reload once per batch
      // to bound history/heap use without downloading the app 75,000 times.
      for (let offset = 0; offset < routes.length; offset += 100) {
        const batch = routes.slice(offset, offset + 100);
        await page.goto(batch[0], { waitUntil: "domcontentloaded" });
        await expect(page.locator("main h1").first(), batch[0]).toBeVisible({
          timeout: 15000,
        });
        const issues = await page.evaluate(async (paths) => {
          const issues: string[] = [];
          for (const [index, route] of paths.entries()) {
            if (index) {
              window.history.replaceState(window.history.state, "", route);
              window.dispatchEvent(
                new PopStateEvent("popstate", { state: window.history.state }),
              );
            }
            const ready = () =>
              document.querySelector("main")?.dataset.path ===
                location.pathname &&
              document.querySelector("main h1") instanceof HTMLElement &&
              !document.querySelector(".route-loading");
            if (!ready())
              await new Promise<void>((resolve) => {
                function done() {
                  observer.disconnect();
                  clearTimeout(timer);
                  resolve();
                }
                const observer = new MutationObserver(() => {
                  if (ready()) done();
                });
                const timer = setTimeout(done, 10000);
                observer.observe(document.body, {
                  childList: true,
                  subtree: true,
                  attributes: true,
                });
              });
            const h = document.querySelector<HTMLElement>("main h1");
            if (
              !ready() ||
              !h ||
              !h.getBoundingClientRect().width ||
              getComputedStyle(h).visibility === "hidden" ||
              /not found|can’t find/i.test(h.innerText)
            ) {
              issues.push(
                route + " missing or invalid heading " + h?.innerText,
              );
              continue;
            }
            const overflowing = [
              ...document.querySelectorAll<HTMLElement>("body *"),
            ]
              .filter(
                (element) => element.scrollWidth > element.clientWidth + 1,
              )
              .filter((element) => !element.closest("[data-horizontal-scroll]"))
              .filter((element) => {
                const style = getComputedStyle(element);
                const clippedTableHeader =
                  element.tagName === "THEAD" &&
                  style.position === "absolute" &&
                  style.clipPath !== "none";
                const intentionalEllipsis =
                  style.textOverflow === "ellipsis" &&
                  style.overflow === "hidden";
                return !clippedTableHeader && !intentionalEllipsis;
              })
              .map((element) => ({
                tag: element.tagName.toLowerCase(),
                className:
                  typeof element.className === "string"
                    ? element.className
                    : "",
                clientWidth: element.clientWidth,
                scrollWidth: element.scrollWidth,
              }));
            if (overflowing.length)
              issues.push(route + " " + JSON.stringify(overflowing));
          }
          return issues;
        }, batch);
        expect(issues).toEqual([]);
      }
      expect(browserIssues).toEqual([]);
      test.info().annotations.push({
        type: "network note",
        description: `${blockedExternalResources} external resource requests were blocked by the restricted test network; route and rendering checks still completed.`,
      });
    },
  );
