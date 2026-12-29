# CORE Esports production and store readiness

This is an engineering launch checklist, not a legal compliance certification. The canonical site is `https://core-7es.pages.dev`.

## Release gates

- [ ] CI: all type, lint, formatting, unit and browser checks pass on the actual release commit. Keep the scoreboard importer changes separate from production until the full pull request suite passes.
- [ ] Data: validate imports against official scorecards, preserve the existing fixture identity, show source and verification timestamp, and reconcile cumulative standings. Do not automatically publish a disputed rank or score. Liquipedia automation needs approved documented API access; the CSV/TSV/JSON importer is the interim workflow.
- [ ] Admin: verify login throttle, same-origin mutations, session revocation and audit logs in a controlled environment. Rotate any exposed credentials; never store secrets in the web bundle or repository. Confirm production configuration and test using non-production fixtures.
- [ ] Backup and recovery: confirm D1 backup/export, retention, restore procedure and rollback operator before a data migration. Verify rollback with a non-production copy first.
- [ ] Public API: verify published-only data, accurate status and last checked time, fallback state when API is offline, and canonical host.
- [ ] Responsive QA: verify key routes at small phone, tablet and desktop sizes; actual Android and iOS WebViews; text scaling, keyboard navigation, loading and empty/error states, downloads/sharing, and reconnect after offline.
- [ ] Native: create signed Android AAB and iOS archive using verified accounts and current SDK versions, run on physical devices, and test public live-data requests. Public viewers use device-local profile storage, not a server account. Admin management remains on the secure web interface.
- [ ] Privacy and support: operator identity, monitored public contact address, verified retention and third-party handling; draft notice below requires owner and legal review before public release. Add published privacy/support URLs to app and store listings. Verify all SDKs, web requests and native permissions before declaring data use.
- [ ] Content rights: verify licences/permission for tournament, team and player assets and feeds; add attribution where required. An attribution statement alone is not permission. Maintain a corrections and copyright-removal contact; avoid implying an official publisher/organizer affiliation.
- [ ] Stores: review current Google Play User Data, Data safety, content-rating and target audience requirements; Apple privacy disclosures, age rating, support and App Review guidelines. Confirm target audience, content rights, app functionality and reviewer access. Do not claim any store approval before the stores confirm it.
- [ ] Monitor: set up error/crash and data-freshness monitoring with privacy-respecting configuration; review the live public API and backup/restores. A successful deployment is not proof of all QA or compliance gates.

## Public viewer data inventory (verified in source, pending runtime verification)

- Local browser/WebView storage: optional viewer display name, bio, region, favorite game, selected avatar image, display preferences, local alert snapshots, saved favorites, local Pick’ems and submitted-pick state. The current public viewer UI does not persist these to a server account. The local clear-data action removes the six CORE keys, without deleting unrelated origin data or server admin sessions.
- Browser Notification permission is optional and alerts are checked while CORE is open; there is no verified background push service.
- Public requests and third-party image/link traffic (application fonts are bundled locally) can expose ordinary request metadata (for example IP address and browser/device information) to hosting and asset providers. Confirm actual provider settings, log retention, destinations and SDK behavior before saying these data are not collected.
- Admin authentication is a separate restricted web service: admin account and password hash, session ID and expiry, IP and user-agent associated with admin sessions/audit logs, administrative actions. Server-side session revocation must be verified.
- Public esports data includes team, player, tournament and match information and images. Verify sourcing/rights, the lawful basis where personal information is involved, and correction/removal procedure.
- No claim is made here about production analytics, advertising, third-party sharing, children, retention, or statutory compliance without a reviewed runtime inventory.

## Official store references (checked 29 Dec 2026)

- Google Play: https://support.google.com/googleplay/android-developer/answer/10144311 and https://support.google.com/googleplay/android-developer/answer/10787469 — privacy policy and accurate data-safety declarations, even for apps without sensitive data.
- Google Play account deletion: https://support.google.com/googleplay/android-developer/answer/13327111 — review if an app permits account creation; the current local viewer profile is not a cross-device server account. Recheck if account syncing is introduced.
- Apple App Review: https://developer.apple.com/app-store/review/guidelines/ and https://developer.apple.com/app-store/review/ — privacy, support, content rights, app quality and review requirements.
- Apple account deletion: https://developer.apple.com/help/app-review/guideline-reference/5-1-1-account-deletion/ — review if public account creation is introduced.

## Draft privacy and terms pages — not a published policy

Before release, confirm the full operator name and monitored support/privacy email, hosting and external services, actual log retention and deletion response process, jurisdiction and legal review. Do not publish placeholders or unsupported assurances.

**Privacy notice draft:** CORE Esports provides public esports coverage. The optional viewer profile, photo, favorites, Pick’ems and preferences are currently saved on your device, not linked to a public server account. You can clear this local data from Profile → Sign out on this device, or through browser/app storage settings. Optional alerts require browser permission and do not run in the background. CORE's website and public API use Cloudflare; external assets and links may be served by other providers. Network requests can include technical information needed to deliver and support the service. Restricted admin users have separately managed account, session and audit records. Contact [verified public CORE address] for privacy and correction requests. Confirm the exact operator, data processing, retention, recipients and rights procedure before publication.

**Terms/disclaimer draft:** CORE Esports is an independent esports-information project. Tournament and player information may be delayed, changed or incomplete; consult the relevant organizer for official decisions. Pick’ems are informational predictions saved locally, not a wagering or prize service. Third-party names, marks and images are used only where authorised, with ownership remaining with their respective holders; confirm permissions and remove unlicensed assets. Do not attempt unauthorised access or disruption. Corrections, support and rights requests can be made through [verified public CORE address]. Review jurisdiction, operator and applicable legal requirements before publishing.
