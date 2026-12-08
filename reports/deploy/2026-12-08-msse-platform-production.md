# Production deploy: msse-platform 28007c9f

**Verdict: DEPLOYED.** examstdy.com serves the release, and every live check passed. No rollback.

- **Date:** 2026-12-08, by examstdy-deployer on Dhruv's PC.
- **Release:** msse-platform @ 28007c9f (scholarship exams, Class 4 and Class 7).
- **Production head pushed:** 7e325c02. This is a fast-forward from de46465f (`git push origin deploy-msse-28007c9f:production`, no force).
  - 7e325c02 = de46465f + a no-ff merge of 28007c9f (4f8a0011) + a merge of the tester and compliance report branches.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like local build of 28007c9f stands in for the preflight (reports/test/2026-12-08-msse-platform-28007c9f.md).

## Prepare
- `git diff --name-only 28007c9f 7e325c02` lists 5 files, all under `reports/`:
  - reports/compliance/2026-12-06-civil-pause.md
  - reports/compliance/2026-12-08-msse-platform-delta-28007c9f.md
  - reports/deploy/2026-12-07-civil-pause-preflight.md
  - reports/test/2026-12-08-msse-platform-28007c9f.md
  - reports/testing/2026-12-06-civil-pause.md
- The shipped code tree equals 28007c9f exactly.
- origin/production (de46465f) is an ancestor of 7e325c02, so no hotfix is lost.

## Gate (both passes for 28007c9f)
- **Tester:** PASS for exactly 28007c9f, in `reports/test/2026-12-08-msse-platform-28007c9f.md` (c497d29e). No failures. All 9 suites pass.
- **Compliance:** PASS. The chain of reviews covers every commit up to 28007c9f, and each one passes:

| Range | Verdict | Report |
|---|---|---|
| e874f1e1 | GO (full review) | 2026-12-07-msse-platform.md |
| e874f1e1..bf618e2a | GO, clear with notes | 2026-12-07-msse-platform-delta.md |
| bf618e2a..a0b713ea | PASS, clear with notes | 2026-12-07-msse-platform-delta-a0b713ea.md |
| a0b713ea..36f0d00b | PASS, clear | 2026-12-07-msse-platform-delta-36f0d00b.md (msse-platform-compliance4) |
| 36f0d00b..ffbb8eb7 | PASS, clear with notes | 2026-12-08-msse-platform-delta-ffbb8eb7.md (0aaceaee) |
| ffbb8eb7..28007c9f | PASS, clear | 2026-12-08-msse-platform-delta-28007c9f.md (f7409805) |

  None of these reports has a required change. All their findings are optional notes.

## Migrations and functions
- **Migrations:** the only new migration since de46465f is `supabase/migrations/20261211000001_msse_packs.sql`.
  - The operator reports it is already applied in prod, confirmed by a read-only REST check last cycle.
  - I did not re-check it with the Supabase CLI. Supabase commands are blocked on this PC and are owner-only.
- **Edge functions and auth templates:** the changes are additive. The operator is filing the owner action for them, so this deploy filed no issue.

## Render
- I polled `https://examstdy.com/sw.js`. The new build was live at 11:30:02 IST.
  - Marker: `EXAM_PATH` now includes `msse-4|msse-7`.
- **SHELL_VERSION:** the repo's "127" never shows on the live site. render.yaml's build stamps a checksum into `SHELL_VERSION` instead. Live it changed from 814829929 to 1613059340.
- **Propagation lag:** in the first minute after the switch, `/msse-4/`, `/msse-7/` and `/core/strings.js` still returned 404 from the CDN. On the re-check a minute later they all returned 200, and they stayed 200 in every later check. I didn't roll back, because the 404s cleared without any change on our side.
- **Byte-for-byte check:** these live files are identical to the release:
  - privacy.html
  - supabase/functions/_shared/brand.js
  - core/strings.js
  - styles.css
  - index.html
  - packs/registry.js
  - packs/msse-4/pack.js
- **Cache busters:** index.html serves `styles.css?v=73`, `core/strings.js?v=6` and `core/i18n.js?v=2`.

## Live checks
All browser checks used puppeteer-core in headless Chrome (tests/lib.js `launch`, downloads to a temp folder), signed out. No account was created and no form was submitted.

| Check | Result | Evidence |
|---|---|---|
| Routes and assets return 200 | PASS | `/`, `/msse-4/`, `/msse-7/`, `/msse-4` (no slash), `/neet/`, `/jee-main/`, `/jee-adv/`, `/upsc-pre/`, `/mpsc-pre/`, `/upsc/`, `/mpsc/`, `/jee/`, `/privacy.html`, `/confirm.html`, `/trademarks/`, `/auth/confirm/`, `/checkout.html`, `/admin.html`, `/sw.js`, `styles.css?v=73`, `core/strings.js?v=6`, `core/i18n.js?v=2`, `packs/msse-{4,7}/pack.js`, `packs/registry.js`: all 200. `/msse-4/` serves the new index.html (strings v6). |
| msse-4 and msse-7 render Marathi-first | PASS | `html lang="mr"`. msse-4 heading: "शिष्यवृत्ती परीक्षा इ. ४: यातील किती प्रश्न तुमचे मूल सोडवू शकेल?". msse-7 heading: "… इ. ७ …". The first past-paper question is labelled "प्राथमिक इ. ४ थी २०२६ · पेपर १ (प्रथम भाषा व गणित) · प्रश्न २७". |
| Language switch | PASS | On msse-4 at 1280 and msse-7 at 360, mr → en → mr. English gives `lang="en"` and "Scholarship Exam Class 4: how many of these 5 can your child get?" / "PSE 4 2026 · Paper 1 …". Marathi restores the Marathi heading. |
| Sign-up comes first | PASS | The signed-out landing offers only the 5 sample questions and "नोंदणी". It has no practice or paper entry. After 5 answers, "माझे गुण पाहा" shows "५ पैकी १ बरोबर: MSCE च्या गुणदानानुसार १० पैकी +२.०० गुण." with only "मोफत नोंदणी करा" and "पुन्हा सोडवा". Both "मोफत नोंदणी करा" (msse-7, 360) and "नोंदणी" (msse-4, 1280) open the sign-up form "तुमच्या मुलासाठी सराव", with email and password fields. |
| Timed paper (April 2026) | NOT RUN LIVE (needs an account) | Signed out, a paper can't be opened. Practice and papers sit behind sign-up, and I verified up to that gate. The tester opened and scored all 8 April papers on the Render-like build of 28007c9f (probe-papers-om, 29 of 29). |
| 1280 and 360 px, no horizontal scroll | PASS | `scrollWidth == clientWidth` on `/msse-4/`, `/msse-7/`, `/`, `/neet/` and `/privacy.html` at both widths, through every landing step and the sign-up form. |
| No console errors | PASS | No console errors or warnings, page errors or failed requests (status 400 or higher) in any run. |
| Privacy notice version | PASS | `/privacy.html` renders "Last updated: 2026-12-07" (`[data-privacy-updated]`, from brand.js `PRIVACY_UPDATED = "2026-12-07"`) at 1280 and 360. |

Screenshots and probe scripts are scratch files, not committed, in the deployer's temp folder `deploy-msse-28007c9f`.

## Observations (not failures)
- On the Marathi sign-up screen, the background landing nav still reads "Why ExamStdy" in English. I didn't check whether this is new; it was not in the gate scope.
- The live check didn't cover a returning device's service-worker update, real iOS or Android devices, or signed-in practice. The tester covered signed-in practice on the local build.

## Remaining
- Commit this report.
- Merge `production` back into `phase-4c`. The operator does this; the deployer doesn't commit on this PC.
- Remove the `deploy-msse` worktree once the report is committed.
- Tell the owner that production is deployed.
