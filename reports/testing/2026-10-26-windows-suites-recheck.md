# Test suites on Windows: recheck after fixes 1-9 (backlog item 1)

Date: 2026-10-26. Tester: satprep tester agent. Dhruv's PC (Windows 11), branch `phase-4c` at `db4fa0d`, with the developer's uncommitted changes in `tests/` and `ops/README.md`. Earlier report: `reports/testing/2026-10-25-windows-suites.md`. I changed no application code, data or tests.

## Verdict: PASS

All 10 category (a) suites from the earlier report now pass here, in full runs. Every suite that passes on the Mac passes on this PC. The pointer flag changes nothing on phones: they still report a coarse pointer, and 10 phone and touch suites give the same counts as before. The new sync simulation is an acceptable equivalent of the old one. seen-test passed 3 of 3 runs.

Two low-severity notes follow at the end. Neither blocks the gate.

## Setup

- 5500: the pm2 server that was already running (not mine).
- 5510: I rebuilt the fake-Supabase copy from the current tree (`%TEMP%\satprep-scratch\setup.js sb`, `config.js` -> `https://fakeproj.supabase.co`). I served it with `python -m http.server 5510 --bind 127.0.0.1` as a background task of this session, and it stops when the session ends.
- PGlite: 0.5.11 is in `%USERPROFILE%\satprep-ops\tools\node_modules\@electric-sql\pglite`. It isn't in `tests/node_modules`, so `pgliteDir()` found it in the tools folder. I set no `PGLITE_DIR` for the normal runs.
- I set environment variables through `%TEMP%\satprep-scratch\envrun.js`, because this shell allows no `VAR=value` prefixes.
- `node --check` passes on all 9 changed `.js` files in `tests/`.

## 1. The 10 category (a) suites

| Suite | 2026-10-25 (before fixes) | Now | Log |
|---|---|---|---|
| id-stability-check | crash: `path 'data/v3/reading.json' does not exist in 'HEAD'` | PASS, 44 s: baseline read from origin/master (reading 28,729, writing 29,054, math 17,745). "every baseline ID is unchanged, renamed or removed for a known reason"; renames.json has 20,434 entries | `satprep-runs-no81IV` |
| phase4c-sql-test | exit 2, PGlite not found | 124/124 (tools-folder PGlite) | `no81IV` |
| p4c-sql-attack-test | crash with a stack trace | 59/59 | `no81IV` |
| p4c-sql-attack-test, PGlite missing (`PGLITE_DIR` = empty `%TEMP%\satprep-empty-pglite`) | stack trace | exit 2, one line: `PGlite not found (...). Install it: ...`, no stack trace. phase4c-sql-test and p4c-edge-test give the same message | `satprep-runs-HK532a` |
| p4c-edge-test | exit 2, PGlite not found | 79/79 | `no81IV` |
| p4c-sync-sim-test | TIMEOUT at 30 min (9/9 in 3,428 s with `--timeout 120`) | 9/9 in **4 s** (600 + 600 random runs) | `no81IV` |
| desktop-test | 201 passed, 2 failed (Shortcuts button, `keys` crash) | 224/224, 177 s | `satprep-runs-AeGaen` |
| phase2b-test | 104/105 (typed-answer focus) | 105/105 | `AeGaen` |
| desktop-retest-test (full) | 328 passed, 3 failed (Shortcuts, two tablet swipes) | **331/331**: Shortcuts passes; 1024x768-touch and 1180x820-touch swipes scroll only the passage; tablets still report `{"coarse":true,"hover":false}` | `AeGaen` |
| p4c-tester-browser-test (all 11 scenarios, 5510) | 189 passed, 1 failed: sbreal screenshot timeout | 189/189, no crash. `sbreal` alone 21/21 twice more. Screenshot `tests/screenshots/p4c-t-sbreal-tab1-locked.png` written (shows "Signed out in another tab") | `AeGaen`, `satprep-runs-2dTYyb` |
| p4c-final-history-probe chrome firefox | Firefox FAIL, 3 of 3 runs (`"Checking your link…"`) | PASS in both engines. Firefox alone PASS twice more (3 of 3). Reopened manage token shows "This link has been used" | `AeGaen`, `2dTYyb` |

Commands:
```
node tests/run-suites.js --timeout 30 id-stability-check phase4c-sql-test p4c-sql-attack-test p4c-edge-test p4c-sync-sim-test
node %TEMP%/satprep-scratch/envrun.js PGLITE_DIR=%TEMP%/satprep-empty-pglite -- p4c-sql-attack-test phase4c-sql-test p4c-edge-test
node tests/run-suites.js --timeout 45 desktop-test phase2b-test desktop-retest-test p4c-tester-browser-test "p4c-final-history-probe chrome firefox"
node tests/run-suites.js --timeout 20 --repeat 2 "p4c-final-history-probe firefox" "p4c-tester-browser-test sbreal"
```

## 2. The sync simulation change

The old version waited 0-3 ms with `setTimeout` per server step. The new one waits 1-3 `setImmediate` rounds. It still draws one `rand()` per delay, so the random stream is the same.

To compare them, I built instrumented copies outside the repo: `git show HEAD:tests/p4c-sync-sim-test.js` against the working-tree file, using the same `sync.js` and `coach.js` (`%TEMP%\satprep-syncsim\make.js`). The copies count server calls, how many calls start while another is in flight, rev conflicts on `saveProgress`, and page writes injected during a request. Each ran 20 seeds (40 + 40 random runs):

| | old (setTimeout) | new (setImmediate) |
|---|---|---|
| server calls | 19,956 | 19,774 |
| calls overlapping another in-flight call | 7,292 (36.5%) | 7,042 (35.6%) |
| max calls in flight at once | 3 | 3 |
| `saveProgress` rev conflicts | 1,344 of 7,602 saves (17.7%) | 1,307 of 7,513 (17.4%) |
| page writes injected while a request is in flight | 1,029 | 1,030 |
| stats.total counted (by-design undercount) | 52.5% | 52.6% (52.3% in the full 300-seed run) |
| run time | about 4 min | about 0.3 s |

I also put three deliberate bugs into scratch copies of `sync.js` (`mutate.js`) and ran both versions against them:

- **m2:** on a conflict, ignore the server's row. Both versions catch it: old 32/40 and new 33/40 failing random runs, plus the "key that can't be saved" check. The interleaved runs fail in both too.
- **m1:** treat a page write that lands during the request as if nothing changed.
- **m3:** in that same case, take the merged value as the base.

Both versions miss m1 and m3 in the same way (all pass). So detection power is the same, and that gap was there before this change (see note B).

**Judgement: acceptable equivalent.** Overlap, conflict and injection rates match within about 3%, and the mutants are caught or missed by both versions alike. One small difference: in the random runs, `Date.now()` now often returns the same millisecond for several writes, so last-writer-wins stamps tie more often. The random runs only check convergence and that nothing is lost, which hold either way. The three latest-wins checks still use real `setTimeout(30)` gaps and pass.

## 3. Pointer-flag regression check

Probe (`%TEMP%\satprep-syncsim\pointer-probe.js`, using `tests/lib.js` `launch()` with the flag):

- **1280x800 desktop:** `pointer: fine`, `hover: hover`, `any-pointer: fine`.
- **Phones:** 360x640 and 430x900 with `isMobile` + `hasTouch` (the form the layout suites use), and `page.emulate` of a phone. All report `pointer: coarse`, `hover: none`, `any-pointer: coarse`, `any-pointer: fine` false.
- **1024x768 with `hasTouch`:** coarse, no hover, `FINE_POINTER` false.

Phone and touch suites (`satprep-runs-mgXQv8`), all equal to the 2026-10-25 run:

| Suite | Before | Now |
|---|---|---|
| phase2-layout-test | 32 | 32/32 |
| phase3-layout-test | 9 | 9/9 |
| width-sweep-test | 93 | 93/93 |
| doubletap-test | 5 | 5/5 |
| layout-test | 32 | 32/32 |
| browser-test | 113 | 113/113 |
| phase2b-extra-test | 47 | 47/47 |
| float-usefulness-test | 23 | 23/23 |
| banner-layout-test | 54 | 54/54 |
| fig-layout-test | 5 | 5/5 |

The desktop-retest tablet checks also still see a coarse pointer (section 1).

## 4. seen-test x3

`node tests/run-suites.js --timeout 20 --repeat 3 seen-test`: 5/5, 5/5, 5/5 (`satprep-runs-B9qYF7`).

## Notes (low severity, not gate blockers)

A. **seen-test can still fail, though rarely** (`tests/seen-test.js:31`). `kept = seed.slice(-3000)` is a little too wide. After the first pool's `saveSeen()`, the list is 3,500 seeded IDs plus k picks, cut to the newest 3,000. That drops `seed[0 .. 500+k)`, not `seed[0 .. 500)`. A later pool may then pick one of `seed[500 .. 500+k)` (k is at most 9), and the check counts it as a failure. The chance is much smaller than before (9 forgettable IDs instead of 500), and it didn't happen in 3 runs. Fix: `seed.slice(-(3000 - 10))`, the 10 being the set size.

B. **Pre-existing coverage gap in the sync simulation** (not caused by this change). Neither version catches mutants m1 and m3, both about a page write that lands while `saveProgress` is in flight:
   - m1 can overwrite that newer local value (`sync.js:546-550`) when the merge changed the value.
   - A hook is injected at the next `delay()` of any request. That is usually the `loadProgress` of the sync that was just started, which runs before `syncKey` reads `localRaw`. So writes during a save are rare.

   Worth a targeted case later (fire the hook on a `saveProgress` delay). This isn't part of backlog item 1.

C. (Cosmetic) `p4c-sql-attack-test.js:21-25` catches every import error, so a broken or incompatible PGlite install would also be reported as "not found", which hides the real error. It's the same pattern as the other two SQL suites.

## Not run

- Fixes 10 and 11 were not applied, by design. I ran the batches one after another.
- I didn't rerun the other 64 suites that already matched the Mac. Only the 10 category (a) suites, 10 phone and touch suites and seen-test, as asked.
- I didn't time the old sync simulation over all 300 seeds again (57 min). The comparison used 20 seeds of each version.
- I ran the history probe only in Chrome and Firefox (WebKit isn't one of its engines). The Playwright `channel: "chrome"` launches don't get the pointer flag. They passed anyway.
- I couldn't stop the 5510 server from the shell, because `netstat`/PID lookups were denied. It runs as this session's background task and ends with the session. I didn't touch any other process.
