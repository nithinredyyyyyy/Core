import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";

const tournament = "skyesports-championship-2026";

test("story export keeps rankings, both PNG dimensions and every row", async ({
  page,
}, testInfo) => {
  // Downloading both full-size PNGs can take longer on a cold browser.
  test.setTimeout(180_000);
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
  await page.route("https://**/*", (route) => route.abort());
  const names = [
    "Unsigned Esports",
    "Vasista Esports",
    "Team Tamilas",
    "Revenant XSpark",
    "Thunder Hawks",
    "K9 Esports",
    "Orangutan",
    "Nebula Esports",
    "Genesis Esports",
    "8Bit",
    "Epigrotive Gaming",
    "Welt Esports",
    "Wyld Fangs",
    "Team Apex Gaming",
    "Team SouL",
    "Santa Esports",
    "Test team 17",
  ];
  await page.route(`**/api/tournaments/${tournament}/standings*`, (route) =>
    route.fulfill({
      json: {
        standings: names.map((name, i) => ({
          rank: i + 1,
          team_name: name,
          matches_played: 8,
          wwcd_count: i === 0 ? 2 : 0,
          placement_points_total: 35,
          eliminations_total: 44 - i,
          total_points: 79 - i,
        })),
      },
    }),
  );
  await page.goto(`/tournaments/${tournament}`);
  await expect(
    page.getByText("Unsigned Esports", { exact: true }).first(),
  ).toBeVisible();
  await page.getByRole("button", { name: /export story/i }).click();
  const dialog = page.getByRole("dialog", { name: "Story export" });
  await expect(dialog).toBeVisible();
  const card = dialog.locator(".story-poster");
  const themeSelect = dialog.getByLabel("Theme", { exact: true });
  await expect(themeSelect).toHaveValue("auto");
  await expect(card).toHaveAttribute("data-poster-theme", "skyesports");
  await expect(card.locator(".poster-background")).toHaveAttribute(
    "data-poster-motif",
    "ice-shards",
  );
  await expect(card.locator("tbody tr")).toHaveCount(16);
  await expect(card.locator(".poster-meta")).toContainText("8 matches played");
  await expect(card.locator(".poster-meta")).toContainText("Page 1 of 2");
  await expect(card.locator(".poster-team-mark").first()).toHaveAttribute(
    "src",
    /Unsigned%20Esports\.png/,
  );
  for (const [layout, height] of [
    ["9:16", 1920],
    ["4:5", 1350],
  ] as const) {
    await dialog.getByRole("button", { name: layout, exact: true }).click();
    await expect(card.locator("tbody tr")).toHaveCount(16);
    const geometry = await card.evaluate((el) => {
      const rect = el.getBoundingClientRect();
      const last = el
        .querySelector("tbody tr:last-child")!
        .getBoundingClientRect();
      const footer = el
        .querySelector(".poster-footer")!
        .getBoundingClientRect();
      const total = el
        .querySelector("thead th:last-child")!
        .getBoundingClientRect();
      const scale = rect.width / 1080;
      return {
        headerSample: {
          x: Math.round((total.left - rect.left) / scale + 8),
          y: Math.round((total.top - rect.top) / scale + 8),
        },
        width: (el as HTMLElement).offsetWidth,
        height: (el as HTMLElement).offsetHeight,
        footerGap: (footer.top - last.bottom) / scale,
        complete:
          last.bottom <= footer.top + 1 && footer.bottom <= rect.bottom + 1,
      };
    });
    expect(geometry).toMatchObject({ width: 1080, height, complete: true });
    expect(geometry.footerGap).toBeGreaterThanOrEqual(0);
    expect(geometry.footerGap).toBeLessThanOrEqual(16);
    await expect(card.locator(".poster-background path")).toHaveCount(14);
    const stamp = card.getByAltText("CORE Esports stamp");
    await expect(stamp).toHaveAttribute("src", "/images/core-wordmark-red.png");
    await expect(card.locator(".poster-footer-symbol")).toHaveAttribute(
      "src",
      "/images/core-symbol-red.png",
    );
    await expect(stamp).toBeVisible();
    await expect
      .poll(() => stamp.evaluate((img: HTMLImageElement) => img.naturalWidth))
      .toBeGreaterThan(0);
    const pending = page.waitForEvent("download");
    await dialog.getByRole("button", { name: "Download", exact: true }).click();
    const download = await pending;
    const target = testInfo.outputPath(`poster-${height}.png`);
    await download.saveAs(target);
    const raw = await readFile(target);
    expect(raw.readUInt32BE(16)).toBe(1080);
    expect(raw.readUInt32BE(20)).toBe(height);
    const pixel = await sharp(raw)
      .extract({
        left: geometry.headerSample.x,
        top: geometry.headerSample.y,
        width: 1,
        height: 1,
      })
      .removeAlpha()
      .raw()
      .toBuffer();
    expect([...pixel]).toEqual([0, 91, 150]);
  }
  // Every manual choice preserves the same rows and changes the actual theme.
  const motifSignatures = new Set<string>();
  const motif = card.locator(".poster-background");
  motifSignatures.add(await motif.evaluate((svg) => svg.innerHTML));
  for (const [theme, expectedMotif] of [
    ["core", "diamond-grid"],
    ["bgis", "championship-ribbons"],
    ["bgms", "circuit-pulse"],
    ["bmps", "arena-speed"],
    ["bmsd", "hex-field"],
    ["global", "art-deco-crown"],
  ]) {
    await themeSelect.selectOption(theme);
    await expect(card).toHaveAttribute("data-poster-theme", theme);
    await expect(motif).toHaveAttribute("data-poster-motif", expectedMotif);
    await expect(card.locator("tbody tr")).toHaveCount(16);
    expect(await motif.locator("path").count()).toBeGreaterThan(5);
    motifSignatures.add(await motif.evaluate((svg) => svg.innerHTML));
  }
  expect(motifSignatures.size).toBe(7);
  // Verify the downloaded raster, not just the on-screen preview, uses gold.
  await themeSelect.selectOption("bgis");
  const themeHeader = await card.evaluate((el) => {
    const rect = el.getBoundingClientRect();
    const total = el
      .querySelector("thead th:last-child")!
      .getBoundingClientRect();
    const scale = rect.width / 1080;
    return {
      x: Math.round((total.left - rect.left) / scale + 8),
      y: Math.round((total.top - rect.top) / scale + 8),
    };
  });
  const goldDownload = page.waitForEvent("download");
  await dialog.getByRole("button", { name: "Download", exact: true }).click();
  const goldImage = await goldDownload;
  const goldPath = testInfo.outputPath("poster-bgis-gold.png");
  await goldImage.saveAs(goldPath);
  const goldPixel = await sharp(goldPath)
    .extract({ left: themeHeader.x, top: themeHeader.y, width: 1, height: 1 })
    .removeAlpha()
    .raw()
    .toBuffer();
  expect([...goldPixel]).toEqual([128, 82, 0]);
  await themeSelect.selectOption("auto");
  await expect(card).toHaveAttribute("data-poster-theme", "skyesports");
  await dialog.getByLabel("Poster page").selectOption("1");
  await expect(card.locator("tbody tr")).toHaveCount(1);
  await expect(card.locator("tbody")).toContainText("Test team 17");
  const compactGap = await card.evaluate((el) => {
    const scale = el.getBoundingClientRect().width / 1080;
    return (
      (el.querySelector(".poster-footer")!.getBoundingClientRect().top -
        el.querySelector("tbody tr:last-child")!.getBoundingClientRect()
          .bottom) /
      scale
    );
  });
  expect(compactGap).toBeGreaterThanOrEqual(0);
  expect(compactGap).toBeLessThanOrEqual(16);
});
