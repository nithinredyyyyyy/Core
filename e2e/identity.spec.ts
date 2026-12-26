import { expect, test } from "@playwright/test";
import { canonicalBaseUrl } from "../src/seo-config";

test.use({ viewport: { width: 375, height: 812 } });
test.setTimeout(120000);
test.beforeEach(async ({ page }) => {
  await page.route("https://**/*", (route) => route.abort());
  await page.route("**/api/**", (route) => route.abort());
});

test("a player alias resolves to one canonical profile and metadata record", async ({
  page,
}) => {
  await page.goto("/players/nakul-sharma");
  await expect(page.locator("h1")).toHaveText("NakuL", { timeout: 20000 });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    canonicalBaseUrl + "/players/nakul",
  );
  await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
    "content",
    canonicalBaseUrl + "/players/nakul",
  );
  const schema = page.locator("script[data-route-jsonld]");
  await expect(schema).toHaveCount(1);
  expect(JSON.parse((await schema.textContent()) ?? "{}")).toMatchObject({
    "@type": "Person",
    name: "NakuL",
    url: canonicalBaseUrl + "/players/nakul",
  });
});

test("stage tabs and lazy export support keyboard navigation and restore focus", async ({
  page,
}) => {
  const scripts: string[] = [];
  page.on("request", (request) => {
    if (request.resourceType() === "script") scripts.push(request.url());
  });
  await page.goto("/tournaments/pmwc-2026");
  const tabs = page
    .getByRole("tablist", { name: "Tournament stages" })
    .getByRole("tab");
  await expect(tabs.first()).toBeVisible({ timeout: 20000 });
  await tabs.first().focus();
  await page.keyboard.press("End");
  await expect(tabs.last()).toBeFocused();
  await expect(tabs.last()).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("Home");
  await expect(tabs.first()).toBeFocused();
  const exporter = page.getByRole("button", { name: "Export Story" });
  await exporter.focus();
  expect(scripts.some((url) => url.includes("StoryExportModal"))).toBe(false);
  await page.keyboard.press("Enter");
  const dialog = page.getByRole("dialog", { name: "Story export" });
  await expect(dialog).toBeVisible({ timeout: 20000 });
  expect(scripts.some((url) => url.includes("StoryExportModal"))).toBe(true);
  const close = dialog
    .getByRole("button", { name: "Close", exact: true })
    .first();
  await expect(close).toBeFocused();
  await page.keyboard.press("Shift+Tab");
  expect(
    await dialog.evaluate((el) => el.contains(document.activeElement)),
  ).toBe(true);
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(exporter).toBeFocused();
  const schema = page.locator("script[data-route-jsonld]");
  await expect(schema).toHaveCount(1);
  expect(JSON.parse((await schema.textContent()) ?? "{}")).toMatchObject({
    "@type": "SportsEvent",
    url: canonicalBaseUrl + "/tournaments/pmwc-2026",
  });
});

test("wildcard editor uses the existing rule ID and saves the edited quota", async ({
  page,
}) => {
  const rule = {
    id: "r1",
    from_stage_id: "semi",
    to_stage_id: "final",
    group_id: "red",
    condition_type: "top_n_by_group_plus_wildcards",
    advance_count: 1,
    wildcard_count: 1,
    tie_breakers: [],
    sources: [],
  };
  const writes: unknown[] = [];
  await page.route("**/api/**", (route) => {
    const request = route.request();
    const key = new URL(request.url()).pathname.split("/").at(-1)!;
    if (request.method() === "POST") {
      writes.push(request.postDataJSON());
      return route.fulfill({ json: { success: true } });
    }
    const data: Record<string, unknown> = {
      session: { user: { id: "tester", role: "admin", name: "Fixture" } },
      stages: {
        stages: [
          { id: "semi", stage_name: "Semi" },
          { id: "final", stage_name: "Final" },
        ],
      },
      groups: { groups: [{ id: "red", group_name: "Red", stage_id: "semi" }] },
      progression: { progression_rules: [rule] },
    };
    return route.fulfill({ json: data[key] ?? {} });
  });
  await page.goto("/admin/tournaments/cup/wildcards");
  const quota = page.getByLabel("Wildcards from Red");
  await expect(quota).toHaveValue("1", { timeout: 20000 });
  await quota.fill("2");
  await page.getByRole("button", { name: "Save Wildcard Config" }).click();
  await expect(page.getByText("Wildcard configuration saved")).toBeVisible();
  expect(writes).toEqual([{ rules: [{ ...rule, wildcard_count: 2 }] }]);
});

test("roster links open the canonical player profile", async ({ page }) => {
  await page.goto("/teams/soul");
  await page.getByRole("button", { name: "Roster", exact: true }).click();
  const player = page.locator(".profile-player-grid a").first();
  await expect(player).toBeVisible({ timeout: 20000 });
  const href = await player.getAttribute("href");
  await player.click();
  await expect(page.locator(".player-profile-copy h1")).toBeVisible({
    timeout: 20000,
  });
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    canonicalBaseUrl + href,
  );
});
