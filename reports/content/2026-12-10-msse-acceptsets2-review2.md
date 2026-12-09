# Review round 2: acceptSets for msse-intel:sgt2yjdm38, msse-en:k7wqddgubq and msse-intel:zo6u4p27s8

- Date: 2026-12-10. Reviewer: xp-quality-reviewer. Worktree `.claude/worktrees/acceptsets`, branch `msse-acceptsets-content` at f495436b (same as the pushed branch). `origin/production` is 715d4878, already merged in.
- Read: `CLAUDE.md`, `content/PIPELINE.md` (feedback loop), `content/PYQ.md` (MSCE old format, `key_disputed`), the three items and their production versions, the `_pyq-keys/msce-pss-2021-p2*` rows, my round-1 review, author rounds 3 and 4, the zo6u blind solve and solver line, and `core/pyq.js` (`planFor`, `inPractice`, `otherMedium`).
- I edited nothing in `content/` and changed no status. I committed nothing. Scratch files are in `%TEMP%\acceptsets-review2\` (`show.js`, `fields.js`, `e2e.js`, `rules-zo6u.js`, `history.js`, the two feedback inputs).

## Verdict: PASS (3 of 3 promotable)

| Item | Result | Round-1 / solver finding | Now |
| --- | --- | --- | --- |
| `msse-intel:sgt2yjdm38` | **pass** | "2 + 6 + 18 = 26 = R" notation (blocking) | Fixed in `key_dispute`, en and mr. No "= 26 = R" is left in any field. |
| `msse-en:k7wqddgubq` | **pass** | Hard/4 played medium (blocking) | Now medium / medium / 2, with the reason recorded in `notes`. |
| `msse-intel:zo6u4p27s8` | **pass** | New this round. Solver: key AGREE, level hard/4 too high, rule (b) wording | acceptSets are right and `key_disputed` is justified. Relabelled medium/2 and the wording is fixed. |

**May be promoted now:** `msse-intel:sgt2yjdm38`, `msse-en:k7wqddgubq`, `msse-intel:zo6u4p27s8`.
- Path: draft → auto-checked → solved-agree → reviewed, then the owner approves.
- `key_disputed` stays on all three. `content.mr.tr.status` stays draft.
- The promotion note for sgt2yjdm38 should cite rounds 2 and 3 (65b785cb, 53a3e0fa). The note for zo6u4p27s8 should cite 53a3e0fa, 4d3103f4 and f495436b.

**Bookkeeping before the promotion run (coordinator, not content).** In `reports/content/feedback/msse-pyq-old-2023.jsonl`, lines 214 (**major**), 215, 218, 219 and 220 still read `status: open`. The author closed them by appending fixed copies (216, 217, 224 to 226), so the originals were never updated. A status count of the file therefore still shows an open major line. Close the originals in place (feedback line 228). This does not change any item.

**Error rate (this round, n = 3):**
- Key errors: 0/3, 95% Wilson interval 0% to 56.2%.
- Items with a blocking defect: 0/3, interval 0% to 56.2%.
- Two minor Marathi typography points are routed to the proofread (section 3). Neither affects meaning or scoring.

## 1. Keys and acceptSets

| Item | Stored | MSCE (key files `printed` / `rows`) | Scoring sets (probe) |
| --- | --- | --- | --- |
| sgt2yjdm38 (2023 P2 Q44) | `correct [0,1]`, `acceptSets [[0,3],[1,3]]` | `1&2\|1&4\|2&4`, row `1&2`, both media (fact-checker saw both PDFs in round 1) | 1&2, 1&4, 2&4 = +2. Every other subset = 0. |
| k7wqddgubq (2023 P1 Q10, English medium) | `correct [0,1]` plus the other five pairs | all six pairs, row `1&2` | All six pairs = +2. Every other subset = 0. |
| zo6u4p27s8 (2021 P2 Q38) | `correct [1,2]`, `acceptSets [[1,3],[2,3]]` | `printed["38"] = "2&3\|2&4\|3&4"` in both `msce-pss-2021-p2-marathi-medium.json` and `-english-medium.json`. Row `2&3`, and the shared `msce-pss-2021-p2.json` row is also `2&3`. | 2&3, 2&4, 3&4 = +2. Every other subset = 0. |

- **sgt2yjdm38 and k7wqddgubq:** the keys have not changed since round 1, and my round-1 keyless solves still hold.
- **zo6u4p27s8, my keyless solve.** I stripped key, explanation, hint, notes, note, `key_dispute` and revisions. `rules-zo6u.js` then fitted p·X + q·Y + c to 69 → 123, with p and q from −3 to 3 and |c| ≤ 60. The features were n, the digits, their sum, product, squares and difference, and the reversed number. I evaluated each rule at 48. Fits per option:
  - **102:** 13 fits, simplest n + 54.
  - **80:** 9 fits, simplest n + a·b (69 + 6·9; 48 + 4·8).
  - **84:** 7 fits, simplest 2n − (a + b) (138 − 15; 96 − 12), the same as n + 9a.
  - **112:** 5 fits, none with two terms.
  - **Digit roots:** 69 and 123 are both 6; 48, 102 and 84 are all 3; 80 is 8 and 112 is 4.
  - **My pick:** any two of 102, 80 and 84, which is exactly MSCE's set.
  - This agrees with the solver and the author (same fit counts: 13 / 9 / 7 / 5).
- **Option order.** `fixedOrder: true` on all three. In the probe, `shuffleItem` kept the en and mr option order for each item. The solver checked zo6u's order against the English booklet (set A, p. 7: 112, 102, 80, 84).

## 2. Out of practice, and kept in full papers (probe `e2e.js`)

Each item went through the worktree's own `S.shuffleItem` → `B.questionRow` → a loader-shaped question → `QTYPES.result` and `SCORING.marks` (pack scheme `msse-pss-two-correct`) → `PYQ.inPractice`. The probe used each item's real level and toughness, and ran in en and mr.

| Item | Row | `inPractice` | Control: `inPractice` with `key_disputed` removed |
| --- | --- | --- | --- |
| sgt2yjdm38 | `c [0,1]`, `ac [[0,3],[1,3]]`, `kd 1`, `dn` set | false (en, mr) | true |
| k7wqddgubq | `c [0,1]`, `ac` the five other pairs, `kd 1`, `s english-medium` | false | false (see note) |
| zo6u4p27s8 | `c [1,2]`, `ac [[1,3],[2,3]]`, `kd 1`, no shift | false (en, mr) | true |

- **The control column** shows that `key_disputed` is what keeps sgt2 and zo6u out of practice. For k7wq, the probe set no medium variant, so `otherMedium` also excluded it. For an English-medium student, `key_disputed` is the only thing that keeps it out.
- **Full papers keep all three.** `planFor` (core/pyq.js line 162) filters by exam, year, paper and shift only. zo6u has no shift, so it is in both media's 2021 Paper 2.
- **Review note.** The accepted-pairs note renders in en ("MSCE accepted any of these answers: 102 and 80; 102 and 84; 80 and 84.") and in mr ("परीक्षा परिषदेने … 102 आणि 80; 102 आणि 84; 80 आणि 84.").
- **Tests:**
  - `tests/accept-sets-test.js`: 37/37.
  - `tests/pyq-test.js`: 39/39 (disputed keys out of practice; runner and mock pools use `inPractice`; full papers in printed order).
  - `tests/pyq-key-multi-test.js`: 4/4.
- **Validator:**
  - `node tools/validate-content.js msse-intel --strict --base origin/production`: 1224 items (1171 approved, 2 draft, 31 flagged, 20 retired), **0 errors**, 1 warning.
    - The warning is `pyq-accept` on `pruaz9g6bl` (2018 Q36, "2&4|1&3"). It is outside this batch and is the last MSCE item that needs the same treatment.
    - The zo6u warning is gone.
  - `msse-en`: 1179 items (1 draft), **0 errors, 0 warnings**.
  - `--strict --sweep` gives the same results on both banks.
  - There is no generator, so `--check` does not apply.

## 3. Text: explanations, dispute notes and hints

### sgt2yjdm38 (round-3 text)

- **Every equation chain checked link by link:**
  - 4 + 8 + 2 = 14 = N; 2 + 6 + 2 = 10 = J.
  - 4 + 8 + 14 = 26; 26 − (2 + 6) = 18 = R.
  - From Z: 27 − 14 = 13 = 4 + 8 + 1, and 27 − 18 = 9 = 2 + 6 + 1.
  - I: 4 + 8 + 2 = 14; 2 + 6 + 1 = 9 = I.
  - Each link is the same quantity, and every letter is equated only with its own position. The round-1 defect is gone.
- `key_dispute`, en and mr agree. The mr wording uses the stem's own phrase "प्रश्नचिन्हाच्या जागी येणारे अक्षर", which is better than my "हरवलेले अक्षर". The optional points are done: the R count from Z, "ग्राह्य धरले आहेत" and "D चे निम्मे". The import-era notes sentence has been dropped.
- **Minor, not blocking (line 227):** round 3 left no space in "…ग्राह्य धरले आहेत.दोन स्वाभाविक…". It goes to the proofread pass.
- **Hint:** unchanged. Pass.

### k7wqddgubq
- The text has not changed since round 1 (pass). The only change is the label (section 4).

### zo6u4p27s8
- **Arithmetic** in `key_dispute`, en and mr is correct: 69 + 54 = 123; 48 + 32 = 80; 48 + 54 = 102; 138 − 15 = 123; 96 − 12 = 84; 2n − (a + b) = 19a + b = n + 9a; 48 + 36 = 84.
- "112 fits none of these rules" is scoped to the three rules given, so it is true. The solver's contrived 112 fit (n + 2b(b − a): 69 + 54, 48 + 64) confirms that the wording should not claim more.
- **Old error removed.** The old "84 reverses the digits of 48" reason was wrong, because 69 reversed is not 123. It is gone from every shipped field and is recorded in the rev 4 note.
- **Solver wording points:** "Add the same difference, 54" and "Three simple rules" are in, and mr "तोच फरक (54)" and "अंकाच्या 9 पट" are in.
- **Minor, not blocking (2021 line 321):** "दशक स्थानच्या" should be "दशक स्थानाच्या". It goes to the proofread pass.
- **Hint** ("Look for a rule that turns 69 into 123, then apply it to 48."; mr matches). Hint-plus-options test: it names a method, shares no word or number with any option, and settles no pair. Pass.
- **Whys:** none of the three items has per-option whys.

## 4. Level (no-easy rule)

- **k7wqddgubq, medium / 2:** as I ruled in round 1. Pass.
- **zo6u4p27s8, medium / 2:** pass.
  - Scoring needs two linked steps: spot the +54 (102), then see that 54 = 6 × 9 (80), and reject 112.
  - That is two steps, not one, so it does not play easy. With every pair from {102, 80, 84} scoring, the 84 rule is never needed, so hard/4 was too high (the solver was right).
  - Not 1: toughness 1 is also the floor marker.
- **Consistency check, sgt2yjdm38 stays hard / 4.** I asked whether sgt2 should follow zo6u down, because the scoring structure is the same: three of four accepted, one losing option. It should not.
  - In zo6u, the second rule falls out of the first (the difference 54 is the digit product).
  - In sgt2, the second rule (positions add to 26, or count from Z) has nothing to do with the first (D + H + 2), and it is the less familiar trick.
  - My round-1 pass at hard/4 stands, and nothing in the item changed.

## 5. No-solve cues

These are past-paper items, so MSCE's layout is exempt in full papers, where the marking is reproduced exactly. For the record, these are the practice-relevant rates for zo6u (round 1 covers the other two):

| Rule | zo6u4p27s8 |
| --- | --- |
| Random pair scores | 3/6 = 50% vs 17% exact-pair baseline (+33 points: fault) |
| Position never keyed | Option 1 (112) is never in an accepted pair |
| Odd one out / absurd magnitude | "Drop the largest" (112) gives the accepted set 100% of the time |
| Near-twins | Closest pair 80 / 84: both accepted, so no pair is decided |
| Factor pairs | 84 × 4/3 = 112 (a distractor and a key option); no key cue |
| Stem-readable / hint giveaway | No |

All three items would leak in practice, which confirms that `key_disputed` (and so exclusion from practice) is required on each.

## 6. Revision and review history (`history.js`, branch against `origin/production`)

| Item | rev | status | revisions | review.log | Changed fields |
| --- | --- | --- | --- | --- | --- |
| sgt2yjdm38 | 2 → 3 | approved → draft | production prefix + 1 | prefix + 2 (approved → flagged, flagged → draft) | key.acceptSets, key_dispute, en/mr explanation, tr.rev, sources, notes, logs |
| k7wqddgubq | 2 → 3 | approved → draft | prefix + 1 | prefix + 2 | as above plus level, difficulty; no mr |
| zo6u4p27s8 | 3 → 4 | flagged → draft | prefix + 1 (rev 4, `resetProgress: true`) | prefix + 1 (flagged → draft) | key.acceptSets, key_dispute, en/mr explanation, tr.rev 4, level, difficulty, sources (English key PDF), notes |

- None of the three changed its stem, options, hint, `key.correct` or `fixedOrder`. Each content file differs from production by one line; the fourth changed file is 2022 `72pcyavnwk`, which is already approved.
- The label and wording changes after a rev are recorded in `notes`, with no rev and no log line. That is right for draft items, and the validator agrees.

## 7. Is a fact-check needed for zo6u4p27s8?

**No separate round is needed.**
- The item's factual claims are attribution only: MSCE's final-key row 38 and the booklet's option order. The solver read both from the English-medium PDFs. Everything else is arithmetic, which I re-ran.
- **Residual gap:** nobody looked at the **Marathi-medium** final-key PDF row 38 in this pipeline. It comes only through the import's key file, which agrees with the English one. The item has no shift, so a Marathi-medium difference would mis-score Marathi-medium students.
- That gap is cheap to close, so I put zo6u in the owner spot check below, with that row as its first check.

## 8. Feedback convention: in-place close versus appended copy

**Editing in place does not break the convention; it is the convention.**
- PIPELINE.md says: "The fixing role sets `"status": "fixed"` and adds `"fixedIn": "<rev or commit>"` and a note. It never deletes lines."
- In round 4, the author set the two zo6u solver lines (2021 file) to fixed. I word-diffed 4d3103f4 → f495436b: `issue`, `fix` and every other original field are byte-identical. Only `status` changed, and `fixedIn`, `fixedAt` and `note` were added.
- **The deviation is the other practice.** In the 2023 file (and the 2022 precedent it cites), the author appended a fixed copy and left the original open. That is why lines 214 (major), 215 and 218 to 220 still read open, and why 211 to 213 duplicate 208 to 210.
- Feedback line 228 asks the coordinator to close those originals in place, and asks that future closes be done in place.
- **Small point (line 321):** `fixedIn` should name the commit now that it exists (f495436b for round 4; 53a3e0fa for round 3), not "uncommitted".

## 9. Feedback routed

| File : line | To | Item | Severity | Rule |
| --- | --- | --- | --- | --- |
| `msse-pyq-old-2023.jsonl:227` | author | sgt2yjdm38 | minor (not blocking) | typography-mr: space after "आहेत." |
| `msse-pyq-old-2023.jsonl:228` | author (coordinator, bookkeeping) | sgt2yjdm38, k7wqddgubq lines | minor | feedback-bookkeeping: close 214, 215, 218 to 220 (and 211 to 213) in place |
| `msse-pyq-old-2021.jsonl:321` | author | zo6u4p27s8 | minor (not blocking) | typography-mr: "स्थानाच्या"; fixedIn to f495436b |

- **No new solver line.** The zo6u solve was sound, and its proposed wording has clean equation chains (the round-1 lesson). Its report said no open solver lines existed, but 2023 line 221 (my round-1 checklist line) is still open and addressed to the solver. The solver should acknowledge it and close it in place.
- Lines 222 (PYQ.md `key_disputed` definition) and 223 (the "Disputed key." heading, to developer) stay open. zo6u is now a fourth MSCE item (with 72pcyavnwk, sgt2 and k7wq) whose dispute is "defective question", not "wrong key". That makes the doc change in line 222 more pressing, but it does not block these items.

## 10. Owner spot-check sample (2%, fixed seed 20261210, mulberry32, `sample.js`)

- **Pre-drawn in round 1:** pool of the two round-1 items, n = max(1, ceil(2% × 2)) = 1 → **`msse-intel:sgt2yjdm38`**. I kept it as drawn. Redrawing over a larger pool after the fact would defeat the fixed seed. (Re-running over all three would have drawn zo6u.)
- **New this round:** pool {zo6u4p27s8}, n = 1 → **`msse-intel:zo6u4p27s8`**.
- **Sample: msse-intel:sgt2yjdm38, msse-intel:zo6u4p27s8** (2 of 3 passed items).
- Owner checks:
  - **sgt2yjdm38:**
    - (a) MSCE final key, 2023 Paper 2, row 44, set A reads "1&2 / 1&4 / 2&4".
    - (b) The full-paper review's `key_dispute` and explanation read correctly, including "the missing letter is 26 − (2 + 6) = 18 = R".
    - (c) You are content that it stays out of practice.
  - **zo6u4p27s8:**
    - (a) The **Marathi-medium** final key (`…/Final_Answer_Key/Feb_2021/PSS_8th/Marathi/8_MARATHI_2.pdf`), row 38, set A, reads "2&3 / 2&4 / 3&4".
    - (b) The review shows the three rules and "MSCE accepted any of these answers: 102 and 80; 102 and 84; 80 and 84".
    - (c) Medium / 2 suits it.

## Scorecards

`reports/content/2026-12-10-msse-acceptsets2-review2.scorecards.jsonl`: 3 lines, all **pass**.
