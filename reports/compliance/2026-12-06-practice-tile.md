# Compliance review: practice-tile (admin Traffic tiles)

**Date:** 2026-12-06
**Verdict:** CLEAR (GO for 90e9b718)

## Scope
- `git diff origin/phase-4c (00c9192d) origin/practice-tile (90e9b718)`, one commit: "Admin Traffic: Practice started counts landing-page answers too".
- Files: `admin.html` (copy for the trend card, `admin.js?v=19` to `v=20`), `admin.js` (Traffic and Practice tiles, trend chart, funnel labels), `tests/admin-dashboard-test.js`, `tests/fixtures/admin-stats-fixture.js`.
- Reviewed under the owner's lean-compliance rule (2026-11-21): only real legal problems.

## What the change does
The Traffic tab's "Practice started" and "Landing → practice" tiles now add `qlink_answered` (an answer on a landing page or an ad question link) to `first_question` (a first answer in the app). The daily chart, the funnel step and the Practice tab tile are relabelled "signed in", because `admin_traffic_days` only counts `first_question` per day.

## Checks
- **New data collection:** none. `qlink_answered` is an existing event, already in `track.js` (allow-lists at lines 99 and 103), `core/landing.js` and the existing migration `20261208000001_funnel_steps.sql`, and the funnel bar was already shown on this dashboard. The diff has no new events, `fetch`, beacons, storage, RPCs or SQL.
- **External requests:** none added. The only script change is the cache-buster `admin.js?v=20`, which loads from the same origin.
- **Personal data exposure:** none. The tiles show totals from data the admin RPCs already return. No per-user rows, emails or identifiers were added. `admin.html` stays `noindex, nofollow` and unlinked, and access control is unchanged.
- **Wording accuracy:** the labels and notes describe the sum correctly ("on the landing page or in practice", and "(signed in)" for the in-app-only series). The code comment accepts a small double count when someone answers on the landing page and then again in the app. This is an internal metric, not an advertising claim, so it raises no FTC or CCPA issue. If anyone ever quotes this figure publicly (for example in a "X% got it right" or "N students practising" hook), check the double count against the source data first.
- **Public pages and privacy text:** no public page changed. Because nothing new is collected or shared, the privacy notice, retention policy and consent flows need no update.
- **Trademarks and advertising rules:** no SAT, PSAT or College Board marks are added, and there are no public claims.

## Findings
None.

## External requests found
None new in this diff.

## Open questions for the owner or a lawyer
None.
