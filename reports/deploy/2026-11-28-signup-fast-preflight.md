# Preflight: signup-fast (0807ad71), 2026-11-28

Deployer: examstdy-deployer. Staging site not set up yet (owner, 2026-11-19), so this is the local stand-in for steps 1 and 3.

## Release
- Branch `signup-fast`, head 0807ad71. Cut from origin/production 5172f2c1. origin/production was still 5172f2c1 at fetch time and just before the push, so no hotfix was lost and nothing untested was merged.
- `git diff --stat a6715f89..0807ad71`: only `reports/testing/2026-11-27-signup-fast.md` and `reports/compliance/2026-11-27-signup-fast.md` (report-only).

## Gate
- Tester: PASS against a6715f89, `reports/testing/2026-11-27-signup-fast.md`.
- Compliance: GO against a6715f89 (F1, F2, F3, F6 resolved), `reports/compliance/2026-11-27-signup-fast.md`.
- Only report files changed since a6715f89, so both passes cover 0807ad71.

## Migrations
- New: `supabase/migrations/20261208000001_funnel_steps.sql` (adds qlink_answered, signup_opened, signup_submitted to site_events and track_event). NOT applied to prod. It is left for the owner, as instructed.
- The page is safe without it:
  - `track.js` now sends the three new types as bare counts.
  - The `track` Edge Function (`supabase/functions/track/index.ts`) passes any event with a string `type` to `track_event()` and always answers 204. A failed rpc is swallowed.
  - The applied `track_event()` (`20261119000001_site_stats.sql`, lines 174 to 179) returns `'invalid'` for a type outside its list, so nothing is inserted and nothing errors. The new events are simply not counted until the migration is applied.
- `supabase/functions/_shared/brand.js` changed: PRIVACY_UPDATED went to 2026-11-27. Render serves it to the pages, so the live privacy notice is correct. The `family` function also imports it. That only matters for function output and only after a `functions deploy`, which is the owner's. Not needed for this release.

## Local Render-like build (tests/route-server.js, render.yaml buildCommand)
- Stamped SHELL_VERSION 3585580379 (source 104).
- These all returned 200: /, /upsc-pre/, /jee-main/, /jee-adv/, /neet/, /mpsc-pre/, /privacy.html, /confirm.html. The aliases /upsc, /jee and /mpsc answer 301 to their directory.
- Browser checks: 20/20.
  - /upsc-pre/?q=hs8k43xuyy at 1280 (desktop Chrome) and at 360 (Instagram Android UA): question first, a tap on D answers it, the sign-up panel is one screen (email, password, birth year, country).
  - Instagram: no Google button and no Google script. Desktop keeps the Google button.
  - No horizontal scroll, no console errors, no 18+ wording.

## Suites (mock backend), on 0807ad71
The machine was heavily loaded by other sessions (load average up to about 630, hundreds of leftover test Chromes). Several runs timed out or crashed on navigation or protocol timeouts. Every scenario was then re-run until it completed:
- question-link-test 140/0, inapp-test 26/0, intent-test 50/0, phase4c-unit-test 276/0, site-stats-test 168/0, phase4c-sql-test 199/0.
- onboarding-test 208/0 (the first run timed out under load).
- exam-routing-test 157/0 (the first run timed out after 157 passes).
- signup-fast-test, by scenario, all 0 failed:
  - inapp, onescreen and grade: 49;
  - minors and track: 29;
  - elsewhere: 14;
  - waiting and google: passed in a run where elsewhere and keysource crashed on timeouts;
  - keysource and downloads: 22.

The full 183-suite sweep was not repeated. The tester ran it on a6715f89, and the code is identical.
