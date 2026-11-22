# Production deploy: content-release-1 @ 39e19c9, 2026-11-22

Deployer: examstdy-deployer. Staging was skipped (owner, 2026-11-19), so a short local preflight ran instead.

## What shipped
Reviewed SAT content: math-quality fixes, about 3,367 new Math items (math.json now 18,629 rows), the Writing refill and style fill, 369 Reading items, retirements and relabels (data/legacy/renames.json). Also the stale-weak-spot fix, hidden empty topics (the unscored Foundations domain, Arithmetic and Number Sense, is never offered because none of its items are servable), early-tap replay in account.js, and the merge of production c020d16 (past papers, already live). Busters: script.js v41, coach.js v16, core/variety.js v4, packs/registry.js v10, SAT pack.js `?v=18795900`, account.js v39; DATA_VERSION fb6a01019947; SHELL_VERSION 98 in source, 3741931567 after the build.

## Gate
- Tester PASS for 939138c (`reports/testing/2026-11-22-content-release-1-r2.md`) and a delta PASS for exact commit 39e19c9 (`reports/testing/2026-11-22-content-release-1-r3.md`, "Delta: 39e19c9" section). Earlier round: `reports/testing/2026-11-21-content-release-1.md`.
- Compliance GO (CLEAR) for exact commit 39e19c9 (`reports/compliance/2026-11-21-content-release-1.md`, last entry "Delta review: 939138c to 39e19c9").
- `origin/production` c020d16 is an ancestor of 39e19c9 (checked after fetching, and again right before the push).
- Migrations: none. Edge Functions: none.

## Preflight (Render-like build of 39e19c9 using render.yaml's buildCommand, mock backend)
- Build OK. The built sw.js SHELL_VERSION is 3741931567, the same value the tester's SW probe saw.
- phase4c-unit 276/0, exam-routing 157/0, csp 49/0.
- The tester's cr1 probes (returning learner, stale due, SW update) passed in r3. They were not run again here.

## Push
`origin/production` went from c020d16 to **39e19c9** (fast-forward, no force) at 06:01:42 UTC. Render was serving script.js?v=41 by 06:02:32 UTC.

## Live checks on https://examstdy.com: all passed
- 200 (25/25): /, /index.html, the 5 exam paths, /jee/ /upsc/ /mpsc/, privacy, confirm, checkout, admin.html, /auth/confirm/, /trademarks/, /insights/, sw.js, backend.js, config.js, manifest, packs/registry.js, core/loader.js, core/pyq.js, data/v4/math.json.
- Byte-identical to the local 39e19c9 build (25/25): index.html, neet/ upsc-pre/ mpsc-pre/index.html, sw.js (DATA_VERSION fb6a01019947, SHELL_VERSION 3741931567), script.js, coach.js, account.js, core/variety.js, core/exam-packs.js, core/pyq.js, packs/registry.js, packs/sat/pack.js, packs/upsc-pre/pack.js, packs/mpsc-pre/pack.js, privacy.html, admin.html, checkout.html, parent.js, core/plans.js, styles.css, data/v4/math.json, data/v4/reading.json, data/v4/writing.json, data/legacy/renames.json.
- Chrome, signed out: on / the page loads coach.js?v=16, core/variety.js?v=4 and script.js?v=41, and there is no Arithmetic or Number Sense text. Past papers are still served: `PYQ.sittings(RUNNER.pack())` returns 22 for upsc-pre and 20 for mpsc-pre.
- At 1280x800 and 360x740: /, the 5 exam paths, /privacy.html, /admin.html and /insights/ had no console errors and no horizontal scroll (36/36).
- SAT, signed in: the practice dialog and served pools can't be opened on live without an account. math.json still holds easy rows (11,796); variety.js leaves them out at serve time (MIN_DIFFICULTY "medium"), and script.js keeps the unscored Foundations topics out of the dialog. Both files are byte-identical to the build the tester checked: the r3 SW probe found Arithmetic and Number Sense hidden and no easy question served.

No rollback was needed.
