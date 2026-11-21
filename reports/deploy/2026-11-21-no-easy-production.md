# Production deploy: no-easy-copy @ 0ac562f, 2026-11-21

Deployer: examstdy-deployer. Staging was skipped (owner, 2026-11-19), so a short local preflight ran instead.

## What shipped
No easy questions served in any exam or mode (MIN_DIFFICULTY "medium" in core/variety.js); SAT route cuts re-tuned (R&W -0.13, Math 0.13); saved-state migration; new browser-only key `satprep:weak-levels`; the score-explainer sentence ("our tests leave out easy questions"); the privacy line for `satprep:weak-levels` with PRIVACY_UPDATED 2026-11-21. Busters: script.js v37, coach.js v13, core/runner.js v19, core/mock.js v11, core/variety.js v2, account.js v37, brand.js v16; SHELL_VERSION 91.

## Gate
- Tester PASS for c4a33aa (`reports/testing/2026-11-21-no-easy-r2.md`) and a delta PASS for exact commit 0ac562f (`reports/testing/2026-11-21-no-easy-copy.md`).
- Compliance GO WITH CHANGES for 25bbcb7 (`reports/compliance/2026-11-21-no-easy.md`; F1 is the only change and it was applied) and GO for 0ac562f covering `25bbcb7..0ac562f` (`reports/compliance/2026-11-21-no-easy-copy.md`, which confirms that F1 is satisfied).
- `origin/production` 9b31e0e is an ancestor of 0ac562f.
- Migrations: none. Edge Functions: none. The only file under `supabase/` that changed is `_shared/brand.js` (PRIVACY_UPDATED). The pages load it, and no function reads PRIVACY_UPDATED, so no function deploy is needed.

## Preflight (Render-like build of 0ac562f from render.yaml's buildCommand, mock backend)
- phase4c-unit 276/0, exam-routing 158/0, csp 49/0.
- no-easy-ui-probe 75/1. The 1 failure is the known 11-question guest trial (mpsc-pre, 1 sample of 5). It also happens on production 9b31e0e, and the tester recorded it as not caused by this branch. Every SAT check passed: the practice dialog offers only Auto, Mixed, Medium and Hard; saved easy choices map to Medium; the resumed full test has no easy items; the route cuts are the new values.

## Push
`origin/production` went from 9b31e0e to **0ac562f** (fast-forward, no force) at 10:08:00 UTC. Render was serving script.js?v=37 by 10:08:36 UTC.

## Live checks on https://examstdy.com: all passed
- 200 (23/23): /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, /insights/, sw.js, backend.js, config.js, manifest, packs/registry.js, core/loader.js.
- Byte-identical to the local 0ac562f build (18/18): index.html, neet/index.html, privacy.html, sw.js, script.js, coach.js, core/runner.js, core/mock.js, core/variety.js, account.js, brand.js, packs/sat/scoring.js, styles.css, admin.html, checkout.html, confirm.html, auth/confirm/index.html, trademarks/index.html.
- Chrome, signed out (27/0). Guest trials, 3 per pack, checked against the raw bank levels: jee-main, jee-adv, neet, upsc-pre and mpsc-pre had 0 easy items in 151 questions. The SAT has no guest trial, and signed-in SAT practice can't be run on live without an account, so the SAT side rests on the byte-identical files plus the preflight checks above. No "Easy" text on the practice screen. /privacy.html shows the 2026-11-21 date and the `satprep:weak-levels` line.
- At 1280x800 and 360x740: /, the 5 exam paths, /privacy.html, /admin.html and /insights/ had no console errors and no horizontal scroll.

No rollback was needed.
