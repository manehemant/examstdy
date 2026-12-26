# Production deploy: scholar-r15 f20f5e27

**Verdict: DEPLOYED.** examstdy.com serves release 15. The five changed shipped files are byte-identical to f20f5e27, and sw.js matches apart from its build-stamped version line. The header rules are unchanged from r14: each of the 20 URLs checked returns exactly one CSP equal to render.yaml, on both HEAD and GET. The header, byte and route checks came to 123 passed and 0 failed. All 274 live browser checks pass. The new Marathi strings resolve in the live page, and so does `I18N.asIs`. There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. The operator ran the git side; I pushed nothing.
- **Release:** scholar-r15 @ f20f5e27 (release 15, 4 rounds).
  - **core/qtypes.js (v14):** `QTYPES.label` and `QTYPES.numbered`. On a numbered-option exam (MSCE), option labels are ASCII 1-4 in both languages, including two-answer items. Choose-two items get "Select two answers." and their counts come from strings.
  - **core/i18n.js (v10):** `I18N.asIs`, so a fill keeps an option number ASCII. The language switch also redraws the practice quiz (`RUNNER.redrawQuiz`).
  - **core/runner.js (v38):** `redrawQuiz`.
  - **core/strings.js (v23):** 7 new `q.select*` keys in mr and en, with the round-3 proofread wording.
  - **index.html:** the four cache-busters above. **sw.js:** SHELL_VERSION 153 in the source.
  - **render.yaml:** only comments changed (r14 tester L1). Every `path`/`name`/`value` line is unchanged.
- **Production head:** 22d81e1d. The operator fast-forwarded it from c7305c81 at 21:44 IST. The local `origin/production` is 22d81e1d.
  - 22d81e1d is f20f5e27 merged with deploy-scholar-r14 and the r15 gate branches.
  - Outside `reports/`, `git diff --stat f20f5e27 22d81e1d` is empty, so the shipped code tree is exactly f20f5e27.
  - Against r14 (c7305c81), the shipped files that changed are core/qtypes.js, core/i18n.js, core/runner.js, core/strings.js, index.html, sw.js and render.yaml (comments only). The other files in that diff are under `tests/`.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds of each round stand in for the preflight.

## Gate (both passes for f20f5e27)
- **Tester:** the final pass is for exactly f20f5e27: PASS WITH TWO MEDIUMS, `reports/test/2026-12-09-scholar-r15-f20f5e27.md`. Earlier rounds:
  - FAIL at 6fbdbbd0 (`reports/test/2026-12-09-scholar-r15-6fbdbbd0.md`; the failed requirement was withdrawn);
  - PASS WITH LOWS at 47553691 (`reports/test/2026-12-09-scholar-r15-47553691.md`).
  - **The two Mediums are older than this release.** One: a choose-two item accepts a third pick with no cap or "फक्त दोनच निवडा" warning. Two: the paper's "Not saved yet" line (mkUnsaved) is in English on Marathi pages.
  - The operator ruled at 21:47 that neither blocks r15. Both go first into release 16.
- **Compliance:** CLEAR on all three deltas, which make up the chain 14f824f4..f20f5e27:
  - 14f824f4..6fbdbbd0: `reports/compliance/2026-12-09-scholar-r15-delta-6fbdbbd0.md`;
  - 6fbdbbd0..47553691: `reports/compliance/2026-12-09-scholar-r15-delta-47553691.md`;
  - 47553691..f20f5e27: `reports/compliance/2026-12-09-scholar-r15-delta-f20f5e27.md`.
- **Marathi proofreads:** both said FIX, and both sets of fixes are in f20f5e27:
  - `reports/content/2026-12-09-scholar-r15-marathi-proofread.md`: the "(Shift+३)" tooltip;
  - `reports/content/2026-12-09-scholar-r15-round3-marathi-proofread.md`: three key wordings.

## Migrations and functions
- **Migrations:** none. **Edge functions:** none.
- **Ops issues:** none filed. The release is static only, and the brief said not to file info issues.

## Render
- **Already live at the first poll, 21:45:42 IST by this PC's clock**, about two minutes after the push. The live index.html loaded these versions:
  - qtypes.js v14, i18n.js v10, runner.js v38 and strings.js v23;
  - unchanged: mock.js v23, pyq.js v19, plans.js v14, backend.js v55 and styles.css v82.
- **SHELL_VERSION:** the live value is **2234958951**. Release 14's was 793307380. Because it changed, installed users get the update bar.
- **Byte-for-byte check against the worktree at 22d81e1d (same code as f20f5e27):** every file below is identical live, raw bytes.
  - **Changed in this release:** core/qtypes.js (78578 B), core/i18n.js (26433 B), core/runner.js (99499 B), core/strings.js (140153 B) and index.html (123618 B).
  - **Unchanged controls:** core/mock.js, core/pyq.js, core/qlink.js, core/plans.js, backend.js, account.js, styles.css, privacy.html, confirm.html, checkout.html, auth/confirm/index.html, trademarks/index.html, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/gre/pack.js and packs/registry.js.
  - **sw.js** (11401 B) is identical apart from the build-stamped `SHELL_VERSION` line (source "153").
  - **Not served:** `/packs/msse-4/pack.json` answers 404.

## Headers (unchanged from r14)
- **Method:** the same as r14. I used raw `https` requests so duplicate header lines are kept and counted, and sent HEAD and GET to each URL with no cache-buster. Each CSP value was compared with render.yaml's exact string.

| URL | Status | CSP lines | CSP length | Cache-Control |
|---|---|---|---|---|
| `/auth/confirm/`, `?token_hash=x`, `/index.html`, `/auth/confirm` | 200 | 1 | 309 | no-cache |
| `/trademarks/`, `/trademarks/index.html`, `/trademarks` | 200 | 1 | 363 | public, max-age=0, s-maxage=300 |
| `/msse-4`, `/msse-7` | 200 | 1 | 685 | no-cache |
| `/msse-4/`, `/msse-7/`, and both `/index.html` forms | 200 | 1 | 685 | no-cache |
| `/`, `/index.html` | 200 | 1 | 685 | no-cache |
| `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/` | 200 | 1 | 685 | no-cache |
| `/jee-main`, `/jee-adv`, `/neet`, `/upsc-pre`, `/mpsc-pre` | 301 to `/x/` | 0 | - | - |

- **Each CSP value equals render.yaml's** exactly. HEAD and GET gave the same results on all 20 URLs. This matches the r14 table line for line.
- **Auth page:** on all four forms, Cache-Control `no-cache`, Referrer-Policy `no-referrer` and X-Robots-Tag `noindex` each come as exactly one line.
- **Inline scripts:** each inline script on the live `/index.html`, `/msse-7/`, `/msse-4`, `/trademarks/` and `/auth/confirm/` has its hash in that page's live CSP. The pages have 1, 1, 1, 1 and 0 inline scripts respectively.
- **Every page:** `X-Content-Type-Options: nosniff`. No page sends X-Frame-Options or HSTS. This is unchanged.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/`, `/msse-7/`, `/msse-4` and `/msse-7`.
- **Other routes:** these answer 200:
  - `/privacy.html`, `/trademarks/`, `/trademarks`, `/auth/confirm/`, `/auth/confirm`, `/checkout.html`, `/confirm.html` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r15-f20f5e27.md`
  - `/reports/compliance/2026-12-09-scholar-r15-delta-f20f5e27.md`
  - `/reports/deploy/2026-12-09-scholar-r14-production.md`
  - `/reports/dev/2026-12-09-scholar-r15.md`
  - `/reports/content/2026-12-09-scholar-r15-round3-marathi-proofread.md`
- **Result:** 123 passed, 0 failed.

## Live checks (headless Chrome)
- **Setup:** the same as r14. I used puppeteer-core in headless Chrome, through tests/lib.js `launch`.
  - Downloads went to a temp folder (`%TEMP%\examstdy-dl-*`), never the owner's Downloads.
  - `BASE_URL=https://examstdy.com/` was set before lib.js loaded, and the script checked it.
- **Clean state:** each case ran in a fresh browser context with no test hook and a cache-busting query.
  - `securitypolicyviolation` events were recorded from before any page script ran.
  - `examstdy.nocount` was set before any page script ran.
- **No accounts:** none was created, nobody signed in, and no form was opened. The only interaction was the page's own language switch.
- **Result:** 274 passed, 0 failed. That is 20 cases: 5 pages × mr and en × 1366 and 390.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | Live by 21:45:42 IST. All four new cache-busters are in index.html, and SHELL_VERSION is 2234958951 (r14: 793307380). |
| 2 | Bytes, headers, routes, `/reports/` 404 | PASS (123/123) | See Render and Headers above. |
| 3a | `/`, `/msse-4/`, `/msse-7/` as a visitor | PASS | 12 cases. Each answers 200 and draws the visitor page in the chosen language. In mr, each shows 317 to 340 Devanagari characters. Each loaded qtypes.js v14, i18n.js v10, runner.js v38, strings.js v23, mock.js v23 and pyq.js v19. No forbidden wording. |
| 3b | r15 strings in the live page | PASS | In all 12 cases, the live `I18N_STRINGS` has `q.selectTwo` mr "दोन उत्तरे निवडा." and `q.selectedN` mr "निवडलेली उत्तरे: {n}". `I18N.t("q.selectTwo")` gives "दोन उत्तरे निवडा." in mr and "Select two answers." in en. `I18N.t("q.selectedN", {n: 2})` gives "निवडलेली उत्तरे: २" in mr and "2 selected" in en. After the switch, `q.selectTwo` follows the new language. |
| 3c | `I18N.asIs` | PASS | In all 12 cases it exists. `I18N.t("q.press", {letter: I18N.asIs("3")})` keeps the 3 in ASCII ("3 दाबा" in mr), not "३". |
| 3d | `QTYPES.label` | PARTIAL | `QTYPES.label` and `QTYPES.numbered` exist live, and a lettered item gives A-D. **A numbered item couldn't be checked without an account:** on the visitor page no pack is open in RUNNER or MOCK. So `PYQ.optionStyle` falls back to "letters" for an MSCE item (`_pyq.exam` "MSCE PSE Class 4" or "MSCE PSS Class 8"), and labels read A-D. That fallback is expected for a visitor. ASCII 1-4 shows only once a practice set or paper is open. I didn't inject a pack or bypass the gate. |
| 3e | Language switch | PASS | In each of the 12 cases, the page's switch went mr→en→mr or en→mr→en. It redrew the page in the new language, and switching back restored the first state. |
| 3f | `/auth/confirm/`, `/trademarks/` | PASS | 8 cases. Each answers 200 and draws, and the document's CSP header has the expected length: 309 on auth, 363 on trademarks. |
| - | CSP, console, layout | PASS | On all 20 cases: no CSP violations, no console or page errors, and no sideways scroll, before or after the switch. |

## Not covered live
- **The r15 screens:** numbered option labels (ASCII 1-4) in practice, papers and review; the choose-two instruction, group label and live count; key and cross-out tooltips; and the quiz redraw on a language switch. Each needs a started practice set or paper, and since 2026-11-21 that needs a signed-in account or the owner's preview token. I have neither, and I didn't bypass the preview gate.
  - **What stands in for it:**
    - the served files are byte-identical to f20f5e27;
    - the live page runs those versions, and the new strings and `I18N.asIs` resolve in both languages (3b, 3c);
    - the tester drove these screens on msse-4 and msse-7 at 390 and 1366 on Render-like builds (rounds 2 to 4).
- **The service worker update from release 14** wasn't tried live (D1).
- **Devices and browsers:** real phones, Safari and Firefox.

## Observations (not failures)
- **D1 (carried):** a browser that has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. SHELL_VERSION changed (793307380 → 2234958951), which triggers the bar.
- **D2 (re-checked, still served):** the two release-9 chunks still answer 200 with their old bytes and `cf-cache-status: MISS`.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **Control:** `operations.d3671126a88f.en.json` answers 404.
  - **Effect:** unchanged. The backlog item stands.
- **Clock:** the release was already live at the first poll, about two minutes after the 21:44 push. I didn't see the switch-over.
- **Probes:** scratch files in `%TEMP%\deploy15\` (`bytes.js` and `live.js`, adapted from `%TEMP%\deploy14\`). They are not committed. No server was started.

## Remaining
- **Owner:** nothing is required for this release.
- **Operator:**
  - commit and push this report on `deploy-scholar-r15`;
  - merge `production` back into `phase-4c`;
  - remove the `deploy-r15` worktree once this report is merged.
- **Release 16 (from the tester's f20f5e27 report):**
  - **Medium 1:** a choose-two item takes a third pick with no cap or warning.
  - **Medium 2:** mkUnsaved ("Not saved yet") is in English on Marathi papers. It is live today and was before r15.
- **Backlog:**
  - **D2:** re-check the two release-9 chunks at the next deploy.
  - **r14 L1 (the render.yaml comment)** is done in this release. r15 also changes `tests/route-server.js` and `tests/csp-server.js`. I haven't checked whether that closes **r14 L2** (slashless directory URLs and duplicate headers); the developer report says which.
