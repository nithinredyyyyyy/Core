/* global process, fetch, URL, console */
import { existsSync, readFileSync } from "node:fs";
const canonicalBaseUrl = readFileSync("src/seo-config.ts", "utf8").match(
  /canonicalBaseUrl\s*=\s*"([^"\n]+)"/,
)?.[1];
if (!canonicalBaseUrl) throw new Error("Missing canonical base URL");

const origin = process.env.PREVIEW_URL ?? "http://127.0.0.1:4173";

async function get(path) {
  const response = await fetch(new URL(path, origin));
  if (!response.ok) throw new Error(`${path} returned ${response.status}`);
  return { response, body: await response.text() };
}

function assertContentType(response, path, expected) {
  const actual = response.headers.get("content-type") ?? "";
  if (!actual.toLowerCase().includes(expected)) {
    throw new Error(
      `${path} content type was ${actual}; expected ${expected}.`,
    );
  }
}

const { response: indexResponse, body: index } = await get("/");
assertContentType(indexResponse, "/", "text/html");
if (!index.includes('id="root"'))
  throw new Error("Preview did not serve the SPA index.");
if (index.includes("%CANONICAL_BASE_URL%"))
  throw new Error("Canonical base placeholder was not replaced.");
if (!index.includes(canonicalBaseUrl + "/"))
  throw new Error("Expected canonical metadata is missing.");
if (!index.includes('rel="canonical"'))
  throw new Error("Static canonical link is missing from index.html.");

const jsPath = index.match(/src="([^"]+\.js)"/)?.[1];
const cssPath = index.match(/href="([^"]+\.css)"/)?.[1];
if (!jsPath || !cssPath)
  throw new Error("Built JS or CSS reference is missing.");
for (const [asset, type] of [
  [jsPath, "javascript"],
  [cssPath, "text/css"],
  ["/favicon.png", "image/png"],
  ["/og-core-esports.png", "image/png"],
  ["/robots.txt", "text/plain"],
]) {
  const { response } = await get(asset);
  assertContentType(response, asset, type);
  console.log(`${asset} 200`);
}
for (const config of ["dist/_headers"]) {
  if (!existsSync(config))
    throw new Error(`Cloudflare config missing: ${config}`);
  console.log(`${config} exists in build output`);
}

const { response: sitemapResponse, body: sitemap } = await get("/sitemap.xml");
assertContentType(sitemapResponse, "/sitemap.xml", "xml");
if (!sitemap.includes("<urlset") || sitemap.includes('<div id="root"')) {
  throw new Error("/sitemap.xml is not valid sitemap XML.");
}
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
  (match) => new URL(match[1]),
);
if (urls.some((url) => url.origin !== canonicalBaseUrl))
  throw new Error("Sitemap contains a non-canonical origin.");
const routes = urls.map((url) => url.pathname + url.search);
if (routes.length < 100)
  throw new Error(
    `Sitemap contains only ${routes.length} routes; expected the published catalogue.`,
  );
if (new Set(routes).size !== routes.length)
  throw new Error("Sitemap contains duplicate routes.");
// Compare against the local production build when it exists, not an obsolete
// hardcoded catalogue size. A missing or extra route is a verification failure.
if (existsSync("dist/sitemap.xml")) {
  const expectedUrls = [
    ...readFileSync("dist/sitemap.xml", "utf8").matchAll(
      /<loc>([^<]+)<\/loc>/g,
    ),
  ]
    .map((match) => new URL(match[1]).href)
    .sort();
  const actualUrls = urls.map((url) => url.href).sort();
  if (JSON.stringify(actualUrls) !== JSON.stringify(expectedUrls)) {
    throw new Error("Served sitemap differs from the local production build.");
  }
}
const { body: robots } = await get("/robots.txt");
if (!robots.includes(canonicalBaseUrl + "/sitemap.xml")) {
  throw new Error("robots.txt does not reference the production sitemap.");
}
// The exhaustive route browser suite covers all sitemap paths locally. For a
// public deployment, verify representative paths rather than flood production.
const sample = [
  "/",
  "/tournaments",
  "/teams",
  "/rankings",
  "/news",
  "/calendar",
  ...["/tournaments/", "/teams/", "/players/", "/news/"]
    .map((prefix) => routes.find((path) => path.startsWith(prefix)))
    .filter(Boolean),
];
const checked = [...new Set(sample)];
for (const route of checked) {
  const { body } = await get(route);
  if (!body.includes('id="root"'))
    throw new Error(`${route} did not return SPA fallback HTML.`);
}
console.log(
  `${routes.length} canonical sitemap routes validated, ${checked.length} representative routes return the built SPA index.`,
);
