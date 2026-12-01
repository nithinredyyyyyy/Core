# LUDEX

LUDEX is a React + TypeScript esports tournament catalogue and statistics site. It uses Vite, React Router, Capacitor for Android/iOS shells, and a responsive desktop/mobile interface. Tournament data is curated and bundled with the app; no live-feed or account backend is connected.

## Stack and requirements

- Node.js 22 or newer and npm
- React 19, TypeScript 5.7, Vite 8, React Router 7
- Capacitor 8 for native Android and iOS packaging
- Android: Android Studio, Android SDK and emulator/device
- iOS: macOS and Xcode

## Install and run

```sh
npm ci
npm run dev
```

Build and preview the production bundle locally:

```sh
npm run build
npm run preview
```

## Checks

```sh
npm run typecheck
npm run lint
npm run format:check
npm test
npm run test:e2e
npm run ci
npm audit
npm audit --omit=dev
```

`npm run ci` includes TypeScript, ESLint, formatting, Vitest, importer tests and the production build. Playwright covers the sitemap route matrix and responsive/accessibility checks; it requires Chromium (`npx playwright install chromium`).

## Tournament data

Typed tournament interfaces live in `src/data/tournament-types.ts`. Match aggregation is in `src/data/tournament-statistics.ts`; the legacy catalogue and existing team/player/news data remain under `src/data.ts` and `src/data/`. Validated tournament additions and updates are stored in `src/data/tournament-updates.json` and applied to the catalogue by stable event ID.

The input contract is [data-entry/tournament.schema.json](data-entry/tournament.schema.json), and [data-entry/tournament.template.json](data-entry/tournament.template.json) shows the supported sections: overview, date range, schedule, standings, prizes, participants, rosters, event-specific scoring, match results, player statistics, awards and news links. Replace all sample content and example URLs before import.

### Add a tournament

1. Copy the template to a working JSON file. Set a unique lowercase ID, ISO start/end dates, correct status, source URL/label and verification status. Use `pending_verification` until the entered facts have been checked.
2. Fill only facts supported by the cited source. Unknown fields should be omitted or marked as not announced where the application requires a value; do not infer placements, rosters or prize money.
3. Preview validation and the import summary without writing:

   ```sh
   npm run data:import -- --dry-run path/to/tournament.json
   ```

4. Add the record:

   ```sh
   npm run data:import -- path/to/tournament.json
   ```

The importer rejects IDs already present in either the base catalogue or updates file. It validates the JSON Schema plus dates/status, URL protocols, duplicate ranks/teams, rosters, match placements, tournament-specific point totals and complete-match aggregates.

### Update standings or match data

Use a partial JSON record with the existing tournament ID and explicitly pass `--update`:

```sh
npm run data:import -- --dry-run --update path/to/tournament-update.json
npm run data:import -- --update path/to/tournament-update.json
```

By default, array sections merge by stable key (team name, match ID, stage, etc.), preserving rows not included in the update. To replace a whole section and remove rows omitted from the input, request that explicitly, for example:

```sh
npm run data:import -- --update --replace-section standings path/to/tournament-update.json
```

For complete match coverage, set `matchCoverage` to `complete`, provide the event match count, scoring rules and all match rows. The importer recomputes team totals and rejects mismatches against supplied overall standings. `partial` records calculate only the matches entered and are labeled as partial. Events can use different elimination, placement and tie-break rules.

Tournament information is not automatically scraped. Recheck source pages manually, record `lastVerifiedAt` in UTC, choose `verified`, `partially_verified` or `pending_verification`, and note known conflicts in `dataNotes`. This keeps snapshot data and its limits visible without presenting it as live.

## Cloudflare Pages

Cloudflare Pages settings:

- Build command: `npm run build`
- Build output directory: `dist`
- Node.js: 22
- SPA fallback: `public/_redirects`
- Response headers: `public/_headers`

The sitemap is emitted from the app catalogue; `/robots.txt` and `/sitemap.xml` are static build assets. After a branch preview is available, use its confirmed URL (not the production host by default) to verify it with:

```powershell
$env:PREVIEW_URL = 'https://<confirmed-preview-host>/'
node scripts/verify-preview.mjs
```

Cloudflare Pages project/Git integration settings are managed in the Cloudflare dashboard and are not stored in this repository. If Git integration is enabled, pushing to its production branch can deploy automatically; do not push or merge to that branch without deployment authorization. No Cloudflare deployment is performed by `npm run ci`.

## Capacitor

```sh
npm run build
npx cap sync
npx cap open android
npx cap open ios
```

Android builds require Android Studio/SDK. iOS builds require macOS/Xcode. Flutter and Dart are not used.

See [docs/NATIVE_BUILDS.md](docs/NATIVE_BUILDS.md) for the supported JDK, Android SDK, Gradle, Xcode, signing, and reproducible build steps.

## Routes

- `/` Home
- `/tournaments` and `/tournaments/:id`
- `/teams` and `/teams/:id`
- `/players/:id`
- `/rankings`, `/pickems`, `/news`, `/news/:id`, `/calendar`, `/search`, `/favorites`
