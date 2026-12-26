# Production deploy: scholar-r11 aacc2238

**Verdict: DEPLOYED.** examstdy.com serves release 11. All 55 byte, route and cache-buster checks pass, and all 172 live browser checks pass. The service-worker upgrade from release 10 could not be tested live: Render had finished before the release 10 worker was installed (see check 5). There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. As for the previous releases, the operator ran the git side.
- **Release:** scholar-r11 @ aacc2238 (release 11).
  - **Accepted answer sets** (`core/qtypes.js`, `core/loader.js`, `core/pyq.js`, `core/strings.js`): a two-answer item can carry `acceptSets` (other pairs the exam's key also accepts). Those pairs score as right, and a note says which pairs were accepted ("MSCE accepted any of these answers: …" / "परीक्षा परिषदेने पुढीलपैकी …"). No shipped content item uses it yet, so behaviour for every current item is unchanged.
  - **Marathi review tags:** a choice in the results review is tagged " · बरोबर उत्तर" / " · तुमचे उत्तर" in Marathi (`core/qtypes.js` `detailOption`). English is unchanged.
  - **`ph.err.locked1`:** the English singular now reads "{n} minute." (grammar only).
  - **`plans.json`:** upsc-pre and mpsc-pre `mockPapers` go from 1 to 2. `backend.js` loads it as `plans.json?v=4`.
  - **Versions:** `core/strings.js?v=19`, `core/qtypes.js?v=11`, `core/pyq.js?v=18`, `core/loader.js?v=6` (index.html and admin.html), and `backend.js?v=55` on the five pages (index.html, admin.html, checkout.html, confirm.html and auth/confirm/index.html). SHELL_VERSION is 144 in the source.
- **Production head:** 0ad710d0 (0ad710d09b2ab4f6ba71260c30d87a42a48f8446), a fast-forward from ca7e43c8 without force. Output: `ca7e43c8..0ad710d0 -> production`. The operator pushed it on 2026-12-09 at 16:58 IST.
  - 0ad710d0 is aacc2238 with reports merged in: the release 10 gate and deploy reports (deploy-scholar-r10) and the release 11 gate reports (scholar-r11-test 85484cbf and scholar-r11-compliance fc39cad7).
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds and Chrome runs on aacc2238 stand in for the preflight (`reports/test/2026-12-09-scholar-r11-aacc2238.md`).

## Prepare (operator)
- The deploy head is `deploy-scholar-r11` @ 0ad710d0, checked out in the worktree `.claude/worktrees/deploy11`. `origin/production` in the main checkout is 0ad710d0.
- `git diff --stat aacc2238 0ad710d0` lists 5 files, all reports:
  - `reports/test/2026-12-09-scholar-r10-f77561ad.md`
  - `reports/compliance/2026-12-09-scholar-r10-delta-f77561ad.md`
  - `reports/deploy/2026-12-09-scholar-r10-production.md`
  - `reports/test/2026-12-09-scholar-r11-aacc2238.md`
  - `reports/compliance/2026-12-09-scholar-r11-delta-aacc2238.md`

  The shipped code tree is therefore exactly aacc2238.
- `git merge-base --is-ancestor ca7e43c8 0ad710d0` succeeds: the previous production (release 10) is an ancestor, so no hotfix is lost.

## Gate (both passes for aacc2238)
- **Tester:** PASS for exactly aacc2238, `reports/test/2026-12-09-scholar-r11-aacc2238.md` (scholar-r11-test 85484cbf).
  - Every suite passes at the developer's figures (scholar-r11-test 15/0, accept-sets-test 37/0, accept-sets-browser-test 30/0, payments-test 87/0, onboarding-test 199/0 and others). The SW 143 → 144 upgrade passed 11/0. The regression sweep was 665/3, and none of the 3 comes from r11.
  - **F1 (low):** a language switch from मराठी to English on an open results screen leaves the review tags in Marathi. It is a rare path, and the fix goes into release 12 (see Remaining).
  - F2 (content typos in a fixture's Marathi stem, pre-existing) and F3 (by design) are info only.
- **Compliance:** PASS WITH NOTES for the delta f77561ad..aacc2238, `reports/compliance/2026-12-09-scholar-r11-delta-aacc2238.md` (scholar-r11-compliance fc39cad7).
  - **Conditions:** none for this deploy. N1 to N6 are notes and follow-ups.
  - privacy.html is not in this delta, so no notice version check is needed.

## Migrations and functions
- **Migrations:** none. The only change under `supabase/` is `supabase/functions/_shared/plans.json`, with no migration files.
- **Edge functions:** not redeployed by this release. The changed `plans.json` (upsc-pre and mpsc-pre `mockPapers` 1 → 2) is also read by the payments functions. The owner's pending functions deploy (needs-owner B) builds from `production`, so it will pick the change up. Nothing depends on it today: Plans are off on production (`FEATURES.plans: false`, preview forced off), checkout stops because `RAZORPAY_KEY_ID` is empty, and UPSC and MPSC are paused (compliance N3). This deploy did not wait for it.
- **render.yaml:** unchanged. It publishes `plans.json` statically at `/supabase/functions/_shared/plans.json` and includes it in the shell checksum, so the live copy was byte-compared too (below).

## Render
- **Live within about 2 minutes of the push:** at 16:59:02 IST the live index.html still loaded `core/strings.js?v=18`, `core/qtypes.js?v=9` and `backend.js?v=54` (release 10). At 16:59:54 IST it loaded `strings.js?v=19`, `backend.js?v=55` and `qtypes.js?v=11`. The byte check's first poll at 17:00:44 IST confirmed this.
- **SHELL_VERSION:** the build replaces it with a checksum, so the live file never says "144". The live value is 2682716850; release 10's was 3433584767. Because the value changed, installed users get the update bar.
- **Byte-for-byte check against 0ad710d0 (the worktree files; same code as aacc2238):** every file below is identical live, with raw bytes matching.
  - **Changed in this release:** core/qtypes.js, core/strings.js, core/pyq.js, core/loader.js, backend.js, index.html, admin.html, checkout.html, confirm.html, auth/confirm/index.html and supabase/functions/_shared/plans.json.
  - **Live plans.json:** `mockPapers` is `{"jee-main":1,"jee-adv":2,"neet":1,"upsc-pre":2,"mpsc-pre":2}`.
  - **Unchanged controls:** core/runner.js, core/i18n.js, core/qlink.js, parent.js, account.js, styles.css, privacy.html, script.js, packs/msse-7/pack.js and content-dist/msse-math/operations.051c9a50d974.en.json.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** strings.js v19, qtypes.js v11, pyq.js v18, loader.js v6, backend.js v55, i18n.js v6, styles.css v82. admin.html loads loader.js v6.
- **backend.js v55 on the five pages:** `/index.html`, `/admin.html`, `/checkout.html`, `/confirm.html` and `/auth/confirm/` each load `backend.js?v=55` and no other version.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/`.
- **Other routes:** these all answer 200:
  - `/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r11-aacc2238.md`
  - `/reports/compliance/2026-12-09-scholar-r11-delta-aacc2238.md`
  - `/reports/deploy/2026-12-09-scholar-r10-production.md`
- **Result:** 55 passed, 0 failed. The two release-9 chunks were re-checked separately and are not counted (see D2).

## Live checks
- **Setup:** puppeteer-core (from `%USERPROFILE%\satprep-ops\tools`) in headless Chrome, through tests/lib.js `launch`, with downloads sent to a temp folder. `BASE_URL=https://examstdy.com/` was set in the process before tests/lib.js loaded, and the script checked that `L.BASE` was that URL.
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created, nobody signed in, and no form was opened or submitted. The only interaction was answering the shown question on a question link, as a visitor. No ops issue was filed.
- **Result:** 172 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | See Render above. Live by 16:59:54 IST, about 2 minutes after the push. |
| 2 | Changed files byte-identical, routes | PASS (55/55) | See Render above. |
| 3a | `/` as a visitor | PASS (42) | mr and en at 1366, 390 and 360 (6 cases). Each shows the scholarship home in the chosen language as a visitor. In each: page language `mr` or `en`, not counted, `core/strings.js?v=19` loaded, styles.css?v=82 applied, none of the forbidden wording (official/अधिकृत, guarantee, College Board, NMSQT), no sideways scroll, no console or page errors. |
| 3b | `/msse-4/` and `/msse-7/` as a visitor | PASS (66) | mr and en at 1366, 390 and 360 (12 cases). Each answers 200 and draws the visitor page in the chosen language, with Devanagari text in Marathi and `strings.js?v=19` loaded. None of the forbidden wording, no sideways scroll, no errors. |
| 3c | privacy.html | PASS (24) | With mr and en saved, at 1366, 390 and 360 (6 cases). Each answers 200 with its content ("Last updated: …"), styled by styles.css?v=82 (not Times), with no sideways scroll and no errors. |
| 4 | Signed-out question link | PASS (40) | **No two-answer item is reachable signed out:** none of the files in `content-dist/q/` is `mcq-multi` or `select-two`, so the fallback was used. `/msse-7/?q=9628kptr47` (single answer, key B), in mr and en at 390 and 1366, answered once right (B) and once wrong (A), 8 cases. The linked question shows first, signed out, in the chosen language. **Right:** "Correct. …" / "बरोबर! …", with only B marked right. **Wrong:** "Not quite. …" / "उत्तर चुकले. …", with A marked wrong and B marked right. In each case the explanation start shows behind the sign-up lock, with no sideways scroll and no errors. |
| 5 | Service worker update from release 10 | Not possible live | I tried to install the release 10 worker in a saved Chrome profile right after the push, but Render had already switched (between 16:59:02 and 16:59:54 IST). The profile got the release 11 worker: controller active, page running `strings.js?v=19`, `qtypes.js?v=11` and `backend.js?v=55`, live SHELL_VERSION 2682716850. So no browser here had the release 10 worker. The SHELL_VERSION change (3433584767 → 2682716850) is what triggers the update bar. The tester's SW 143 → 144 upgrade passed 11/0 on a Render-like build: the Marathi banner appears, and after "पुन्हा उघडा" the page runs strings v19 and qtypes v11. |
| - | Layout and console | PASS | No horizontal scroll and no console or page errors on any page checked. |

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs.
- **D2 (updated; correction to the release 10 report):** the two release-9 chunks that release 10 replaced still answer 200 with their old bytes. One result shows Render's origin itself still serves them, not only Cloudflare's cache.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **At 17:00:58 IST:** a plain request answered 200 with `cf-cache-status: MISS`, so the edge fetched the file from Render, and Render answered 200. A request with a cache-busting query right after it was a HIT (age 0). At 17:02 IST both were HIT (age about 170 s).
  - **They are not in the release:** they are not in the tree at 0ad710d0 (`content-dist/msse-math/` holds only `operations.051c9a50d974.en.json` and `operations.17413915f038.mr.json`), and no pack names them. The build starts from an empty `public/`.
  - **Older deleted chunks are gone:** chunks removed in the 2026-12-07 release (`operations.d3671126a88f.en.json`, `algebra.8927bf27359b.en.json`, `ids.c2ddd79e57e3.json`) still answer 404 (BYPASS).
  - **Likely cause (not confirmed):** Render keeps files from recent earlier deploys reachable for a while, and the 2026-12-07 files have since expired.
  - **Effect:** none for current users. Only a browser still on release 9's pack.js reads them (D1), and they hold the old wording of two explanations, not learner data. No action is needed now. Re-check them at the next deploy: if they still answer 200 after a day, the developer should look at how Render serves deleted static files.
- **Not covered live:**
  - A two-answer item and `acceptSets`. No two-answer item is reachable signed out, and no shipped item has `acceptSets` yet. The tester covered both in Chrome, mr and en.
  - The results-screen review tags and practice, which need a sign-in.
  - Real phones, Safari and Firefox.
- Probe scripts are scratch files in `%TEMP%\deploy11\` (`bytes.js`, `live.js`, `sw.js`; the saved profile is `%TEMP%\deploy11\swprof`) plus `%TEMP%\deploy10\oldchunks.js`, and are not committed. No server was started.

## Remaining
- **Owner:**
  - Nothing is required for this release.
  - **Pending functions deploy (needs-owner B):** when it is run from `production`, it ships the new `plans.json` (upsc-pre and mpsc-pre `mockPapers` 2) to the payments functions as well. This doesn't block anything now.
  - **From compliance:**
    - before `FEATURES.plans` is turned on, put N5 (child-mode Plan and billing shows the parent's payments) and N6 (child-mode checkout wording) on the go-live list, with scholar-tests-11 bugs 2 and 6 (open question 1);
    - when the first `acceptSets` item is proposed, confirm the source is MSCE's final key, not a provisional one (N1 b, open question 3).
  - **Carried open questions:** as in the release 10 report (production `child_profiles.birth_year` rows; legacy parents who picked msse after 29 November; Rule 10 parental consent, before 13 May 2027; how long paused-exam data is kept).
- **Operator:**
  - Commit and push this report on `deploy-scholar-r11`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy11` worktree once this report is merged. Delete `%TEMP%\deploy11\swprof` if it isn't wanted.
- **Backlog:**
  - **Release 12, tester F1:** redraw the open results screen on a language change, or mark the tag span `data-no-i18n` and redraw it.
  - **Tester F2 (content):** the Marathi stem typos in `msse-intel:tyecj9xhc8` ("तायर", "स्थानचे"), after a content reviewer checks the printed paper.
  - **Compliance N1 a:** make the validator's missing-`printed` warning an error for past-paper `acceptSets` items, or have content review treat it as a stop.
  - **D2:** re-check the two release-9 chunks at the next deploy.
  - **Carried from release 10:** compliance follow-ups 1 and 3, tester F1 tooling (`tests/lib.js` reads `BASE_URL` at load), F2 (Marathi practice button wording), and the release 9 and release 8 items listed there.
