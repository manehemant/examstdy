# Test suites on Windows (backlog item 1)

Date: 2026-10-25/26. Tester: satprep tester agent. Dhruv's PC (Windows 11, Ryzen 5 7600, 12 threads), branch `phase-4c` at `db4fa0d`, clean working tree. Node 24.15.0, Chrome 156.0.8078.47, puppeteer-core 25.16.0 and Playwright 1.63.0 (firefox-1543, webkit-2359) from `%USERPROFILE%\satprep-ops\tools`. Baseline: `reports/testing/2026-10-26-final.md` (Mac). I changed no application code, data or tests. The tree is still clean.

## Verdict: FAIL

Windows doesn't match the Mac yet. Of the 75 suites and checks in the Mac report, 64 give the Mac result here, or a better one where the app has changed since. 10 fail for harness or platform reasons (category a). One fails now and then for a reason that has nothing to do with Windows (category c). No suite fails because of an app bug (category b).

Each category (a) failure has a small fix in `tests/` or in the tools folder, and I checked every fix in a scratch copy (see the fix list). With all of them in, I expect every suite that passes on the Mac to pass here.

Most of the harness port works: Chrome path, tools folder, Playwright browsers, `git archive` via system tar, Git bash for render.yaml, file copies without rsync, the clickCount shim, Web Locks hidden, and `node:sqlite` in place of the sqlite3 CLI. All 6 upgrade suites, level-parity and the full p4c-final-upgrade run build and serve correctly. So do all Firefox and WebKit suites.

## Setup

- 5500: the pm2 server was up (`python -m http.server 5500 --bind 127.0.0.1` from the repo root).
- I built the other servers the Mac report uses in a scratch folder (`%TEMP%\satprep-scratch`, using lib.js's `gitArchive` / `renderBuild` / `copyTree`) and ran them only for this session:
  - 5600: working tree built with its render.yaml.
  - 5730: `origin/master` built with its render.yaml.
  - 5510: copy of the tree with `config.js` pointing at `https://fakeproj.supabase.co`.
  - `http://192.168.1.244:5521/`: LAN copy (`LAN_URL`).
- The clone has no local `master`, only `origin/master`. `lib.gitRef` falls back to it correctly.
- PGlite isn't installed anywhere on the PC. To verify the SQL suites I installed it into a scratch folder (`%TEMP%\satprep-pglite`, `--no-save`) and passed it through `PGLITE_DIR`. Nothing was installed system-wide, in `tests/` or in the tools folder.
- Runner: `node tests/run-suites.js --timeout N ...`. Logs are in `%TEMP%\satprep-runs-*`.
- The tree is newer than the Mac report. Since then, Mac bug 1 (Thank-you reload), bug 2 (one-time links, probe rewritten) and bug 3 (`revealFeedback` on phones) were fixed in the app, and some suites gained checks. Where a count differs from the Mac's, that is the reason, not the platform.
- `node --check` passes on all 125 `.js` files in the root, `tests/`, `supabase/`, `supabase/functions/_shared/` and `tools/`.

## Per-suite results

Classification: **a** = harness/platform, **b** = real app bug (also on the Mac), **c** = flaky (fails sometimes, on any platform). "=" means Windows matches the Mac.

### Data and build

| Suite | Mac | Windows | Class |
|---|---|---|---|
| validate-bank | PASS (44,939) | PASS: 44,955 questions (reading 12,071, writing 17,578, math 15,306); 2,256 math + 5,207 figure answers recomputed, 0 wrong; 20,434 renames resolve | = (the bank changed after the Mac report, content re-audit 4) |
| id-stability-check | PASS | **FAIL**: crash, `fatal: path 'data/v3/reading.json' does not exist in 'HEAD'`. With `--base` = origin/master's files: PASS | **a** (fix 6) |
| equiv-choices-check | PASS 0 pairs | PASS 0 pairs | = |
| fig-content-check | PASS 10,571 | PASS 10,571, 0 failed | = |
| fig-notes-check | PASS 3,953 | PASS 3,953 checked, 0 wrong | = |
| qe-direction-check | PASS 1,200 | PASS 1,200 | = |
| rationale-check | PASS 17,283 | PASS 17,283, 0 wrong | = |
| spr-test | 14 | 14/14 | = |
| irt-sim-test | 19 | 19/19 | = |
| cap-monotonic-test | exit 0 | exit 0 | = |
| coach-test | 45 | 45/45 | = |
| p4a-level-test | 52 | 52/52 | = |
| build-bank determinism | identical | Run twice in a scratch `git archive HEAD`: data/v4, data/legacy and sw.js (9 files) are identical between runs and to the committed files; "0 renamed, 0 removed, 0 new" | = |

### Phase 4c

| Suite | Mac | Windows | Class |
|---|---|---|---|
| phase4c-unit-test | 203/203 | 212/212 | = |
| phase4c-sql-test | 113/113 | **FAIL** (exit 2): "PGlite not found". With scratch PGlite: 124/124 | **a** (fix 4) |
| p4c-sql-attack-test | 57/57 | **FAIL**: crash (no friendly message). With scratch PGlite: 59/59 | **a** (fix 4) |
| p4c-edge-test | 62/62 | **FAIL** (exit 2): "PGlite not found". With scratch PGlite: 79/79 | **a** (fix 4) |
| p4c-sync-sim-test | 9/9 | **FAIL**: TIMEOUT at 30 min (and the default 45 would also be too short). With `--timeout 120`: 9/9 in 3,428 s | **a** (fix 5) |
| phase4c-test | 186/186 | 187/187 | = |
| p4c-r2-break-test | 94/94 | 98/98 | = |
| p4c-retest1-test (incl. lan) | 118/118 | 118/118 | = |
| p4c-tester-browser-test (11 scenarios, 5510) | 189/189 | **FAIL** 189 passed, 1 failed: `sbreal crashed ProtocolError: Page.captureScreenshot timed out` in 3 of 3 runs. With `bringToFront` added: sbreal 21/21 | **a** (fix 3) |
| p4c-r2-mock-atomic-test | 3/3 | 3/3 | = |
| p4c-r2-row-gone-test | 8/8 | 8/8 | = |
| p4c-hang-probe | 1/1 | 1/1 | = |
| p4c-xbrowser-test (FF, WK) | 54/54 | 54/54 | = |
| p4c-r2-xb-consent-test (FF, WK) | 36/36 | 36/36 | = |
| csp-test | 37/37 | 38/38 | = |

### Regression

| Suite | Mac | Windows | Class |
|---|---|---|---|
| browser-test | 113 | 113/113 | = |
| migration-test | 53 | 53/53 | = |
| seen-test | 5 | **FAIL** 4/5 on the first run (`picked questions avoid the seeded seen list ["m08721de5ad"]`), then 5/5 in 4 reruns | **c** (fix 8) |
| settings-test | 16 | 16/16 | = |
| doubletap-test | 5 | 5/5 | = |
| pwa-test | 38 | 38/38 | = |
| layout-test | 32 | 32/32 | = |
| width-sweep-test | 93 | 93/93 | = |
| desktop-test | 224 | **FAIL** 201 passed, 2 failed: `1280x800: a Shortcuts button in the bottom bar`, `keys crashed: Node is either not clickable or not an Element (desktop-test.js:423)`, in 3 of 3 runs. With the pointer flag: 224/224 | **a** (fix 1) |
| phase2-test | 90 | 90/90 | = |
| phase2-extra-test | 51 | 51/51 (one failure in a heavily loaded repeat, then 2/2 clean; see fix 9) | = (c noted) |
| phase2b-test | 105 | **FAIL** 104/105: `typed-answer question: ... focused ...` `{"focus":"itemPane"}`, in 3 of 3 runs. With the pointer flag the check passes | **a** (fix 1) |
| phase2c-test | 207 | 207/207 | = |
| phase3-test | 263 | 263/263 | = |
| phase3-extra-test | 27 | 27/27 | = |
| p4a-test | 105 | 105/105 | = |
| p4a-explore-test | 171 | 171/171 (one `ERR_CONNECTION_REFUSED` from the 5500 server in a heavily loaded repeat, then 2/2 clean; see fix 10) | = (c noted) |
| p2c-retest-test | 66 | 66/66 | = |
| bar-test | 42 | 42/42 | = |
| banner-layout-test | 54 | 54/54 | = |
| chip-test | 12 | 12/12 | = |
| float-usefulness-test | 23 | 23/23 | = |
| fig-layout-test | 5 | 5/5 | = |
| phase2-layout-test | 32 | 32/32 | = |
| phase3-layout-test | 9 | 9/9 | = |
| phase2b-extra-test | 47 | 47/47 | = |
| slow-timer-test | 17 | 17/17 | = |
| perf-test | 1 | 1/1 | = |
| level-parity-test (5730 vs 5600) | 20/20 | 20/20 | = |
| upgrade-test | 24 | 24/24 | = |
| phase2b-upgrade-test | 19 | 19/19 | = |
| phase3-upgrade-test | 33 | 33/33 | = |
| phase2c-upgrade-test | 30 | 30/30 | = |
| p4-upgrade-test | 13 | 13/13 | = |
| p4a-upgrade-test | 14 | 14/14 | = |
| phase2c-upgrade-test stale, OLD_REF=master | PASS | 5/5 | = |
| desktop-retest-test | 331/331 | **FAIL** 328 passed, 3 failed: `Shortcuts: opens with Enter, Esc closes it...` `{"kb":{"open":false,"shown":"none"}}`; `1024x768-touch` and `1180x820-touch: a swipe on the passage scrolls only the passage` `{"stim":0,"item":0,"win":0}`. The swipes failed in 3 of 3 runs. Pointer flag + touchscreen drag: Shortcuts passes, and tablet 24/24 | **a** (fixes 1, 2) |
| xbrowser-keys-test (FF, WK) | 40/40 | 40/40 | = |
| xbrowser-test (FF, WK) | 64/66 (bug 3) | 66/66 | = (better: bug 3 fixed in the app, `script.js:1805`) |

### The Mac tester's own scripts

| Suite | Mac | Windows | Class |
|---|---|---|---|
| p4c-final-upgrade-test rw, math | 100/100 | 47/47 + 49/49 | = |
| p4c-final-parent-test chrome firefox webkit | 246/249 (bug 1) | 255/255 | = (better: bug 1 fixed in the app) |
| p4c-final-history-probe | probe: leaks (bug 2) | Chrome PASS (the token in history only says "This link has been used"). **Firefox FAIL** in 3 of 3 runs: `the manage link didn't open the manage page {"title":"Checking your link…"}`. With a stricter wait: PASS | **a** (fix 7; not a gate item, since it was a failing probe on the Mac) |
| p4c-final-harder-test | 13/13 | 13/13 | = |
| p4c-final-exponent-test | 15/15 | 15/15 | = |
| p4c-final-newq-test | 8/8 | 8/8 | = |
| p4c-final-feedback-probe (5730 vs 5600) | probe (bug 3) | probe: master 6/10, 6/10, 9/10 vs working tree 10/10 at 360, 390 and 430 | = (bug 3 fixed) |
| p4c-final-dblsubmit-probe | 3/3 | 3/3 | = |

## Totals

- Suites and checks in the Mac report: **75**.
- Same result as the Mac, or better because of app fixes: **64**.
- Category a (harness/platform): **10**. These are id-stability-check, phase4c-sql-test, p4c-sql-attack-test, p4c-edge-test, p4c-sync-sim-test, p4c-tester-browser-test, desktop-test, phase2b-test, desktop-retest-test and p4c-final-history-probe. 9 of them passed on the Mac (they block the gate). The history probe was a failing probe there.
- Category b (app bug): **0**.
- Category c (flaky, not platform-specific): **1** (seen-test). Two more passed on the first run and failed once under heavy load (phase2-extra-test, p4a-explore-test).

## Root causes found

1. **No mouse on this PC.** Headless Chrome copies the OS. Here `matchMedia` gives `(pointer: none)`, `(hover: none)`, `(pointer: fine)` false and `(any-pointer: fine)` false (probe: `%TEMP%\satprep-scratch\mq-probe.js`). The app then hides the Shortcuts button (`styles.css:2981`) and treats the page as non-keyboard (`FINE_POINTER`, `script.js:1139`). That accounts for desktop-test (2 checks), phase2b-test (1) and desktop-retest-test (1). A Mac has a trackpad, so these checks pass there.
2. **Synthetic touch gestures do nothing here.** `Input.synthesizeScrollGesture` with `gestureSourceType: "touch"` scrolls 0 px on this PC. The default source and puppeteer's `page.touchscreen` drag both scroll (probe: `gesture-probe.js`).
3. **Windows timers.** `setTimeout(0..3)` takes about 15.3 to 15.8 ms in Node here, against about 1 ms on macOS. The sync simulation awaits thousands of these.
4. **Background-tab screenshot.** At the end of `sbreal`, tab 1 is in the background (`visibilityState: hidden`) and the screenshot never returns. puppeteer-core 25 times out after 180 s.
5. **PGlite** isn't in `tests/node_modules` or in the tools folder.
6. **HEAD is no longer master.** On the Mac, Phase 4c was uncommitted, so HEAD was master. Here it is committed on `phase-4c`, so `git show HEAD:data/v3/...` fails. This isn't Windows-specific: it would fail on the Mac now too.
7. **A loose wait in the history probe.** `/Manage your consent|link/` also matches "Checking your link…", so the wait returns before the page has checked the token. Firefox on this PC is slower to finish, so the title is read too early.

## Fix list for the developer

1. **Give headless Chrome a mouse-like pointer** (fixes desktop-test, phase2b-test and the Shortcuts check in desktop-retest-test). In `tests/lib.js:186` (the `args` of `launch()`), add `"--blink-settings=primaryPointerType=4,availablePointerTypes=4,primaryHoverType=2,availableHoverTypes=2"` (fine pointer, hover). Touch emulation (`setViewport({hasTouch:true})` / `page.emulate`) still overrides it: I checked that phone pages then report `pointer: coarse`, `hover: none`.
   - Verified in a scratch copy: desktop-test 224/224, the phase2b typed-answer check passes, and the desktop-retest Shortcuts check passes.
   - 25 other Chrome suites (browser, layout, width-sweep, doubletap, phase2, phase2b-extra, float-usefulness, banner-layout, the layout suites, xbrowser, xbrowser-keys, exponent, ...) are unchanged with the flag.
   - For parity, consider the same `args` for the Playwright `channel: "chrome"` launches (`p4c-final-parent-test.js:46`, `p4c-final-history-probe.js:34`). They pass today.
2. **Use a real touch drag for the tablet swipe.** At `tests/desktop-retest-test.js:414-415`, replace the `Input.synthesizeScrollGesture ... gestureSourceType: "touch"` call with `page.touchscreen.touchStart(x, y + 150)`, about 10 `touchMove` steps up by 30 px, then `touchEnd()`. Verified: `desktop-retest-test tablet` 24/24 (it was 22/24).
3. **Bring tab 1 to the front before its screenshot.** At `tests/p4c-tester-browser-test.js:906`, add `await p1.bringToFront();` before `L.shot(p1, "p4c-t-sbreal-tab1-locked")`. Verified: sbreal 21/21 (it crashed in 3 of 3 runs).
4. **Install PGlite where `pgliteDir()` looks.** That is `%USERPROFILE%\satprep-ops\tools\node_modules\@electric-sql\pglite` (`npm i --prefix %USERPROFILE%\satprep-ops\tools @electric-sql/pglite`), and the deployer agent and `ops/README.md` (tools table) should list it.
   - Verified with a scratch copy: phase4c-sql 124/124, p4c-sql-attack 59/59, p4c-edge 79/79.
   - Also, `tests/p4c-sql-attack-test.js:18` crashes with a stack trace when PGlite is missing. Give it the same "PGlite not found... install it" check as the other two suites.
5. **Make the sync simulation independent of timer resolution.** In `tests/p4c-sync-sim-test.js:42`, `await new Promise(r => setTimeout(r, Math.floor(rand() * 4)))` costs about 16 ms per call on Windows. Use a yield that doesn't depend on the OS timer for the 0-3 "ticks" (for example, `rand()*4` rounds of `await new Promise(setImmediate)`), so syncs still interleave. If you don't change it, the suite needs `--timeout 90` here: 300 seeds took 57 min, more than run-suites' default of 45 (`tests/run-suites.js:21`). Verified as is: 9/9 with `--timeout 120`.
6. **Read the id-stability baseline from master, not HEAD.** At `tests/id-stability-check.js:36`, replace `git show HEAD:<rel>` with `require("./lib").gitShow("master", rel)`, which falls back to `origin/master` (the PC has no local master). Then update the header comment (lines 4-5, 18). Verified: with `--base` = origin/master's `data/v3` + renames, "every baseline ID is unchanged, renamed or removed for a known reason".
7. **Tighten the history probe's wait.** At `tests/p4c-final-history-probe.js:67`, use `/Manage your consent|This link/` (or wait for the title not to match `/Checking your link/`, as lines 100 and 110 already do). Verified: Firefox PASS (it failed in 3 of 3 runs).
8. **Fix the seen-test race** (flaky, any platform). `tests/seen-test.js:29` checks the picks against all 3,500 seeded IDs. But `pickRandomQuestions()` calls `saveSeen()` after every pool it draws from (`script.js:1157`), and that cuts the list to the newest 3,000 (`script.js:688`). The math set draws from several pools, so by the later draws the first ~500 seeded IDs are forgotten on purpose and can be picked. The failing ID `m08721de5ad` is seed index 200. Compare with `seed.slice(-3000 + 10)`, or seed exactly 3,000 IDs. It failed in 1 of 5 runs.
9. **Fix the phase2-extra review-order check** (flaky, any platform). `tests/phase2-extra-test.js:112-113` compares the review's `textContent` with the raw question. When question 1 has an exponent, the review shows superscripts: `"(z5)3"` vs `"(z^5)^3"`. Strip `^` from `q1` before comparing. It failed in 1 of 4 runs.
10. **(Low) Run browser suites one after another on this PC.** Python's `http.server` keeps a listen queue of 5. Windows refuses connections past it (`ERR_CONNECTION_REFUSED`), where macOS retries. With three suites, a build and the sync simulation running at once, p4a-explore-test got one refused request for `icons/icon-192.png`. run-suites already runs suites one at a time; just don't run two batches at once.
11. **(Nice to have) Script the extra servers.** The Mac report's extra servers (5510 fake-Supabase copy, 5600/5730 render builds, LAN copy) aren't scripted. A small `tests/setup-servers.js` using `gitArchive` / `renderBuild` / `copyTree` / `serveStatic` would make the full run repeatable on either machine. I used `%TEMP%\satprep-scratch\setup.js` for this.

After fixes 1 to 7, rerun the 10 category (a) suites (commands below) to close the gate.

## Commands used

```
node tests/run-suites.js --timeout 30 validate-bank id-stability-check equiv-choices-check fig-content-check fig-notes-check qe-direction-check rationale-check spr-test irt-sim-test cap-monotonic-test coach-test p4a-level-test phase4c-unit-test phase4c-sql-test p4c-sql-attack-test p4c-edge-test p4c-sync-sim-test
node tests/id-stability-check.js --base %TEMP%/satprep-idbase           (origin/master data/v3 + renames)
PGLITE_DIR=%TEMP%/satprep-pglite/node_modules/@electric-sql/pglite node tests/run-suites.js phase4c-sql-test p4c-sql-attack-test p4c-edge-test
node tests/run-suites.js --timeout 120 p4c-sync-sim-test
LAN_URL=http://192.168.1.244:5521/ node tests/run-suites.js --timeout 45 phase4c-test p4c-r2-break-test p4c-retest1-test p4c-tester-browser-test p4c-r2-mock-atomic-test p4c-r2-row-gone-test p4c-hang-probe csp-test p4c-xbrowser-test p4c-r2-xb-consent-test xbrowser-test xbrowser-keys-test
node tests/run-suites.js --timeout 45 browser-test migration-test seen-test settings-test doubletap-test pwa-test layout-test width-sweep-test desktop-test phase2-test phase2-extra-test phase2b-test phase2c-test phase3-test phase3-extra-test p4a-test p4a-explore-test p2c-retest-test bar-test banner-layout-test chip-test float-usefulness-test fig-layout-test phase2-layout-test phase3-layout-test phase2b-extra-test slow-timer-test perf-test
node tests/run-suites.js --timeout 45 desktop-retest-test level-parity-test upgrade-test phase2b-upgrade-test phase3-upgrade-test phase2c-upgrade-test p4-upgrade-test p4a-upgrade-test
node tests/run-suites.js --timeout 60 "p4c-final-upgrade-test rw" "p4c-final-upgrade-test math" "p4c-final-parent-test chrome firefox webkit" p4c-final-history-probe p4c-final-harder-test p4c-final-exponent-test p4c-final-newq-test p4c-final-dblsubmit-probe
OLD_REF=master node tests/run-suites.js "phase2c-upgrade-test stale"
OLD_URL=http://127.0.0.1:5730/ NEW_URL=http://127.0.0.1:5600/ node tests/run-suites.js p4c-final-feedback-probe
reruns: --repeat 4 seen-test; --repeat 2 "desktop-test keys" phase2b-test; --repeat 2 "p4c-tester-browser-test sbreal"; --repeat 2 "desktop-retest-test tablet"; --repeat 2 p4c-final-history-probe; --repeat 2 phase2-extra-test p4a-explore-test
```

(I set the environment variables through a small wrapper, `%TEMP%\satprep-scratch\envrun.js`, because this session's shell allowed no `VAR=value` prefixes.) The fixes were checked in a scratch copy of the repo (`%TEMP%\satprep-scratch\fix`) and in scratch copies of single suites (`sbreal-front.js`, `history-fixed.js`), never in `tests/`.

## Not tested

- **The fixes together in `tests/`.** I only applied them in scratch copies, one or two at a time. A full run after the developer applies them is still needed for the gate.
- **`p4c-final-newq-test` and phase2b's `merged` scenario in the pointer-flag scratch copy.** They need `.git`, which the copy lacks. Both pass in the repo.
- **The hosted services**: hosted Supabase, Stripe, Resend and Render, as on the Mac. Desmos was loaded live.
