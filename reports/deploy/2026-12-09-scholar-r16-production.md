# Production deploy: scholar-r16 c5f18eca

**Verdict: DEPLOYED.** examstdy.com serves release 16. The six changed shipped files are byte-identical to c5f18eca. sw.js matches too, apart from its build-stamped version line. The header rules are unchanged from r15: each of the 20 URLs checked returns exactly one CSP equal to render.yaml, on both HEAD and GET. `/reports/` answers 404. The header, byte and route checks came to 124 passed and 0 failed. All 274 live browser checks pass. There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. The operator ran the git side; I pushed nothing.
- **Release:** scholar-r16 @ c5f18eca (release 16).
  - **The change:** choose-two MSCE items need exactly two picks. The count reads "of 2", a third pick gets a warning, and Save & next saves only a complete pair. The paper's unsaved line and choices label follow the page language and redraw on a switch. This closes the two r15 Mediums.
  - **Shipped files changed:** core/qtypes.js (v15), core/mock.js (v24), core/runner.js (v39), core/strings.js (v24, comment lines only), script.js (v50), index.html (the cache-busters) and sw.js (SHELL_VERSION 154 in the source).
- **Production head:** 07cb8185. The operator fast-forwarded it from 22d81e1d at about 22:28 IST.
  - 07cb8185 is c5f18eca merged with deploy-scholar-r15 and the r16 gate branches.
  - `git diff --stat c5f18eca 07cb8185` over the shipped paths (core, index.html, script.js, sw.js, render.yaml, packs, backend.js, account.js, styles.css, auth, trademarks, privacy.html) is empty. Against 22d81e1d, the other files in the diff are under `reports/` and `tests/`.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like build stands in for the preflight.

## Gate (both passes for c5f18eca)
- **Tester:** PASS for exactly c5f18eca, `reports/test/2026-12-09-scholar-r16-c5f18eca.md`. It lists two Lows that don't block. One is inherited: a saved pair is kept while only one pick is shown. The other: the submit dialog is in English.
- **Compliance:** CLEAR WITH NOTES on the delta f20f5e27..c5f18eca, `reports/compliance/2026-12-09-scholar-r16-delta-c5f18eca.md`. The operator verified the file set, including the two call sites in script.js. f20f5e27 is the commit r15 shipped, so the chain is complete.

## Migrations and functions
- **Migrations:** none. **Edge functions:** none. The release is static only.
- **Ops issues:** none filed. The brief said not to file info issues.

## Render
- **Already live at the first poll, 22:27:49 IST by this PC's clock.** That is about the time of the push; this PC's clock and the operator's estimate may differ by a minute. The live index.html loaded these versions:
  - changed: qtypes.js v15, mock.js v24, runner.js v39, strings.js v24 and script.js v50;
  - unchanged: i18n.js v10, pyq.js v19, plans.js v14, backend.js v55 and styles.css v82.
- **SHELL_VERSION:** the live value is **3504970141**. Release 15's was 2234958951. Because it changed, installed users get the update bar.
- **Byte-for-byte check against the worktree at 07cb8185 (same code as c5f18eca):** every file below is identical live, raw bytes.
  - **Changed in this release:** core/qtypes.js (79414 B), core/mock.js (81560 B), core/runner.js (99502 B), core/strings.js (140224 B), script.js (284219 B) and index.html (123618 B).
  - **Unchanged controls:** core/i18n.js, core/pyq.js, core/qlink.js, core/plans.js, backend.js, account.js, styles.css, privacy.html, confirm.html, checkout.html, auth/confirm/index.html, trademarks/index.html, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/gre/pack.js and packs/registry.js.
  - **sw.js** (11401 B) is identical apart from the build-stamped `SHELL_VERSION` line (source "154").
  - **Not served:** `/packs/msse-4/pack.json` answers 404.

## Headers (unchanged from r15)
- **Method:** the same as r15. I used raw `https` requests so duplicate header lines are kept and counted, and sent HEAD and GET to each URL with no cache-buster. Each CSP value was compared with render.yaml's exact string.

| URL | Status | CSP lines | CSP length | Cache-Control |
|---|---|---|---|---|
| `/auth/confirm/`, `?token_hash=x`, `/index.html`, `/auth/confirm` | 200 | 1 | 309 | no-cache |
| `/trademarks/`, `/trademarks/index.html`, `/trademarks` | 200 | 1 | 363 | public, max-age=0, s-maxage=300 |
| `/msse-4`, `/msse-7` | 200 | 1 | 685 | no-cache |
| `/msse-4/`, `/msse-7/`, and both `/index.html` forms | 200 | 1 | 685 | no-cache |
| `/`, `/index.html` | 200 | 1 | 685 | no-cache |
| `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/` | 200 | 1 | 685 | no-cache |
| `/jee-main`, `/jee-adv`, `/neet`, `/upsc-pre`, `/mpsc-pre` | 301 to `/x/` | 0 | - | - |

- **Each CSP value equals render.yaml's** exactly. HEAD and GET gave the same results on all 20 URLs. This matches the r15 table line for line.
- **Auth page:** on all four forms, Cache-Control `no-cache`, Referrer-Policy `no-referrer` and X-Robots-Tag `noindex` each come as exactly one line.
- **Inline scripts:** each inline script on the live `/index.html`, `/msse-7/`, `/msse-4`, `/trademarks/` and `/auth/confirm/` has its hash in that page's live CSP. The pages have 1, 1, 1, 1 and 0 inline scripts respectively.
- **Every page:** `X-Content-Type-Options: nosniff`. No page sends X-Frame-Options or HSTS. This is unchanged.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/`, `/msse-7/`, `/msse-4` and `/msse-7`.
- **Other routes:** these answer 200:
  - `/privacy.html`, `/trademarks/`, `/trademarks`, `/auth/confirm/`, `/auth/confirm`, `/checkout.html`, `/confirm.html` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r16-c5f18eca.md`
  - `/reports/compliance/2026-12-09-scholar-r16-delta-c5f18eca.md`
  - `/reports/deploy/2026-12-09-scholar-r15-production.md`
  - `/reports/dev/2026-12-09-scholar-r16.md`
- **Result:** 124 passed, 0 failed.

## Live checks (headless Chrome)
- **Setup:** the same as r15. I used puppeteer-core in headless Chrome, through tests/lib.js `launch`.
  - Downloads went to a temp folder (`%TEMP%\examstdy-dl-*`), never the owner's Downloads.
  - `BASE_URL=https://examstdy.com/` was set before lib.js loaded, and the script checked it.
- **Clean state:** each case ran in a fresh browser context with no test hook and a cache-busting query.
  - `securitypolicyviolation` events were recorded from before any page script ran.
  - `examstdy.nocount` was set before any page script ran.
- **No accounts:** none was created, nobody signed in, and no form was opened. The only interaction was the page's own language switch.
- **Result:** 274 passed, 0 failed. That is 20 cases: 5 pages × mr and en × 1366 and 390.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | Live by 22:27:49 IST. All five new cache-busters are in index.html, and SHELL_VERSION is 3504970141 (r15: 2234958951). |
| 2 | Bytes, headers, routes, `/reports/` 404 | PASS (124/124) | See Render and Headers above. |
| 3a | `/`, `/msse-4/`, `/msse-7/` as a visitor | PASS | 12 cases. Each answers 200 and draws the visitor page in the chosen language. In mr, each shows 317 to 340 Devanagari characters. Each loaded strings.js v24, i18n.js v10, runner.js v39, qtypes.js v15, mock.js v24 and pyq.js v19. No forbidden wording. |
| 3b | r15 strings (regression) | PASS | In all 12 cases, `q.selectTwo` and `q.selectedN` resolve in mr and en, follow the language after the switch, and `I18N.asIs` keeps an option number ASCII. |
| 3c | `QTYPES.label` | PASS (lettered only) | It is present and gives A-D on a lettered item. A visitor page has no pack open, so an MSCE item falls back to letters, as in r15. ASCII 1-4 shows only in a started set or paper. |
| 3d | Language switch | PASS | In each of the 12 cases, the page's switch went mr→en→mr or en→mr→en. It redrew the page in the new language, and switching back restored the first state. |
| 3e | `/auth/confirm/`, `/trademarks/` | PASS | 8 cases. Each answers 200 and draws, and the document's CSP header has the expected length: 309 on auth, 363 on trademarks. |
| - | CSP, console, layout | PASS | On all 20 cases: no CSP violations, no console or page errors, and no sideways scroll, before or after the switch. |

## Not covered live
- **The r16 screens:** the choose-two "of 2" count, the over-two warning, Save & next with an incomplete pair, and the paper's unsaved line and choices label in Marathi with their redraw on a switch. Each needs a started practice set or paper. Since 2026-11-21 that needs a signed-in account or the owner's preview token. I have neither, and I didn't bypass the preview gate.
  - **What stands in for it:**
    - the served files are byte-identical to c5f18eca;
    - the live page runs those versions with no errors in either language;
    - the tester drove these screens on Render-like builds (`tests/scholar-r16-test.js`).
- **The service worker update from release 15** wasn't tried live (D1).
- **Devices and browsers:** real phones, Safari and Firefox.

## Observations (not failures)
- **D1 (carried):** a browser that has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. SHELL_VERSION changed (2234958951 → 3504970141), which triggers the bar.
- **D2 (re-checked, still served):** the two release-9 chunks still answer 200 with their old bytes and `cf-cache-status: MISS`.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **Control:** `operations.d3671126a88f.en.json` answers 404.
  - **Effect:** unchanged. The backlog item stands.
- **Clock:** the release was already live at the first poll. I didn't see the switch-over.
- **Probes:** I reused the scratch files in `%TEMP%\deploy15\` (`bytes.js` and `live.js`) and changed them in place for r16: the worktree path, the versions, the r15 SHELL_VERSION as the baseline, an 8-minute poll limit and the r16 report paths. They are not committed. No server was started.

## Remaining
- **Owner:** nothing is required for this release.
- **Operator:**
  - commit and push this report on `deploy-scholar-r16`;
  - merge `production` back into `phase-4c`;
  - remove the `deploy-r16` worktree once this report is merged.
- **Backlog:**
  - **The r16 tester's Lows:** a saved pair is kept while only one pick is shown (inherited), and the submit dialog is in English.
  - **D2:** re-check the two release-9 chunks at the next deploy.
