# Testing: content-release-1 (9350b10): FAIL

Tester, 2026-11-21. This is a release test of branch `content-release-1` at exact commit **9350b10**. The base is production **0ac562f** (no-easy-copy, which I passed).

Setup:
- Own worktree `/Users/anuppatil/Projects/SATPrep-test-cr1`, detached at 9350b10. `tests/node_modules` is symlinked to the main repo's. I copied the main repo's uncommitted `tests/lib.js` into it, which prefers Chrome for Testing and sweeps orphan browsers.
- Real Chrome (Chrome for Testing 157) and the mock backend.
- The branch is served on port 5561 and production 0ac562f (`SATPrep-test-noeasy`) on port 5562.
- For the SW and throttling checks, both commits were built the way Render does: git archive, then render.yaml's buildCommand.

**Verdict: FAIL.** There is one blocking bug: weak-spot levels noted on production go stale after this release's Math retag (bug 1). Everything else passed.

## Bugs

### 1. Weak-spot levels noted on production go stale after the Math retag (High, blocks release)
**What goes wrong:**
- Production 0ac562f notes a level for every old weak spot in `satprep:weak-levels` when SAT opens. Every new miss also saves `lv` inside the weak spot.
- This release retags 6,814 Math questions that production serves at medium or hard to easy. 4,792 of them keep their ID and 2,022 are renamed.
- `levelKnown()` / `knownBelowFloor()` trust the stored level ("medium") over the question that is now loaded ("easy"). `noteWeakSpotLevels()` skips any entry whose level is already known. The 1f2b0a5 fix only covers weak spots whose level was *unknown*.
- The same happens for a retired Writing question noted "medium", and for renamed IDs: they are never followed, because the level is "known".

**Who is affected:** every returning student who has opened production since no-easy shipped, if they have older Math weak spots or any new medium/hard Math miss.

**Steps to reproduce:**
```
node tests/cr1-returning-probe.js tests/fixtures/cr1-pick.json
node tests/cr1-stale-due-probe.js
```
(PROD_URL=http://127.0.0.1:5562/ BASE_URL=http://127.0.0.1:5561/)

The first probe builds the state on production 0ac562f through its own page: 8 weak spots, a saved Arithmetic choice and a planned Arithmetic set. It then opens that state on 9350b10.

**Expected:** only the two weak spots that can still be served are due: E (same ID, still medium) and B (renamed to a medium question). Nothing easy is served, and Arithmetic isn't offered.

**Actual:**
- **P1 (state from before no-easy, no levels noted), 1f2b0a5's path:** PASS. Due = 2. A, C, F, G, H are noted "easy" and D "retired". `sat-prep-mistakes` is unchanged byte for byte.
- **P2 (the same state opened on production first):**
  - The landing says "8 due today". The weak-spot list includes **Arithmetic**, a hidden topic.
  - After reviewing the 2 real ones, the landing still says "**3 due today**".
  - The plan keeps "**Review 3 due weak spots**", which can never be done.
  - Every "Review 3 due" click shows "**Reload to review these. These weak spots are from a newer version of ExamStdy**", which is false.
  - Topic reviews serve **easy** questions: Linear Equations serves `med12b8db9c` (easy), Algebraic Expressions serves `m4004df1d7d` (easy), and Arithmetic serves a 1-question set with `m3d4346cf10` (easy).
  - The same results at 1280 and 360. There are no page errors, and the saved weak spots stay unchanged byte for byte.

**Evidence:**
- Probe output: 24 passed, 10 failed (all failures are P2). stale-due-probe: 1 passed, 2 failed.
- Screenshots:
  - `/Users/anuppatil/Projects/SATPrep-test-cr1/tests/screenshots/cr1/stale-due-review-0.png` (toast, "Review 3 due weak spots" in the plan, "3 due today", Arithmetic listed)
  - `/Users/anuppatil/Projects/SATPrep-test-cr1/tests/screenshots/cr1/stale-due-landing-1280.png`
- Fixture: `/Users/anuppatil/Projects/SATPrep-test-cr1/tests/fixtures/cr1-returning-p2.json` (real production output).

**Suggested direction (developer's call):**
- When a weak spot's question (or its rename target) is loaded, its current level should win over a noted level or a saved `lv`. Alternatively, re-note the levels when `DATA_VERSION` changes, so weak-levels records the data version it was noted against.
- `runBankReview` should also drop missed questions that are loaded and `!servable(q)`.
- Saved weak spots can stay byte for byte; only `satprep:weak-levels` needs rewriting.

### 2. Clicks on a section card are lost while the app scripts are still loading (Low, not caused by this release)
- **Seen on:** a throttled first load (Fast 3G), on **both** 0ac562f and 9350b10.
- **What happens:** the landing page shows about 1.3 s after opening, but the cards only work at about 3.3 s. A click on the Math card in that gap does nothing: no loading screen, no set, even after 2 minutes.
- **Expected:** the click is acted on, or the cards look disabled until the app is ready.
- **Evidence:** `/private/tmp/claude-501/-Users-anuppatil-Projects-SATPrep/33357f4b-12ff-45a1-98ce-2a29c4e61327/scratchpad/thr-debug.js` (`node … thr`).

## (1) The diff only touches what was described
`git diff 0ac562f..9350b10` changes 103 files. Outside generated data and packs:
- **script.js:**
  - From math-quality 2c30b5f/504b5bf: unscored Foundations, `pickByLevel` variety-first, `drawQuestion` nearest-difficulty tiers, and `mixShort` with its shortfall note in the report.
  - 1f2b0a5: the "retired" level and the renames.json lookup in `noteWeakSpotLevels`.
  - b8d0098: `HIDDEN_TOPICS`, `shownDomains`, and the plan/choice drops.
  - All of this matches the descriptions.
- **core/variety.js:** a `take(maxLevel)` parameter, and FORMAT_NATIVE now accepts 3/three. tools/repetition-lib.js has the same regex, and variety-test passes 16/0.
- **core/exam-packs.js:** carries `unscored` through to the domains.
- **coach.js:** additions only, all data tables (mn-* hints and rationales, Reading named errors, a linear-functions tip).
- **build-bank.js:** the off-by-one distractor replacement, math-new / reading-fill / writing refill and style-fill streams, and the math-quality pass (retire/retag/move/minus signs/"Method:" explanations). The manifest gains `levels`.
- **Content generators:** new math-new/*, reading-fill/*, build-writing-*.js.
- **Cache busters and versions:**
  - index.html: coach v15, variety v4, exam-packs v4, pack.js v8, script v40.
  - admin.html: exam-packs v4.
  - sw.js: SHELL 92, DATA_VERSION fb6a01019947.
  - registry.js: the pack hash.
- **Tests:** tests, golden baselines and shots, and tools/*.

No other application code changed.

## (2) Suites (9350b10)
| Check | Result |
|---|---|
| `node --check` on script.js, coach.js, core/variety.js, core/exam-packs.js, sw.js, build-bank.js, packs, build-writing-*, math-new/*, reading-fill/* and the changed tests | ok |
| validate-bank | ALL CHECKS PASSED. 42,110 questions, 0 malformed. Math spot-check: 2,191 recomputed, 0 wrong. Figures: 5,207 recomputed, 0 wrong. renames.json: 19,779 entries, all resolve. |
| Served counts (medium + hard) | Reading **5,885** (was 5,582), Writing **6,876** (was 6,567), Math **6,833** (was 10,273). All three match the brief. |
| math-new-release-check | PASSED (3,367 served math-new items) |
| id-stability-check --ref 0ac562f | PASSED. Math: 10,248 unchanged, 4,648 renamed, 410 removed (off-blueprint), the rest new. Writing retirements accounted for. |
| audit-choice-cues over the fill IDs | Reading 345 items, Writing 477: 0 position-word explanations, 0 tone lead cues. All 68 Writing fill IDs not in the data are in writing-release.json's retired list. |
| rationale-check | 13,485 checked, 0 wrong |
| equiv-choices-check | 0 equivalent pairs |
| fig-content-check | 11,062 checks, 0 failed |
| fig-notes-check | 3,979 checked, 0 wrong |
| audit-math-recompute (independent) | 9,750 recomputed, 0 mismatches |
| New: cr1-mathnew-spotcheck (my own solvers: discriminant, diameter→radius, tax reversal, completing the square, system word problems, sector area) | 78 recomputed, 0 wrong |
| build-bank.js run twice | byte-identical (sha1 of data/v4, data/legacy, manifest, sw.js), and identical to the committed files (no git diff) |
| coach / variety / phase4c-unit / scoring / scoring-identity / exam-routing / math-quality / qe-direction | 45/0, 16/0, 276/0, 30/0, 25/0, 158/0, 14/0, 1200 pass |
| hidden-topics-probe | 18/0 |
| no-easy-test | 37/0 |
| no-easy-ui-probe | 58 pass and 1 known fail (the guest trial sample of 11 for upsc-pre/mpsc-pre, which also happens on production). The layout part crashed once on a click under machine load; on rerun it was 22/0. |
| no-easy-weak-levels / resume / sat-plan-review / pack-review | 17/0, 8/0, 3/0, 4/0 |
| repetition-browser-test | 14/0 |
| browser-test / mock-test | 113/0, 259/0 |
| golden check | 33/0 |
| csp / admin-dashboard / phase2b / p4a-level | 49/0, 98/0, 105/0, 57/0 |
| phase3 | 261/2. The two failures are the known production ones ("task check-off", "minutes goal"); production had 3. |

**Per-topic note:**
- Math hard is 0 for parabola-graphs, scatterplots and two-way-tables. Arithmetic and numbers are all easy, so they are hidden.
- Writing style is still only 41 medium and 22 hard (unchanged from production).

## (3) Review of the 1f2b0a5 weak-spot fix
- **The renames chain:** renames.json is flat (validate-bank: every old ID resolves directly to a current question), so one lookup is enough.
- **Retired detection:** an entry is noted "retired" only if all of these hold:
  - its section is loaded
  - it isn't in the data
  - it has no rename target that is loaded
  - its saved release `rel` ≤ DATA_RELEASE

  That is the same rule reconcileMissing uses to drop an entry. An entry from a newer release isn't marked, and if renames.json fails to load, nothing is marked.
- **Saved weak spots:** never written; only `satprep:weak-levels` is. Byte for byte was confirmed in P1 and P2, at 1280 and 360.
- **Gap (bug 1):** the fix only runs for levels that are *unknown*. Levels noted on production, and `lv` saved on production misses, are never revisited, so this release's retag and retirements leave them stale.
- **Smaller, related:** a renamed weak spot stays listed under its old topic key ("functions"), although its question moved to linear-functions. This is cosmetic.

## (4) Real Chrome
**New probes** are all in `/Users/anuppatil/Projects/SATPrep-test-cr1/tests/` and uncommitted. Screenshots are in `tests/screenshots/cr1/`.

**cr1-practice-probe (1280x800 and 360x640, fresh profile): 206/0**
- Sets: RW, Math and Mixed cards, plus targeted Reading (fill topics, hard), Writing (refill topics, hard) and Math (new-family topics, hard).
- Every set: 10 questions and 0 easy. One right and one wrong; feedback and explanation shown on all of them. No undefined/NaN/[object Object], no position words ("choice B", "first option"). Results 9/10. No horizontal scroll.
- New items met: 54 across the sets. The targeted sets drew 3–10 new items each.
- **Math practice dialog:** no Foundations, Arithmetic or Number Sense chip and no Easy. Linear Functions is listed. The landing names no hidden topic.
- **Figures:** one served item from each math-new figure family (boxplot, lin-table as a table, lines, similar, special-rt), plus circle-eq and trig. All render at both widths, with an explanation after a wrong answer.
- No page errors and no failed requests.

**cr1-fulltest-probe: 14/0 for PSAT 8/9 and 14/0 for SAT**
- Four modules through the UI with 0 easy. No Foundations topic.
- R&W Module 1 all right routed to the harder Module 2.
- PSAT 8/9: Math Module 1 mostly wrong routed to the easier module.
- SAT: Math Module 1 all right routed to the harder module, with 15 hard and no shortfall, so no mixShort note.
- Math modules had 15–19 math-new items out of 22.
- The report has 4 domain rows per section and no Foundations row. No horizontal scroll at 1280 or 360.

**Returning-user state from production (cr1-returning-probe):**
- P1 passes.
- P2 fails, see bug 1.
- The saved Arithmetic choice drops cleanly, and the planned Arithmetic set is removed (both paths).

**cr1-corrupt-probe: 6/0.** These all load, start a Math set with no easy questions, and give no page errors:
- weak-levels not JSON, or with junk values
- weak spots with junk entries
- a practice choice with only hidden topics (and "easy")
- a practice choice that isn't JSON
- a plan with junk tasks

**cr1-sw-probe (Render-like builds, 0ac562f to 9350b10): 9/0**
- The new worker waits, and the update banner shows.
- After skipWaiting the page has script v40, pack v8 and variety v4, and a new data cache `satprep-data-fb6a01019947`.
- math.json is the new one (18,629 rows, math-new items present). It isn't served from the old cache even though the folder is still data/v4/.
- Arithmetic and Number Sense are hidden. The Math set has no easy questions. One shell cache. No errors.

**cr1-throttle-probe (fresh profile, brotli as on production, page throttled):**

| Connection | Build | math.json over the wire | Download | First Math set |
|---|---|---|---|---|
| Fast 3G (1.6 Mbps, 150 ms) | head | 972 KB br (8.5 MB raw) | 5.1 s | 5.4 s after the cards work |
| Fast 3G (1.6 Mbps, 150 ms) | base | 681 KB | 3.6 s | 3.9 s |
| 4G (9 Mbps) | head | | | 1.05 s |
| 4G (9 Mbps) | base | | | 0.76 s |

- The loading screen shows throughout.
- Production's brotli is a little smaller still (about 800 KB, measured with a HEAD request against the live site).
- **Not painfully slow.** The first Math set is about 1.4x slower than before on Fast 3G.

## Not tested
- **IST-midnight reset of study time:** this release doesn't touch it.
- **GRE / other packs beyond the existing suites:** this is SAT-only content. The pack suites (no-easy-test, no-easy-ui-probe packs part) pass.
- **Real Supabase sync of the new weak-levels values:** the key is device-only, and the allowlist is unchanged (phase4c-unit 276/0).
- **Every math-new family by independent solver:** 6 of 33 families had a solver of mine; the rest rely on validate-bank, the content audits and the existing recompute audit.
- **Tablet widths 390–430 for the new probes:** the golden shots at 360/390 and the no-easy-ui-probe at 360/390/430/1280 cover these.
