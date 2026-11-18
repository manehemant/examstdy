# M0 acquisition branch: tester report, 2026-11-18

Branch `m0-acquisition` at 1e2e32a (base phase-4c b4659fe). Tester: satprep-tester (report relayed by the coordinator; the tester does not write repo files).

**Verdict: FAIL** (one bug). Everything else asked for passes.

## Bug 1 (medium): in-page sign-in from guest mode drops the utm tags before they are read
- Steps: `/upsc-pre/?utm_source=ig&utm_campaign=in-launch-upsc-2612&utm_content=a-v1` → Sign up → adult birth year → Google (mock) → birth-year panel → submit. Expected acq instagram / in-launch-upsc-2612 / a-v1; actual all null, `recordAcquisition()` → `{saved:false}`.
- Cause: account.js:1134 `location.replace(location.pathname + location.hash)` drops `location.search` (also 1065, 1128). Every ad visitor starts in guest mode.
- Works when the page reloads with the same URL (GIS `location.reload()`).
- Also untagged by reading the code: Google redirect fallback (`redirectTo: siteUrl()`) and email-link sign-in (`emailRedirectTo: siteUrl()`).
- acquisition-test calls `recordAcquisition()` directly, so it never exercises this flow.

## Note (low)
Write-once is "first write wins": an untagged adult can set whitelisted tags once within 24 h via the `acquisition` action. Self-reported, own row only.

## Passed
- Developer suites on the branch: acquisition 60/0, admin-dashboard 49/0, phase4c-sql 182/0, p4c-sql-attack 89/0, site-stats 108/0, phase4c-unit 273/0, adults-first 157/0, payments 83/0, onboarding 187/0.
- "Fails identically on base" verified for banner-layout (17 vs 16/17, one flaky check on both), dashboard-pack (2 on both), platform-practice (F8 on both), loader (2 on both). Other 23 not checked.
- Real Chrome vs mock (63/64; the one failure is Bug 1): fbclid stripped and other params kept at 1440 and 360; adult email sign-up export shows facebook / in-launch-upsc-2612 / a-v1; nothing in local/sessionStorage; under-18 never reaches sign-up; junk values nulled; admin table renders and escapes markup at 1440 and 360; "Not available yet" when the RPC is missing.
- Adversarial SQL (13/0): students cannot write acq_* by update, insert, RPC, auth.users, or metadata; stale session setting not applied; write-once holds.
- Privacy row, short line, retention line, CONSENT_NOTICE_VERSION 2026-11-e in both places, cache-busters consistent; `node --check` clean.

## Not tested
Real Supabase / Edge Function / GIS round trip; trigger order on real GoTrue; the other 23 baseline-failing suites.

Tester scripts (untracked, in the tester's worktree): tests/m0-acquisition-tester.js, tests/m0-sql-adversarial.js, tests/m0-probe-google.js.
