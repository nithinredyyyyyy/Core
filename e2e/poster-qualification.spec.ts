import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";
import sharp from "sharp";
const id = "skyesports-championship-2026";
test("Gauntlet poster marks the full qualification field in both PNG formats", async ({
  page,
}, testInfo) => {
  test.setTimeout(180_000);
  await page.route("https://**/*", (route) => route.abort());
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
  const rows = Array.from({ length: 16 }, (_, i) => ({
    rank: i + 1,
    team_name: i === 0 ? "Unsigned Esports" : `Team ${i + 1}`,
    matches_played: 16,
    wwcd_count: 0,
    placement_points_total: 30,
    eliminations_total: 60 - i,
    total_points: 90 - i,
    stage_name: "The Gauntlet",
    stage_id: "gauntlet",
    group_name: "",
  }));
  await page.route(`**/api/tournaments/${id}/standings*`, (route) =>
    route.fulfill({ json: { standings: rows, stage_standings: rows } }),
  );
  await page.goto(`/tournaments/${id}`);
  await expect(page.getByText("Team 16", { exact: true }).first()).toBeVisible({
    timeout: 20000,
  });
  await page.getByRole("button", { name: /export story/i }).click();
  const dialog = page.getByRole("dialog", { name: "Story export" });
  const card = dialog.locator(".story-poster");
  await dialog
    .getByLabel("Standings up to")
    .selectOption({ label: "The Gauntlet" });
  for (const [layout, height] of [
    ["9:16", 1920],
    ["4:5", 1350],
  ] as const) {
    await dialog.getByRole("button", { name: layout, exact: true }).click();
    await expect(
      card.locator('tbody tr[data-qualification-zone="advance"]'),
    ).toHaveCount(12);
    await expect(
      card.locator('tbody tr[data-qualification-zone="survival"]'),
    ).toHaveCount(4);
    await expect(
      card.locator('tbody tr[data-qualification-zone="eliminated"]'),
    ).toHaveCount(0);
    await expect(card.locator(".poster-qualification")).toContainText(
      "Qualification zones · provisional",
    );
    await expect(card.locator(".poster-qualification")).toContainText(
      "1–12 · The Conquest",
    );
    await expect(card.locator(".poster-qualification")).toContainText(
      "13–16 · The Vanguard",
    );
    const geometry = await card.evaluate((el) => {
      const box = el.getBoundingClientRect(),
        ratio = box.width / 1080;
      const row = el
        .querySelector('tr[data-qualification-zone="advance"] .poster-rank')!
        .getBoundingClientRect();
      const bottom = el
        .querySelector(".poster-footer")!
        .getBoundingClientRect().bottom;
      const legend = el
        .querySelector(".poster-qualification")!
        .getBoundingClientRect();
      const last = el
        .querySelector("tbody tr:last-child")!
        .getBoundingClientRect();
      return {
        x: Math.round((row.left - box.left) / ratio + 3),
        y: Math.round((row.top - box.top) / ratio + 12),
        footerInside: bottom <= box.bottom + 1,
        legendOutsideRows: legend.top >= last.bottom - 1,
      };
    });

    expect(geometry.footerInside).toBe(true);
    expect(geometry.legendOutsideRows).toBe(true);
    const pending = page.waitForEvent("download");
    await dialog.getByRole("button", { name: "Download", exact: true }).click();
    const download = await pending;
    const file = testInfo.outputPath(`qualification-${height}.png`);
    await download.saveAs(file);
    const raw = await readFile(file);
    expect(raw.readUInt32BE(16)).toBe(1080);
    expect(raw.readUInt32BE(20)).toBe(height);
    const color = await sharp(raw)
      .extract({ left: geometry.x, top: geometry.y, width: 1, height: 1 })
      .removeAlpha()
      .raw()
      .toBuffer();
    expect([...color]).toEqual([22, 115, 70]);
  }
});
