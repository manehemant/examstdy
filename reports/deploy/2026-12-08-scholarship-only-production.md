# Production deploy: scholarship-only 69a6c1b6

**Verdict: DEPLOYED.** examstdy.com serves the release, and every gate check passes except one known, pre-existing case (M2, below). No rollback.

- **Date:** 2026-12-09 IST (2026-12-08 UTC), by examstdy-deployer on Dhruv's PC.
- **Release:** scholarship-only @ 69a6c1b6. Only the two scholarship exams are offered; SAT, JEE Main, JEE Advanced, NEET-UG and GRE are paused, as UPSC and MPSC already were.
- **Production head pushed:** 47a2a6f3, a fast-forward from b8985db1 (`git push origin 47a2a6f3:refs/heads/production`, no force). Output: `b8985db1..47a2a6f3  47a2a6f3 -> production`.
  - 47a2a6f3 = 69a6c1b6 + the tester report (69dc5f26) + the compliance report (765b2dbb), merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 69a6c1b6 (`tests/route-server.js`) and full suite run stand in for the preflight (reports/test/2026-12-08-scholarship-only-69a6c1b6.md).
- **Archive tag:** `archive/non-scholarship-2026-12-08` on b8985db1. Not touched.

## Prepare
- `git diff --stat 69a6c1b6 47a2a6f3` lists 2 files, both under `reports/`:
  - reports/compliance/2026-12-08-scholarship-only-delta-69a6c1b6.md
  - reports/test/2026-12-08-scholarship-only-69a6c1b6.md
- The shipped code tree is exactly 69a6c1b6.
- origin/production (b8985db1) is an ancestor of 47a2a6f3, so no hotfix is lost.

## Gate (both passes for 69a6c1b6)
- **Tester:** PASS for exactly 69a6c1b6, `reports/test/2026-12-08-scholarship-only-69a6c1b6.md`. M1 and M2 are pre-existing and non-blocking; D1 is a deploy note.
- **Compliance:** PASS (clear with notes), delta b8985db1..69a6c1b6, `reports/compliance/2026-12-08-scholarship-only-delta-69a6c1b6.md`. It has no required changes; N1 to N4 are optional or for a future release.

## Migrations and functions
- **Migrations:** none. `git diff --stat b8985db1 69a6c1b6 -- supabase` shows only `functions/_shared/brand.js` (description and `PRIVACY_UPDATED`).
- **Edge functions:** compliance found that no function reads the changed strings, so no function deploy is needed. No owner action was filed.

## Render
- The new build was live on the second poll of `/` (marker: the new meta description), at 2026-12-08T20:26:13Z, under a minute after the push.
- **SHELL_VERSION:** the build stamps a checksum. Live it changed from 3826097936 to 2781142307.
- **Byte-for-byte check:** these 15 live files are identical to 47a2a6f3: index.html, core/workspace.js, core/strings.js, core/i18n.js, core/exam-router.js, account.js, script.js, styles.css, privacy.html, trademarks/index.html, manifest.webmanifest, packs/registry.js, packs/msse-4/pack.js, packs/msse-7/pack.js and supabase/functions/_shared/brand.js.
- **Routes:**
  - 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/privacy.html`, `/trademarks/`, `/confirm.html`, `/auth/confirm/` and `/sw.js`.
  - `/jee` answers 301 (the alias).
  - `/sat/` and `/gre/` answer 404, as intended: SAT and GRE never had a path.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no service worker and no test hook, with a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set first, so the checks added nothing to visit counts.
- **No accounts:** none was created and no form was submitted.
- **Result:** 50 checks passed. The 6 failures are all the one seeded case under M2 below.

| Check | Result | Evidence |
|---|---|---|
| `/` is the Marathi scholarship home | PASS | At 1280x800, 390x844, 390x664 and 360x640: `html lang="mr"`. The title is "ExamStdy · शिष्यवृत्ती परीक्षा सराव · Scholarship exam practice". There are exactly two cards, msse-4 "प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ४)" and msse-7 "उच्च प्राथमिक शिष्यवृत्ती परीक्षा (इयत्ता ७)". |
| No SAT, JEE, NEET, GRE, UPSC or MPSC | PASS | None appears in the page text at any of the four sizes. |
| Footer | PASS | No "not affiliated", "independent practice site", MSCE or परीक्षा परिषद line. The Privacy notice (`privacy.html`) and Trademarks (`/trademarks/`) links are present. |
| Paused pages | PASS | `/jee-main/`, `/neet/` and `/upsc-pre/` at 390: HTTP 200, and the `#examPaused` screen shows alone. |
| Old SAT user at `/` | PASS for SAT-only storage. Sign-in screen for a remembered enrolment (M2). | See "Old SAT user" below. |
| msse-4 card | PASS | At 390x844 the card opens `/msse-4/` with the five past-paper questions. A question and its choices render. |
| msse-7 card | PASS | At 1280x800 the card opens `/msse-7/`, and the question renders the same way. |
| Phone width 390 fits one screen | PASS | At 390x844 and 390x664, and also 360x640 and 1280x800, there is no vertical or sideways scroll and the footer is on screen. |
| `/privacy.html` and `/trademarks/` | PASS | Both return HTTP 200 and render. Privacy shows "Last updated 2026-12-08". |
| Console | PASS | No console errors or page errors in any run. |

### Old SAT user at `/` (signed out, fresh profile, 390x844)
| Seeded storage | Result |
|---|---|
| A. Legacy SAT keys only (`sat-prep-scores`, `sat-prep-profile`) | Scholarship home, Marathi, two cards, keys untouched |
| B. A, plus `satprep:guest-exam` = sat | Scholarship home, Marathi, two cards, keys untouched |
| C. A, plus `xp.pf.enrol` {activeExam: "sat"} | Sign-in screen in English ("Sign in to pick up where you left off."). No paused exam named, keys untouched |
| D. `xp.pf.enrol` {activeExam: "sat"} only | Same as C |

- **Why C and D get the sign-in screen:** this is the tester's **M2** (pre-existing, non-blocking).
  - `xp.pf.enrol` is written only for an account, so its presence means an account's progress is on the device.
  - account.js `onlyOldSatProgress()` / `deviceIsFresh()` deliberately keep the sign-in screen in that case, so a visitor never sees someone's progress.
  - b8985db1 showed the same sign-in screen here, so this is not a regression.
- **Signed-in case:** with `activeExam=sat`, the tester verified it lands on the scholarship home (mock backend). I can't check it live without an account.
- **Follow-up (no deploy issue filed, since nothing blocks):** the tester suggests making this screen Marathi-first. core/i18n.js would use `site()` before the app scripts load.

## Observations (not failures)
- **D1:** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs. The owner should expect this on his own devices.
- **Not covered live:** signed-in practice and timed papers (no account), real phones, Safari and Firefox. The tester covered signed-in practice and papers on the Render-like build.

Probe scripts and screenshots are scratch files in the deployer's temp folder `deploy-scholar-69a6` and are not committed.

## Remaining (operator)
- Commit this report.
- Merge `production` back into `phase-4c`.
- Remove the `deploy-scholar` worktree once the report is committed.
- Tell the owner that production is deployed.
- Optionally, queue the M2 Marathi-first follow-up together with the M1 and N1 sign-in disclaimer removal.
