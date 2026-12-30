import { getSitemapPaths } from "../src/sitemap";
import { canonicalBaseUrl } from "../src/seo-config";
import { expect, test } from "@playwright/test";

test("SEO files are emitted as valid static content with all intended routes", async ({
  request,
}) => {
  expect(canonicalBaseUrl).toBe("https://core-7es.pages.dev");
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(robots.headers()["content-type"]).toContain("text/plain");
  expect(await robots.text()).toContain(canonicalBaseUrl + "/sitemap.xml");

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toMatch(
    /(?:application|text)\/xml/,
  );
  const xml = await sitemap.text();
  expect(xml).toContain("<urlset");
  expect(xml).not.toContain('<div id="root"');
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
    (match) => new URL(match[1]),
  );
  expect(urls.every((url) => url.origin === canonicalBaseUrl)).toBe(true);
  const routes = urls.map((url) => url.pathname + url.search);
  expect(routes).toContain("/tournaments/skyesports-championship-2026");
  expect(routes.sort()).toEqual(getSitemapPaths().sort());
  expect(new Set(routes).size).toBe(routes.length);
});

test("CEGC standings use fallbacks for the two blocked external logos", async ({
  page,
}) => {
  const blockedLogoRequests: string[] = [];
  page.on("request", (request) => {
    if (
      /8bit_allmode\.png|Revenant_XSpark_2026_allmode\.png/i.test(request.url())
    ) {
      blockedLogoRequests.push(request.url());
    }
  });
  await page.goto("/tournaments/cegc-2026");
  await expect(
    page.getByRole("heading", {
      name: "Chennai Esports Global Championship 2026",
    }),
  ).toBeVisible();
  // The event now has published finals in place of the November snapshot.
  await expect(page.locator("small:text-is('MATCHES') + b")).toHaveText("166");
  const finals = page.locator("#result-finals");
  await expect(
    finals.getByRole("heading", { name: "Final standings" }),
  ).toBeVisible();
  await expect(finals).toContainText(
    /GodLike Esports[\s\S]*170[\s\S]*Team Outrage[\s\S]*165/,
  );
  expect(blockedLogoRequests).toEqual([]);
});

test("article metadata includes the canonical and NewsArticle JSON-LD", async ({
  page,
}) => {
  await page.goto("/news/google-play-arena-launch");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    "content",
    /Google Play and NODWIN Gaming/,
  );
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    canonicalBaseUrl + "/news/google-play-arena-launch",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    canonicalBaseUrl + "/news/google-play-arena-launch",
  );
  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(jsonLd ?? "null")).toMatchObject({
    "@type": "NewsArticle",
    headline: expect.stringContaining("Google and NODWIN Gaming"),
  });
});
