# Production deploy: scholar polish 2 (0c) a7e0ad68

**Verdict: DEPLOYED.** examstdy.com serves the release. All 86 live browser checks pass, as do the 30 byte, route and privacy-source checks. No rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC.
- **Release:** scholar-polish-2 @ a7e0ad68 (backlog 0c). It covers:
  - the "Trademarks and disclaimers →" link centred under the Privacy link on the sign-in and sign-up screens (tester L-a);
  - "प्रश्न ३२" / "प्रश्न २७" kept on one line in the landing source label (tester L-b);
  - the msse-polish-2 Marathi fixes and test tooling, ported onto production;
  - the Settings birth-year Edit removed, with the privacy birth-year row rewritten (compliance N4).
- **Production head pushed:** cb44f9f8 (cb44f9f86e9b903ff95fa86b8b707167b21b3c83), a fast-forward from 5f7a6163 (`git push origin cb44f9f86e9b903ff95fa86b8b707167b21b3c83:refs/heads/production`, no force). Output: `5f7a6163..cb44f9f8  cb44f9f86e9b903ff95fa86b8b707167b21b3c83 -> production`.
  - cb44f9f8 = a7e0ad68 + the tester report (eb927733) + the compliance report (385821fd), merged.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of a7e0ad68 and full suite run stand in for the preflight (`reports/test/2026-12-09-scholar-polish-2-a7e0ad68.md`).

## Prepare
- The worktree was at HEAD cb44f9f8 with a clean tree, after `git fetch origin`.
- `git diff --stat a7e0ad68 cb44f9f8` lists 2 files, both reports:
  - `reports/compliance/2026-12-09-scholar-polish-2-delta-a7e0ad68.md`
  - `reports/test/2026-12-09-scholar-polish-2-a7e0ad68.md`
- So the shipped code tree is exactly a7e0ad68.
- origin/production (5f7a6163) is an ancestor of cb44f9f8 (`merge-base --is-ancestor`), so no hotfix is lost.

## Gate (both passes for a7e0ad68)
- **Tester:** PASS for exactly a7e0ad68, `reports/test/2026-12-09-scholar-polish-2-a7e0ad68.md`. No blockers; the M1 "official" line it notes is pre-existing.
- **Compliance:** PASS for the delta 5f7a6163..a7e0ad68, `reports/compliance/2026-12-09-scholar-polish-2-delta-a7e0ad68.md`.
  - No blockers, no required changes; five notes.
  - **N1 (date condition) met:** PRIVACY_UPDATED stays 2026-12-09, and the release went live on 2026-12-09.

## Migrations and functions
- **Migrations:** none.
- **Edge functions:** none. `supabase/functions/_shared/brand.js` is unchanged in this release (PRIVACY_UPDATED 2026-12-09, `?v=27`), and the live static copy matches the deploy head.

## Render
- The build was already live at the first check, a few minutes after the push (the changed `styles.css` was byte-identical on the first poll).
- **SHELL_VERSION:** the build stamps a checksum. The live value is 615677941 (previous deploy 3712805502).
- **Byte-for-byte check against cb44f9f8:** these files are identical live:
  - changed in this release: account.js, backend.js, core/i18n.js, core/landing.js, core/strings.js, index.html, admin.html, privacy.html, styles.css;
  - unchanged controls: core/workspace.js, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/registry.js, supabase/functions/_shared/brand.js, trademarks/index.html, confirm.html, checkout.html, auth/confirm/index.html.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Routes:** these all answer 200: `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/neet/`, `/jee-main/`, `/privacy.html`, `/trademarks/` and `/sw.js`.
- **privacy.html source:** contains "To correct your birth year, email privacy@examstdy.com (on a parent account you can also change it on the parent page). Your country can't be changed." and no Settings birth-year claim.
- Result: 30 passed, 0 failed.

## Live checks
- **Setup:** puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder).
- **Clean state:** each check ran in a fresh browser context with no test hook and a cache-busting query.
- **Not counted:** "Don't count my visits" (`examstdy.nocount`) was set first.
- **No accounts:** none was created and no form was submitted (the sign-up and sign-in panels were only opened).
- **Result:** 86 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Changed files byte-identical | PASS | See Render above. |
| 2 | Trademarks link centred under the Privacy link | PASS | Sign-up and sign-in panels, Marathi and English, at 1280 and 360 (8 cases). The link's centre equals the Privacy link's centre in every case (896 px at 1280, 180 px at 360) and sits below it. Marathi: "ट्रेडमार्क आणि स्पष्टीकरणे →" under "गोपनीयता सूचना"; English: "Trademarks and disclaimers →" under "Privacy notice". |
| 3 | /msse-7/ and /msse-4/ source label | PASS | Marathi at 360: msse-7 wraps as "…· पेपर १ (प्रथम भाषा व गणित) ·" / "प्रश्न ३२", so "प्रश्न ३२" stays together; msse-4 "…· प्रश्न २७" fits one line. Both carry the no-break space. At 1280 each fits one line. English labels ("UPS7 2026 · … · Q32", "PSE4 2026 · … · Q27") are unchanged, and no line holds a number alone in any of the 8 cases. |
| 4 | `privacy.html` | PASS | At 1280 and 360 it reads "Last updated: 2026-12-09" and the birth-year row says "To correct your birth year, email privacy@examstdy.com …". |
| 5 | Routes | PASS | `/`, `/msse-4/`, `/msse-7/`, `/privacy.html`, `/trademarks/` answer 200 (Render above). The home shows the Marathi or English scholarship home (msse-4, msse-7 cards) as chosen. |
| 6 | /neet/ paused page | PASS | At 1280 and 360: `#examPaused` shows alone. |
| 7 | Signed out, remembered account with a paused `activeExam`, at `/` | PASS | See the table below. |
| - | Layout and console | PASS | No horizontal scroll at 1280 or 360 on the home, sign-up, sign-in, landing, paused and privacy pages, and no console or page errors in any run. |

### Check 7: signed-out root with a paused enrolment
| Seeded storage (fresh profile) | Size | Result |
|---|---|---|
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: jee-main} + SAT keys | 360x640, 1280x800 | Marathi scholarship home as a visitor. The progress keys are put away under the account (one stash, nothing readable on the page). The account is still remembered. |
| Remembered account + owner tag + `xp.pf.enrol` {activeExam: sat} | 360x640, 1280x800 | Same: Marathi home, progress put away. |

- The probe account is a placeholder (`example.com`), stored only in the throwaway browser profile.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar, or closes all ExamStdy tabs.
- **Not covered live:** signed-in flows (no account), so the Settings changes (no birth-year Edit, the Marathi account line and placeholder, the sync line following a language switch) and the singular "१ प्रश्नाचा संच" plan were not seen live. The tester covered them on the Render-like build with the mock backend. Real phones, Safari and Firefox were not covered either.
- Probe scripts and screenshots are scratch files in the temp folder `deploy-sp2-a7e0` and are not committed.

## Remaining
- **Owner:** nothing for this release. The follow-ups in the dev report (the server's 18 wording in `update_my_birth_year()`, needing a migration) stay in the backlog.
- **Operator:**
  - merge `production` back into `phase-4c`;
  - remove the `p2-deploy` worktree once this report is merged.
