# Production deployment

The canonical public CORE site is `https://core-7es.pages.dev`. Cloudflare Pages project **core** builds automatically from GitHub `main`. Its `wrangler.toml` binds the existing `core-esports` D1 database. The Workers hostname is an older, separate deployment; do not deploy or redirect it as part of an ordinary Pages release.

## Release

1. Keep changes on a branch. Run `npm ci`, `npm run ci` and `npm run test:e2e`. Resolve failures before merging into `main`.
2. Back up D1 before any migration or bulk standings import. Never run destructive tests against production.
3. Merge the reviewed release to `main` and confirm the Cloudflare **core** production deployment points to that exact commit. If manual deployment is necessary, build the same clean commit and use:

```sh
npm run build
npx wrangler pages deploy dist --project-name core --branch main
```

Do not supply secrets in frontend environment variables, source control or logs. Store server credentials with the Cloudflare project configuration.

## Verify after deployment

Build the exact release locally before using the verification script against a deployment.

```powershell
npm run build
$env:PREVIEW_URL = 'https://core-7es.pages.dev/'
node scripts/verify-preview.mjs
```

The script checks asset MIME types, canonical sitemap URLs against the built sitemap, duplicates, robots, and representative deep links. Full browser route coverage runs in CI. Also verify current standings and stage navigation; use a controlled test environment for admin changes. If a release breaks production, assess the previous known-good Cloudflare deployment without blindly rolling back database changes.
