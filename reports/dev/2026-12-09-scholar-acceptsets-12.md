# Developer report: several accepted answer sets (scholar-acceptsets-12)

- Branch `scholar-acceptsets-12`, worktree `.claude/worktrees/accept12`, from `origin/deploy-scholar-parent-mr-9` (production bac38b62). Not committed.
- Date: 2026-12-09.
- Backlog item: "Multi-pair scoring. An `acceptSets` field so items where MSCE accepts several answer pairs can score in practice."

## How two-answer items work today (before this change)

- **Stored:** old Class 8 "select two correct alternatives" items are `mcq-multi` with `key.correct` = both options (`[0, 2]`), checked against a `"1&3"` key row (`tools/validate-content.js`). The key files in `content/_pyq-keys` also have a `printed` map with what MSCE printed. Where MSCE stacked several pairs, the row is the first pair and `printed` lists them all (`"50": "1&3|1&4|3&4"`).
- **Shipped:** `c: [0, 2]` in the chunk row. The loader decodes it as `q.correct`.
- **Scored:** `core/qtypes.js` `multiResult` is right only when the answer equals `q.correct`. Practice (`core/runner.js`) and full papers (`core/mock.js`) both use `QTYPES.result`, and `SCORING.marks` with `msse-pss-two-correct` gives +2 only when it says right.
- **Multi-pair items:** they were imported keyed with the first pair, plus `key_disputed: true`. So:
  - practice leaves them out (`PYQ.inPractice`);
  - full papers score only the first pair, so a student who marks another pair MSCE accepted gets 0 and a "Disputed key" note.
- **72pcyavnwk** (2022 PSS Paper 2 Q50, 34 : 91 : : 27 : ?) is keyed `[0, 2]` (351 and 347), `key_disputed`, and `review.status: "flagged"`. It isn't in content-dist today.
- **Single-answer "1 OR 2" keys** already work through `provenance.pyq.optionMarks`. That mechanism is per option, so it can't express "this pair or that pair".

## Design

**Data.** `key.acceptSets` is an optional list of other answer sets, each in the same form as `key.correct`. It is allowed on `mcq-multi` and `select-two` only. Example: `"key": { "correct": [0, 2], "acceptSets": [[0, 3], [2, 3]] }`.

- It lives inside `key` on purpose. The validator's `--base` check already hashes the whole key, so adding or changing `acceptSets` requires a new `rev`, `resetProgress: true` and a new review step, the same as any other key change.
- `key.correct` stays the primary key. It is what the official key row is checked against, so existing rows and checks don't change.

**Validator (`tools/content-schema.js`):**

- `acceptSets` on any other qtype is an error that names the multi-answer types.
- The list must not be empty and must be a list of lists.
- Each set must be a valid key of the item's type: indexes in range, unique and ascending; exactly 2 for `select-two`. For `mcq-multi`, a set may differ in size from `key.correct`, because MSCE printed keys like "3, 1&3, 2&3, 3&4".
- No set may appear twice, and no set may repeat `key.correct`.

**Past-paper check (`tools/validate-content.js`):**

- For a pyq item with `acceptSets`, `key.correct` plus `acceptSets` must equal the sets in the key file's `printed` entry for that question.
  - The parser reads `|`, `,` and `OR` as separators, so `"1&3|1&4|3&4"`, `"3,1&3,2&3,3&4"` and `"3OR4,3&4"` all work.
  - An item with no `shift` reads its paper's file. If that file has no `printed` map (true of every shift-less MSCE file), it reads the media files, but only when they agree.
  - A mismatch is an error. A printed single answer is an error. No printed entry at all is a warning.
- New warning `pyq-accept`: an `mcq-multi` item without `acceptSets` whose printed entry lists several sets. On today's content it fires exactly 3 times, all warnings, no errors:
  - `msse-intel:72pcyavnwk`
  - `msse-intel:sgt2yjdm38`
  - `msse-en:k7wqddgubq`

**Build (`tools/content-schema.js` `shuffleItem`, `tools/build-content.js`):** every accepted set is remapped with `key.correct` when options move, then shipped as row field `ac`. Items without the field ship exactly as before: `build-content.js --check` says "up to date".

**Loader (`core/loader.js`):** `r.ac` is decoded to `q.acceptSets`.

**Scoring (`core/qtypes.js`):**

- `multiJudge` judges an answer against the set it equals, else the closest set (most right, then fewest wrong, then fewest missed; the key wins a tie).
- `result`, `score` and `scoreSaved` use it, so practice, full papers, marks, accuracy, the weak spots and saved-paper rescoring all agree.
- `recordExtra` copies `acceptSets`, so stored records and reviews keep it.
- `guessFloor` multiplies the blind-guess chance by the number of sets.

**Display:**

- **Practice feedback:** "Correct answers: X and Y" names the set the student matched, or the primary key. A second line follows:
  - en: "MSCE accepted any of these answers: 351 and 347; 351 and 117; 347 and 117."
  - mr: "परीक्षा परिषदेने यांपैकी कोणतेही उत्तर मान्य केले: …"
- **Answer marks:** the choices are marked against the judged set, so a matched non-primary pair shows both choices "correct" and nothing "wrong".
- **Review screens:** the review in practice results and in full-paper results shows the same note. `rightAnswer` lists every set ("351 and 347 / 351 and 117 / 347 and 117").
- **Examiner name:** it comes from the new `PYQ.acceptedBy(q)`, which reuses `metaText`'s MSCE/commission mapping. An item of ours, not from a past paper, shows "Any of these answers is accepted: …".
- **Wording:** the new text never says "official". Pair texts are joined with the page's "and" (आणि).

**Not changed:**

- `key_disputed` still keeps an item out of practice. Removing it from the real items is a content decision (see below).
- Single-answer items, `optionMarks`, question links (single-answer only) and the landing page.

## Files changed

- `tools/content-schema.js`: key rules for `acceptSets`; `shuffleItem` remaps them.
- `tools/validate-content.js`: keeps the key files' `printed` maps; adds `printedFor`, `printedSets`, the acceptSets-vs-printed check and the `pyq-accept` warning.
- `tools/build-content.js`: row field `ac`.
- `core/loader.js`: `ac` decoded as `q.acceptSets`.
- `core/qtypes.js`: `answerSets`, `multiJudge` and `acceptSetsText`; mcq-multi and select-two result, score, marks, feedback, review, rightAnswer and guessFloor; `recordExtra`.
- `core/pyq.js`: `acceptedBy(q)`, exported.
- `core/strings.js`: **2 new entries** (minimal, inserted after `q.yourAnswerTag`; scholar-r10 also edits this file, so expect a small merge there).
- `index.html`: `core/strings.js?v=18` (was 17), `core/qtypes.js?v=10` (9), `core/pyq.js?v=18` (17), `core/loader.js?v=6` (5).
- `admin.html`: `core/loader.js?v=6` (was 5).
- `sw.js`: `SHELL_VERSION` 143 (was 142).
- `content/SCHEMA.md` and `content/PYQ.md`: the field, the validator rules and the shipped `ac`.
- New tests: `tests/accept-sets-test.js` (Node) and `tests/accept-sets-browser-test.js` (browser).
- Not touched:
  - styles.css (the note reuses `.feedback-answer` and `.qt-review-summary`);
  - parent.js, account.js, core/i18n.js and tests/payments-test.js;
  - every content item, every `content/_pyq-keys/*` file and every review log;
  - the branch msse-pyq-old-approve-2017-2021 (read with `git grep` only).

## New strings for the Marathi reviewer

| Key | en | mr |
| --- | --- | --- |
| `q.acceptSets` | {body} accepted any of these answers: {sets}. | {body} यांपैकी कोणतेही उत्तर मान्य केले: {sets}. |
| `q.acceptSetsAny` | Any of these answers is accepted: {sets}. | यांपैकी कोणतेही उत्तर बरोबर मानले जाते: {sets}. |

- `{body}` for MSCE's exams is "MSCE" in English and the existing `pyq.byMsce` "परीक्षा परिषदेने" in Marathi.
- `{sets}` is the pairs joined with "आणि" and "; ".
- On screen: "परीक्षा परिषदेने यांपैकी कोणतेही उत्तर मान्य केले: अब्रू आणि बारा वर्षांचा काळ; रस्ता आणि अब्रू; रस्ता आणि बारा वर्षांचा काळ."
- Please proofread both Marathi lines. The question for the reviewer: should "उत्तर" be "उत्तरांची जोडी", since each answer is a pair?

## Tests

**New tests:**

- `node tests/accept-sets-test.js`: **37 passed, 0 failed.** It covers:
  - the validator rules, each one separately;
  - the printed-key check: match, missing pair, extra pair, single printed answer, no printed entry, the `pyq-accept` warning, and media fallback for an item with no shift;
  - `shuffleItem` remapping and the `ac` row;
  - loader decoding of a real msse-7 chunk with `ac` added;
  - scoring of all 15 non-empty subsets under `msse-pss-two-correct`;
  - partial counts; select-two; unchanged behaviour without `acceptSets`;
  - `recordExtra`;
  - the English and Marathi feedback and review text, with no "official".
- `node %TEMP%\f3-scratch\wrap.js <worktree> accept-sets-browser-test.js`: **28 passed, 0 failed**, with no console or page errors. Rerun on the final tree, SHELL_VERSION 143.
  - Fixture: `msse-intel:tyecj9xhc8` (2022 PSS Paper 2 Q38, key 2&3) with `ac: [[0,1],[0,2]]` injected into its chunk row as fetched.
  - **mr and en practice:** the accepted pair 1&3 scores correct with +2. Both choices are marked correct, the note is shown, results show 100%, the review item is correct with the note, and the item isn't added to the weak spots.
  - **mr and en full paper (2022 Paper 2):** the pair 1&2 is reviewed correct with +2 and the note. Paper marks are "2 of 138" / "१३८ पैकी २".
  - **360 px:** the open review item shows the note with no horizontal scroll. Screenshots are in `tests/screenshots/accept-sets-review-{mr,en}-360.png` (git-ignored).

**Relevant suites** (`tests/run-suites.js`, on the changed tree):

| Suite | Result | Baseline (untouched tree) |
| --- | --- | --- |
| accept-sets-test | 37 / 0 | new |
| pyq-key-multi-test | 4 / 0 | 4 / 0 |
| pyq-key-shift-test | 5 / 0 | 5 / 0 |
| scoring-test | 30 / 0 | 30 / 0 |
| scoring-identity-test | 25 / 0 | (not run) |
| content-toolchain-test | 267 / 0 | 267 / 0 |
| practice-option-marks-test (Node + browser) | 30 / 0 | 5 / 0 (Node only) |
| qtypes-e22-test | 64 / 0 | 64 / 0 |
| qtypes-test | 3 FAIL | **the same 3 FAIL** |
| loader-test | 56 / 7 | **56 / 7, the same 7** |
| pyq-test | 39 / 0 | 39 / 0 |
| mock-test | 255 / 0 | 255 / 0 |
| i18n-test | 67 / 0 | 67 / 0 |
| msse-practice-test | 30 / 0 | (not run) |
| practice-marathi-test | 151 / 0 | (not run) |
| scholar-parent-mr9-test | 32 / 0 | (not run) |

- The `qtypes-test` and `loader-test` failures are SAT-only and pre-existing:
  - the `data/v4` question count (44,955 vs 42110);
  - identity with `script.js@88298ca` and `expandSection@04e7ca4`;
  - index.html script order;
  - render.yaml's shell checksum line.
- Both fail the same way on the untouched worktree. Neither touches the files or paths changed here.

**Other checks:**

- `node tools/build-content.js --check`: "up to date". content-dist is byte-identical and pack sizes are unchanged (msse-7 2,107,418 bytes, 1,223 questions).
- `node tools/validate-content.js msse-intel --strict` and `msse-en --strict`: 0 errors. The 2 and 1 new `pyq-accept` warnings are listed below. msse-math and msse-mr: no issues.
- `node --check` on every changed script, plus script.js, questions.js and build-bank.js: clean.

## What the content author would change (not done here: key changes go through the pipeline and the owner)

### 72pcyavnwk (2022 PSS Paper 2 Q50; in production content, flagged)

MSCE's final key (Marathi and English medium, set A) reads "1 & 3 or 1 & 4 or 3 & 4". `content/_pyq-keys/msce-pss-2022-p2-{marathi,english}-medium.json` `printed["50"]` is `"1&3|1&4|3&4"`, and the row is `"1&3"`.

1. `"key": { "correct": [0, 2], "acceptSets": [[0, 3], [2, 3]] }`. That is 351+347 (the primary key), 351+117 and 347+117.
2. `"rev": 3`, plus a `revisions` entry such as `{ "rev": 3, "at": "<date>", "by": "<author>", "note": "MSCE's final key accepts three pairs (1&3, 1&4, 3&4): key.acceptSets added so practice and full papers score all three.", "resetProgress": true }`.
3. `provenance.pyq.key_dispute` must change either way. Its sentence "two-correct items here score one exact pair, so it is kept in the full past paper scored by that pair and left out of practice" is no longer true. There are two choices:
   - **(a)** Drop `key_disputed` and `key_dispute`. The item then enters practice once approved, scored by all three pairs. The explanation already says no rule was found for 347.
   - **(b)** Keep `key_disputed: true`, so it stays out of practice, and reword the note, e.g. "MSCE's final key accepts any of three pairs: 351 and 347, 351 and 117, or 347 and 117. 351 (sum of the cubes of the digits) and 117 (sum of the digits × 13) follow a stated rule; no rule was found for 347." Full papers would then score all three pairs.
   - (b) is the cautious choice, because MSCE accepting 347 has no stated rule.
4. `notes`: replace "the item is keyed with the first listed pair (1 & 3) so that the official key-row check passes, carries key_disputed, and is flagged" with a line about `acceptSets`.
5. `content.mr.tr.rev` → 3, once the translation is confirmed unchanged. Only the key changed. It is `draft` anyway.
6. Review: flagged → draft → the usual steps → approved, through `tools/review.js`, with the owner's sign-off. Then `node tools/validate-content.js msse-intel --base <ref>` passes without the `pyq-accept` warning.

### zo6u4p27s8 (2021 PSS Paper 2 Q38; branch msse-pyq-old-approve-2017-2021, once 2021 is approved)

On that branch the item is keyed `[1, 2]` (102 and 80), `rev: 3`, `key_disputed`, flagged. MSCE's final key reads "2 & 3 or 2 & 4 or 3 & 4", and that branch's `msce-pss-2021-p2-{marathi,english}-medium.json` has `printed["38"]: "2&3|2&4|3&4"`, row `"2&3"`.

1. `"key": { "correct": [1, 2], "acceptSets": [[1, 3], [2, 3]] }`. That is 102+80 (primary), 102+84 and 80+84.
2. `"rev": 4`, plus a `revisions` entry with `resetProgress: true`.
3. Change `key_dispute` the same way as for 72pcyavnwk: drop it, or keep `key_disputed` with a note that says "84 only reverses the digits of 48" without the "score one exact pair" sentence.
4. `notes`, `tr.rev` and review: as above.

### Other items the new warning lists (same edits, owner's call)

- `msse-intel:sgt2yjdm38` (2023 PSS P2 Q44, options I/R/W/J, approved, `key_disputed`): printed `"1&2|1&4|2&4"`, key `[0, 1]` → `acceptSets: [[0, 3], [1, 3]]`.
- `msse-en:k7wqddgubq` (2023 PSS P1 Q10, english-medium, approved, `key_disputed`): printed `"1&2|2&3|3&4|1&3|1&4|2&4"` (any two of the four), key `[0, 1]` → `acceptSets: [[0, 2], [0, 3], [1, 2], [1, 3], [2, 3]]`. Here every pair is right, so a reviewer may prefer to retire the item as a question with no discriminating answer.

### Mixed single/pair keys (an open content question)

- 2022 P2 Q70 `"3,1&3,2&3,3&4"`, 2024 P1 Q67 `"1,1&2,1&3,1&4"`, 2024 P2 Q38 `"1&3,1&4,3&4"` (row `"1"`) and Q23 `"3OR4,3&4"`. On the 2017-2021 branch: 2018 P1 Q39 and Q71, 2018 P2 Q36 and Q40, 2019 P1 Q40, 2021 P1 Q19 and Q22 (e.g. `"1&4,1OR4"`).
- Most of these are keyed as single-answer items today, so the warning doesn't fire for them.
- They could become `mcq-multi` with a one-option `key.correct` and `acceptSets` holding the pairs (the validator allows sets of different sizes for `mcq-multi`). Whether a single mark should earn full marks there is MSCE's printed key, but it is a content and owner decision.

## Effect on saved progress

- No question IDs, chunk contents or option orders change. content-dist is unchanged.
- No migration is needed. Saved full-paper answers are rescored the same way unless an item gets `acceptSets`.
- When an author adds `acceptSets`, the required `resetProgress` makes clients drop that item's spaced review and mistakes, as with any key change.

## Not done / for the tester

- No real item has `acceptSets`. The browser test adds one in flight (the `ac` field on a real item's chunk row) for both practice and a full paper.
- **Things to look at:**
  - the feedback after picking a non-primary accepted pair (correct, +2, both marked correct);
  - the review note in practice and paper results, in mr and en, at 360 px;
  - that items without `acceptSets` look exactly as before.
- **Existing behaviour I noticed but didn't touch:**
  - `mcq-multi` choice buttons are lettered A-D even on MSCE papers whose single-answer items are numbered 1-4 (`multiLike` uses `letter`, not `lab`).
  - The review tags "correct answer" / "your answer" in `detailOption` are English literals, so in Marathi one sees "बरोबर उत्तर · your answer".
