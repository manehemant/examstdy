# Repetition fixes (repetition-fixes f1ea5b0, on distractor-fixes dae2999): PASS, with notes (2026-11-20)

Tester: satprep-tester.

How I ran it:
- My worktree `../SATPrep-test-rep`, detached at f1ea5b0.
- The baseline is dae2999, in a temporary worktree.
- The report is on branch `test-minors-picker-report`.
- Main tree on phase-4c.
- Local only: Chrome on plain and Render-faithful local servers.
- No push, no merge, no deploy.

**Verdict: PASS.** I found no student-visible regression:
- practice sets fill;
- full tests still build to spec;
- saved progress, scores and history survive the upgrade, and weak spots on
  retired questions leave cleanly with a clear message;
- the pack runner's new note works;
- 1280 and 360 look clean.

The notes below are follow-ups for the content owner, not blockers.

## Data and build

**validate-bank: ALL CHECKS PASSED.**
- Total 44,955 → 38,133.
- Writing 17,578 → 10,756 (−6,822).
- Reading 12,071 and Math 15,306 unchanged.
- Math spot-check: 2,256 recomputed, 0 wrong. Figure answers: 5,207 recomputed, 0 wrong.
- Writing by topic:

| Writing topic | Before | After |
|---|---|---|
| grammar | 1,886 | 480 |
| structure | 3,242 | 625 |
| punctuation | 3,408 | 852 |
| style | 2,618 | 2,375 |

- Writing by difficulty: easy 7,851 → 4,189; medium 9,356 → 6,196; hard
  371 → 371.

**id-stability-check, run with `--base` on the dae2999 data:**
- Every baseline ID is unchanged, renamed or removed for a known reason.
- Exactly 6,822 Writing IDs were removed (all listed in retired-repetition.json);
  no ID shifted.
- 8,599 renames whose targets are now retired were dropped.
- The script's default baseline, `master:data/v3`, no longer exists, so it needs
  `--base`. It crashes without it; that is an old problem.

**`node build-bank.js` twice:**
- The output is byte-identical both times.
- `git status` is clean, so the committed data equals a fresh build.
- The guard reports "652 recorded breaches, none new or larger".

**Tests:**
- variety-test 16/0, covering:
  - the selection rule;
  - format-native sets;
  - relaxing order;
  - the window kept to 120 keys;
  - every question has a template id;
  - retired IDs are absent from the data;
  - the build guard refuses growth.
- The `satprep:variety` key is device-only (`isManaged` false), and privacy.html
  names it.

## Saved progress across the upgrade

New `tests/repetition-upgrade-probe.js`: 17/0. It uses the same Chrome profile
and the same address, with the old build served first and then the new one.

**On the old build:**
- Two Reading and Writing sets answered wrong.
- I added 12 weak spots on to-be-retired Writing questions.
- Result: 32 weak spots, 14 of them on retired questions.

**Upgrade:** the first load runs the old shell from the service worker, as for
every deploy. "A new version of ExamStdy is ready. Reload" appears, and Reload
switches to the new build with the new Writing data (10,756), not the cached old
file.

**On the new build:**
- `sat-prep-history`, `-scores`, `-stats` and `-daily` are unchanged.
- Opening the Writing topics' reviews drops the retired entries. Entries on kept
  questions stay.
- No retired question shows up in any set.
- A new RW set has 10 questions, none retired, and no template twice.
- 360 px has no horizontal scroll, and there are no page or console errors.

**Low:** after the upgrade, the dashboard's weak-spot counts still include
retired entries ("Grammar: 11 questions to review") until that topic or its due
review is opened. Opening it says "Nothing left to review in Grammar… retired in
a question-bank update…" (`nothingToReview`), so the student is told. Cleaning
the counts at load would avoid that one surprise.

## Full tests still build to spec

New `tests/repetition-fulltest-sim.js` calls the page's own `buildModule()`:
360 modules (PSAT 8/9, NMSQT and SAT; RW and Math; standard, harder and easier).

**New build:**
- every module has its full count (domain counts + 2 pretest);
- every module meets its domain counts;
- the difficulty mix is exactly the tier's on average (0 modules more than 2 off);
- no duplicates and no retired questions;
- templates repeat 55 times in 8,820 template-tagged picks (rules relaxed only
  when needed).

**Old build, same checks:** the same counts and mix (and 723 retired questions,
as expected).

**Golden:** the module structure in the re-recorded golden baselines (count,
section, tier, time limit) is identical to dae2999's. golden check gives 33/0.
The baselines were re-recorded in this commit, so that check alone doesn't prove
anything about the content.

## Practice sets and thin cells

New `tests/repetition-cells-sim.js` covers every RW topic × difficulty in a
fresh profile:
- Every cell that is offered (not greyed) fills a set of 10.
- 18 of 48 cells are greyed (fewer than 60 new). On the old build, detail/medium
  (1 question) was offered and gave a set of 1; it is now greyed.
- The developer's repetition-browser-test (9/0) covers:
  - Grammar/Hard greyed at 1280 and 360, with a saved Hard moving to Auto and
    saying so;
  - a planned set moving to Medium;
  - Writing Auto 20 with no template or choice set twice;
  - a full-test RW module with no template twice.

**Pack runner** (new `tests/repetition-usedup-probe.js`, 8/0, NEET Kinematics,
1280 and 360):
- "This chapter has only a few questions you haven't seen, so some repeat…"
  appears once the chapter runs low.
- "You've answered every question in this chapter…" appears once none are new.
- Every set still fills to 10.
- No horizontal scroll.
- No suite covered this note before.

## Suites

| Suite | Result |
|---|---|
| browser (SAT app on 5500) | 113/0 |
| platform-practice | 180/0 |
| pack | 86/0 |
| onboarding | 212/0 |
| adults-first | 167/0 |
| csp | 49/0 |
| exam-routing | 158/0 |
| repetition-browser | 9/0 |
| golden check | 33/0 |
| dashboard-pack | 44/2: "SAT chart card screenshot identical to 6d06eb5" (light, dark); **the same 44/2 on dae2999**, so it predates this branch |
| mock-test (Node part) | 106/0 |
| mock-test (browser part) | times out in `openPack` after "jee-main: Review in the history reopens…" (123 PASS, then a 30 s wait) |

**The mock-test timeout predates this branch.** It stops at the same check
with the same timeout on origin/phase-4c 0478522. The local phase-4c (ede0be1)
differs from that only in docs and reports.

## Notes for the content owner (not blockers)

**1. Thin cells count questions, not templates.** Some offered cells are
effectively one or two templates. Pool, number of templates and largest
templates:

| Cell | Pool | Templates | Largest templates |
|---|---|---|---|
| punctuation/easy | 300 | 7 | 288, 3, 3, 3 |
| structure/easy | 300 | 6 | 217, 40, 40 |
| transitions/hard | 209 | 4 | 121, 86 |

After a few sets, a Punctuation/Easy set of 10 is 10 picks from one template
(9 repeats per set by the template rule; repeats from the third set on). The
template may hold many different sentences; these are pattern repeats, not
identical items.

Suggestions:
- grey or widen a cell with too few templates (e.g. < 10);
- or lower the ratchet for these cells.

The build guard records them among its 652 existing breaches.

**2. Single-topic Hard is greyed for 15 of 16 RW topics in a fresh profile.**
The pools are 22-47. Only transitions/hard (209) and the reading topics with
large hard pools (evidence-data 187, cross-text 438) stay open. Choosing "all
topics, Hard" still works. This follows fix 7 as designed, but it is a visible
change in the practice dialog worth the owner knowing.

**3. Merge note.** This branch and release-2026-11-20 both bump `brand.js?v=15`
and `PRIVACY_UPDATED` and edit privacy.html, so expect conflicts there. sw.js
SHELL_VERSION also differs (83 here, 76+ there).

## Not tested
- Hosted or synced progress: a signed-in account's server copy reconciling on
  another device. The page's reconcile is the same code, but I didn't test a real
  sync.
- Every pack chapter (only NEET Kinematics for the used-up note).
