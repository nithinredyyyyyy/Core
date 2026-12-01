# Cloudflare Pages deployment

## Project settings to verify

In the Cloudflare dashboard, open **Workers & Pages → ludex-cmn → Settings → Builds & deployments** and confirm:

- Git repository: `nithinredyyyyyy/Ludex`
- Production branch: `main`
- Build command: `npm run build`
- Build output directory: `dist`
- Node.js version: `22` (set `NODE_VERSION=22` for production and preview builds)
- Preview deployments: enable non-production branch previews, including `codex/ludex-complete-audit`

The repository `origin` URL and `public/_redirects` / `public/_headers` were inspected locally. Cloudflare project settings live in the dashboard and must be confirmed there; a Pages configuration file is not present in this repository. Do not change the production branch to the audit branch.

## Branch preview procedure

1. Push the reviewed branch only after that action has been authorized:

   ```sh
   git push -u origin codex/ludex-complete-audit
   ```

2. In Cloudflare Pages, open **Deployments** and wait for the branch preview deployment. Use the preview URL shown by the dashboard; do not guess it from a branch name.
3. Confirm the deployment used the build settings above and did not promote to production.
4. Verify the deployment before considering production promotion:

   ```sh
   npm ci
   npm run build
   ```

   PowerShell:

   ```powershell
   $env:PREVIEW_URL = 'https://<confirmed-preview-host>/'
   node scripts/verify-preview.mjs
   ```

   The verifier checks the canonical base, static assets, robots, sitemap, Cloudflare files, and nested SPA fallback routes. Also run the Playwright route and accessibility suites against the preview and inspect the preview's response headers. The repository's current Playwright config targets the local Vite server, so use its configured `baseURL` or a dedicated preview config for remote browser testing.

## Cloudflare Pages behavior

- `public/_redirects` rewrites unmatched paths to `/index.html` with status `200` for SPA routing.
- `public/_headers` defines security headers and immutable caching for `/assets/*`.
- `vite.config.ts` emits `sitemap.xml` from application routes; `public/robots.txt` references it.
- The current CSP is report-only. Do not make it enforcing without checking actual resources and reports.

Missing static assets can be caught by the SPA fallback and return HTML with status `200`; verify content types for the favicon, Open Graph image, JS and CSS assets explicitly.

No Cloudflare settings were changed and no production or preview deployment was made during this work.
