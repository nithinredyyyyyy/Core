import { expect, test } from "@playwright/test";

test("admin routes require a session and show a working sign-in page", async ({
  page,
}) => {
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      status: 401,
      contentType: "application/json",
      body: JSON.stringify({ error: "Unauthorized" }),
    }),
  );

  await page.goto("/admin");
  await expect(page.getByText("Sign in to manage tournaments")).toBeVisible();
  await expect(page.getByRole("button", { name: /sign in/i })).toBeVisible();
});

test("admin navigation only links to implemented pages", async ({ page }) => {
  await page.route("**/api/auth/session", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        user: { id: "test-admin", name: "Test Admin", role: "admin" },
      }),
    }),
  );
  await page.route("**/api/admin/dashboard", (route) =>
    route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        stats: {
          tournaments: 0,
          teams: 0,
          players: 0,
          matches: 0,
          published_tournaments: 0,
          live_tournaments: 0,
          upcoming_tournaments: 0,
          completed_tournaments: 0,
          pending_results: 0,
          pending_news: 0,
        },
        recent_activity: [],
      }),
    }),
  );

  await page.goto("/admin");
  const navigation = page.getByRole("navigation", { name: "Admin navigation" });
  await expect(navigation.getByRole("link")).toHaveCount(3);
  await expect(
    navigation.getByRole("link", { name: "Automation & News" }),
  ).toHaveAttribute("href", "/admin/automation");
  await expect(
    navigation.getByRole("link", { name: "Dashboard" }),
  ).toHaveAttribute("href", "/admin");
  await expect(
    navigation.getByRole("link", { name: "Tournaments" }),
  ).toHaveAttribute("href", "/admin/tournaments");
});
