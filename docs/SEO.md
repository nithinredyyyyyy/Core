# SEO notes

The app sets a canonical URL, title, description, Open Graph fields, Twitter
card fields, and `og:url` after client-side navigation. The canonical base is
defined once as `canonicalBaseUrl` in `src/seo-config.ts` and imported by the
sitemap generator. The primary origin is `https://core-7es.pages.dev`.

Route metadata is client-side only. Non-JavaScript crawlers and social preview
scrapers receive the default metadata in `index.html`; prerendering or
server-side rendering is required for route-specific previews and structured
data in those clients.
Unknown routes add `noindex` while the not-found view is active and remove it
again after navigation.

The Vite build emits `dist/sitemap.xml` from the tournament, team, player, news,
and static route data. `public/robots.txt` points crawlers to that sitemap.
Event JSON-LD is emitted when a tournament has a structured start date. NewsArticle JSON-LD is
added only for article routes with a parseable publication date.

Cloudflare Pages uses the enforced Content-Security-Policy in `public/_headers`. Verify allowed fonts, images and networking against the deployed app.
