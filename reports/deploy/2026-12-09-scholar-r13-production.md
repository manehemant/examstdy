# Production deploy: scholar-r13 2e43b1c4

**Verdict: DEPLOYED.** examstdy.com serves release 13. The changed files are byte-identical to 2e43b1c4, the CSP and security headers match render.yaml, which hasn't changed since release 12, and `/reports/` answers 404. The header, byte and route checks came to 59 passed and 1 failed. The failure is `/trademarks/` served with no CSP header. It doesn't come from release 13: it is the same Render path-matching gap as D3 (see D3). All 128 live browser checks pass. I couldn't check the results-screen language switch live: it needs a signed-in account or the owner's preview token (see "Not covered live"). There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. As for releases 10 to 12, the operator ran the git side.
- **Release:** scholar-r13 @ 2e43b1c4 (release 13).
  - **core/i18n.js (v7):** after a language switch, `redraw()` redraws an open practice results screen (`RUNNER.redrawResults`) or paper results screen (`MOCK.redrawResults`).
  - **core/runner.js (v36):** `redrawResults` and `keepOpen`. Open review items stay open, and the item in view keeps its place (tester B2).
  - **core/mock.js (v22):** `redrawResults`. The paper title, By section and By subject names and the review section headings come from the pack in the page language. The saved names are the fallback (tester B1).
  - **core/strings.js (v20):** `q.moreLink`, mr "{exam} च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →".
  - **index.html:** the four cache-busters above. **sw.js:** SHELL_VERSION 147 in the source.
- **Production head:** d63131d8, which the operator fast-forwarded from b909e76a at about 19:05 IST.
  - d63131d8 is 2e43b1c4 merged with origin/deploy-scholar-r12 and the r13 gate branches.
  - `git diff --stat 2e43b1c4 d63131d8` lists 14 files, all under `reports/`, so the shipped code tree is exactly 2e43b1c4.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds on 2e43b1c4 stand in for the preflight (`reports/test/2026-12-09-scholar-r13-2e43b1c4.md`).

## Gate (both passes for 2e43b1c4)
- **Tester:** PASS WITH LOWS for exactly 2e43b1c4, `reports/test/2026-12-09-scholar-r13-2e43b1c4.md` (scholar-r13-test2).
  - B1 and B2 from the 373f610a FAIL are fixed. After a switch, the whole results screen matches a fresh render byte for byte, both ways: 6/6 and 6/6.
  - Suites: scholar-r13 68/0, scholar-r12 44/0, scholar-r11 15/0, mock-test 255/0, i18n 67/0, practice-marathi 151/0 and others. The quick pass was 29/29.
  - F1 (medium: English `data-label` cell labels in Marathi phone tables) and F2 to F5 (lows) are older than r13.
  - The earlier FAIL on 373f610a is in `reports/test/2026-12-09-scholar-r13-373f610a.md`.
- **Compliance:** a chain covering 15f86daf..2e43b1c4:
  - PASS WITH NOTES for 15f86daf..373f610a;
  - CLEAR for 373f610a..dd07511f;
  - CLEAR for dd07511f..2e43b1c4.

  The reports are `reports/compliance/2026-12-09-scholar-r13-delta-{373f610a,dd07511f,2e43b1c4}.md`.

## Migrations and functions
- **Migrations:** none.
- **Edge functions:** none.
- **render.yaml:** unchanged. `git diff --stat b909e76a d63131d8 -- render.yaml supabase` is empty.

## Render
- **Already live at the first poll, 19:02:27 IST by this PC's clock:** index.html loaded `core/runner.js?v=36` and `core/mock.js?v=22`. That is a little before the "about 19:05" push time I was given, so the push was probably slightly earlier. I didn't see the switch-over.
- **SHELL_VERSION:** the build replaces it with a checksum, so the live file never says "147". The live value is **1889489815**; release 12's was 2332345168. Because the value changed, installed users get the update bar.
- **Byte-for-byte check against d63131d8 (the worktree files; same code as 2e43b1c4):** every file below is identical live, with raw bytes matching.
  - **Changed in this release:** core/mock.js (79064 B), core/runner.js (97765 B), core/strings.js (138066 B), core/i18n.js (25503 B) and index.html (123617 B).
  - **Unchanged controls:** core/qtypes.js, core/qlink.js, core/plans.js, backend.js, account.js, styles.css, privacy.html, confirm.html, checkout.html and packs/msse-7/pack.js.
- **sw.js** is identical apart from the build-stamped `SHELL_VERSION` line.
- **Cache-busters (live index.html):** runner.js v36, mock.js v22, strings.js v20, i18n.js v7, plans.js v14, backend.js v55 and styles.css v82.
- **q.moreLink:** the live core/strings.js contains "{exam} च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →".
- **Headers:** I compared every render.yaml header for each path below with the live value, exactly.
  - **These match:** `/`, `/index.html`, `/msse-4/`, `/msse-7/`, `/jee-main/`, `/confirm.html`, `/privacy.html`, `/checkout.html`, `/admin.html`, `/sw.js` and `/auth/confirm/index.html`. The headers compared were Content-Security-Policy, Cache-Control, Referrer-Policy and X-Robots-Tag, whichever apply to each path.
  - **/trademarks/ fails:** it answers 200 with **no** Content-Security-Policy. `/trademarks/index.html` gets render.yaml's value. See D3.
  - **Every page:** `X-Content-Type-Options: nosniff`. No page sends X-Frame-Options, HSTS or Permissions-Policy (none is configured in render.yaml).
  - **Inline scripts:** the live `/index.html` and `/msse-7/` each have 1 inline script, and its hash is in the live CSP.
  - **Unchanged from r12:** render.yaml is unchanged since b909e76a, and the live values equal it, so the headers are as in release 12.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/`.
- **Other routes:** these all answer 200:
  - `/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/`, `/checkout.html`, `/confirm.html` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r13-2e43b1c4.md`
  - `/reports/compliance/2026-12-09-scholar-r13-delta-2e43b1c4.md`
  - `/reports/deploy/2026-12-09-scholar-r12-production.md`
  - `/reports/dev/2026-12-09-scholar-r13.md`
- **Result:** 59 passed, 1 failed (the `/trademarks/` CSP, which doesn't come from r13; see D3).

## Live checks
- **Setup:** puppeteer-core (from `%USERPROFILE%\satprep-ops\tools`) in headless Chrome, through tests/lib.js `launch`.
  - Downloads went to a temp folder (`%TEMP%\examstdy-dl-*`, removed when the browser closed), never the owner's Downloads.
  - `BASE_URL=https://examstdy.com/` was set before tests/lib.js loaded, and the script checked that `L.BASE` was that URL.
- **Clean state:** each case ran in a fresh browser context with no test hook (autologin off, no exam or pause override) and a cache-busting query.
- **CSP and counting:** each context recorded `securitypolicyviolation` events from before any page script ran. "Don't count my visits" (`examstdy.nocount`) was set before any page script ran.
- **No accounts:** none was created, nobody signed in, and no form was opened. The only interaction was the page's own language switch. No ops issue was filed.
- **Result:** 128 passed, 0 failed.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | See Render above: runner v36 and mock v22 were live by 19:02:27 IST, and SHELL_VERSION changed to 1889489815. |
| 2 | Bytes, headers, routes, `/reports/` 404 | PASS (59/60) | See Render above. The one failure is `/trademarks/` with no CSP (D3, not from r13). |
| 3a | `/`, `/msse-4/`, `/msse-7/` as a visitor | PASS (128 total, 3a to 3d) | mr and en at 1366 and 390 (12 cases). Each answers 200 and draws the visitor page in the chosen language (the scholarship home at `/`). In Marathi the page shows 317 to 340 Devanagari characters. Each loaded `strings.js?v=20`, `i18n.js?v=7`, `runner.js?v=36` and `mock.js?v=22`. None of the forbidden wording (official/अधिकृत, guarantee, College Board, NMSQT). |
| 3b | r13 code running in the live page | PASS | `RUNNER.redrawResults`, `RUNNER.keepOpen` and `MOCK.redrawResults` are functions on `/msse-4/` and `/msse-7/`, in both languages and at both widths (8 cases). They also exist on `/`. |
| 3c | Marathi "मागील प्रश्नपत्रिकांचा आणखी सराव करा →" | PASS, through the translator only | The button itself appears only after a **signed-in** `?q=` question. A visitor gets the sign-up card instead (core/qlink.js), so the button can't be reached live without an account. Instead, the live page's own translator (`I18N.translate`) was given the English the runner writes. In mr on all three paths, at both widths (6 cases), "Practise more उच्च प्राथमिक इ. ७ वी past papers →" became "उच्च प्राथमिक इ. ७ वी च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →", and the इ. ४ थी text became "प्राथमिक इ. ४ थी च्या मागील प्रश्नपत्रिकांचा आणखी सराव करा →". |
| 3d | Language switch on the visitor pages | PASS | In each of the 12 cases the page's switch went mr→en→mr or en→mr→en. Each switch redrew the page in the new language, and the way back restored the first state. No sideways scroll before or after, no CSP violations, no console or page errors. |
| 4 | Practice results and full past paper, mr↔en at 390 and 1366 | **Not checked live** | See "Not covered live" below. |
| - | Layout and console | PASS | No horizontal scroll and no console, page or CSP errors on any page checked. |

## Not covered live
- **Results screens after a language switch** (brief item 3, the first two bullets): a practice set's results, and a full past paper submitted then switched (title, By section / By subject tables, review headings).
  - **Why:** since 2026-11-21 no question is shown to a visitor. `RUNNER.start` refuses a signed-out page (`signedOut()`, core/runner.js:421), and the PYQ and mock starts check the same. The ways in are a signed-in account, which the brief rules out, or preview mode. Preview mode needs the owner's `?preview=` token, which I don't have.
  - **Not bypassed:** I could have set preview's localStorage flag by hand, but that would get around the owner's gate, so I didn't.
  - **What stands in for it:**
    - The served runner.js, mock.js, i18n.js and strings.js are byte-identical to 2e43b1c4, and the live page runs those versions with the redraw functions present (3b).
    - The tester ran exactly these files on a Render-like build: whole-screen byte equality after mr→en and en→mr for practice, a just-submitted paper and a saved paper, at 1366 and 360 (12/12). The probes also checked headers and long Marathi titles at 360, 390 and 1366, and found no console errors.
- **The q.moreLink button itself.** It needs a signed-in `?q=` link (3c covers the text).
- **The service worker update from release 12** wasn't tried live (D1).
- **Devices and browsers:** real phones, Safari and Firefox.

## Observations (not failures)
- **D1 (carried):** a browser that already has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. SHELL_VERSION changed (2332345168 → 1889489815), which is what triggers the bar.
- **D2 (re-checked, still served):** the two release-9 chunks still answer 200 with their old bytes, about 1.5 hours after the release 12 check.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **The result:** a plain request answered 200 with `cf-cache-status: MISS`, so Render's origin still serves them. A cache-busting request right after was a HIT (age 0).
  - **The control:** `operations.d3671126a88f.en.json` still answers 404 (BYPASS).
  - **Effect:** unchanged, old explanation wording only, and no learner data. The backlog item from release 12 stands.
- **D3 (carried, and wider than reported in release 12): directory URLs whose render.yaml entry is the exact path get no CSP.**
  - **`/auth/confirm/`:** still no Content-Security-Policy, with or without a query. `/auth/confirm/index.html` has one.
  - **`/trademarks/` (new finding, not new behaviour):** it also gets **no** CSP, with or without a query. Both `/trademarks/index.html` and `/trademarks` (no slash) get render.yaml's value.
  - **Not from r13:** render.yaml's `/trademarks/` entries haven't changed since release 12. Release 12's checks didn't look at this header.
  - **Pages that do get it:** `/`, `/msse-4/` and `/msse-7/`. The exam paths use `/<exam>/*` patterns, and `/` has its own exact entry.
  - **Likely cause (not confirmed):** Render matches `/trademarks/` and `/auth/confirm/` only for some request forms. The `/*` form works.
  - **Risk:** low. The trademarks page has one inline script, and the page loads only same-origin files. But the URL people actually use lacks `frame-ancestors 'none'` and the script restrictions.
- **Clock:** the first poll found the release live at 19:02:27 IST by this PC's clock, before the "about 19:05" in the brief. Either the push was slightly earlier or the clocks differ. It doesn't matter for the result.
- Probe scripts are scratch files in `%TEMP%\deploy13\` (`bytes.js`, `hdr.js`, `live.js`, adapted from `%TEMP%\deploy12\`), and are not committed. No server was started.

## Remaining
- **Owner:**
  - Nothing is required for this release.
  - **Optional:** to have the results-screen switch checked on production at a later deploy, give the deployer the preview link, or a test account it may use.
- **Operator:**
  - Commit and push this report on `deploy-scholar-r13`.
  - Merge `production` back into `phase-4c`.
  - Remove the `deploy-r13` worktree once this report is merged.
- **Backlog:**
  - **D3:** give `/auth/confirm/` and `/trademarks/` (the directory URLs) their CSP. For example, use `/auth/confirm/*` and `/trademarks/*` patterns, as the exam paths do, then check the live header on both URL forms at the next deploy. Developer.
  - **D2:** re-check the two release-9 chunks at the next deploy.
  - **From the r13 tester:**
    - F1 (medium): Marathi phone-width tables show English `data-label` cell labels;
    - F2: saved labels (history, the practice Auto title) stay in the old language;
    - F3: " · mock results" has no Marathi;
    - F4: the fallback review heading reads "Section n";
    - F5: the saved-paper "Review" button reads "चुका".

    All of them are older than r13.
  - **Carried from release 12:** compliance N1 to N4 for the Plans go-live list, and the earlier items listed there.
