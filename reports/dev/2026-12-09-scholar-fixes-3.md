# Scholarship fixes 3 (backlog 0d): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-fixes-3`, `.claude/worktrees/fixes3`, base a7e0ad68 (release candidate `scholar-polish-2`). `scholar-polish-2` was not edited.
**Not committed.** This agent's `cd` does not persist between Bash calls, and `git -C` / `--git-dir` are refused, so no git command could reach the worktree. As the brief says for that case, everything is left uncommitted for the operator. The file list is at the end.
**Static only.** No content, pack.json, pack.js, registry, migration or `brand.js` change. `bank.js`, `questions.js` and the question data are untouched, so no positional IDs move and saved mistakes are unaffected. Saved plans need no migration: the fixes read the fields a kept task already has (`section`, `topics`, `difficulty`, `length`, `served`).

## What changed, by bug

### 1. A "medium" plan task on a chapter with no medium questions served hard but said medium
File: `core/runner.js`
- New `taskDiff(C, t)` works out the difficulty a plan set task really serves:
  - its own difficulty, when its chapters have questions at that level (`C.chapter[c].by`, the same per-bucket counts `taskServes` already used);
  - otherwise the other of medium and hard: a medium task falls back to hard, and a hard task falls back to medium;
  - never easy. An old "easy" task reads as medium first (TASK_DIFF), then follows the same rule.
- `startTask` passes `taskDiff` to `start()`, so the set asks for that bucket. The set's title ("Plan · Statistics · Hard" / "नियोजन · सांख्यिकी · कठीण") uses it too. `taskServes` counts that bucket, and `taskLabel` names it.
- `pickUnits`: a single-difficulty set with nothing at its level now tries the other of medium and hard before the old "any servable question" fallback. On these packs the pool already excludes easy and toughness-1 items (`PYQ.inPractice` with `practice.pyq.floor`). The new step also stops a medium set from reaching an easy past question on packs without that floor. The last fallback, which is only reached when a chapter has no medium or hard questions at all, is unchanged.
- Real chapters affected (no medium questions):
  - msse-7: Statistics (8 hard), English TL creative writing and misc (1 each), and intelligence rhythm, logic and pyramids.
  - msse-4: Patterns, Pictographs, and intelligence comprehension, analogy, logic and coding.
  - A medium task on any of these now says "…, hard" / "…, कठीण" and serves only hard or medium-hard items.

### 2. Plan task lines stayed in the language they were saved in
File: `core/runner.js`
- `taskLabel` now rebuilds a single-chapter set line at draw time from the task's series and chapter: `"<n>-question <series> set: <chapter>, <difficulty>"`, using the names from the current-language context. The page's translator still turns it into Marathi (`plan.set*` / `plan.set1*`). Lines with no names, such as the taper's "5-question Mixed set, medium (light warm-up)", keep their text, with the count and difficulty corrected.
- New `taskWhy` puts the reason line's chapter and series names into the page's language. It swaps every language's name from pack.json (`syllabus[].chapters[].name`, `dashboard.series[].label`) for the current one, longest first. coach.js's English sentence is unchanged, so the translator's `plan.new` / `plan.weak` patterns still match.
- `RUNNER.taskDiff` and `RUNNER.taskWhy` are exposed for tests, next to `taskServes` and `taskLabel`.

### 3. At 360x640, Close was below the fold after sending a report
File: `core/report.js`
- When a send succeeds (or is rate-limited), the comment box and privacy line are hidden. The form is finished at that point and Close is the only way on. Close is also scrolled into view (`block: "nearest"`) in case it still doesn't fit, for example with large text or a long message.
- Measured at 360x640, with the dialog not scrolled (scrollTop 0):
  - Marathi: dialog 48 to 592, Close 511 to 565.
  - English: dialog 34 to 606, Close 528 to 578.
  - Before the fix, Close sat at 745 px (Marathi) and 786 px (English).
- `open()` already resets both elements, so the next open shows the full form with Send (tested).

### Versions
- `index.html`: core/runner.js v32 → v33, core/report.js v6 → v7.
- `admin.html`: core/report.js v6 → v7.
- `sw.js` `SHELL_VERSION` 131 → 132.

## Tests

### Added
`tests/scholar-fixes3-test.js`: 37 checks. 6 run in Node (`node tests/scholar-fixes3-test.js node`). The browser half runs on the route-server build at `SCHOLAR_FIXES3_PORT`, default **5897**. 5895 was already taken on this PC.
- **Fix 1:**
  - every practice chapter of msse-7 and msse-4 (30 on msse-4) gets a medium task that names medium or hard truthfully, never easy;
  - a hard task on a medium-only chapter says medium;
  - a medium task on a hard-only chapter says "hard" / "कठीण" in English and Marathi, serves only hard or medium-hard items with none at toughness 1, and has a Hard / कठीण title.
- **Fix 2:** a msse-7 task kept with Marathi names reads English (line and reason) after the switch and after a reload, then Marathi again after switching back.
- **Fix 3:** at 360x640 in mr and en, after sending:
  - Close has focus, is fully on screen and inside the dialog, with no scrolling;
  - the thanks line is visible;
  - the comment box and privacy line are folded away;
  - opening the dialog again restores the full form.

### Results (worktree files; each suite on its own default port; every suite closed its own server)
| Suite | Result | Base / production |
|---|---|---|
| scholar-fixes3-test (new) | **37 / 0** | n/a |
| msse-polish2-test | **57 / 0** | 57 / 0 |
| scholarship-only-test | **523 / 0** | 523 / 0 |
| phase4c-unit-test | **276 / 0** | 276 / 0 |
| msse-polish-test (plan count, report dialog) | **33 / 0** | 33 / 0 |
| msse-practice-test | 30 / 0 | 30 / 0 |
| platform-practice-test (plan tasks) | 182 / 0 | |
| signup-first-test (plan tasks) | 71 / 0 | |
| practice-marathi-test | 151 / 0 | 151 / 0 |
| pwa-test (shell bump) | 38 / 0 | 38 / 0 |
| ops-test (report dialog) | 12 / 1 plus a 30 s timeout in accountsScenario | **identical on base a7e0ad68** (same FAIL line, "insights/index.html" links to admin.html, and the same timeout). This is environmental or pre-existing. Its report-dialog part never runs here, so fix 3 is covered by the new suite and msse-polish-test. |
| `node tools/validate-content.js --all` | 14 banks, every one 0 errors, 0 warnings | |

`node --check` passes on core/runner.js, core/report.js, sw.js and tests/scholar-fixes3-test.js.

## Dropped
Nothing. All three bugs are done inside the time box.

## Notes for the tester
- A **manual** chapter set with Difficulty "Medium" on a hard-only chapter (Choose chapter › Start set) now also serves hard, through the same `pickUnits` fallback. Its title still says the difficulty the student picked. The brief covers plan tasks only, so that title was left alone. It could be a follow-up if the owner wants it to match.
- The reason line is translated name by name. A chapter whose English name also appears in coach.js's fixed wording would be swapped there too. No msse chapter name does this.
- Focus areas:
  - msse-7 Statistics and msse-4 Patterns medium tasks: the line, the set title and the served items, in mr and en;
  - a plan kept in Marathi, then English (top-bar switch and Settings), then a reload, then back to Marathi;
  - the report dialog at 360x640 in both languages and at Large text;
  - SHELL 131 → 132 upgrade.

## Uncommitted files (for the operator to commit on `scholar-fixes-3`)
- `core/runner.js`
- `core/report.js`
- `index.html`
- `admin.html`
- `sw.js`
- `tests/scholar-fixes3-test.js` (new)
- `reports/dev/2026-12-09-scholar-fixes-3.md` (this file, new)

No scratch files were written. The new suite writes no screenshots. I started no server by hand, and every test server was closed by its own script.

## Round 2 (follow-up on 6c143ec4): Choose chapter › Start set names the level it serves

### What changed
File: `core/runner.js` only.
- New `servedDiff(C, diff, chapters)` holds the level rule from round 1. `taskDiff` now calls it, so plan tasks behave exactly as before. The rule: the level asked for when the chapters have questions at it, otherwise the other of medium and hard, never easy. Mixed and Auto pass through unchanged.
- **Start set** (Choose chapter): the difficulty passed to `start()` and the set's title now come from `servedDiff`, applied to the chosen chapter (or, for "All chapters", the series' practice chapters, the same list `start()` loads). So a medium set on a hard-only chapter is titled "Statistics · Hard" / "सांख्यिकी · कठीण", and a hard set on a medium-only chapter is titled "Reading · Medium" / "आकलन · मध्यम". Marathi comes from the existing `set.hard` string, and the medium title is translated part by part as before. No new strings.
- **Picker:** when the Chapter list changes, any Difficulty option the chapter has no questions at is hidden and disabled. A hard-only chapter offers Mixed and Hard, and a medium-only chapter offers Mixed and Medium. If the current choice gets disabled, the list moves to the level that will be served. Picking "All chapters" brings every level back. Easy is never offered, because the floor's `choices()` already removes it. Disabling (not just hiding) matters because iOS Safari ignores `hidden` on options.
- **History and results:** nothing about a set's level is stored. `record()` saves per-chapter counts, the chart and levels, and none of these include the difficulty or the title. The only places the student sees the level are the quiz title and the results title, both of which use `spec.label`. "Practice again" reuses the same spec, so it keeps the true title too.
- **Versions:** no further bump. Production (5f7a6163) has runner.js v32 and SHELL 130. This branch already has v33 and SHELL 132 from round 1, and that still covers this change because the branch has not been deployed.

### Tests
`tests/scholar-fixes3-test.js` now has **88** checks (was 37): 1 new Node check and 50 new browser checks. These run at 360x640 on msse-7 and msse-4, in both en and mr:
- hard-only chapter (msse-7 Statistics, msse-4 Patterns): the list offers only Mixed and Hard. A medium set forced through anyway gets spec hard and the title "· Hard" / "· कठीण", and serves only hard or medium-hard items, with none at toughness 1.
- medium-only chapter (msse-4 TL Reading; msse-7 has none): the list offers only Mixed and Medium. A forced hard set gets spec medium, the title "· Medium" / "· मध्यम", and only medium items.
- chapter with both levels (FL Comprehension): both levels are offered, and each one's title matches what was asked.
- "All chapters" brings medium and hard back.

| Suite | Result |
|---|---|
| scholar-fixes3-test | **88 / 0** |
| scholarship-only-test | 523 / 0 |
| msse-polish2-test | 57 / 0 |
| phase4c-unit-test | 276 / 0 |
| platform-practice-test | 182 / 0 |
| practice-marathi-test | 151 / 0 |
| `node tools/validate-content.js --all` | 14 banks, each 0 errors and 0 warnings |

Every suite ran on its own default port (5897, 5715, 5757, 5574, 5698), never 5894. Each one closed its own server, and I started no server by hand.

### Found, not changed (pre-existing; for the owner)
On a chapter that has **both** levels, a passage-based set such as FL Comprehension keeps a passage's questions together. `pickUnits` buckets a passage by its first question, so a "Medium" set can include a hard question from the same passage, and a "Hard" set can include a medium one. For example, the msse-7 Comprehension medium set served medium, medium-hard and hard. The set never includes easy or toughness-1 items, and plan tasks behave the same way. Fixing this would mean bucketing passages by all their questions, which changes what sets serve, so I left it out of this small change. The test checks that such sets include the named level and never include easy.

### Uncommitted (round 2)
- `core/runner.js`
- `tests/scholar-fixes3-test.js`
- `reports/dev/2026-12-09-scholar-fixes-3.md`
