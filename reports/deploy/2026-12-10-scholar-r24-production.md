# Production deploy: scholar-r24 5358c074

**Verdict: DEPLOYED.** examstdy.com serves release 5358c074, and the production head is 5358c074. There was no rollback.

- **Scripted totals:**
  - HTTP: 38 passed, 0 failed.
  - Browser: 244 passed, 2 failed. The 2 failures are a wrong expectation in the brief, not a regression (see check 2).
  - Row-layout CSS: 8 passed, 0 failed.
- **Bytes:** all 9 served files in the diff are byte-identical to the tree. sw.js is identical apart from its build-stamped SHELL_VERSION.
- **Headers and CSP:** unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r24` at 5358c074 (origin/scholar-r24, built on deploy-scholar-r23 e3641573). Static UI only:
  - at 480 px and below, the figure's enlarge button sits in a row above the figure, outside the landing's five (`.lp-stem`);
  - the lane stays above 480 px and on the landing's five;
  - the results heading gets focus after a time-up while the full-size view is open;
  - `styles.css?v=86` on 7 pages, `core/mock.js?v=28`, SHELL_VERSION 168.
- **Pushed:** `git push origin 5358c074:refs/heads/production`, a fast-forward from bbef20db to 5358c074. Nothing was force-pushed.
  - Before the push, `origin/production` was bbef20db, and `git merge-base --is-ancestor origin/production 5358c074` exited 0, so no hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs and suites in the test report stand in for the preflight.

## Gate: both passes for 5358c074
- **Tester:** PASS at 5358c074, `reports/test/2026-12-10-scholar-r24-5358c074.md` (origin/scholar-r24-test).
  - Suites: scholar-r22 451/0, landing-fit 983/0, mock 255/0, question-link 140/0, msse 122/0, and others.
  - One Low, which existed before r24 and does not block: after a time-up with the full-size view open, the results stay scrolled down and the focused heading is off screen.
- **Compliance:** CLEAR, bbef20db..5358c074, `reports/compliance/2026-12-10-scholar-r24-delta-5358c074.md` (origin/scholar-r24-compliance). No findings, nothing to apply.
- **Same commit:** both reports name 5358c074, which is the commit pushed.

## Migrations and functions
- **None.** `git diff --stat bbef20db 5358c074` has 13 files:
  - `styles.css`, `core/mock.js`, `sw.js`;
  - 7 HTML pages, where only the version strings changed;
  - one test file and two reports.
- Nothing under `supabase/`, and no change to `render.yaml` or `config.js`.
- **Ops issues:** none filed. The brief asked for no info issues.

## Render
- **Live at the first poll,** about two minutes after the push. The live `/` loads `styles.css?v=86` and `core/mock.js?v=28`.
- **SHELL_VERSION:** source 168. The live build stamp is **1796981489** (r23 was 49834750). It changed, so installed users get the update.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1a | Served files in the diff, byte for byte against `git show 5358c074:<path>` | PASS (9/9) | `styles.css`, `core/mock.js`, `index.html`, `admin.html`, `checkout.html`, `confirm.html`, `privacy.html`, `auth/confirm/index.html`, `trademarks/index.html` |
| 1b | sw.js | PASS (1/1) | Equal to the tree apart from the SHELL_VERSION line; the stamp changed |
| 1c | Version strings | PASS (10/10) | Live `/` loads `styles.css?v=86` and `core/mock.js?v=28` and has no `v=85`. All 6 other pages load `styles.css?v=86`. Live `styles.css` contains the 480 px block |
| 1d | The 7 exam directories serve index.html | PASS (7/7) | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/`, `/mpsc-pre/`, `/msse-4/` and `/msse-7/` are byte-equal to the tree's index.html |
| 1e | CSP | PASS (7/7) | One CSP per URL, equal to render.yaml's: `/`, `/msse-4/`, `/msse-7/`, `/privacy.html`, `/trademarks/`, `/auth/confirm/`, `/admin.html` |
| 1f | Cache-Control `no-cache` | PASS (4/4) | `/`, `/sw.js`, `/msse-4/`, `/msse-7/` |
| 2 | `/msse-4/?q=s24fj102u4`, mr and en, 360x740 (touch) and 1366x768 | PASS (22/24); the 2 failures are a wrong expectation | 200, leads with the item, not refused, no sideways scroll. The button sits beside the loaded figure without touching it. The overlay opens with its `figZoom` history entry, and Back closes it and stays on the landing. No errors. **The brief expected the row layout here at 360. Live it is the lane, and that is r24's design:** a `?q=` link puts the item first among the landing's five, inside `.lp-stem`, and the r24 CSS excludes `.lp-stem` figures from the row (CSS comment; compliance "not on the landing's `.lp-stem` figures"; tester "lane kept at every width incl. 360"). These 2 checks fail only because the expectation was wrong; this is not a regression. |
| 3 | `/msse-7/?q=aov3apmu3a`, mr and en, 360x740 and 1366x768 | PASS (40/40) | Leads with the item and fits one screen at both sizes (740/740 and 768/768). Lane beside the figure; the overlay opens and Back closes it. No errors |
| 4 | Row layout outside the landing (live CSS) | PASS (8/8) | A signed-out visitor can't reach the plain `?q=` card without a test hook (every figure pack has a landing), and none was injected. Instead the live landing's figure markup was cloned outside `.lp-stem` on the live page. At 360 and 480: padding-right 0, button above the picture, right edges aligned, picture as wide as the column (344/344 and 464/464 px), button 33x33, no overlap. At 481 and 1366: the lane (padding-right 42.75 px, button to the right). No errors |
| 5 | Refused links: r23 `/msse-7/?q=m6m0cazra0`, `?q=uhsvgyzhhf`; r22 `/msse-4/?q=fo8y8eao3p`, `?q=z8blkxn0n5`; mr and en, both sizes | PASS (112/112) | 200, still refused, the usual five without the ID, the refused line in both languages, no sideways scroll, no errors |
| 6 | Campaign ad link `/msse-4/?q=pr66sh6nad&utm_source=facebook&utm_medium=paid_social&utm_campaign=c2&utm_content=s4-mr-q31`, mr and en, both sizes | PASS (32/32) | Leads with pr66sh6nad, not refused, counted as paid, no errors |
| 7 | Plain landing `/msse-7/`, mr and en, both sizes | PASS (28/28) | The five, no refused line, fits one screen, no sideways scroll, no errors |

- **Method:**
  - **HTTP checks:** raw `https` GETs.
  - **Browser checks:** puppeteer-core through `tests/lib.js` (downloads go to a temp folder) with `autologin: false`, `exam: null` and `paused: true`. No test hook was injected into the live site. 360x740 ran as a touch phone.
  - **Clean state:** each case ran in a fresh browser context with `examstdy.nocount` set before any page script ran. The language was set through `examstdy.lang` in localStorage.
  - **No accounts:** none was created, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\deploy-r24\poll.js`, `http.js`, `live.js` and `row.js`. These are scratch files and are not committed. Screenshots are in `%TEMP%\deploy-r24\shots\`.

## Not covered live
- **The results heading getting focus after a time-up,** and the row layout in practice, the timed paper and its review: these need a signed-in session. The tester drove them on the mock backend (timed paper 64/64, practice 57/60 where the 3 misses were the tester's own regex, `activeElement` = `mkResTitle`), and `core/mock.js` and `styles.css` are byte-identical to 5358c074.
- **The real plain `?q=` card (`#qlCard`):** it needs the `noLanding` test hook. Check 4 covers the same CSS.
- **The service-worker update from r23** (shell 168), real phones, Safari and Firefox.

## Remaining
- **Owner:** nothing required.
- **Coordinator:** the brief's "button row above a full-column picture" at `/msse-4/?q=s24fj102u4` describes non-landing figures. On a `?q=` landing the lane is intended (check 2).
- **Operator:**
  - commit this report (left uncommitted in the `deploy-r24` worktree);
  - merge `production` (5358c074) back into `phase-4c`;
  - remove the `deploy-r24` worktree once this report is merged.
- **Carried forward:** the tester's pre-existing Low (results open scrolled down after a time-up with the full-size view open).
