import { expect, test } from "@playwright/test";

test("SEO files are emitted as valid static content with all intended routes", async ({
  request,
}) => {
  const robots = await request.get("/robots.txt");
  expect(robots.ok()).toBe(true);
  expect(robots.headers()["content-type"]).toContain("text/plain");
  expect(await robots.text()).toContain(
    "https://core.nithinsurkanti.workers.dev/sitemap.xml",
  );

  const sitemap = await request.get("/sitemap.xml");
  expect(sitemap.ok()).toBe(true);
  expect(sitemap.headers()["content-type"]).toMatch(
    /(?:application|text)\/xml/,
  );
  const xml = await sitemap.text();
  expect(xml).toContain("<urlset");
  expect(xml).not.toContain('<div id="root"');
  const routes = [
    ...xml.matchAll(/<loc>https:\/\/core\.nithinsurkanti\.workers\.dev([^<]+)<\/loc>/g),
  ].map((match) => match[1]);
  expect(routes).toHaveLength(112);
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
  const snapshotNote = page.locator(".results-snapshot-note");
  await expect(snapshotNote).toContainText(/20 matches per team/);
  await expect(snapshotNote).toContainText(
    /Match 40 is reported completed on Nov 10/i,
  );
  await expect(snapshotNote).toContainText(
    /calendar lists Group Stage 1 through Nov 13/i,
  );
  await expect(snapshotNote).toContainText(
    /final scheduled total and later-date status are unverified/i,
  );
  await expect(
    page.getByRole("heading", { name: "Overall Stage 1 standings · 32 teams" }),
  ).toBeVisible();
  await expect(
    page.getByRole("row", { name: /Team Outrage/ }).getByText("169"),
  ).toBeVisible();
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
    "https://core.nithinsurkanti.workers.dev/news/google-play-arena-launch",
  );
  const jsonLd = await page
    .locator('script[type="application/ld+json"]')
    .textContent();
  expect(JSON.parse(jsonLd ?? "null")).toMatchObject({
    "@type": "NewsArticle",
    headline: expect.stringContaining("Google and NODWIN Gaming"),
  });
});
