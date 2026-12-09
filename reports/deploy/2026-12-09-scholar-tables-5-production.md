# Production deploy: scholar tables 5 (0f) 6a107554

**Verdict: DEPLOYED.** examstdy.com serves the release. All 82 live browser checks pass, as do the 31 byte, route, cache-buster and report-not-served checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-tables-5 @ 6a107554 (backlog 0f). It covers:
  - the stacked results tables (`.pf-table`) at ≤600 px now label their first cell "Right: " / "बरोबर: " instead of "Questions: ";
  - the past-papers year table (`.pyq-table`): the stray "Questions:" label is gone, each stacked cell is labelled with its paper name, and cells holding two exams' sittings tag each with the exam's short name;
  - round 2 (tester L1): the past-papers buttons' hidden titles are contained, so the page no longer scrolls sideways at 1024 px.
- **Production head pushed:** d7b9212a (d7b9212a653067454ec30cfcca20caa24a7ff752), a fast-forward from 0b3831e3 (`git push origin d7b9212a653067454ec30cfcca20caa24a7ff752:refs/heads/production`, no force). Output: `0b3831e3..d7b9212a  d7b9212a653067454ec30cfcca20caa24a7ff752 -> production`.
  - d7b9212a = 6a107554 + the four gate reports, merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 6a107554 and full suite run stand in for the preflight (`reports/test/2026-12-09-scholar-tables-5-6a107554.md`).

## Prepare
- The worktree was at HEAD d7b9212a with a clean tree, after `git fetch origin`; origin/deploy-scholar-tables-5 is the same commit.
- `git diff --stat 6a107554 d7b9212a` lists 4 files, all reports:
  - `reports/compliance/2026-12-09-scholar-tables-5-delta-c0a7654b.md`
  - `reports/compliance/2026-12-09-scholar-tables-5-delta-6a107554.md`
  - `reports/test/2026-12-09-scholar-tables-5-c0a7654b.md`
  - `reports/test/2026-12-09-scholar-tables-5-6a107554.md`
- So the shipped code tree is exactly 6a107554.
- origin/production (0b3831e3) is an ancestor of d7b9212a (`merge-base --is-ancestor`), so no hotfix is lost.

## Gate (both passes for 6a107554)
- **Tester:** PASS for exactly 6a107554, `reports/test/2026-12-09-scholar-tables-5-6a107554.md`. L1 (1024 px sideways scroll, held in round 1 on c0a7654b) is fixed; no new findings.
- **Compliance:** PASS for 0b3831e3..c0a7654b (`reports/compliance/2026-12-09-scholar-tables-5-delta-c0a7654b.md`, CLEAR WITH NOTES N1 to N3, no change required) and PASS for c0a7654b..6a107554 (`reports/compliance/2026-12-09-scholar-tables-5-delta-6a107554.md`, CLEAR). Together they cover 0b3831e3..6a107554.

## Migrations and functions
- **Migrations:** none (`git diff 0b3831e3 6a107554` touches nothing under `supabase/`).
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged, and the live static copy matches the deploy head.

## Render
- The build was already live at the first check, a few minutes after the push (the changed `core/pyq.js` was byte-identical on the first poll).
- **SHELL_VERSION:** the build stamps a checksum. The live value is 536380285 (previous deploy 1935744161; the source value is 135).
- **Byte-for-byte check against d7b9212a (`git show`):** these files are identical live:
  - changed in this release: styles.css, core/pyq.js, index.html, admin.html;
  - unchanged controls: privacy.html, trademarks/index.html, account.js, backend.js, core/i18n.js, core/strings.js, core/report.js, core/workspace.js, core/runner.js, core/landing.js, parent.js, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js, supabase/functions/_shared/brand.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** styles.css v79, pyq.js v15.
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/privacy.html`, `/trademarks/` and `/sw.js`.
- **Reports are not served:** `https://examstdy.com/reports/deploy/2026-12-09-scholar-lows-4-production.md` answers 404 (10 bytes, not the file). This confirms compliance note N3 at runtime.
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
| 2 | Cache-busters | PASS | styles.css v79, pyq.js v15 in the live index.html. |
| 3 | Reports not served | PASS | 404 for the scholar-lows-4 production report. |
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
- **Not covered live:** the past-papers year table and the stacked results tables were not opened in this run (no account, no practice started), so the new labels, the exam short-name tags and the contained hidden titles were not seen rendered live. Their shipped files are byte-identical to the tested commit, and the tester covered them on the Render-like build with the mock backend. Real phones, Safari and Firefox were not covered either.
- Probe scripts are scratch files in the temp folder `deploy-t5-6a10` and are not committed. No server was started.

## Remaining
- **Owner:** nothing for this release. Compliance N2 (optional uniform English short names "UPS Class 7" / "PSE Class 4") stays in the backlog.
- **Operator:**
  - push this report on `deploy-scholar-tables-5`;
  - merge `production` back into `phase-4c`;
  - remove the `t5-deploy` worktree once this report is merged.
