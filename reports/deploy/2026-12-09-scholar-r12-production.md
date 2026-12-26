# Production deploy: scholar-r12 15f86daf

**Verdict: DEPLOYED.** examstdy.com serves release 12, with the new Content-Security-Policy header for `/confirm.html`. All 50 header, CSP, byte, route and cache-buster checks pass, and all 177 live browser checks pass. confirm.html runs under the live CSP with no violations. There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. As for releases 10 and 11, the operator ran the git side.
- **Release:** scholar-r12 @ 15f86daf (release 12).
  - **privacy.html:** no College Board marks or footnote. "SAT® Suite" / "PSAT™ and SAT®" become "the paused practice for the US college-entrance tests", the example exam is now "the Class 7 scholarship exam". There is a new paused-exam clause on the parent page item: a paused exam isn't shown or offered, but stays saved with the child's profile and in the data download, and can be removed on request. The `data-tm-line` footnote has been removed; the Trademarks link stays.
  - **checkout.html:** the College Board footnote has been removed (the page shows no mark, because `examName()` strips ®/™). A comment says the footnote must come back if a SAT plan is ever sold. Loads `checkout.js?v=6`.
  - **confirm.html:** the footnote (`#cfTmLine`) shows only while ® or ™ is on the card. Its inline script changed, so render.yaml's CSP for `/confirm.html` now allows `sha256-b+Viy7RstxYpGukkhOtH5IgnkxXczOjq8szJmbsWWY8=` in place of `sha256-KLkKcVehEHLMR3s3g4HCxJEpBpmeupaxnc90UtNSjwk=`.
  - **checkout.js, core/plans.js:** in child mode, checkout and Settings billing show no prices and none of the parent's payments (closes compliance r11 N5/N6). `index.html` loads `core/plans.js?v=14`.
  - **sw.js:** SHELL_VERSION is 145 in the source.
- **Production head:** b909e76a, a fast-forward from 0ad710d0 without force. Output: `0ad710d0..b909e76a -> production`. The operator pushed it on 2026-12-09 at 17:30 IST.
  - b909e76a is 15f86daf with reports merged in: the release 11 deploy report (deploy-scholar-r11) and the release 12 gate reports (scholar-r12-test 9fc659bc and scholar-r12-compliance 2377c523).
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds on 15f86daf stand in for the preflight. That includes confirm.html under render.yaml's real headers with `tests/csp-server.js` (`reports/test/2026-12-09-scholar-r12-15f86daf.md`).

## Prepare (operator)
- The deploy head is `deploy-scholar-r12` @ b909e76a, checked out in the worktree `.claude/worktrees/deploy12`. After a fetch, `origin/production` is b909e76a.
- `git diff --stat 15f86daf b909e76a` lists 8 files, all reports:
  - `reports/test/2026-12-09-scholar-r10-f77561ad.md`
  - `reports/compliance/2026-12-09-scholar-r10-delta-f77561ad.md`
  - `reports/deploy/2026-12-09-scholar-r10-production.md`
  - `reports/test/2026-12-09-scholar-r11-aacc2238.md`
  - `reports/compliance/2026-12-09-scholar-r11-delta-aacc2238.md`
  - `reports/deploy/2026-12-09-scholar-r11-production.md`
  - `reports/test/2026-12-09-scholar-r12-15f86daf.md`
  - `reports/compliance/2026-12-09-scholar-r12-delta-15f86daf.md`

  The shipped code tree is therefore exactly 15f86daf.
- `git merge-base --is-ancestor 0ad710d0 b909e76a` succeeds: the previous production (release 11) is an ancestor, so no hotfix is lost.
- `git diff --stat aacc2238 15f86daf`: checkout.html, checkout.js, confirm.html, core/plans.js, index.html, privacy.html, render.yaml (the `/confirm.html` CSP line only) and sw.js. The rest is tests (`tests/scholar-r12-test.js`, csp-test, exam-routing-test, mock-test, phase4c-unit-test) and `reports/dev/2026-12-09-scholar-r12.md`. There are no `supabase/` files.

## Gate (both passes for 15f86daf)
- **Tester:** PASS for exactly 15f86daf, `reports/test/2026-12-09-scholar-r12-15f86daf.md` (scholar-r12-test 9fc659bc).
  - confirm.html under the real CSP: 37/0. Every inline-script hash is in its page's CSP. Suites: scholar-r12-test 44/0, csp-test 49/0, phase4c-unit-test 276/0, payments-test 87/0, onboarding-test 199/0, exam-routing-test 162/0, mock-test 255/0 and others.
  - no-psat89-test 26/1 is the same as on aacc2238, so it isn't new. The regression sweep was 667/1, from a stale probe expectation.
  - **Bug 1 (low now; blocks Plans go-live):** with Plans on, Settings > Plan and billing says "PSAT™ and SAT® practice is free, with no limit" with no footnote (`core/plans.js:377`, and `:299` in the pricing view). Production can't show it: `FEATURES.plans` is false.
- **Compliance:** PASS WITH NOTES for the delta aacc2238..15f86daf, `reports/compliance/2026-12-09-scholar-r12-delta-15f86daf.md` (scholar-r12-compliance 2377c523).
  - **Conditions:** none for r12. N1 (the same line as tester bug 1) blocks the Plans go-live release, not this one. N2 to N4 are notes.
  - privacy.html is in this delta and compliance reviewed it. The notice's wording changed, but no new data is collected.

## Migrations and functions
- **Migrations:** none. No file under `supabase/` changed.
- **Edge functions:** none to deploy for this release. The owner's pending functions deploy (needs-owner B) is unaffected.
- **render.yaml:** one header value changed, the `/confirm.html` CSP. Render applied it with this deploy: the live header now matches the new value exactly (below).

## Render
- **Live within about 2 minutes of the push:** the first poll at 17:32:15 IST already found the release live. index.html loads `core/plans.js?v=14`, checkout.html loads `checkout.js?v=6`, and the `/confirm.html` CSP header has the new hash. I didn't see the moment it switched.
- **SHELL_VERSION:** the build replaces it with a checksum. The live value is 2332345168; release 11's was 2682716850. Because the value changed, installed users get the update bar.
- **CSP for `/confirm.html` (the live header):**
  - It is exactly the value of render.yaml's `/confirm.html` entry at b909e76a.
  - It contains `'sha256-b+Viy7RstxYpGukkhOtH5IgnkxXczOjq8szJmbsWWY8='` and no longer contains `sha256-KLkKcVehEHLMR3s3g4HCxJEpBpmeupaxnc90UtNSjwk=`. `script-src` is `'self' 'sha256-/CvEV3wTrDi0TMgkeEC+xZpyXccoT3hZXoCIL4TwasY=' 'sha256-b+Viy7RstxYpGukkhOtH5IgnkxXczOjq8szJmbsWWY8='`.
  - **I hashed the live confirm.html myself.** It has 2 inline scripts:
    - the theme script in `<head>` (281 characters) hashes to `sha256-/CvEV3wTrDi0TMgkeEC+xZpyXccoT3hZXoCIL4TwasY=`;
    - the page script (40143 characters) hashes to `sha256-b+Viy7RstxYpGukkhOtH5IgnkxXczOjq8szJmbsWWY8=`.

    Both are allowed. The page has no inline event-handler attributes.
- **Byte-for-byte check against b909e76a (the worktree files; same code as 15f86daf):** every file below is identical live, with raw bytes matching.
  - **Changed in this release:** checkout.html, checkout.js, confirm.html, core/plans.js, index.html and privacy.html.
  - **Unchanged controls:** core/strings.js, core/qtypes.js, backend.js, account.js, admin.html, styles.css, auth/confirm/index.html and packs/msse-7/pack.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters:** the live index.html loads plans.js v14, backend.js v55, strings.js v19 and styles.css v82. checkout.html loads checkout.js v6.
- **privacy.html source:** the live file contains no ®, ™, `&reg;`, `&trade;`, SAT, PSAT, NMSQT or "College Board", and has no `data-tm-line`.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/`.
- **Other routes:** these all answer 200:
  - `/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/`, `/checkout.html`, `/confirm.html` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r12-15f86daf.md`
  - `/reports/compliance/2026-12-09-scholar-r12-delta-15f86daf.md`
  - `/reports/deploy/2026-12-09-scholar-r11-production.md`
- **Result:** 50 passed, 0 failed. The two release-9 chunks were re-checked separately and are not counted (see D2).

## Live checks
- **Setup:** puppeteer-core (from `%USERPROFILE%\satprep-ops\tools`) in headless Chrome, through tests/lib.js `launch`, with downloads sent to a temp folder. `BASE_URL=https://examstdy.com/` was set in the process before tests/lib.js loaded, and the script checked that `L.BASE` was that URL.
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override). Every page except confirm.html had a cache-busting query; confirm.html was loaded at its exact URLs.
- **CSP violations:** each context recorded `securitypolicyviolation` events from before any page script ran. Console messages that mention Content Security Policy were collected too.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created, nobody signed in, and no form was opened or submitted. No button was pressed. No ops issue was filed.
- **Result:** 177 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | See Render above. Files and the new header were live by 17:32:15 IST. |
| 2 | confirm.html under the live CSP | PASS (28) | `/confirm.html` and `/confirm.html?a=consent&t=x`, at 1366 and 360 (4 cases). Each answers 200 with the new header. Each shows the invalid state, "This link doesn't work" / "It may have been copied incompletely. Try opening it from the email again." The `<head>` inline script ran (`data-theme` set), and so did the page script, which drew that state. **No CSP violation events and no CSP console messages**, no console or page errors, no sideways scroll. No ®/™ was on the card, and the footnote (`#cfTmLine`) stayed hidden. With the bogus token, the page made its 2 expected calls to the `links` function (allowed by connect-src) and got the invalid answer. With no token, it made no Supabase request. |
| 3 | Bytes, header, routes | PASS (50/50) | See Render above. |
| 4 | privacy.html | PASS (36) | With mr and en saved, at 1366, 390 and 360 (6 cases). Each answers 200 with its content, styled (not Times). There is no ®, ™, SAT, PSAT, NMSQT or "College Board" in the visible text, the title or the rendered DOM. All 4 new sentences are present (the two "paused practice for the US college-entrance tests" rows, "the Class 7 scholarship exam or JEE Main", and the paused-exam clause on the parent page item). No sideways scroll, no errors. |
| 5 | checkout.html signed out | PASS (14) | At 1366 and 360. It shows "Payments aren't set up yet". There is no Razorpay script element, `window.Razorpay` or request to razorpay, and **no request to supabase.co**. There is no mark and no `data-tm-line` footnote, no CSP violations, no sideways scroll and no errors. |
| 6 | `/`, `/msse-4/`, `/msse-7/` as a visitor | PASS (99) | mr and en at 1366, 390 and 360 (18 cases). Each answers 200 and draws the visitor page in the chosen language (the scholarship home at `/`), with Devanagari text in Marathi. Each runs `core/plans.js?v=14`. None of the forbidden wording (official/अधिकृत, guarantee, College Board, NMSQT), no sideways scroll, no console or page errors. |
| - | Layout and console | PASS | No horizontal scroll and no console, page or CSP errors on any page checked. |

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. The SW upgrade from release 11 was not tested live this time. SHELL_VERSION changed (2682716850 → 2332345168), which is what triggers the update bar.
- **D2 (re-checked, still served):** the two release-9 chunks still answer 200 with their old bytes, about 3 hours after the release 11 check.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **The result:** a plain request answered 200 with `cf-cache-status: MISS`, so Render's origin still serves them. A cache-busting request right after was a HIT (age 0).
  - **The control:** the 2026-12-07 chunk `operations.d3671126a88f.en.json` still answers 404 (BYPASS).
  - **Effect:** the same as before. Only a browser still on release 9's pack.js reads them, and they hold the old wording of two explanations, not learner data. If they still answer 200 tomorrow, the developer should look at how Render serves deleted static files (see Backlog).
- **D3 (new, not from this release):** `/auth/confirm/` is served with **no** Content-Security-Policy header. `/auth/confirm/index.html` gets render.yaml's `/auth/confirm/` CSP, but the directory URL, with or without a query, gets none.
  - The email confirmation links use the directory URL.
  - render.yaml's `/auth/confirm/` entry didn't change in r12, so this is older than this release. I don't know since when.
  - **Risk:** low. The page has no inline script and loads only same-origin scripts. But it lacks the CSP's protections (for example `frame-ancestors 'none'`) on the URL that is actually used.
  - **The tester's CSP server doesn't catch it:** it applies render.yaml's paths literally, so it can't see how Render matches paths.
- **Not covered live:**
  - The consent flow with a real token, and confirm.html's footnote with a mark on the card. That needs a real request, and the tester covered it under the real CSP (37/0).
  - Child-mode checkout and billing, which need a sign-in and Plans on.
  - Real phones, Safari and Firefox.
- Probe scripts are scratch files in `%TEMP%\deploy12\` (`bytes.js`, `live.js`, `hdr.js`, `cftitle.js`, adapted from `%TEMP%\deploy11\`), and are not committed. No server was started.

## Remaining
- **Owner:**
  - Nothing is required for this release.
  - **From compliance and the tester, for the Plans go-live list:**
    - N1 / tester bug 1, required: remove or reword the "PSAT™ and SAT® practice is free, with no limit" clause (`core/plans.js:377` and `:299`);
    - N3, optional: hide `#deletePlanNote` for minors;
    - N4: if a SAT plan is ever sold, restore checkout.html's footnote and stop stripping ®/™ in `examName()`;
    - the open question: whether any paused exam will still appear in plan copy or "Every exam on sale" (`checkout.js:171`).
  - **Carried open questions:** as in the release 11 report.
- **Operator:**
  - Commit and push this report on `deploy-scholar-r12`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy12` worktree once this report is merged (and `deploy11` if it is still there).
- **Backlog:**
  - **D3:** make `/auth/confirm/` (the directory URL) get its CSP. For example, add a header entry Render matches for the directory URL, then check the live header for both URLs. Developer, with a live header check in the next deploy.
  - **Compliance N2:** also test `#cfTitle` and match `/[®™]|\bP?SAT\b|NMSQT/` in confirm.html's footnote check, or keep a test that fails if a confirm.html string gains a mark.
  - **D2:** re-check the two release-9 chunks at the next deploy. If they still answer 200, the developer should look at how Render serves deleted static files.
  - **Carried from release 11:** tester F1 (Marathi review tags after a language switch; not in release 12, and the developer's r12 report doesn't mention it, so it is still open), F2 (content typos), compliance N1 a, and the earlier items listed there.
