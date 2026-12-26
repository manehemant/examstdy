# Production deploy: scholar lows 4 (0e) 1dec4f95

**Verdict: DEPLOYED.** examstdy.com serves the release. All 114 live browser checks pass, as do the 31 byte, route and source checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-lows-4 @ 1dec4f95 (backlog 0e). It covers:
  - the Report a problem dialog fitting at Large text after Send (unpicked reasons hidden; Close, the title and the thanks line on screen);
  - the phone stacked-table label following the language ("प्रश्न: " / "Questions: ");
  - the Marathi update banner ("ExamStdy ची नवी आवृत्ती तयार आहे." / "पुन्हा उघडा" / "बंद करा");
  - a 44 px minimum width for the home `.home-nav-link`s;
  - natural Marathi plan reasons.
- **Production head pushed:** 0b3831e3 (0b3831e38ee3c3b51a03a489caffb4909811266e), a fast-forward from 77854823 (`git push origin 0b3831e38ee3c3b51a03a489caffb4909811266e:refs/heads/production`, no force). Output: `77854823..0b3831e3  0b3831e38ee3c3b51a03a489caffb4909811266e -> production`.
  - 0b3831e3 = 1dec4f95 + the tester report (5ae27757) + the compliance report (6ff48332), merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 1dec4f95 and full suite run stand in for the preflight (`reports/test/2026-12-09-scholar-lows-4-1dec4f95.md`).

## Prepare
- The worktree was at HEAD 0b3831e3 with a clean tree, after `git fetch origin`; origin/deploy-scholar-lows-4 is the same commit.
- `git diff --stat 1dec4f95 0b3831e3` lists 2 files, both reports:
  - `reports/compliance/2026-12-09-scholar-lows-4-delta-1dec4f95.md`
  - `reports/test/2026-12-09-scholar-lows-4-1dec4f95.md`
- So the shipped code tree is exactly 1dec4f95.
- origin/production (77854823) is an ancestor of 0b3831e3 (`merge-base --is-ancestor`), so no hotfix is lost.

## Gate (both passes for 1dec4f95)
- **Tester:** PASS for exactly 1dec4f95, `reports/test/2026-12-09-scholar-lows-4-1dec4f95.md`. No blocking or medium findings; one pre-existing low (the past-papers table's stacked label and missing paper names at ≤600 px).
- **Compliance:** PASS for the delta 77854823..1dec4f95, `reports/compliance/2026-12-09-scholar-lows-4-delta-1dec4f95.md`.
  - No blockers, no required changes; three notes (N1 to N3), none needing a code change before release.

## Migrations and functions
- **Migrations:** none (`git diff 77854823 1dec4f95` touches nothing under `supabase/`).
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged, and the live static copy matches the deploy head.

## Render
- The build was already live at the first check, shortly after the push (the changed `core/report.js` was byte-identical on the first poll).
- **SHELL_VERSION:** the build stamps a checksum. The live value is 1935744161 (previous deploy 3964444893; the source value is 133).
- **Byte-for-byte check against 0b3831e3 (`git show`):** these files are identical live:
  - changed in this release: core/report.js, core/strings.js, styles.css, index.html, admin.html;
  - unchanged controls: privacy.html, trademarks/index.html, account.js, backend.js, core/i18n.js, core/workspace.js, core/runner.js, core/landing.js, parent.js, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js, supabase/functions/_shared/brand.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** strings.js v12, report.js v8, styles.css v77.
- **Marathi update banner (live source):** core/strings.js contains "नवी आवृत्ती तयार आहे".
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/privacy.html`, `/trademarks/` and `/sw.js`.
- Result: 31 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set before any page script ran, in every context.
- **No accounts:** none was created and no form was submitted (the sign-up and sign-in panels were only opened).
- **Result:** 114 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. |
| 2 | Cache-busters and Marathi banner string | PASS | See Render above. |
| 3 | Home `.home-nav-link` at least 44x44 | PASS (not shown) | Home as a visitor, Marathi and English, at 360, 390 and 1280 (6 cases): the scholarship home shows, and no `.home-nav-link` is displayed there at any of these widths, so there was nothing to measure live. The rule ships in styles.css, which is byte-identical live; the tester measured 44x44 on the multi-exam home at 360, 390, 430 and 1366. |
| 4 | /msse-4/ and /msse-7/ as a visitor | PASS | Marathi and English, at 360 and 1280 (8 cases): 200, the visitor page drawn with page language `mr` or `en` as chosen, no sideways scroll, no console or page errors. |
| 5 | Routes | PASS | `/`, `/msse-4/`, `/msse-7/`, `/privacy.html` ("Last updated: …" present), `/trademarks/` answer 200 in the browser too. The home shows the Marathi or English scholarship home as chosen. |
| 6 | /neet/ paused page | PASS | At 360 and 1280: 200, `#examPaused` shows alone. |
| 7 | Signed out, remembered account with a stored `activeExam`, at `/` | PASS | See the table below. |
| 8 | Trademarks link centred under the Privacy link | PASS | Sign-up and sign-in panels, Marathi and English, at 360 and 1280 (8 cases): the Trademarks link's centre is within 1 px of the Privacy link's centre in every case, and it sits below it. |
| - | Layout and console | PASS | No horizontal scroll at 360, 390 or 1280 on the home, sign-up, sign-in, msse-4, msse-7, paused, privacy and trademarks pages, and no console or page errors in any run. |

### Check 7: signed-out root with a remembered account
| Seeded storage (fresh profile, no language chosen) | Size | Result |
|---|---|---|
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: jee-main} + SAT keys | 360x640, 1280x800 | Marathi scholarship home as a visitor (Marathi headline, page language `mr`). The progress keys are put away under the account (one stash, nothing readable on the page, every key kept unchanged). The account is still remembered. |
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: sat} | 360x640, 1280x800 | Same: Marathi home, progress put away. |

- The probe account is a placeholder (`example.com`), stored only in the throwaway browser profile.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs. On this first upgrade the bar is still English, because the previous build's page draws it; the Marathi bar shows from the next upgrade (tester info item).
- **Not covered live:** signed-in flows (no account), so the Report a problem dialog after Send, the stacked-table label on the pattern, results and past-papers tables, the Marathi update banner on screen and the Marathi plan reasons were not seen rendered live. Their shipped files are byte-identical to the tested commit, and the tester covered them on the Render-like build with the mock backend. The 44 px nav target wasn't measured live because the scholarship home doesn't show that nav (check 3). Real phones, Safari and Firefox were not covered either.
- Probe scripts are scratch files in the temp folder `deploy-l4-1dec` and are not committed.

## Remaining
- **Owner:** nothing for this release. The compliance notes (N2 optional stacked-label opt-out, N3 carried items) and the tester's pre-existing low (`.pyq-table` label and paper names) stay in the backlog.
- **Operator:**
  - push this report on `deploy-scholar-lows-4`;
  - merge `production` back into `phase-4c`;
  - remove the `l4-deploy` worktree once this report is merged.
