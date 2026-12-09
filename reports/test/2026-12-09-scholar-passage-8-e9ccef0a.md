PASS e9ccef0a

# Tester report: scholar-passage-8, release candidate e9ccef0a

Recorded verbatim by the operator from satprep-tester's returned text (the tester's own rules forbid it to write report files).

- **Tester:** satprep-tester, 2026-12-09
- **Tree:** worktree `.claude/worktrees/p8-test`. I checked HEAD with `git rev-parse` in that directory: e9ccef0aec211119de9d149a5f615f98296db1a5, clean.
- **Delta:** `git diff 35111c60 e9ccef0a`, 41 files. 2f850f6d is 35111c60 plus two report files; I confirmed that with `git diff --stat 35111c60 2f850f6d`.
- **Browser:** real Chrome through puppeteer-core, using `tests/lib.js` `launch`, which sends downloads to a temp folder.
- **Servers:** production-like builds from `tests/route-server.js`. The candidate was on port 5932 and production 2f850f6d on port 5931. I never used port 5500.

## Verdict
**PASS.** I found no blocker, high or medium issues. There are two low findings and some notes for compliance and the operator.

- Medium sets never contained a hard question, and no set contained an easy one.
- Only the three offers the developer named changed.
- The questions served match production exactly, chapter by chapter.
- "Add a child" is gone and existing children still work.
- The three small fixes hold.
- The service-worker update from production works and does not loop.
- Every requested suite passes except payments. Its failures are identical on 2f850f6d, which I checked on a 2f850f6d worktree.

## Findings

### Low
**L1. The "Reopen Add a child" backlog item that the code points to doesn't exist.**
- The `ADD_CHILD_OPEN` comment in `parent.js` (around line 51) says to see `ops/backlog.md`, "Reopen Add a child".
- That item is in neither this tree nor `ops/backlog.md` on the main checkout (branch examstdy-ops). Grep for `Reopen .?Add a child` returns nothing in either place.
- The developer's round-3 report already noted the item was never saved. Since then, `scholar-release8-test.js` (around lines 70-71) has dropped the check, with a comment saying the item lives on the ops branch. It isn't there either.
- **Effect:** the steps needed to reopen the form (SQL, the `family` function, notice 2026-12-b, privacy date, setting the flag back to true) are written down only in the dev report. No user sees this.
- **Fix:** the operator adds the item to examstdy-ops.

**L2. Some pages still load old versions of other scripts.** This is outside the stated fix, which covered only config.js and backend.js; those now match index.html everywhere (verified).
- `checkout.html` loads `core/storage-keys.js?v=8` and `packs/registry.js?v=10`.
- `admin.html` loads `packs/registry.js?v=20`.
- `parent.js` `REGISTRY_SRC` uses `packs/registry.js?v=10`.
- index.html has storage-keys v9 and registry v22. registry.js itself changes in this release (new pack hashes).
- **Effect:** a browser's HTTP cache could hand those pages an older registry. All of this was already true before this release, and I saw no symptom in testing.

### Notes (not bugs in this release; for compliance or the operator)
- **Privacy wording.** The `#parents` paragraph of privacy.html still describes adding a child in the present tense, including "confirm the child is between 13 and 17". The new sentence follows it: "Parents can't add new child profiles at present; the profiles already added keep working as described here." It is accurate, but reads a little against the earlier sentence. The age wording was already there (as were "A child profile is for ages 13 to 17" and "Turning 18 … isn't available yet"); this release adds none. No "coming soon" or date promise was added.
- **Privacy date.** `PRIVACY_UPDATED` is 2026-12-09. If this ships on a later day, the date needs bumping, which means an edge-function deploy. The developer's report says the same.
- **Hard sets can hold medium questions.** A Hard set on a passage chapter can carry a fair share of medium questions, because a passage stays whole. Example: msse-7 English medium `msse-mr.tl-comprehension` Hard served 4 medium and 6 hard. This is by design and no set is easy.
- **Parent page language.** The parent page, including the new "There are no child profiles on this account.", is English even when Marathi is chosen. The parent page has never been translated (no strings.js entries), so this is not a regression.
- **Plans dialog.** With the test's plan flags on, the Plans dialog lists the paused exams (JEE, NEET, UPSC, MPSC, GRE). Plans is off in the production config, and this is the same on 2f850f6d.

## What I tested

### Static checks
- `node --check` on all 28 changed `.js` files (app, packs, tools, tests): 0 errors.
- All five changed `manifest.json` files parse.
- `node tools/build-content.js --check`: "up to date". Content versions are unchanged (msse-4 df9c1d13fffb, msse-7 93b62bf15f74), and there are no `content-dist` changes in the delta.
- No "easy", "official" or downplaying wording appears in the changed user-facing text.

### Change 1: a passage set keeps one level
My own probe (`%TEMP%\p8test\sets-probe.js` with `analyze.js`) ran on both builds. It covers msse-4 and msse-7, each in Marathi and English medium, on every chapter: 30, 29, 30 and 30 chapters.
- **Whole-chapter draws** at Medium, Hard and Mixed, at 2000 questions each.
- **Random sets:** 12 random 10-question sets per offered level per chapter. That is 2,304 sets on the candidate (1,104 Medium and 1,200 Hard; 2,328 on production).
- **All chapters:** each series' All chapters list and its whole draws.

Results on the candidate (0 problems):
- No Medium set or Medium draw contained a hard question.
- No set at any level contained an easy or toughness-1 question.
- Every offered level serves at that level.
- Every whole draw served exactly `by[level]` questions.
- Every series' All chapters offers Mixed, Medium and Hard. No All chapters Medium draw held a hard question.

Production run through the same analyser (shows the analyser detects the old bug): 115 problems. Some examples:
- msse-4 Marathi medium `fl-comprehension`: a Medium draw held 3 medium-hard questions.
- msse-4 `intel.like-terms`: every Medium sample held hard questions.
- msse-4 English medium `mr.tl-comprehension`: same.
- msse-4 series p1 and p2 All chapters: Medium held 4 and 2 hard questions.

Same questions as production:
- For every chapter, the questions served at Medium plus Hard are the same set of IDs on both builds.
- The Mixed whole-chapter draw IDs are identical.
- The All chapters ID sets are identical per series.
- No chapter exists on only one build.

The only offer changes (production → candidate):
- msse-4 Marathi medium `msse-intel.like-terms`: Mixed+Medium+Hard → Mixed+Hard. Counts per question {hard 19, medium 2}; per set {hard 21, medium 0}.
- msse-4 English medium `msse-intel.like-terms`: the same change, same counts.
- msse-7 English medium `msse-mr.tl-comprehension`: Mixed+Medium+Hard → Mixed+Hard. Counts per question {hard 10, medium 5}; per set {hard 15, medium 0}.

Choose chapter › Start set through the page, with plan lines from `RUNNER.taskLabel` and `RUNNER.taskServes`:

| Chapter | Medium plan line | Hard plan line | Start set |
|---|---|---|---|
| msse-4 Marathi medium `fl-comprehension` (Marathi page) | "2-question … आकलन, medium" | "10-question … hard" | Title "आकलन · मध्यम"; served 2 questions, both medium |
| msse-4 Marathi medium `fl-comprehension` (English page) | same | same | Title "Comprehension · Medium"; 2 medium |
| msse-4 `intel.like-terms` (Marathi and English pages) | says "hard", 10 | says "hard", 10 | Difficulty offers Mixed and Hard only; title "… · Hard" / "… · कठीण" |
| msse-7 English medium `mr.tl-comprehension` | says "hard" | says "hard" | Hard only; title "Comprehension · Hard" |

### Change 2: "Add a child" hidden
I tested this on the candidate build with the mock backend, a fresh signed-out browser, Marathi and English language settings, at 1366 and 360.
- **Zero children:** the subtitle is exactly "There are no child profiles on this account." There is no Add button, form or 13-to-17 box, and no identity-check note. Neither the parent page nor the privacy notice has any "coming soon" or date text. No sideways scroll.
- **One child, added through `seedFamily`:** the card shows the actions View as, Rename, Reset PIN (`pin`), Exams and Remove. "Who's practising?" is in the header, there is still no Add a child, and there is no sideways scroll.
- **Picker, child mode, PIN reset and stray add attempts:** covered by family-pin-reset (48/0), p4c-final-parent (348/0) and scholar-release8 (42/0). scholar-release8 checks that a stray `add-open` click or `add` submit adds nothing.
- **privacy.html:** the new sentence is present, "Last updated" shows 2026-12-09, and the link reads "← Back to ExamStdy".

### Change 3: small fixes
- **Back link:** scholar-release8 measured a gap of 4.1-4.4 px between "to" and the brand, at 360 and 1366, on both pages. My own text check agrees.
- **Past-papers header at 1024:** in my screenshots, "+2 CORRECT" (msse-4, English) and "बरोबर उत्तराला +२ गुण" (msse-7, Marathi) stay together. The words are joined by no-break spaces. scholar-release8 also measured one line at 1024, 1280 and 1366, in English and Marathi, for both exams.
- **Script versions:** auth/confirm, confirm.html, checkout.html and admin.html now load config.js v15 and backend.js v54, the same as index.html. Other drift remains (L2).
- **Version numbers:** parent.js v18, strings v15, pyq v17, runner v34, registry v22 and SHELL_VERSION 139 are all present.

### Service-worker update, production → candidate (`%TEMP%\p8test\swup.js`)
- I served the production 2f850f6d build, swapped in the candidate build on the same port, and ran `reg.update()`.
- The banner showed "ExamStdy ची नवी आवृत्ती तयार आहे." with the button "पुन्हा उघडा".
- After tapping it, the page runs the candidate runner (`RUNNER.unitBy` is present) and the candidate strings (`mk.noNeg` has the no-break spaces). Exactly one shell cache is left (`satprep-shell-3335380901`).
- No banner came back within 12 s, and none came back after another reload. There were no console errors.
- My script reported 2 page navigations after the tap. A plain reload of the candidate also gives 2 (the page updates its own address), so this is not a reload loop.

### Regression sweep
**Signed out**, in Marathi and English, at 1366, 390 and 360 (home, msse-4 and msse-7 landings, including the landing's sample questions):
- No sideways scroll.
- No console errors, failed requests or HTTP errors.
- No banned words, using a regex for easy/सोपे, official/अधिकृत, coming soon/लवकरच, early practice, being added, not covered, limited coverage, 18+, adults only, full syllabus.
- The "clipped" items my check reported are the visually hidden "Option n:" labels for screen readers, so they are false positives.

**Signed in**, played through (`play-probe.js`), at 1366, 390 and 360:

| Set | Questions | Result |
|---|---|---|
| msse-4 Marathi medium `fl-comprehension` Hard | 10-11 | Passage shown; feedback and explanation every time; double-click on Submit gave no double count; 6 right of 11 → "+१२ of २२, ५५%"; 5 of 10 → "+१० of २०, ५०%" |
| msse-7 Marathi medium `fl-comprehension` Medium | 3 | "+४ of ६, ६७%" |
| msse-4 English medium `intel.like-terms` Hard | 10 | "+10 of 20, 50%" |

All results were correct and there was no sideways scroll.

**Fresh and corrupted localStorage:** with an empty profile, and with every key set to `{not json`, the home page, /msse-4/ and /msse-7/ all load to the right screen with no errors.

### Suite counts (candidate, each run through `%TEMP%\f3-scratch\wrap.js`; each suite builds and serves the worktree itself)

| Suite | Result |
|---|---|
| scholar-release8 | 42 / 0 |
| scholar-passage8 | 144 / 0 |
| scholar-fixes7 | 53 / 0 |
| scholar-fixes3 | 102 / 0 |
| phase4c-unit | 276 / 0 |
| scholarship-only | 523 / 0 |
| scholar-tables5 | 55 / 0 |
| scholar-pyq-mr6 | 28 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| age-unlock | 19 / 0 |
| family-pin-reset | 48 / 0 |
| msse-polish2 | 57 / 0 |
| p4c-final-parent | 348 / 0 (Playwright engines, including webkit) |
| onboarding | 199 / 0 |
| no-easy | 37 / 0 |
| payments (Node part) | 18 / 1, then crash: `TypeError … 'activeVariant'` at `core/mock.js:158` |
| payments (`-- browser`) | 44 / 1, then timeout in `openExam` from `demo()` |

**Payments on production 2f850f6d.** I ran it on a temporary worktree, `.claude/worktrees/p8-prod`, with `PAYMENTS_PORT=5683`. Each run used that tree's own test file.
- **Node part:** 18 / 1. Same failure, "the exams the payments function sells = …" (sellable list lacks msse-4 and msse-7), then the same `activeVariant` crash.
- **Browser part:** 44 / 1. Same "Plans: every exam but the SAT …" failure, then the same `openExam` timeout in `demo()`.
- The three failures are identical to the candidate's, so they come from before this release, as the developer said.
- The candidate's rewritten add-child checks (same request id adds once; `emailed: false`; the retry sends it) pass.

## Not covered
- **Real backend:** Supabase/edge behaviour; everything ran on the mock. Nothing server-side changed in this delta.
- **Plan screen:** I didn't open a real plan with a medium task on an edge chapter. I checked plan lines through `RUNNER.taskLabel` and `taskServes` instead.
- **One set not played to the end:** msse-7 English medium `mr.tl-comprehension`. Some of its questions use answer types my auto-answerer can't handle (`correct` is a list or missing). This is a limit of my script, not an app error; the content is unchanged from production. The questions it did answer showed feedback correctly.
- **Probes not run:** minors-picker-probe, minors-launch-flow-probe and p7-retest-probe. They are not in the requested set.
- **Non-Chrome browsers:** Firefox and Safari weren't tested beyond what p4c-final-parent runs through Playwright.
- **430 px and 1280 px:** not in this sweep. I tested 1366, 390 and 360 as asked, plus 1024, 1280 and 1366 for the past-papers header.
- **Clean-up:** the 2f850f6d worktree is unregistered (`git worktree prune` done) and its files are deleted. An empty `.claude/worktrees/p8-prod` folder remains, locked by my production server process, which shuts itself down after 50 minutes. Please delete the empty folder after that.

## Files and evidence
- **Screenshots:** `%TEMP%\p8test\shots\`
  - parent page: `parent-zero-{mr,en}-{1366,360}.png`, `parent-onechild-…`
  - sweep: `home-*`, `msse-*-landing-*`
  - signed-in play: `play-q1-*`, `play-fb-*`, `play-res-*`
  - edge chapters: `edge-*.png`
  - past-papers header: `pyq-msse-4-en-1024.png`, `pyq-msse-7-mr-1024.png`
- **Raw results:** `%TEMP%\p8test\sets-cand.json`, `sets-prod.json`, `shots\ui.json`, `shots\play.json`
- **Suite logs:** `%TEMP%\p8test\logs\` (`summary.txt` plus one log per suite)
- **Probe scripts (scratch, not committed):** `%TEMP%\p8test\` (`runall.js`, `serve.js`, `sets-probe.js`, `analyze.js`, `ui-probe.js`, `play-probe.js`, `swup.js`)
