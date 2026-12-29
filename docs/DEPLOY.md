# Production deployment

The canonical public CORE site is `https://core-7es.pages.dev`. Cloudflare Pages project **core** builds automatically from GitHub `main`. Its `wrangler.toml` binds the existing `core-esports` D1 database. The Workers hostname is an older separate deployment; do not deploy or redirect it as part of the ordinary Pages release. Plan any legacy URL migration separately.

## Release

1. Keep changes on a branch. Run `npm ci`, `npm run ci` and `npm run test:e2e`. Resolve failures before merging into `main`.
2. Back up D1 before any migration or bulk standings import. The scoreboard import requires no new database migration. Never use a production database to run destructive tests.
3. Merge the reviewed release to `main` and confirm the Cloudflare **core** production deployment points to that exact commit. If manual deployment is necessary, build the same clean commit and use:

```sh
npm run build
npx wrangler pages deploy dist --project-name core --branch main
```

Do not supply secrets in frontend environment variables, source control or logs. Store server credentials with the Cloudflare project configuration.

## Verify after deployment

```powershell
$env:PREVIEW_URL = 'https://core-7es.pages.dev/'
node scripts/verify-preview.mjs
```

The script checks actual asset MIME types, all sitemap URLs for the canonical origin and duplicates, robots, and representative deep links. Also verify live match counts and both poster formats, then check the admin login/logout and importer in a controlled test environment. Full browser route coverage runs in CI. Revert to the previous known-good Cloudflare deployment if a release breaks production, without rolling back unrelated data migrations blindly.
