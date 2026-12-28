# Fast match updates

Use an authenticated CORE admin account on a deployment of this branch. No database migration or new service is required. The feature imports results for one existing match at a time and does not change tournament status, dates, seeds or winner rules.

1. Check tournament scoring rules, canonical team IDs and stage/group assignments. Confirm the actual match number, date and map against an authorized complete scorecard. In Admin → Tournaments → Matches choose the corresponding empty fixture. If the played fixture is missing, create it only after checking existing records. Leave postponed or unassigned drafts alone.
2. Expand **Import scoreboard**. Enter the public HTTPS reference link (no query or fragment), the local time the source was observed, and independently confirm the field size. For Liquipedia use only data you have permission to reuse and credit the original page. Links are recorded in the admin audit log and never fetched. The provider label is attribution, not verification.
3. Paste plain CSV or tab-separated rows, or upload a UTF-8 text file up to 64 KiB. No quoting or thousands separators. Use the Team IDs list. Supply the first three columns, optionally bonus and then total. Use whole numbers and finishing positions, even if the points table is sorted differently. Synthetic example

       team_id,placement,eliminations,bonus_points
       alpha,1,2,0
       beta,2,9,0

   A JSON array of objects with the same keys also works. Optional total_points must match configured scoring. The importer supports up to 90 teams. Invalid or unknown rows stay in the local editor until corrected. Changing matches or reloading discards the preview. There is no persistent queue.

4. Check every row, aggregate eliminations, points, date, stage and map before confirming review and publishing. The API validates the roster against scoped seeds where present. Without seeds, verify participation manually against the organizer. Replaying an identical board for the same match ID does nothing. A different board cannot replace existing results via import. The separate standard editor is still for intentional corrections. Verify standings and match results after refreshing the public detail. A duplicate fixture with a different ID is a separate record.
5. For a backfill, repeat in played order and reconcile cumulative standings after each match. Require full official scorecards, source links and timestamps, canonical mappings, and authorization before changing live data.

## Provider integration

src/utils/scoreboard.ts defines CORE's internal ScoreProvider contract. The registry is intentionally empty. No automated Liquipedia page requests, contributor API, guessed LPDB endpoint or credentials are included. See https://liquipedia.net/api and https://liquipedia.net/api-terms-of-use for approval, licensing, attribution, permitted caching and rate limits.

After approval implement the adapter server-side using documented identifiers and schema. Keep credentials in Worker secrets. Bind provider match IDs to verified CORE fixtures. Prefer authorized webhooks if available. Otherwise use a scheduled Worker within confirmed free limits, with bounded retries respecting Retry-After, provider-permitted caching, revision checkpoints and a durable review queue. Pages alone does not schedule polling. Never pass an admin session into a scheduled job. Verify trusted feed authorization separately and preserve the same validation and transactional publication guarantees. These automated steps are pending source access.
