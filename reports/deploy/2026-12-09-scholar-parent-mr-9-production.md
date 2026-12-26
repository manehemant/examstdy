# Production deploy: scholar-parent-mr-9 f9623178

**Verdict: DEPLOYED.** examstdy.com serves the release. All 94 live browser checks pass, as do the 32 byte, route and cache-buster checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. The operator ran the git side because the deployer's shell can't run git in worktrees, as for the previous releases.
- **Release:** scholar-parent-mr-9 @ f9623178 (release 9, the parent page in Marathi).
  - **Parent page in Marathi:** `parent.js` draws every visible string through `I18N.t` (`core/strings.js` `ph.*` entries, `en` and `mr`) and redraws on a language switch. The header gains the मराठी / English switch. English is byte-identical to the released text.
  - **Round 3:** the Marathi lock time uses the 24-hour clock (h23, no PM), form errors survive a language switch, and 16 Marathi `ph.*` strings were corrected.
  - **styles.css:** on phones (479 px and below) the parent header's buttons go on their own row. `styles.css?v=81` on every page that loads it.
  - **Versions:** `core/strings.js?v=17`, `parent.js?v=20`; SHELL_VERSION goes to 142 in the source.
- **Production head pushed:** bac38b62 (bac38b6209f85ba8de6ffba33d7ac91ba8eb2d7b). It is a fast-forward from caa6e706, with no force. Output: `caa6e706..bac38b62 -> production`. The operator pushed it on 2026-12-09 at about 14:10 IST.
  - bac38b62 is f9623178 merged into `deploy-scholar-passage-8` (production caa6e706 plus its deploy report) and the gate reports.
- **Staging:** skipped (owner, 2026-11-19). The tester's Chrome probes and 13-suite run on f9623178 stand in for the preflight (`reports/test/2026-12-09-scholar-parent-mr-9-f9623178.md`).

## Prepare (operator)
- The deploy head is `deploy-scholar-parent-mr-9` @ bac38b62. The worktree `.claude/worktrees/deploy9` is checked out at that commit.
- `git diff --stat f9623178 bac38b62` lists 10 files, all reports (the release 8 deploy report and the release 9 gate, proofread and earlier-round reports). So the shipped code tree is exactly f9623178.
- origin/production (caa6e706) is an ancestor of bac38b62, so no hotfix is lost.

## Gate (both passes for f9623178)
- **Tester:** PASS for exactly f9623178, `reports/test/2026-12-09-scholar-parent-mr-9-f9623178.md` (origin/scholar-parent-mr-9-test2). All 13 suites pass; F1, F2, F3 and F5 from the 9be9b511 round are fixed in Chrome; English is byte-identical to e9ccef0a. Remaining findings are low or info (N1, F6, N2; see Remaining). The earlier tester FAIL on 9be9b511 (two stale suite checks) is superseded.
- **Compliance:** PASS WITH NOTES for the delta 9be9b511..f9623178, `reports/compliance/2026-12-09-scholar-parent-mr-9-delta-f9623178.md` (origin/scholar-parent-mr-9-compliance2). Read with `reports/compliance/2026-12-09-scholar-parent-mr-9-delta-9be9b511.md` (PASS WITH NOTES, caa6e706..9be9b511), it passes the combined delta caa6e706..f9623178.
  - **Conditions:** none for this deploy. The notes are follow-ups only.
  - privacy.html changed only in its `styles.css` version, so PRIVACY_UPDATED and the "Last updated" date are unchanged.

## Migrations and functions
- **Migrations:** none. `git diff --name-only caa6e706 bac38b62 -- supabase/` is empty.
- **Edge functions:** none.

## Render
- **Live at the first poll:** the build was already being served when the wait loop started. `parent.js` and `core/strings.js` were byte-identical on the first poll.
- **SHELL_VERSION:** the build stamps a checksum. The live value is 26283136; the source value is 142.
- **Byte-for-byte check against bac38b62 (the worktree files):** every file below is identical live, with raw bytes matching.
  - Changed in this release: parent.js, core/strings.js, styles.css, index.html, admin.html, auth/confirm/index.html, checkout.html, confirm.html, privacy.html, trademarks/index.html.
  - Unchanged controls: core/runner.js, packs/registry.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** strings.js v17, parent.js v20, styles.css v81.
- **styles.css v81 everywhere:** the live admin.html, /auth/confirm/, checkout.html, confirm.html, privacy.html, /trademarks/, /msse-4/ and /msse-7/ all load `styles.css?v=81` and no other version.
- **Routes:** these all answer 200: `/`, `/msse-4/`, `/msse-7/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/` and `/sw.js`.
- **Reports are not served:** `https://examstdy.com/reports/test/2026-12-09-scholar-parent-mr-9-f9623178.md` answers 404 (10 bytes, not the file).
- **Result:** 32 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, with downloads sent to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created, nobody signed in, and no form was opened or submitted. No ops issue was filed.
- **Result:** 94 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. Includes parent.js and core/strings.js, so the live parent page code is exactly the tested f9623178. |
| 2 | Cache-busters and routes | PASS | See Render above. |
| 3 | Home as a visitor | PASS | Marathi and English at 1366, 390 and 360 (6 cases). Each shows the scholarship home in the chosen language, with page language `mr` or `en`, not counted, styles.css?v=81 applied, no sideways scroll and no console or page errors. |
| 4 | /msse-4/ and /msse-7/ as a visitor | PASS | Marathi and English at 1366, 390 and 360 (12 cases). Each answers 200 and draws the visitor page in the chosen language (Devanagari text present in Marathi), with no sideways scroll and no console or page errors. |
| 5 | Parent page, logged out | PASS | The parent page has no URL of its own; account.js opens #parentMain on `/` only for a parent session. In all 6 home cases, logged out: #parentMain stays hidden, `body[data-screen]` is not `parent`, `parent.js` is never requested, and there are no errors, as before. |
| 6 | privacy.html and /trademarks/ | PASS | At 1366 and 360: 200 with their content, styled by styles.css?v=81 (not Times), no sideways scroll, no errors. |
| - | Layout and console | PASS | No horizontal scroll and no console or page errors on any page checked. |

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs.
- **Not covered live:**
  - The Marathi parent page itself (strings, language switch, lock time, errors kept across a switch, the phone header row). It needs a signed-in parent session, and no account was used. The shipped `parent.js`, `core/strings.js` and `styles.css` are byte-identical to the tested commit, and the tester covered these in Chrome at 360 to 1366.
  - Real phones, Safari and Firefox.
- Probe scripts are scratch files in `%TEMP%\deploy9\` (`bytes.js`, `live.js`) and are not committed. No server was started.

## Remaining
- **Owner:** nothing for this release. These compliance open questions carry over:
  - whether any production `child_profiles` row has a `birth_year`;
  - whether any legacy parent added an msse child after 29 November;
  - Rule 10 parental consent, a question for a lawyer before 13 May 2027.
- **Operator:**
  - Push this report on `deploy-scholar-parent-mr-9`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy9` worktree once this report is merged.
- **Backlog:**
  - Compliance follow-up (carried note 5): remove the College Board/NMSC footer from the parent page in the same release that cuts its Exams list to the scholarship packs.
  - Tester N2: the hidden add-child form passes raw English strings to `formError`; fix before `ADD_CHILD_OPEN` is turned on.
  - Tester N1 (cosmetic): the Marathi suffix stands as a separate word after a Devanagari name; the proofreader lists joining as optional.
  - Tester F6 (same on production): the 7-day table caption wraps onto 3 lines at 360.
  - Tester L2 from release 8 (mixed `storage-keys.js` / `registry.js` versions across pages) is still open.
