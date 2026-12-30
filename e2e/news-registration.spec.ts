import { expect, test } from "@playwright/test";

const registrationParagraph =
  "Visit kraftonindiaesports.com, open the BGIS 2027 banner or Tournaments section, and select Register Now. Sign in or create an account, complete your player profile, then create or join a team. If creating a team, choose the team name and your owner or IGL role. Check every player meets the eligibility requirements before completing the official registration.";
const tail = "An unpunctuated final fragment must remain visible";
const article = {
  id: "core-bgis-2027-registration-guide",
  title:
    "BGIS 2027 Registration Guide: Deadline, Eligibility and In-Game Qualifiers",
  category: "BGMI & PUBG Mobile",
  date: "2026-12-30",
  read_time: "2 min read",
  summary: "Free registration closes on January 10.",
  content: "How to register\n\n" + registrationParagraph + " " + tail,
  source_url: "https://kraftonindiaesports.com/",
  source_label: "KRAFTON India Esports",
};

for (const width of [390, 1366]) {
  test(
    "preserves the complete registration paragraph and source at " +
      width +
      "px",
    async ({ page }) => {
      await page.setViewportSize({ width, height: 844 });
      await page.route("**/api/news?**", (route) =>
        route.fulfill({ json: { articles: [article] } }),
      );
      await page.goto("/news/" + article.id);
      await expect(
        page.getByRole("heading", { name: article.title }),
      ).toBeVisible();
      await expect(
        page.getByText(registrationParagraph + " " + tail, { exact: true }),
      ).toBeVisible();

      const sourceCard = page.locator(".article-source-card");
      await expect(sourceCard.getByText(article.source_label)).toBeVisible();
      const source = sourceCard.getByRole("link", {
        name: "Official BGIS 2027 registration",
      });
      await expect(source).toHaveAttribute("href", article.source_url);
      await expect(source).toHaveAttribute("rel", "noopener noreferrer");
      await source.focus();
      await expect(source).toBeFocused();
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > window.innerWidth + 1,
      );
      expect(overflow).toBe(false);
    },
  );
}

test("does not render unsafe article source URLs", async ({ page }) => {
  const unsafe = {
    ...article,
    id: "test-unsafe-url",
    title: "Unsafe source fixture",
    source_url: "javascript:alert(1)",
  };
  await page.route("**/api/news?**", (route) =>
    route.fulfill({ json: { articles: [unsafe] } }),
  );
  await page.goto("/news/" + unsafe.id);
  await expect(page.getByRole("heading", { name: unsafe.title })).toBeVisible();
  await expect(page.locator(".article-source-card")).toHaveCount(0);
});
