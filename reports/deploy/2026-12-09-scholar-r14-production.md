# Production deploy: scholar-r14 14f824f4

**Verdict: DEPLOYED.** examstdy.com serves release 14. The changed files are byte-identical to 14f824f4. The release's main change, CSP headers for directory pages, works live: each of the 20 URLs checked returns exactly one CSP of the expected length on both HEAD and GET. That includes `/auth/confirm/` and `/trademarks/`, which had no CSP in release 13 (D3 of r13, now closed). The header, byte and route checks came to 121 passed and 0 failed. All 218 live browser checks pass. There is no rollback.

- **Date:** 2026-12-09, by examstdy-deployer on Dhruv's PC. The operator ran the git side; I pushed nothing.
- **Release:** scholar-r14 @ 14f824f4 (release 14).
  - **render.yaml:** each directory page has a `/x/*` rule plus a `/x/` rule, and no `/x/index.html` rule. This covers the 7 exam paths, `/auth/confirm/` and `/trademarks/`.
  - **core/i18n.js (v8):** also translates `data-label`, so phone table cell labels follow the language (r13 F1).
  - **core/strings.js (v21):** `mk.res.title` (F3), `mk.sectionN` (F4) and `mk.histReview` (F5).
  - **core/mock.js (v23), core/runner.js (v37), core/pyq.js (v19):** the round-2 fixes (F1 to F5) and the pyq year list.
  - **index.html:** the five cache-busters above. **sw.js:** SHELL_VERSION 149 in the source.
  - **pack.json:** the new fields are dropped at build, so the pack.js files and registry.js haven't changed.
- **Production head:** c7305c81. The operator fast-forwarded it from d63131d8 at 19:59 IST. The local `origin/production` is c7305c81.
  - c7305c81 is 14f824f4 merged with deploy-scholar-r13 and the r14 gate branches.
  - `git diff --stat 14f824f4 c7305c81` lists 18 files, all under `reports/`, so the shipped code tree is exactly 14f824f4.
- **Staging:** skipped (owner, 2026-11-19). The tester's Render-like builds of 14f824f4 stand in for the preflight (`reports/test/2026-12-09-scholar-r14-14f824f4.md`).

## Gate (both passes for 14f824f4)
- **Tester:** PASS WITH LOWS for exactly 14f824f4, `reports/test/2026-12-09-scholar-r14-14f824f4.md`.
  - **Suites:** csp 50/0, scholar-r14 117/0, and 13 regression suites all passing.
  - **L1 (docs):** the render.yaml comment says every slashless exam path is served without a redirect. That's wrong for 5 of the 7: they answer 301. This report confirms the 301s live.
  - **L2 (test fidelity):** route-server answers `/x` with a 301 and merges duplicate headers. This report counts raw header lines live, which covers what the served tree couldn't.
- **Compliance:** PASS WITH NOTES for 2e43b1c4..14f824f4, `reports/compliance/2026-12-09-scholar-r14-delta-14f824f4.md`.
  - **N1** asks the deployer to check the directory-page headers live. Done below, and it passes. That answers the compliance report's open question 1: yes.
  - **N2 and N3** are notes that need nothing from the deploy.
- **Marathi proofread:** PASS (`reports/content/2026-12-09-scholar-r14-marathi-proofread.md`).

## Migrations and functions
- **Migrations:** none. **Edge functions:** none.
- **Ops issues:** none filed. The release is static only, and the brief said not to file info issues.

## Render
- **Already live at the first poll, 20:00:29 IST by this PC's clock**, about a minute after the push. The live index.html loaded these versions:
  - strings.js v21, i18n.js v8, runner.js v37, mock.js v23 and pyq.js v19;
  - unchanged: plans.js v14, backend.js v55 and styles.css v82.
- **SHELL_VERSION:** the live value is **793307380**. Release 13's was 1889489815. Because it changed, installed users get the update bar.
- **Byte-for-byte check against c7305c81 (the worktree files; same code as 14f824f4):** every file below is identical live, raw bytes.
  - **Changed in this release:** core/i18n.js (25700 B), core/strings.js (138785 B), core/mock.js (80136 B), core/runner.js (98761 B), core/pyq.js (34714 B) and index.html (123617 B).
  - **Unchanged controls:** core/qtypes.js, core/qlink.js, core/plans.js, backend.js, account.js, styles.css, privacy.html, confirm.html, checkout.html, auth/confirm/index.html, trademarks/index.html, packs/msse-4/pack.js, packs/msse-7/pack.js, packs/gre/pack.js and packs/registry.js.
  - **sw.js** (11400 B) is identical apart from the build-stamped `SHELL_VERSION` line.
  - **Not served:** `/packs/msse-4/pack.json` answers 404.

## Headers (the key check for this release; closes compliance N1)
- **Method:** raw `https` requests. Duplicate header lines are kept and counted; `fetch` would merge them. I sent HEAD and GET to each URL, with no cache-buster, which is how people request them. Each CSP value was compared with render.yaml's exact string.

| URL | Status | CSP lines | CSP length | Cache-Control |
|---|---|---|---|---|
| `/auth/confirm/` | 200 | 1 | 309 | no-cache |
| `/auth/confirm/?token_hash=x` | 200 | 1 | 309 | no-cache |
| `/auth/confirm/index.html` | 200 | 1 | 309 | no-cache |
| `/auth/confirm` | 200 | 1 | 309 | no-cache |
| `/trademarks/` | 200 | 1 | 363 | public, max-age=0, s-maxage=300 |
| `/trademarks/index.html` | 200 | 1 | 363 | public, max-age=0, s-maxage=300 |
| `/trademarks` | 200 | 1 | 363 | public, max-age=0, s-maxage=300 |
| `/msse-4`, `/msse-7` | 200 | 1 | 685 | no-cache |
| `/msse-4/`, `/msse-7/` | 200 | 1 | 685 | no-cache |
| `/msse-4/index.html`, `/msse-7/index.html` | 200 | 1 | 685 | no-cache |
| `/`, `/index.html` | 200 | 1 | 685 | no-cache |
| `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/` | 200 | 1 | 685 | no-cache |
| `/jee-main`, `/jee-adv`, `/neet`, `/upsc-pre`, `/mpsc-pre` | **301** to `/x/` | 0 | - | - |

- **Each CSP value equals render.yaml's** exactly: auth 309, trademarks 363, app 685. HEAD and GET gave the same results on all 20 URLs.
- **The older slashless exam paths** answer 301 with `Location: /x/`, as the tester's L1 says. Their targets are in the table, each with one CSP.
- **Auth page:** on all four forms (`/auth/confirm/`, with `?token_hash=x`, `/index.html` and slashless), each of these headers comes as exactly one line equal to render.yaml:
  - `Cache-Control: no-cache`
  - `Referrer-Policy: no-referrer`
  - `X-Robots-Tag: noindex`
- **Inline scripts:** each inline script on the live `/index.html`, `/msse-7/`, `/msse-4`, `/trademarks/` and `/auth/confirm/` has its hash in that page's live CSP. The pages have 1, 1, 1, 1 and 0 inline scripts respectively.
- **Every page:** `X-Content-Type-Options: nosniff`. No page sends X-Frame-Options or HSTS (render.yaml configures neither). This is unchanged.
- **Exam paths:** each of these answers 200 with the same bytes as index.html: `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/`, `/msse-7/`, `/msse-4` and `/msse-7`.
- **Other routes:** these answer 200:
  - `/privacy.html`, `/trademarks/`, `/trademarks`, `/auth/confirm/`, `/auth/confirm`, `/checkout.html`, `/confirm.html` and `/sw.js`;
  - `/msse-4/?q=7f0q5zl0je` and `/msse-7/?q=9628kptr47`.
- **Reports are not served:** each of these answers 404 (10 bytes):
  - `/reports/`
  - `/reports/test/2026-12-09-scholar-r14-14f824f4.md`
  - `/reports/compliance/2026-12-09-scholar-r14-delta-14f824f4.md`
  - `/reports/deploy/2026-12-09-scholar-r13-production.md`
  - `/reports/dev/2026-12-09-scholar-r14.md`
- **Result:** 121 passed, 0 failed.

## Live checks (headless Chrome)
- **Setup:** puppeteer-core in headless Chrome, through tests/lib.js `launch`.
  - Downloads went to a temp folder (`%TEMP%\examstdy-dl-*`), never the owner's Downloads.
  - `BASE_URL=https://examstdy.com/` was set before tests/lib.js loaded, and the script checked `L.BASE`.
- **Clean state:** each case ran in a fresh browser context with no test hook and a cache-busting query.
  - `securitypolicyviolation` events were recorded from before any page script ran.
  - "Don't count my visits" (`examstdy.nocount`) was set before any page script ran.
- **No accounts:** none was created, nobody signed in, and no form was opened.
  - `/auth/confirm/` was opened without a token, so it had nothing to verify. Nothing on it was clicked.
  - The only interaction anywhere was the page's own language switch.
- **Result:** 218 passed, 0 failed. That is 20 cases: 5 pages × mr and en × 1366 and 390.

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Render live | PASS | Live by 20:00:29 IST. All five new cache-busters are in index.html, and SHELL_VERSION is 793307380 (r13: 1889489815). |
| 2 | Bytes, headers, routes, `/reports/` 404 | PASS (121/121) | See Render and Headers above. |
| 3a | `/`, `/msse-4/`, `/msse-7/` as a visitor | PASS | 12 cases. Each answers 200 and draws the visitor page in the chosen language. In mr, each shows 317 to 340 Devanagari characters. Each loaded strings.js v21, i18n.js v8, runner.js v37, mock.js v23 and pyq.js v19. No forbidden wording. |
| 3b | r14 strings in the live page | PASS | In each of the 12 cases, the live `I18N.t` gives the expected text. In mr: `mk.res.title` gives "… · सराव परीक्षेचा निकाल", `mk.histReview` gives "उत्तरे पाहा" and `mk.sectionN` gives "विभाग २". In en: "… · mock results", "Review" and "Section 2". |
| 3c | Language switch | PASS | In each of the 12 cases, the page's switch went mr→en→mr or en→mr→en. It redrew the page in the new language, and switching back restored the first state. |
| 3d | `/auth/confirm/`, `/trademarks/` | PASS | 8 cases. Each answers 200 and draws, and the document's CSP header has the expected length: 309 on auth, 363 on trademarks. On `/trademarks/`, brand.js filled the brand and the notice, so its inline script and brand.js ran under the CSP. These pages are English only and have no language switch; with the mr preference set they still load cleanly. |
| - | CSP, console, layout | PASS | On all 20 cases: no CSP violations, no console or page errors, and no sideways scroll, before or after the switch. |

## Not covered live
- **The round-2 screens (F1 to F5):** phone table labels, mock results title, review headings, the saved-paper Review button, and the history and practice titles. Each needs a started practice set or paper, and since 2026-11-21 that needs a signed-in account or the owner's preview token. I have neither, and I didn't bypass the preview gate.
  - **What stands in for it:**
    - the served files are byte-identical to 14f824f4;
    - the live page runs those versions, with the r14 strings resolving in both languages (3b);
    - the tester drove these screens on msse-4 and msse-7 at 390 and 1366 on a Render-like build.
- **The service worker update from release 13** wasn't tried live (D1).
- **Devices and browsers:** real phones, Safari and Firefox.

## Observations (not failures)
- **D1 (carried):** a browser that has the previous service worker keeps the old shell until the user taps "Reload" on the update bar or closes all ExamStdy tabs. SHELL_VERSION changed (1889489815 → 793307380), which triggers the bar.
- **D2 (re-checked, still served):** the two release-9 chunks still answer 200 with their old bytes and `cf-cache-status: MISS`, so Render's origin still serves them.
  - **Chunks:** `content-dist/msse-math/operations.04bd2729c79d.en.json` (70268 B) and `operations.d25130f4ff80.mr.json` (12674 B).
  - **Control:** `operations.d3671126a88f.en.json` answers 404.
  - **Effect:** unchanged. The backlog item stands.
- **D3 (r13): closed.** `/auth/confirm/` (with and without a query) and `/trademarks/` now each get exactly one CSP. The slashless `/msse-4` and `/msse-7` do too; they answered 200 with no CSP before this release (tester part B).
- **Clock:** the release was already live at the first poll, about a minute after the 19:59 push. I didn't see the switch-over.
- **Probes:** scratch files in `%TEMP%\deploy14\` (`bytes.js` and `live.js`, adapted from `%TEMP%\deploy13\` and the tester's `hdr-probe.js`). They are not committed. No server was started.

## Remaining
- **Owner:** nothing is required for this release.
- **Operator:**
  - commit and push this report on `deploy-scholar-r14`;
  - merge `production` back into `phase-4c`;
  - remove the `deploy-r14` worktree once this report is merged.
- **Backlog:**
  - **Tester L1:** fix the render.yaml exam-path comment. Live, `/jee-main`, `/jee-adv`, `/neet`, `/upsc-pre` and `/mpsc-pre` answer 301 to `/x/`; only `/msse-4`, `/msse-7`, `/auth/confirm` and `/trademarks` answer 200 without the slash. Developer, docs only.
  - **Tester L2:** make route-server serve slashless directory URLs like Render does, and keep duplicate headers. Developer.
  - **D2:** re-check the two release-9 chunks at the next deploy.
  - **Compliance:** N2 (GRE "about 50% (official)", GRE paused) and N3 (the `redirects/insights` link to admin.html) are notes. Open question 2 (whether a stale `verifiedOn` should block a deploy) is a product decision for the owner.
