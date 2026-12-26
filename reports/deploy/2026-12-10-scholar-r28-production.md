# Production deploy: scholar-r28 59e7f8c4

**Verdict: DEPLOYED.** examstdy.com serves release 28 at 59e7f8c4, and the production head is 59e7f8c4. There was no rollback.

- **Scripted totals:** 174 passed, 0 real failures.
  - HTTP: 49 passed. One extra check of mine, "sw.js byte-equal including SHELL_VERSION", fails by design: the Render build stamps SHELL_VERSION (render.yaml line 118). The check that sw.js equals the tree apart from that line passes.
  - Live browser, signed out: 76 passed, 0 failed.
  - Live bytes on the mock backend through a local proxy: 49 passed, 0 failed.
- **Bytes:** every published file in the diff is byte-identical to the tree. That is 12 code and page files, 3 pack files, 8 images, 5 q files and 7 chunks; sw.js matches apart from the stamp.
- **Headers:** CSP and Cache-Control unchanged.

- **Date:** 2026-12-10, by examstdy-deployer on Dhruv's PC.
- **Release:** `scholar-r28` at 59e7f8c4 (worktree `deploy-r28`, branch `deploy-scholar-r28`).
  - **Figures above 480 px:** upscaling is capped at 1.75x natural width and 60vh (`styles.css?v=87`, `core/qtypes.js?v=22`, repo SHELL_VERSION 173).
  - **Reload with the enlarge view open:** the first Back skips the duplicate entry.
  - **Re-crops:** eight 2026 PUP figures (msse-en 9p8jwqznbo, 3dsv8t5yf2, 7ojhoegiic, mjuab43a4e, nxft4gp7dt, v31gebe8qc, 15pgejdyss, nqyyoqmgue).
  - **Not served:** test and tool changes.
- **Pushed:** `git push origin 59e7f8c4…:refs/heads/production` at 16:58:38 UTC, a fast-forward from afcb2990 to 59e7f8c4. Nothing was force-pushed.
  - Before the push, `origin/production` was afcb2990 (release 27), and `git merge-base --is-ancestor origin/production 59e7f8c4` exited 0. No hotfix was lost.
- **Staging:** skipped (owner, 2026-11-19). The tester's local runs at 59e7f8c4 on the Render-like build (`tests/route-server.js`) stand in for the preflight:
  - figure-crop-check-test 22/0, qlink-payload-audit all passed, msse 126/0, pyq 39/0;
  - plus the tester's probes of the cap, reload-Back and re-crops.

## Gate: both passes for 59e7f8c4
- **Tester:** PASS WITH LOWS at 59e7f8c4, `reports/test/2026-12-10-scholar-r28-59e7f8c4.md` (origin/scholar-r28-test, 87cfd746). origin/scholar-r28-test differs from 59e7f8c4 only by that report.
  - **L1:** after arriving from another site, a reload then Back still needs one extra Back (`navigation.canGoBack` is false on the site's first entry).
  - **L2:** on landscape phones the 60vh cap makes tall figures small.
  - Both are Low and go to the backlog, per the brief. Neither blocks.
- **Compliance:** CLEAR WITH NOTES on afcb2990..59e7f8c4, `reports/compliance/2026-12-10-scholar-r28-delta-59e7f8c4.md` (origin/scholar-r28-compliance, c90ab63b). origin/scholar-r28-compliance differs from 59e7f8c4 only by that report.
  - The one note is about process: the reviewer could not run git. The operator's addendum closed it.
  - I re-ran `git diff afcb2990 59e7f8c4 -- '*.html' sw.js styles.css`. The seven pages change only `styles.css?v=86 → 87`, index.html also changes `core/qtypes.js?v=20 → 22`, and sw.js changes only `SHELL_VERSION "171" → "173"`. styles.css has only the new `@media (min-width: 481px)` rule and a comment. No wording change, no legal findings, no changes to apply.
- **Same commit:** both reports name 59e7f8c4, the commit pushed. The compliance range starts at afcb2990, the production head before the push.

## Migrations and functions
- **None.** `git diff --stat afcb2990 59e7f8c4` touches no `supabase/`, `render.yaml` or config (re-run by the deployer). Besides content, content-dist, packs and reports, it changes only the HTML pages, `sw.js`, `styles.css`, `core/qtypes.js`, five test files and `tools/figure-crop-check.js`.
- **Ops issues:** none filed. The brief asked for no info issues.

## Render
- **Build live by 16:59:13 UTC,** about 35 s after the push. That is the Last-Modified on the pages. The first poll at 16:59:18 already matched `packs/registry.js` and `styles.css`.
- **Edge delay:** in that first run `/msse-4/` and `/msse-7/` still differed from index.html for a few seconds (most likely the edge's old copy). Re-fetched at 16:59:49, both were byte-equal (MISS, Last-Modified 16:59:13). The full HTTP run at 16:59:54 passed.
- **sw.js:** equal to the tree apart from the build stamp. The live SHELL_VERSION is **185473995** (r27 was 3326989112). The repo value 173 is replaced at build time, so "173 live" can't be seen directly. The stamp changed, so installed users get the update.

## Live checks

| # | Check | Result | Evidence |
|---|---|---|---|
| 1 | Code and pack files byte-equal | PASS (12/12, plus sw.js) | Live `packs/registry.js`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `styles.css`, `core/qtypes.js` and `index.html` are byte-equal to the tree. So are `privacy.html`, `admin.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html` and `trademarks/index.html`. sw.js is equal apart from the stamped SHELL_VERSION line. All 397 (msse-4) and 403 (msse-7) manifest content hashes appear in the live-equal pack.js (the manifests are source only) |
| 2 | The 8 new images, 5 q files and 7 chunks | PASS (20/20) | `content-dist/msse-en/img/pup-2026-p1-en-q1.024b4016dec1.png`, `-q17.978a789bd670`, `-q18.52d45d011333`, `pup-2026-p2-mr-q1.129e10c0d379`, `-q6.e982b1fb4e70`, `-q10.77055f7a3f5f`, `-q19.dd4ffc6f6565` and `-q23.cd7f03ba0b4b` answer 200 and are byte-equal. So are `content-dist/q/15pgejdyss.json`, `7ojhoegiic.json`, `9p8jwqznbo.json`, `nqyyoqmgue.json` and `nxft4gp7dt.json`, and the 7 renamed msse-en chunks |
| 3a | Home, `/msse-4/`, `/msse-7/` as a visitor, mr and en, 390x844 (touch) and 1366x768 | PASS (76/76) | 200, page language as set, `styles.css?v=87` loaded, no sideways scroll, no console or page errors, no failed requests. `/` shows the exam picker. The msse landings show the five, not refused |
| 3b | 2026 PSS P2 Marathi medium, Q14 (msse-en:37an265nb4), mr and en UI | PASS (32/32) | Card "७५ प्रश्न" / "75 questions", serves 75 (tl 25, intel 50). At 1366x768, Q14 (natural 304x368, `--fig-w` 304px) is drawn **381x460** in a 732 px column: capped at 60vh. At 390x844 it is drawn **306x370**, filling the 306 px column. No sideways scroll, no errors |
| 3c | 2026 PUP P1 English medium (msse-4), en UI, 390 and 1366 | PASS (14/14) | Card "75 questions", sitting n 75, count 75, leftOut 0, dropped 0. Serves 75 (fl 25, math 50). **Q17 (msse-en:3dsv8t5yf2) is present as Q17** with the new crop `pup-2026-p1-en-q17.978a789bd670.png` (natural 748x178). It is drawn 306x74 at 390 and 684x164 at 1366 (capped by 36rem, under 1.75x). No errors |
| 4 | Exam paths and headers | PASS (14/14) | `/` and all 7 exam dirs answer 200, byte-equal to index.html. CSP: one header equal to render.yaml on `/`, `/msse-4/` and `/msse-7/`. Cache-Control `no-cache` on the same three |
| – | Proxy | PASS (3/3) | The proxied `packs/registry.js`, `core/qtypes.js` and `styles.css` equal the r28 tree, so 3b and 3c ran the live bytes. No host other than the proxy was contacted |

- **Method:** as in r27.
  - **Checks 1, 2, 3a and 4** ran against https://examstdy.com:
    - HTTP checks with raw `https` GETs, compared with the deploy-r28 worktree at 59e7f8c4;
    - browser checks with puppeteer-core through `tests/lib.js` (downloads go to a temp folder), with `autologin: false`, `exam: null`, `paused: true`, no test hook, a fresh context for each case, and `examstdy.nocount` set.
  - **Checks 3b and 3c** need a timed paper, which needs a signed-in account. A local 127.0.0.1 proxy forwarded every GET to https://examstdy.com, and the page ran on the in-memory mock account (service worker bypassed).
  - **No accounts:** none was created on production, nobody signed in, and no form was submitted.
- **Probes:** `%TEMP%\r28deploy\http.js`, `diffpath.js`, `live.js` and `mocklive.js`. These are scratch files and are not committed. Screenshots are in `%TEMP%\r28deploy\shots\`.

## Observations
- **The replaced old crops still answer 200 live** (checked: `pup-2026-p1-en-q1.5579a3ce07da.png`, `pup-2026-p2-mr-q23.699cec3abf40.png`). As in r27, these are most likely edge copies of content-addressed files. Nothing served references them, so no action is needed.
- **The live SHELL_VERSION is a build stamp, not 173.** That is by design (render.yaml line 118). The brief's "SHELL_VERSION 173 live" is satisfied by the repo value in the deployed tree, and the stamp changed from r27's.

## Not covered live
- **The real Supabase sign-in path into a timed paper.** Checks 3b and 3c ran the live code on the mock backend.
- **Reload-Back with the enlarge view open, and the enlarge view itself, on the live bytes.** The tester covered these locally at 59e7f8c4 (55/56 plus L1).
- **The other seven re-crops in their papers on the live bytes.** Their files are byte-equal live (check 2). The tester viewed them in the papers at 59e7f8c4.
- **Also not covered:** the service-worker update on an installed client (stamp 3326989112 to 185473995), real phones, Safari and Firefox.

## Remaining
- **Owner:** nothing required.
- **Backlog:** tester L1 (reload-Back from a cross-site arrival) and L2 (landscape-phone figure size). Also I1 to I4 from the tester report.
- **Operator:**
  - commit and push this report on `deploy-scholar-r28` (not attempted by the deployer: each Bash call starts in the main checkout, and the two ways to reach the worktree, `git -C` and `cd … &&`, are refused, so the add and commit would land in the wrong checkout);
  - merge `production` (59e7f8c4) back into `phase-4c`;
  - remove the `deploy-r28` worktree once this report is merged.
