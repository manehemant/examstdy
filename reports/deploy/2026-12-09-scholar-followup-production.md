# Production deploy: scholar follow-up (0b) 8792eea4

**Verdict: DEPLOYED.** examstdy.com serves the release. All 65 live browser checks pass, as do the byte, route and markup checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-followup @ 8792eea4 (backlog 0b). It covers:
  - a Marathi-first signed-out root;
  - no non-affiliation line on the sign-in/sign-up screen;
  - privacy N2/N3, dated 2026-12-09;
  - home and landing polish (L1 to L6).
- **Production head pushed:** 5f7a6163, a fast-forward from 47a2a6f3 (`git push origin 5f7a6163:refs/heads/production`, no force). Output: `47a2a6f3..5f7a6163  5f7a6163 -> production`.
  - 5f7a6163 = 8792eea4 + the tester report (7836341a) + the compliance report (5062eaf1), merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 8792eea4 and full suite run stand in for the preflight (`reports/test/2026-12-09-scholar-followup-8792eea4.md`).

## Prepare
- The worktree was at HEAD 5f7a6163 with a clean tree.
- `git diff --stat 8792eea4 5f7a6163` lists 2 files, both reports:
  - `reports/compliance/2026-12-09-scholar-followup-delta-8792eea4.md`
  - `reports/test/2026-12-09-scholar-followup-8792eea4.md`
- So the shipped code tree is exactly 8792eea4.
- origin/production (47a2a6f3) is an ancestor of 5f7a6163 (`merge-base --is-ancestor`), so no hotfix is lost.

## Gate (both passes for 8792eea4)
- **Tester:** PASS for exactly 8792eea4, `reports/test/2026-12-09-scholar-followup-8792eea4.md`. It notes two cosmetic lows, both non-blocking.
- **Compliance:** PASS for the delta 47a2a6f3..8792eea4, `reports/compliance/2026-12-09-scholar-followup-delta-8792eea4.md`.
  - No blockers, no required changes, no new findings.
  - N4 is carried forward unchanged.

## Migrations and functions
- **Migrations:** none.
- **Edge functions:** no function deploy is part of this release.
- **brand.js:** `supabase/functions/_shared/brand.js` changed: `PRIVACY_UPDATED` 2026-12-09, a version bump and the sign-in line.
  - The site serves it as a static file, and the live copy matches the deploy head (below).
  - The edge-function copy stays at the old version until the owner's pending function deploy (needs-owner B). This does not block the release.

## Render
- The build was already live at the first check, a few minutes after the push.
- **SHELL_VERSION:** the build stamps a checksum. The live value is 3712805502.
- **Byte-for-byte check against 5f7a6163:** these files are identical live:
  - index.html, account.js, core/i18n.js, core/strings.js, core/workspace.js, styles.css, privacy.html;
  - packs/msse-4/pack.js, packs/msse-7/pack.js, packs/registry.js;
  - supabase/functions/_shared/brand.js;
  - trademarks/index.html, confirm.html, checkout.html, admin.html, auth/confirm/index.html.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **pack.json:** `packs/msse-4/pack.json` and `packs/msse-7/pack.json` answer 404, as expected. The Render build (render.yaml) publishes only each pack's `pack.js`, which is generated from pack.json and is identical live.
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/jee-main/`, `/jee-adv/`, `/upsc-pre/`, `/mpsc-pre/`, `/privacy.html`, `/trademarks/`, `/confirm.html`, `/auth/confirm/` and `/sw.js`.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set first.
- **No accounts:** none was created and no form was submitted.
- **Result:** 65 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above (pack.json is not published, by design). |
| 2 | Sign-in/sign-up: no "not affiliated", "स्वतंत्र सराव संकेतस्थळ" or "संलग्न नाही" | PASS | Absent from the live index.html markup. The rendered sign-in and sign-up screens don't show them at 1280 or 360, and the Trademarks link stays. The strings still exist in `core/strings.js` `tm.short`/`tm.shortWith`: they are kept on purpose for a non-scholarship footer, and none is on offer (dev report item 1). |
| 3 | `privacy.html` | PASS | It reads "Last updated: 2026-12-09". It has the paused-exam sentence ("practice is paused, the choice is kept") and "presses Sign up or Sign in on the home page". It also has "at most once per page load". |
| 4 | Home names Maharashtra | PASS | At 1280 and 360, Marathi: "…महाराष्ट्रातील मागील प्रश्नपत्रिकांतील प्रश्न मोफत सोडवून पाहा." English: "Choose a class and try questions from Maharashtra's past papers, free." |
| 5 | /msse-4/ and /msse-7/ | PASS | Both return 200 at 1280 and 360. The headlines start "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४): …" and "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७): …". |
| 6 | /neet/ paused page | PASS | At 1280 and 360: `#examPaused` shows alone, with "या परीक्षेचा सराव सध्या थांबवला आहे." |
| 7 | Signed out, `xp.pf.enrol` with a paused activeExam, at `/` | PASS | See the table below. |
| - | Layout and console | PASS | There is no horizontal scroll at 1280 or 360 on the home and exam pages, and no console or page errors in any run. |

### Check 7: signed-out root with a paused enrolment
| Seeded storage (fresh profile) | Size | Result |
|---|---|---|
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: jee-main} + SAT keys | 360x640, 1280x800 | Marathi scholarship home as a visitor. The progress keys are put away under the account (one stash, nothing readable on the page). The account is still remembered. |
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: sat} | 360x640, 1280x800 | Same: Marathi home, progress put away. |
| `xp.pf.enrol` {activeExam: sat} only, no account (last deploy's case D) | 390x844 | The sign-in screen, now in **Marathi** ("साइन इन"), with storage untouched. |
| SAT keys + `xp.pf.enrol` {activeExam: sat}, no account (last deploy's case C) | 390x844 | Same as D. |

- **Cases C and D are by design.** The release deliberately keeps the sign-in screen when the progress has no owner tag (from before accounts), because visitor mode can't set it aside safely (dev report item 2, the privacy rule).
- **What changed for C and D:** last deploy's failures there were the English sign-in screen. That screen is now Marathi-first, which is the fix. Browsers that remember an account now get the Marathi home.
- In real use, `xp.pf.enrol` is written only for an account, so a real former user has the account and owner tag and gets the home.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs.
- **Not covered live:** signed-in flows (no account), real phones, Safari and Firefox. The tester covered signed-in flows on the Render-like build with the mock backend.
- Probe scripts and screenshots are scratch files in the temp folder `deploy-sf-8792` and are not committed.

## Remaining
- **Owner:** the pending edge-function deploy (needs-owner B) brings the function copy of `_shared/brand.js` up to this version. It does not block this release.
- **Operator:**
  - merge `production` back into `phase-4c`;
  - remove the `scholar-followup` worktree once this report is merged.
