# Dev report: release of the 2017–2021 old-format MSCE papers (msse-pyq-1721), 2026-12-09

- **Tree:** `.claude/worktrees/pyq1721`, branch `msse-pyq-1721-release`. Base: origin/deploy-scholar-r16 (production 07cb8185 + deploy report) with the owner's approval e37ee908 merged (HEAD e41b2b3e). Nothing committed or pushed.
- **Scope:** ship the owner-approved 2017–2021 old-format papers: PUP Class 5 on msse-4, PSS Class 8 on msse-7. That means rebuilding content-dist and the packs, checking what practice serves, checking count copy, running the suites.
- **Time box:** 90 minutes. Everything briefed is done.

## Changes

| File(s) | What | Why |
|---|---|---|
| `content-dist/msse-{en,intel,math,mr}/` | 56 chunk and ID-index files replaced (new hashes), 266 figure images added | `node tools/build-content.js` (approved only), the normal build |
| `content-dist/q/` | 1,338 new question-link files; no existing link file changed | the same build (allow-list: not disputed, no optionMarks, single key, not in a set) |
| `packs/msse-4/manifest.json`, `packs/msse-7/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `packs/registry.js` | manifests and the pack.js manifest blocks rebuilt; registry: only the two msse `pack.js?v=` hashes changed | the same build (it runs tools/build-packs.js) |
| `tests/msse-practice-test.js` | It now finds every `{pup,pss}-pyq-<year>.jsonl` file instead of using a fixed `YEARS = [2022..2026]` list. It also has a new check: the approved copy lists 2017–2026 (2020 for Class 5 only). The header comment now says 2017. | The fixed list left 2017–2021 live in the "before approval" copy, so 24 checks failed. That was a stale count in a test, not a product bug. |
| this report | | |

No change to `content/` (it includes no `_pyq-keys` or review log), to code, to `index.html`, to `sw.js` or to `styles.css`. Content files are content-addressed and cached on first use (sw.js), so no cache-buster bump is needed. pack.js gets new `?v=` values through registry.js.

## 1. The 2022–2026 content and the rest of the tree are unchanged
- `git diff --stat origin/production` at HEAD: 415 files, **19,601 insertions, 0 deletions**.
- `git diff --diff-filter=MDR --name-only origin/production` lists only the four `content/msse-*/ids.lock` files, which are append-only (insertions only).
- Every other path under `content/` is a new 2017–2021 file: pyq jsonl, `_pyq-keys`, images. Outside `content/` the diff holds only `ops/approvals/…` and `reports/…`.
- No 2022–2026 file under `content/` is touched, so those files are byte-identical to production.
- After the build, the working-tree changes are only `content-dist/` and `packs/` (listed above) and the one test.

## 2. Validation
- `node tools/validate-content.js msse-en msse-intel msse-math msse-mr`: **0 errors** in all four banks.
- Five `pyq-accept` warnings, none on a served item:
  - msse-intel: pruaz9g6bl (2018), zo6u4p27s8 (2021) and sgt2yjdm38 (2023) are **flagged**, so they don't ship.
  - msse-intel:72pcyavnwk (2022) and msse-en:k7wqddgubq (2023) are **key_disputed**: they ship in their full paper only and never reach practice.
  - All five warnings except zo6u4p27s8's were already on production; zo6u4p27s8 is new and flagged.
- The build validates all 14 banks itself, and it passed.

## 3. Build
- `node tools/build-content.js` ran, then `node tools/build-content.js --check` reports **up to date**.
- `node tools/build-packs.js --check`: every pack.js and registry.js is **up to date**.

| Pack | Questions | Paper sittings | Chunks + ID indexes (bytes) | Version |
|---|---|---|---|---|
| msse-4 | 1,221 → **2,215** (+994) | 36 → 66 | 2,212,092 → 3,708,334 | 60b643ebe642 → 16aa984ad06e |
| msse-7 | 1,223 → **1,983** (+760) | 36 → 58 | 2,293,990 → 3,830,305 | 7af06ff6cdd9 → 38621b2a98f6 |

- The two increases add up to 1,754: the approval's 1,870 listed items less its 116 set stimuli, which aren't counted as questions.
- **Size:** new chunk and ID files total 3.9 MB, images 10.2 MB and question links 0.97 MB.
- Chunks load per chapter as a set needs them, and images load when their question shows. Neither is precached. A chapter's chunk is now about 1.7 times its old size.

## 4. What practice serves
I decoded the built chunks the way `core/loader.js` (format 4) does and ran the real `core/pyq.js` (`inPractice`, `labelFor`, `schemeFor`) on every 2017–2021 row. I compared the result with the source items and with the manifests' `practice` buckets. Scratch scripts: `%TEMP%\pyq1721\served.js`, `counts.js`.

**Served counts match the approval exactly:**

| Year | Expected (approval) | Served | PUP Class 5 (msse-4) | PSS Class 8 (msse-7) |
|---|---|---|---|---|
| 2021 | 253 | **253** | 108 | 145 |
| 2020 | 115 | **115** | 115 | (no 2020 Class 8 paper, see "Held") |
| 2019 | 289 | **289** | 133 | 156 |
| 2018 | 305 | **305** | 143 | 162 |
| 2017 | 266 | **266** | 140 | 126 |
| **Total** | 1,228 | **1,228** | 639 | 589 |

**By language.** Questions printed per medium carry a shift; the rest are shared between both media:

| Exam, year | In papers | Served | Marathi medium | English medium | Shared |
|---|---|---|---|---|---|
| PUP 2017 | 202 | 140 | 32 | 34 | 74 |
| PUP 2018 | 193 | 143 | 23 | 40 | 80 |
| PUP 2019 | 203 | 133 | 35 | 29 | 69 |
| PUP 2020 | 197 | 115 | 32 | 28 | 55 |
| PUP 2021 | 199 | 108 | 25 | 17 | 66 |
| PSS 2017 | 168 | 126 | 74 | 12 | 40 |
| PSS 2018 | 197 | 162 | 38 | 42 | 82 |
| PSS 2019 | 197 | 156 | 41 | 37 | 78 |
| PSS 2021 | 198 | 145 | 34 | 35 | 76 |

**Why some approved items stay out of practice.** They are in the full papers only:
- Toughness 1: PUP 61/50/68/79/90 and PSS 40/29/31/49 (2017/18/19/20/21).
- `key_disputed`: PUP 2/0/2/3/2 and PSS 2/6/10/4.
- No item is labelled easy, and no 2017–2021 item has `validUntil`.

**Checks, all passed:**
- Every 2017–2021 row's `PYQ.labelFor` source line (pack label `{exam} {year}, {paper}, Q{n}`) contains its year, "Paper 1" or "Paper 2", and a Q number. The browser suites listed the 2017–2021 sittings by year and paper in mr and en.
- No served item is toughness 1, easy, `key_disputed` or in a reserved year.
- No shipped row is flagged, retired or draft. **msse-intel:pruaz9g6bl appears nowhere in `content-dist/` or `packs/`.** The 48 other flagged items, zo6u4p27s8 and the 41 retired items don't ship either.
- Every approved, keyed 2017–2021 item of a pack ships in that pack's chunks.
- Two-answer items:
  - 83 `mcq-multi` rows ship in 2017–2021. All are keyed with exactly two options and all are PSS.
  - The 70 counted under msse-4 in the script's output are the same PSS rows: they sit in the shared chapter chunks, and msse-4 never serves them because its pack doesn't list PSS.
  - None of them carries `acceptSets`.
- `optionMarks`: 40 rows in msse-7 chunks and 38 in msse-4. Each has 4 marks, `schemeFor` gives the top mark, and the item's key is one of the top-marks options.
- Every `key_disputed` row carries its dispute note for the review.
- Browser scoring:
  - practice-option-marks-test now covers **222** optionMarks items and **204** two-answer items across all shipped content, and every option scores correctly.
  - accept-sets-browser-test happened to pick a 2017 PSS item (msse-intel:32gtneajpd, 2017 P2 Q28) and scored it correctly in practice and in the full paper, in mr and en.

## 5. Count and claim copy
I searched the landing pages, the past-papers card, plans, `core/strings.js`, `index.html`, `core/landing.js` and both pack.json files. **No copy states a year count or a year list for the scholarship packs.**
- Years shown on screen (the paper list, "Past papers from") come from the content manifest, so they now include 2017–2021.
- Generic lines stay true, e.g. "try questions from Maharashtra's past papers", "Every MSCE scholarship paper since 2017 has 75 questions per paper", "Old Class 8 papers (2017-2026) include up to 20% questions with two correct options".
- The only stale count was in `tests/msse-practice-test.js`, now fixed.
- No downplaying or "coming soon" wording was added.

## 6. Suites
Run one at a time on this tree through `%TEMP%\f3-scratch\wrap.js`. phase4c-unit was served on 5611; the browser suites served themselves on their default ports, none of them 5622.

| Suite | Result | Notes |
|---|---|---|
| content-toolchain-test (content) | **267 / 0** | |
| phase4c-unit-test (unit) | **276 / 0** | |
| pyq-test (pyq) | **39 / 0** | |
| pyq-release-check (past papers, data) | **13 / 0** | covers UPSC/MPSC only; my decode check above covers msse |
| pyq-release-browser (past papers, browser) | 29 / 1 | FAIL "preview mode: UPSC Previous year papers card shows and a timed paper starts". This release doesn't touch UPSC: its only registry change is the two msse hashes, and no code changed. **I did not re-run it on the base tree.** |
| qlink-payload-audit | 169 FAIL "unexpected field tr" | **Pre-existing:** all 169 are committed 2026 link files from production (the reviewed-translation field `tr`, added 2026-12-07 after this audit was written). None of the 1,338 new files has `tr`. "Eligible shipped past-paper items with no file: 0". |
| pyq-key-multi-test | **4 / 0** | |
| pyq-key-shift-test | **5 / 0** | |
| accept-sets-test | **37 / 0** | |
| accept-sets-browser-test | **30 / 0** | |
| practice-option-marks-test | **30 / 0** | |
| msse-test | **121 / 0** | |
| msse-practice-test | **32 / 0** | before the test fix: 24 failures from the fixed year list |
| scholar-pyq-mr6-test | **28 / 0** | |
| scholar-r16-test | **93 / 0** | |
| ops-test | 12 / 1 + TimeoutError in accountsScenario | **Known on the base:** insights/index.html links admin.html. The same timeout is recorded on base trees in the r14 and fixes-3 dev reports. |

## Held (not in this release)
- **No PSS Class 8 paper of 2020.** Feb 2020 Class 8 keys are interim only (content/PYQ.md), so those papers were not part of the approval. msse-7 lists 2017, 2018, 2019 and 2021–2026 for Class 8.
- **PSS 2017 Paper 2 is Marathi medium only.** The English-medium booklet was deliberately not imported, because only an interim key exists (2017 audit, line 6). English-medium msse-7 students see 2017 Paper 1 but no 2017 Paper 2.
- msse-intel:pruaz9g6bl (owner-blocked key row), 48 other flagged items (all key_disputed; zo6u4p27s8 among them) and 41 retired items.
- The approval's owner spot checks (msse-intel:n40yyisu9j figure alt text; peacock passage 1962) are the owner's. I did not repeat them.

## Effects
- **Saved progress:** question IDs are not positional here (item IDs). No ID was renamed or removed, and ids.lock is append-only. Existing history and weak spots keep their questions.
- New chunk names mean a returning device fetches the new chunks on its next set. Old cached chunks stay cached, as sw.js describes.
- **No `content/` edits.** Nothing in `_pyq-keys` or the review logs changed.

## Round 2 (combined release)

Tree: `.claude/worktrees/pyq1721`, head = merge of scholar-r17 (40067e8a) plus this round's working-tree changes. Nothing committed. Fixes for the tester's FAIL on ea50bca5 (`reports/test/2026-12-09-msse-pyq-1721-ea50bca5.md`).

### Changes

| File(s) | What | Why |
|---|---|---|
| `core/pyq.js` | `inPractice` also drops a past question whose `_pyq.shift` is not the student's medium (`otherMedium`: `pack.json pyq.media[activeVariant]`). Shared questions (no shift) stay; packs without `pyq.media` (UPSC, MPSC) are unaffected. Full papers (`planFor`, `mediaPapers`) are unchanged. | **B1.** Every practice path goes through `inPractice`: `runner.js loadChapters` (topic, Auto, daily plan, reviews), `mock.js loadPool` (mocks), `PYQ.topicIds`, and `runner.js practiceServes` (the counts). |
| `tools/build-content.js` | Manifest "practice" buckets carry the shift: a line is `level\|exam\|year\|flags\|n\|shift`, a "units" key `level\|exam\|year\|flags\|\|shift`. The shift is field 5 in both, n stays field 4, so an older runner.js still reads them. | **B1 counts.** Chapter counts, set sizes, plan tasks and level offers come from these buckets; without the shift they counted the other medium's questions. |
| `core/runner.js` | `practiceServes` reads field 5 as the stand-in question's shift, so the counts go through the same `inPractice` medium test. The ctx cache key already includes the variant, so counts are per medium. | **B1 counts.** |
| `core/pyq.js` `linkable`; `tools/build-content.js` `linkBelowFloor` | `linkable` refuses a past question under the floor (`belowFloor`: toughness 1 or rated easy). The build writes no `content-dist/q/` file for a pack whose `practice.pyq.floor` the item is below: **835 link files removed** (msse t1 and easy items; no payload of another pack changed). | **B3.** A signed-in `?q=` opens a one-question practice set (`runner.js loadLinked` asks `linkable`). The signed-out card has no file to fetch now. |
| `core/strings.js`, `core/pyq.js` (META_EN, comments), `tools/build-content.js` (comment) | The "left out by us" reason now reads "disputed key(s)" (see the strings table). | **B2.** All 67 left-out msse items are `key_disputed`; the 8 MPSC/UPSC ones are flagged for a wrong or unanswerable official key. "Disputed key" is true of all of them. The count logic (`ours = missing - dropped`) is unchanged and its comment still holds. |
| `tests/pyq-release-browser.js` | The guest page merges `{ backend: "mock" }` into the hook instead of replacing it. | **B5.** The replacement dropped `paused: false`. The guest check now runs on the real `/upsc-pre/` page (`"guest":true,"visible":true`), so it is no longer vacuous. |
| `tests/pyq-medium-test.js` (new) | Node: for both packs and both media, the app's own `PYQ.topicIds` over every chapter (past only and mixed, 2017–2026) and the `inPractice` pool hold no other-medium item; each medium keeps its own and the shared items; full papers unchanged. Browser: every chapter's offered count equals what its pool serves, per medium; the tester's repro. | B1 test. |
| `tests/qlink-floor-test.js` (new) | Checks that no link file exists for an item under the floor, that `linkable` refuses those items, and that every landing (five, spare, linkOnly) and campaign link keeps its file. | B3 test. |
| `tests/scholar-pyq-mr6-test.js` | Expects the new reason strings (singular and plural in English). | B2. |
| `tests/scholar-r17-test.js` | `FIVE4` is now the combined release's msse-4 five (`7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv`). | **Merge artifact, not a product change.** msse-fix-old5-2026 moved adp79gp1vv to spare 1 (its content review). r17's "five unchanged" check still had the five from before that, so it failed 3 checks on the combined head before this round. |
| `packs/msse-{4,7}/manifest.json`, `pack.js`, `packs/registry.js` | Rebuilt: practice lines with shifts; the registry carries new `pack.js?v=` hashes. Chunks, ID indexes and versions are unchanged. | `node tools/build-content.js` |
| `index.html`, `sw.js` | `strings.js?v=27`, `runner.js?v=40`, `pyq.js?v=21`, `SHELL_VERSION` 157. | house style |

**Size:** msse-4 pack.js 284,681 → 304,234 bytes (+19.5 KB raw) and msse-7 275,393 → 293,386 bytes (+18.0 KB raw). The added text is repetitive shift suffixes, so it compresses well. Chunks are unchanged. Question count unchanged (msse-4 2,215, msse-7 1,983).

**Served per medium** (node, `inPractice` pool across all chapters, ours and past): msse-4 mr 981 / en 963; msse-7 mr 1,047 / en 971. Past-only topic sets still hold each medium's own printed items (msse-4 294 mr / 276 en; msse-7 368 / 292) and the shared ones (687 / 679).

### New strings (please proofread the Marathi)

| Key | English | Marathi |
|---|---|---|
| `pyq.leftOut1` | {m} left out by us: disputed key | {m} प्रश्न आम्ही वगळला: उत्तरसूचीवर शंका |
| `pyq.leftOut` | {m} left out by us: disputed keys | {m} प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका |

Example: "69 questions (1 dropped by PSS, 5 left out by us: disputed keys)" / "६९ प्रश्न (१ प्रश्न परीक्षा परिषदेने रद्द केला; ५ प्रश्न आम्ही वगळले: उत्तरसूचीवर शंका)".

### Build checks
- `node tools/build-content.js`: 835 q files removed; only the msse manifests, pack.js files and registry.js were written.
- `node tools/build-content.js --check`: up to date.
- `node tools/build-packs.js --check`: all up to date.
- `node tools/landing-five.js --check`: exit 0.
- `node --check` passes on core/pyq.js, core/runner.js, core/strings.js, tools/build-content.js and sw.js.

### Suites (one at a time, `%TEMP%\f3-scratch\wrap.js`; `--serve 5611` for the ones that need a server)

| Suite | Result |
|---|---|
| pyq-medium-test (new) | **32 / 0**, including the browser repro: msse-7 en, Intelligence comprehension, past papers 2017–2017 serves nothing ("There are no questions for that choice."; English medium has no 2017 Paper 2); 2017–2019 serves 7, none Marathi-medium; mr 2017–2017 still serves its own |
| qlink-floor-test (new) | **12 / 0** |
| scholar-r17 | **154 / 0** (151 / 3 before the FIVE4 fix, a merge artifact; see above) |
| scholar-r16 | **93 / 0** |
| msse-practice | **32 / 0** |
| msse | **121 / 0** |
| pyq-test | **39 / 0** |
| pyq-release-browser | **30 / 0** (B5 fixed) |
| practice-marathi | **151 / 0** |
| mock-test | **255 / 0** |
| i18n | **67 / 0** |
| landing-v2 | **125 / 0** |
| accept-sets-browser | **30 / 0** |
| scholar-pyq-mr6 | **28 / 0** |
| phase4c-unit | **276 / 0** |
| content-toolchain (build-content changed) | **267 / 0** |

### Not done, notes for the tester
- **B4** (figure crops and phone readability): not in this round's brief.
- **Empty-choice message.** An English-medium student now sees it for Intelligence 2017–2017. *Corrected in round 3 (tester N3):* this note first said its "yet" was left alone, but round 2 (2cd3938b) dropped it in both languages: the message is "There are no questions for that choice." (`q.noQuestions` and runner.js), with no "अजून" in the Marathi.
- **`/msse-4/?q=waqjy2wx7p` no longer opens.** It is now t1 (old5 round 2), so it lost its link file with the other t1 items. Its owner spot check (review2 §85) has to be done in its full paper instead.
- **Saved progress:** no question ID changed. A device that cached a removed q file serves it only offline; a signed-in open is refused anyway (`loadLinked`).
- **msse-practice:** its daily set served 3 (msse-4) and 1 (msse-7) questions in the Marathi-medium run. I didn't check this against the base. The per-chapter counts match the pools (pyq-medium-test), but the tester may want to compare the daily plan task's stated size with what it serves.
- **Focus:** English-medium msse-7 and msse-4 topic, Auto, daily and mock sets (no Devanagari-stem past item); the "N questions" lines and Difficulty offers after switching medium; and the past-papers meta lines in both languages.

## Round 3 (combined release)

Tree: `.claude/worktrees/pyq1721` on 7e4e4f78 plus this round's working-tree changes. Nothing committed. Fixes for the tester's FAIL on 2cd3938b (`reports/test/2026-12-10-combined-r17-pyq-2cd3938b.md`).

### Changes

| File(s) | What | Why |
|---|---|---|
| `core/runner.js` `dueIds`, `noteLevels`, new `keepWeak` / `entryRefused` / `practiceTakes` | `noteLevels` now loads the chapters of every **due** weak spot (via `store.locate`, as a review set does), once per pack, medium and page, and keeps each question in page memory (`weakQs`, null when the ID is gone). `dueIds` leaves out an entry whose question `practiceTakes` refuses. That is the same filter `loadChapters` applies (level here, servable, `PYQ.inPractice`: other medium, toughness 1 / below the floor, disputed, reserved, outdated), plus retired IDs. It still sets levels on old entries without `lv`, as before. Nothing is written to the weak spots, and `inPractice` reads the medium on every call, so switching back brings them back. | **B6.** The count was taken before the questions were known. |
| `core/runner.js` `startTask` | A review task waits for `noteLevels` before it takes `dueIds`, so the set is exactly what the count says. Empty → the task is marked done (as before). | B6 |
| `core/runner.js` `start` | A review set (`spec.review` with a task) that loads empty marks its task done before the message. | **B6: a review task can't get stuck.** |
| `core/runner.js` `taskLabel` | A review task's line uses `min(t.count, due now)`, so a plan stored before the weak spots resolved never says more than it serves. The Marathi comes from the existing `plan.reviewN` pattern. | B6 |
| `core/runner.js` `servedDiff` / `taskDiff` | Plan tasks pass their length. The task switches to the other of medium/hard when its own level has fewer questions than the task length and the other level has more. Choose chapter is unchanged (it still switches only at zero). The task line names the level it serves (`taskLabel` → `taskDiff`), and so does the set (`startTask` passes the same `diff`). | **B7.** E.g. msse-7 en "10-question Paper 2 set: Comprehension, hard" instead of a 1-question medium set. |
| `tests/pyq-weak-medium-test.js` (new) | msse-7, page en and mr, English medium, weak spots seeded in the app's format (the tester's b3.js seeding). Only other-medium due → no review task. 3 other + 2 English medium's → "Review 2" serving those 2. An empty-loading review set checks its task off. t1/disputed weak spots alone → no task. Switching to Marathi medium brings them back ("Review 4": 3 + the shared one; the English-medium one is refused there), and switching back gives 2 again. No saved weak spot is deleted. No console errors. | B6 test |
| `index.html`, `sw.js` | `runner.js?v=41`, `SHELL_VERSION` 158. | house style |
| this report | Corrected the stale round-2 "yet" note (N3). | N3 |

No content, chunk, manifest or ID change, so no effect on saved progress. Stored weak spots stay exactly as they are.

### Suites (one at a time, `wrap.js`)

| Suite | Result |
|---|---|
| pyq-weak-medium-test (new) | **19 / 0** |
| tester's `rel-test\b3.js` | **2 / 0** (only-other: no review task; mixed: "Review 2" serves 2, none Marathi-medium) |
| pyq-medium | **32 / 0** |
| scholar-r17 | **154 / 0** |
| msse-practice | **32 / 0** |
| mock-test | **255 / 0** |
| practice-marathi | **151 / 0** |
| i18n | **67 / 0** |
| scholar-r16 | **93 / 0** |
| phase4c-unit | **276 / 0** |

### Notes for the tester
- On the first paint of the exam home, before the due weak spots' chapters load, the count can still include refused entries. The home redraws as soon as they load, which takes well under a second from cache. Start (the task and "Start today's practice") always waits for them.
- B7 changes some plan task titles from medium to hard (for chapters with fewer medium questions than the task length). Check that the stated size and level match what is served, in both languages and both media.
- Not re-run this round: msse, pyq-release-browser, landing-v2, qlink-floor, content-toolchain. They weren't in this round's list and no build output changed, but msse and pyq-release-browser do exercise plan tasks, so run them if there's time.

## For the tester
- msse-4 and msse-7, both media, mr and en: the paper list shows 2017–2021 sittings with the right counts.
  - msse-4 has 66 sittings, msse-7 has 58.
  - English-medium msse-7 has no 2017 Paper 2, and neither medium has a PSS 2020 paper.
- Take a 2017–2021 timed paper from each pack. Check:
  - figures render (266 new images, some large: pss-2018-p2-mr-q18 is 739 KB);
  - two-answer PSS items score only the exact pair;
  - optionMarks items accept every top-marks option;
  - disputed items appear in the paper with their note.
- Topic, daily and Auto sets with "Past papers from 2017" serve 2017–2021 questions and never a toughness-1 or disputed one.
- First load of a chapter set on a slow connection: msse chunks are about 1.7 times larger.
- Open items for someone to decide:
  - the UPSC preview-mode failure in pyq-release-browser (not caused here, base not re-run);
  - the qlink-payload-audit, which needs `tr` added to its allowed fields together with a no-leak check on `tr`.
