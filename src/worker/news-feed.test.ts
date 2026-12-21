import { describe, expect, it } from "vitest";
import { importLatestArticles, parseNewsFeed } from "../../worker/news-feed";

describe("scheduled article discovery", () => {
  it("keeps BGMI/PUBG stories, source links and short excerpts", () => {
    const xml = `<?xml version="1.0"?><rss><channel>
      <item>
        <title>BGMI teams prepare for the finals</title>
        <link>https://news.example/bgmi-finals</link>
        <description><![CDATA[<p>Teams prepare for the BGMI finals with a new schedule.</p>]]></description>
        <pubDate>Sat, 19 Dec 2026 08:00:00 GMT</pubDate>
        <enclosure url="https://news.example/finals.jpg" type="image/jpeg" />
      </item>
      <item><title>Another game update</title><link>https://news.example/other</link><description>General esports</description></item>
    </channel></rss>`;

    expect(parseNewsFeed(xml, "Example News")).toEqual([
      expect.objectContaining({
        title: "BGMI teams prepare for the finals",
        date: "2026-12-19",
        summary: "Teams prepare for the BGMI finals with a new schedule.",
        sourceUrl: "https://news.example/bgmi-finals",
        sourceLabel: "Example News",
        imageUrl: "https://news.example/finals.jpg",
      }),
    ]);
  });

  it("adds only unseen related articles and publishes the source excerpt", async () => {
    const insertedRows: unknown[][] = [];
    const database = {
      prepare(sql: string) {
        return {
          bind(...values: unknown[]) {
            return {
              first: async () => (sql.startsWith("SELECT") ? null : null),
              run: async () => {
                insertedRows.push(values);
                return { success: true };
              },
            };
          },
        };
      },
    };
    const xml = `<rss><channel><item><title>PMGC final standings confirmed</title><link>https://news.example/pmgc</link><description>Final standings have been confirmed.</description></item></channel></rss>`;
    const fetcher: typeof fetch = async () =>
      new Response(xml, {
        status: 200,
        headers: { "Content-Type": "application/rss+xml" },
      });

    const count = await importLatestArticles(
      { DB: database, NEWS_FEEDS: "https://news.example/feed/" },
      fetcher,
      new Date("2026-12-19T00:00:00.000Z"),
    );

    expect(count).toBe(1);
    expect(insertedRows).toHaveLength(1);
    expect(insertedRows[0]).toContain("PMGC final standings confirmed");
    expect(insertedRows[0]).toContain("https://news.example/pmgc");
  });
});
