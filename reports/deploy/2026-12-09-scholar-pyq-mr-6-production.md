# Production deploy: scholar-pyq-mr-6 (0g) 76a03484

**Verdict: DEPLOYED.** examstdy.com serves the release. All 82 live browser checks pass, as do the 31 byte, route, cache-buster and report-not-served checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-pyq-mr-6 @ 76a03484 (backlog 0g). The past-papers meta line under each paper is built in the page's language: natural Marathi, Devanagari digits, singular and plural (`core/pyq.js` `metaText`, `core/strings.js` `pyq.*`). English output is unchanged.
- **Production head pushed:** 8e30a6f3 (8e30a6f33471f2c40a4f0d6f58999886b4820ca7), a fast-forward from d7b9212a (`git push origin 8e30a6f33471f2c40a4f0d6f58999886b4820ca7:refs/heads/production`, no force). Output: `d7b9212a..8e30a6f3  8e30a6f33471f2c40a4f0d6f58999886b4820ca7 -> production`.
  - 8e30a6f3 = 76a03484 + the two gate reports, merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's browser probe and full suite run on 76a03484 stand in for the preflight (`reports/test/2026-12-09-scholar-pyq-mr-6-76a03484.md`).

## Prepare
- The worktree was at HEAD 8e30a6f3 with a clean tree, after `git fetch origin`; origin/deploy-scholar-pyq-mr-6 is the same commit.
- `git diff --stat 76a03484 8e30a6f3` lists 2 files, both reports:
  - `reports/compliance/2026-12-09-scholar-pyq-mr-6-delta-76a03484.md`
  - `reports/test/2026-12-09-scholar-pyq-mr-6-76a03484.md`
- So the shipped code tree is exactly 76a03484.
- origin/production (d7b9212a) is an ancestor of 8e30a6f3 (`merge-base --is-ancestor`), so no hotfix is lost.
- `git diff --stat d7b9212a 76a03484`: core/pyq.js, core/strings.js, index.html (two cache-busters), sw.js (SHELL 135 to 136), a new test, the dev report and the previous deploy report.

## Gate (both passes for 76a03484)
- **Tester:** PASS for exactly 76a03484, `reports/test/2026-12-09-scholar-pyq-mr-6-76a03484.md`. No bugs.
- **Compliance:** PASS for d7b9212a..76a03484, `reports/compliance/2026-12-09-scholar-pyq-mr-6-delta-76a03484.md`. No change required. The reviewer could not run `git diff` and used the developer's file list; the deployer's diff above matches that scope (index.html changes only its strings and pyq cache-busters).

## Migrations and functions
- **Migrations:** none (`git diff d7b9212a 76a03484` touches nothing under `supabase/`).
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged, and the live static copy matches the deploy head.

## Render
- The build was live about 1 minute after the push (the changed `core/pyq.js` was byte-identical on the second poll, 16 s into the wait loop).
- **SHELL_VERSION:** the build stamps a checksum. The live value is 3034011418 (previous deploy 536380285; the source value is 136).
- **Byte-for-byte check against 8e30a6f3 (`git show`):** these files are identical live:
  - changed in this release: core/pyq.js, core/strings.js, index.html;
  - unchanged controls: styles.css, admin.html, privacy.html, trademarks/index.html, account.js, backend.js, core/i18n.js, core/report.js, core/workspace.js, core/runner.js, core/landing.js, parent.js, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js, supabase/functions/_shared/brand.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** strings.js v13, pyq.js v16.
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/privacy.html`, `/trademarks/` and `/sw.js`.
- **Reports are not served:** `https://examstdy.com/reports/deploy/2026-12-09-scholar-tables-5-production.md` answers 404 (10 bytes, not the file).
- Result: 31 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created and no form was opened or submitted.
- **Result:** 82 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. |
| 2 | Cache-busters | PASS | strings.js v13, pyq.js v16 in the live index.html. |
| 3 | Reports not served | PASS | 404 for the scholar-tables-5 production report. |
| 4 | /msse-4/ and /msse-7/ as a visitor | PASS | Marathi and English, at 360 and 1024 (8 cases): 200, the visitor page drawn with page language `mr` or `en` as chosen, no sideways scroll, no console or page errors. |
| 5 | Home as a visitor | PASS | Marathi and English, at 360 and 1280 (4 cases): the scholarship home in the chosen language, not counted, no sideways scroll, no errors. |
| 6 | Routes | PASS | `/privacy.html` ("Last updated: …" present) and `/trademarks/` answer 200 in the browser too, at 360 and 1280. |
| 7 | /neet/ paused page | PASS | At 360 and 1280: 200, `#examPaused` shows alone. |
| 8 | Signed out, remembered account with a stored `activeExam`, at `/` | PASS | See the table below. |
| - | Layout and console | PASS | No horizontal scroll and no console or page errors on any page checked. |

### Check 7 (table row 8): signed-out root with a remembered account
| Seeded storage (fresh profile, no language chosen) | Size | Result |
|---|---|---|
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: jee-main} + SAT keys | 360x640, 1280x800 | Marathi scholarship home as a visitor (Marathi headline, page language `mr`). The progress keys are put away under the account (one stash, nothing readable on the page, every key kept unchanged). The account is still remembered. |
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: sat} | 360x640, 1280x800 | Same: Marathi home, progress put away. |

- The probe account is a placeholder (`example.com`), stored only in the throwaway browser profile.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs.
- **Not covered live:** the past-papers meta line itself was not seen rendered live (it shows on the past-papers list, which needs a signed-in session; no account was used). The shipped `core/pyq.js` and `core/strings.js` are byte-identical to the tested commit, and the tester covered the line in mr and en at 360, 1024 and 1366 on the mock backend. Real phones, Safari and Firefox were not covered either.
- Probe scripts are scratch files in the temp folder `deploy-g6-76a0` and are not committed. No server was started.

## Remaining
- **Owner:** nothing for this release. Compliance's pre-existing note (a shortfall that isn't an examiner drop is always reported as "ours" with the no-correct-option or misprint reason) stays a backlog note.
- **Operator:**
  - push this report on `deploy-scholar-pyq-mr-6`;
  - merge `production` back into `phase-4c`;
  - remove the `g6-deploy` worktree once this report is merged.
