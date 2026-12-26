# Production deploy: scholar fixes 3 (0d) 7f28f370

**Verdict: DEPLOYED.** examstdy.com serves the release. All 86 live browser checks pass, as do the 36 byte, route and source checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-fixes-3 @ 7f28f370 (backlog 0d). It covers:
  - plan tasks and Choose chapter sets naming the level actually served (never easy), with levels a chapter lacks hidden;
  - plan lines following the language;
  - the Report a problem dialog keeping Close and the thanks line on screen after Send at 360 px;
  - round 3: "Confirm with the official notice" (both languages) and the "“Official” shares are as…" footnote removed from the msse-4/7 pattern line; no "Coming soon:" prefix on the parent identity note; the Marathi leave-set confirm; "जन्मवर्ष" kept with its year.
- **Production head pushed:** 77854823 (778548235846c5677d29749ed4856505c0532fcb), a fast-forward from cb44f9f8 (`git push origin 778548235846c5677d29749ed4856505c0532fcb:refs/heads/production`, no force). Output: `cb44f9f8..77854823  778548235846c5677d29749ed4856505c0532fcb -> production`.
  - 77854823 = 7f28f370 + the tester report (f00c976c) + the compliance report (189118f4), merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 7f28f370 and full suite run stand in for the preflight (`reports/test/2026-12-09-scholar-fixes-3-7f28f370.md`).

## Prepare
- The worktree was at HEAD 77854823 with a clean tree, after `git fetch origin`; origin/deploy-scholar-fixes-3 is the same commit.
- `git diff --stat 7f28f370 77854823` lists 2 files, both reports:
  - `reports/compliance/2026-12-09-scholar-fixes-3-delta-7f28f370.md`
  - `reports/test/2026-12-09-scholar-fixes-3-7f28f370.md`
- So the shipped code tree is exactly 7f28f370.
- origin/production (cb44f9f8) is an ancestor of 77854823 (`merge-base --is-ancestor`), so no hotfix is lost.

## Gate (both passes for 7f28f370)
- **Tester:** PASS for exactly 7f28f370, `reports/test/2026-12-09-scholar-fixes-3-7f28f370.md`. No blocking or medium findings; three lows (L1 Large-text dialog self-scroll at 360, L2 and L3 pre-existing).
- **Compliance:** PASS for the delta cb44f9f8..7f28f370, `reports/compliance/2026-12-09-scholar-fixes-3-delta-7f28f370.md`.
  - No blockers, no required changes; six notes (N1 to N6), none needing a code change before release.

## Migrations and functions
- **Migrations:** none (`git diff cb44f9f8 7f28f370` touches nothing under `supabase/`).
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged, and the live static copy matches the deploy head.

## Render
- The build was already live at the first check, a few minutes after the push (the changed `core/runner.js` was byte-identical on the first poll).
- **SHELL_VERSION:** the build stamps a checksum. The live value is 3964444893 (previous deploy 615677941).
- **Byte-for-byte check against 77854823:** these files are identical live:
  - changed in this release: core/runner.js, core/report.js, core/strings.js, core/workspace.js, parent.js, index.html, admin.html;
  - unchanged controls: styles.css, privacy.html, account.js, backend.js, core/i18n.js, core/landing.js, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/registry.js, supabase/functions/_shared/brand.js, trademarks/index.html.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/privacy.html`, `/trademarks/` and `/sw.js`.
- **Removed copy (live source):** neither core/strings.js nor core/workspace.js contains "Confirm with the official notice", "अधिकृत सूचनेशी पडताळून पाहा" or "“Official” shares are as". parent.js has no "Coming soon:", and its identity note starts "Indian law will ask us to confirm…".
- **Cache-busters (live index.html):** runner.js v33, strings.js v11, workspace.js v40, report.js v7.
- Result: 36 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set first.
- **No accounts:** none was created and no form was submitted (the sign-up and sign-in panels were only opened).
- **Result:** 86 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. |
| 2 | Removed "official notice" / "Official shares" copy | PASS | /msse-4/ and /msse-7/ as a visitor, Marathi and English, at 1280 and 360 (8 cases): none of the three strings is in the rendered text or markup. The visitor page shows the exam home and its five-question landing; the pattern line itself needs an account, so the live strings.js and workspace.js source was checked as well (Render above). |
| 3 | parent.js identity note | PASS | Live source has no "Coming soon:" (Render above). |
| 4 | Trademarks link centred under the Privacy link | PASS | Sign-up and sign-in panels, Marathi and English, at 1280 and 360 (8 cases). The link's centre equals the Privacy link's centre in every case (896 px at 1280, 180 px at 360) and sits below it. |
| 5 | Routes | PASS | `/`, `/msse-4/`, `/msse-7/`, `/privacy.html` ("Last updated: 2026-12-09"), `/trademarks/` answer 200. The home shows the Marathi or English scholarship home (msse-4, msse-7 cards) as chosen. |
| 6 | /neet/ paused page | PASS | At 1280 and 360: `#examPaused` shows alone. |
| 7 | Signed out, remembered account with a paused `activeExam`, at `/` | PASS | See the table below. |
| - | Layout and console | PASS | No horizontal scroll at 1280 or 360 on the home, sign-up, sign-in, msse-4, msse-7, paused, privacy and trademarks pages, and no console or page errors in any run. |

### Check 7: signed-out root with a paused enrolment
| Seeded storage (fresh profile) | Size | Result |
|---|---|---|
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: jee-main} + SAT keys | 360x640, 1280x800 | Marathi scholarship home as a visitor. The progress keys are put away under the account (one stash, nothing readable on the page). The account is still remembered. |
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: sat} | 360x640, 1280x800 | Same: Marathi home, progress put away. |

- The probe account is a placeholder (`example.com`), stored only in the throwaway browser profile.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs.
- **Not covered live:** signed-in flows (no account), so the pattern line without the "confirm" sentence, the plan and Choose chapter level labels, the Report a problem dialog after Send, the parent identity note on screen, the Marathi leave-set confirm and "जन्मवर्ष" with its year were not seen rendered live. Their shipped files are byte-identical to the tested commit, and the tester covered them on the Render-like build with the mock backend. Real phones, Safari and Firefox were not covered either.
- Probe scripts and screenshots are scratch files in the temp folder `deploy-sf3-7f28` and are not committed.

## Remaining
- **Owner:** nothing for this release. The compliance notes (N1 validator check for `estimated: false`, N4 passage-set bucketing) and the tester lows (L1 to L3) stay in the backlog.
- **Operator:**
  - merge `production` back into `phase-4c`;
  - remove the `f3-deploy` worktree once this report is merged.
