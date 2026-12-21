export interface NewsFeedArticle {
  id: string;
  title: string;
  date: string;
  summary: string;
  content: string;
  sourceUrl: string;
  sourceLabel: string;
  imageUrl?: string;
}

export interface NewsSchedulerEnv {
  NEWS_FEEDS?: string;
  DB: {
    prepare(sql: string): {
      bind(...values: unknown[]): {
        first<T = unknown>(): Promise<T | null>;
        run(): Promise<unknown>;
      };
    };
  };
}

const defaultFeeds = [
  "https://www.talkesport.com/feed/",
  "https://esports.gg/feed/",
];
const relevantTopics =
  /\b(?:pubg\s*mobile|bgmi|battlegrounds|skyesports|pmgc|pmwc|pmgo|bmps|bgis|bmic|krafton)\b/i;
const maxExcerptLength = 180;
const maxReportLength = 6000;

function decodeXml(value: string): string {
  return value
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&#x([\da-f]+);/gi, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 16)),
    )
    .replace(/&#(\d+);/g, (_, code: string) =>
      String.fromCodePoint(Number.parseInt(code, 10)),
    )
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function getTag(entry: string, names: string[]): string {
  for (const name of names) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const match = entry.match(
      new RegExp(`<${escaped}\\b[^>]*>([\\s\\S]*?)<\\/${escaped}\\s*>`, "i"),
    );
    if (match?.[1]) return decodeXml(match[1]);
  }
  return "";
}

function getLink(entry: string): string {
  const linkTag = entry.match(/<link\b([^>]*)\/?\s*>/i);
  const href = linkTag?.[1]?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1];
  const textLink = getTag(entry, ["link"]);
  const rawUrl = href || textLink;
  try {
    const url = new URL(rawUrl);
    return url.protocol === "https:" ? url.toString() : "";
  } catch {
    return "";
  }
}

function getImageUrl(entry: string): string | undefined {
  const match = entry.match(
    /<(?:media:content|media:thumbnail|enclosure)\b([^>]*)>/i,
  );
  const value = match?.[1]?.match(/\burl\s*=\s*["']([^"']+)["']/i)?.[1];
  if (!value) return undefined;
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? url.toString() : undefined;
  } catch {
    return undefined;
  }
}

function cleanExcerpt(value: string): string {
  const text = decodeXml(value);
  if (text.length <= maxExcerptLength) return text;
  const cutAt = text.lastIndexOf(" ", maxExcerptLength);
  return `${text.slice(0, cutAt > 80 ? cutAt : maxExcerptLength).trim()}…`;
}

export function parseNewsFeed(
  xml: string,
  sourceLabel: string,
  now = new Date(),
): NewsFeedArticle[] {
  const articles: NewsFeedArticle[] = [];
  for (const match of xml.matchAll(
    /<(item|entry)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi,
  )) {
    const entry = match[2] ?? "";
    const title = getTag(entry, ["title"]);
    const sourceUrl = getLink(entry);
    const summaryRaw = getTag(entry, [
      "description",
      "summary",
    ]);
    const reportRaw = getTag(entry, ["content:encoded", "content"]);
    const sourceText = reportRaw || summaryRaw;
    const searchable = `${title} ${summaryRaw} ${reportRaw}`;
    if (!title || !sourceUrl || !relevantTopics.test(searchable)) continue;

    const published = getTag(entry, ["pubDate", "published", "updated"]);
    const parsedDate = Date.parse(published);
    const date = Number.isFinite(parsedDate)
      ? new Date(parsedDate).toISOString().slice(0, 10)
      : now.toISOString().slice(0, 10);
    const imageUrl = getImageUrl(entry);
    articles.push({
      id: "feed-pending",
      title: title.slice(0, 240),
      date,
      summary: cleanExcerpt(summaryRaw || sourceText || title),
      content: sourceText.slice(0, maxReportLength),
      sourceUrl,
      sourceLabel,
      ...(imageUrl ? { imageUrl } : {}),
    });
  }
  return articles;
}

async function articleIdFor(sourceUrl: string): Promise<string> {
  const bytes = new TextEncoder().encode(sourceUrl);
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  const hash = [...new Uint8Array(digest)]
    .slice(0, 12)
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");
  return `feed-${hash}`;
}

function sourceLabelFor(url: string): string {
  const hostname = new URL(url).hostname.replace(/^www\./, "");
  return hostname === "talkesport.com" ? "TalkEsport" : hostname;
}

export async function importLatestArticles(
  env: NewsSchedulerEnv,
  fetcher: typeof fetch = fetch,
  now = new Date(),
): Promise<number> {
  const feeds = (env.NEWS_FEEDS || defaultFeeds.join(","))
    .split(",")
    .map((feed) => feed.trim())
    .filter(Boolean);
  let inserted = 0;

  for (const feed of feeds) {
    let feedUrl: URL;
    try {
      feedUrl = new URL(feed);
      if (feedUrl.protocol !== "https:") continue;
    } catch {
      continue;
    }

    try {
      const response = await fetcher(feedUrl, {
        headers: {
          Accept:
            "application/rss+xml, application/atom+xml, application/xml, text/xml",
        },
        signal: AbortSignal.timeout(10_000),
      });
      if (!response.ok) continue;
      const contentLength = Number(response.headers.get("Content-Length"));
      if (contentLength > 2_000_000) continue;
      const xml = await response.text();
      if (xml.length > 2_000_000) continue;

      for (const article of parseNewsFeed(
        xml,
        sourceLabelFor(feedUrl.toString()),
        now,
      ).slice(0, 12)) {
        const id = await articleIdFor(article.sourceUrl);
        const exists = await env.DB.prepare(
          "SELECT id FROM news_articles WHERE id = ? OR source_url = ? LIMIT 1",
        )
          .bind(id, article.sourceUrl)
          .first();
        if (exists) continue;

        await env.DB.prepare(
          `INSERT INTO news_articles (
            id, title, category, date, read_time, summary, content,
            source_url, source_label, image_url, published
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 0)`,
        )
          .bind(
            id,
            article.title,
            "BGMI & PUBG Mobile",
            article.date,
            "2 min read",
            article.summary,
            article.content,
            article.sourceUrl,
            article.sourceLabel,
            article.imageUrl ?? null,
          )
          .run();
        inserted += 1;
      }
    } catch (error) {
      console.error(`News feed import failed for ${feedUrl.hostname}`, error);
    }
  }
  return inserted;
}
