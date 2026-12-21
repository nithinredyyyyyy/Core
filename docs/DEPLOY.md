# Production deployment

The public app is served from `https://core.nithinsurkanti.workers.dev`. Its frontend and same-origin `/api/*` proxy use `wrangler.worker.toml`. The proxy forwards API calls to the D1-backed Pages Functions on the Cloudflare Pages project `ludex`, at `https://ludex-cmn.pages.dev`, without exposing the cross-origin request to the browser.

## Deploy

Build once, then deploy the Pages API and Workers frontend:

```sh
npm run build
npx wrangler pages deploy dist --project-name ludex --branch main
npx wrangler deploy --config wrangler.worker.toml
```

Keep the Workers static asset configuration and API proxy in `wrangler.worker.toml` and `worker/index.ts`. The Pages configuration in `wrangler.toml` must not contain a Workers `[assets]` block.

## Verify

After deployment, request `/`, a tournament deep link, `/sitemap.xml`, and the exact JavaScript and CSS paths referenced by `/`. Confirm that JavaScript uses a JavaScript MIME type and CSS uses `text/css`. Missing asset paths can return the SPA HTML fallback with status 200, so status alone is insufficient.

The local production build can be checked with:

```sh
npm run build
$env:PREVIEW_URL = 'https://core.nithinsurkanti.workers.dev/'
node scripts/verify-preview.mjs
```

The browser app uses the Pages origin for API requests. Keep both deployments current when changing frontend code or Pages Functions.
