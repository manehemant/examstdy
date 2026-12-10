# Production deploy: scholar-r18 3b50cba6

**Verdict: DEPLOYED.** examstdy.com serves release 3b50cba6, and the production head is 3b50cba6. There was no rollback.

- **Byte and header checks:** every served file the release added or changed is byte-identical to the tree. That is 4788 files, including 4761 `content-dist/q/` link files and the 7 new hashed 2017 figure images. Headers and CSP are unchanged.
- **Scripted totals:** HTTP 4855 passed, 0 failed. Browser 186 passed, 4 failed. All 4 failures were one wrong URL in the brief, not a site fault (see check 3). A 60/0 follow-up on the right links covers that case.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r18` at 3b50cba6, rounds 1-4. It includes:
  - q files that carry `toughness`/`levels`, and refusal of stale or under-floor `?q=` files, with a one-line notice;
  - the "Practice estimate, not a predicted score." wording, with the Marathi proofread FIX;
  - acceptSets for zo6u4p27s8 and 72pcyavnwk;
  - 2017 PSS P2 figure re-crops and alt texts;
  - B1 (the refused line survives home redraws) and B2 (the Marathi "गुण" unit).
- **Pushed:** `git push origin 3b50cba6…:refs/heads/production`, a fast-forward from 715d4878 to 3b50cba6. Nothing was force-pushed.
  - `git merge-base --is-ancestor 715d4878 3b50cba6`: yes, so no hotfix was lost.
  - `git diff --stat 715d4878 7d993638` shows only `reports/deploy/2026-12-10-combined-r17-production.md`. So the compliance range starting at 7d993638 covers everything since production.
- **Staging:** skipped (owner, 2026-11-19). The tester's local Render-like builds and suites, listed in the test reports below, stand in for the preflight.

## Gate: both passes for 3b50cba6
- **Tester:**
  - PASS WITH LOWS on c2931566: `reports/test/2026-12-10-scholar-r18-c2931566.md`.
  - Delta PASS WITH LOWS on 3b50cba6 (c2931566..3b50cba6, which covers rounds 3 and 4): `reports/test/2026-12-10-scholar-r18-3b50cba6.md`.
  - No new bugs. The lows are carry-overs (qlink-payload-audit "tr", F8, and a pre-existing case: a signed-in user with no stored medium who opens a `?q=` link).
- **Compliance:** three deltas cover 7d993638..3b50cba6, with no BLOCK and no required change:
  - `reports/compliance/2026-12-10-scholar-r18-delta-c2931566.md`: CLEAR WITH NOTES;
  - `reports/compliance/2026-12-10-scholar-r18-delta-33b59fb1.md`: CLEAR;
  - `reports/compliance/2026-12-10-scholar-r18-delta-3b50cba6.md`: CLEAR.
  - The N6 tidy-up (the superseded owner script) was done in round 3.
- **Marathi proofread:** the FIX is applied in round 3 (33b59fb1).

## Migrations and functions
- **None.** `git diff --stat 715d4878 3b50cba6 -- supabase` is empty. The release is static only.
- **Ops issues:** none filed. The brief asked for no info pings.

## Render
- **Live at the first poll,** a few minutes after the push:
  - the live `index.html` references `core/strings.js?v=31`;
  - the live `sw.js` matches the tree apart from its build-stamped SHELL_VERSION line.
- **SHELL_VERSION:** the source value is "162". The live build stamp is **2139892719** (r17 was 2797227782). It changed, so installed users get the update bar.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Changed and added served files, byte for byte against `git show 3b50cba6:<path>` | PASS (4788/4788) | 11 shell files are raw-identical: core/landing.js, mock.js, pyq.js, qlink.js, runner.js, strings.js, workspace.js, index.html, packs/msse-4/pack.js, packs/msse-7/pack.js and packs/registry.js. sw.js is identical apart from SHELL_VERSION. The rest: 4761 `content-dist/q/*.json`, 8 content chunks or ids files, and the 7 new figures `content-dist/msse-intel/img/pss-2017-p2-mr-q{56,57,58,61,64,69,71}.<hash>.png`. |
| 1b | The 7 exam directories serve index.html | PASS (7/7) | `/msse-4/`, `/msse-7/`, `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/` and `/mpsc-pre/` are byte-equal to the tree's index.html. |
| 1c | q files carry `toughness` | PASS (40/40 sampled) | Every sampled live file has an integer toughness of 2 or more and a `levels` object. |
| 1d | msse-7 manifest | PASS | The live `packs/msse-7/pack.js` is byte-equal to the tree, and its embedded manifest has `"total": 1985`. `packs/*/manifest.json` itself is source only and isn't published (render.yaml). |
| 1e | Headers and CSP | PASS, unchanged | Each of the 11 URLs sends exactly one CSP, equal to render.yaml's. The URLs: `/`, `/index.html`, `/msse-4/`, `/msse-4`, `/msse-7/`, `/msse-7`, two `?q=` links, `/privacy.html`, `/trademarks/` and `/auth/confirm/`. `no-cache` is on `/` and the msse paths. `X-Robots-Tag: noindex` is on `content-dist`. render.yaml is unchanged in the range. |
| 2 | `/msse-4/?q=waqjy2wx7p` (the stale toughness-1 file, live 200, 571 B, no `toughness`), signed out, mr and en (`?lang=en`) at 360 and 1366 | PASS (36/36) | The usual five show with 7f0q5zl0je first, and waqjy2wx7p is absent. `LANDING.state().refused` is true. Q1 reads "लिंकमधला प्रश्न सरावात नाही." / "The question in that link isn't part of practice.". No sideways scroll, no console errors. |
| 3a | `/msse-4/?q=pr66sh6nad&utm_source=facebook&utm_medium=paid_social`, mr and en, 360 and 1366 | PASS (32/32) | It leads with pr66sh6nad, `fromAd` is true, and there is no refused line. |
| 3b | `/msse-7/?q=7f0q5zl0je`, as written in the brief | FAIL as briefed (4 of 4 cases), correct by design | The msse-7 landing shows its own five with the refused line. 7f0q5zl0je is an msse-4 item (MSCE PSE Class 4 2026 P1 Q27). Its link file says `"packs":["msse-4"]`, both at 715d4878 and now, and `QLINK.accept` has always refused a file whose `packs` doesn't name the page's exam. Before r18 this fell back silently; r18 adds the refused line, as specified. No campaign or report in the repo links `/msse-7/?q=7f0q5zl0je`. |
| 3c | The intended links: `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47` (msse-7's link from earlier deploys), mr and en, 360 and 1366 | PASS (60/60) | Each leads with its own question and has no refused line. No sideways scroll, no console errors. |
| 4a | Home `/`, `/msse-4/` and `/msse-7/`, mr and en, 360 and 1366 | PASS (100/100) | 200, the right page language, strings.js v31, Marathi drawn in mr, no sideways scroll, no console or page errors. A plain visit shows no refused line. The msse-4 five are 7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv. |
| 4b | Banned copy | PASS | No "rough", "calibrated" or "अपेक्षित गुण" text on any of the 32 page cases (2, 3a, 3b and 4a) or the 16 cases in 3c. |
| 4c | Past-paper lists (live pack.js and manifest, through `PYQ.sittings` and `PYQ.metaText`), mr and en | PASS (6/6, plus a 8/0 rerun) | **msse-7, 2021 P2:** 71 questions, "71 questions (4 left out by us: disputed keys)" / "७१ प्रश्न (४ प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका)". **msse-7, 2022 P2, Marathi medium:** "70 questions (1 dropped by PSS, 4 left out by us: disputed keys)" / "७० प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ४ प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका)". English medium: 68/1/6, which matches the tester. msse-4's lists read without errors. |

- **Method:**
  - **HTTP checks:** raw `https` requests, so duplicate headers are counted.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `BASE_URL=https://examstdy.com/`, `autologin: false`.
  - **Clean state:** each case ran in a fresh browser context with "Don't count my visits" (`examstdy.nocount`) set before any page script ran.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
  - **Medium for the past-paper read (4c only):** the probe answered `EXAM_PACKS.activeVariant` with the chosen medium inside the throwaway context.
- **Probes:** `%TEMP%\deploy18\bytes.js` and `live.js`, scratch files that are not committed. No local server was started.

## Not covered live
- **The signed-in screens:** the B1 held refused line, the B2 "गुण" unit, the results wording and acceptSets grading. The served files are byte-identical to 3b50cba6, and the tester drove these screens.
- **The service worker update from r17,** real phones, Safari and Firefox.

## Observations (not failures)
- **D3 (carried):** Render still serves the files a deploy removed. All 15 served files deleted in 715d4878..3b50cba6 still answer 200: 7 old figure PNGs and 8 replaced chunks. The 544 r17 deletions, waqjy2wx7p.json among them, also still answer 200.
  - r18's client-side refusal now covers the stale link files (check 2). The figures and chunks are unreferenced.
  - "Clear build cache & deploy" on Render remains optional for the owner.
- **Brief link (check 3b):** for msse-7 campaign checks, use `/msse-7/?q=9628kptr47` (or another msse-7 file), not 7f0q5zl0je.
- **Duplicate rows in the lists (not new):** msse-7 and msse-4 list "2026 Paper 1" and "2026 Paper 2" twice for each medium, because two MSCE exams share the pack (e.g. UPS and PSS, "1 dropped by UPS" / "by PSS"). This is unchanged by r18.

## Remaining
- **Owner:** nothing required.
- **Operator:**
  - commit and push this report on `deploy-scholar-r18`. Each shell call starts back in the main checkout, and `git -C` isn't allowed, so I couldn't commit from the worktree.
  - merge `production` (3b50cba6) back into `phase-4c`;
  - remove the `deploy-r18` worktree once the report is merged.
