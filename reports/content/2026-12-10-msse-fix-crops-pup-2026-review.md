# msse-fix-crops-pup-2026 review (msse-en, 2026 PUP P1 Q1, Q17, Q18; P2 Q1, Q6, Q10, Q19, Q23)

- **Reviewer:** xp-quality-reviewer (strict exam setter), 2026-12-10
- **Tree:** `.claude/worktrees/crops-pup`, branch `msse-fix-crops-pup-2026` @ 7706460d (base afcb2990)
- **Inputs read:** author report (rounds 1 and 2), solve report, feedback file rows 1-16, last cycle's precedent `2026-12-10-msse-fix-crops-2026-review.md`, `content/PYQ.md`, `content/SCHEMA.md`, `content/PIPELINE.md`, `packs/msse-4/pack.json` (practice.pyq), `core/qtypes.js`, `core/scoring.js`, `core/pyq.js`, `tools/build-content.js`, `content/_pyq-keys/msce-pup-2026-p1-english-medium.json` and `-p2-marathi-medium.json`.
- **Tooling limit (read this first):** Bash was refused in this session (don't-ask mode), so I could not run `node --version`, `validate-content.js --strict --sweep`, `git diff`/`git show`, or any pixel script. Every check below was done by reading files and opening images. The old images were viewed from the built copies in `content-dist/msse-en/img/` (hash-named, pre-crop). The base-row comparison used the main checkout's `content/msse-en/pup-pyq-2026.jsonl` **read only** (Grep), which still holds the approved pre-batch rows.

## Result

**FAIL (round 1).** One item is held for a hint giveaway that was already live; the other seven may be promoted.

- **May be promoted now (7):** msse-en:9p8jwqznbo, msse-en:3dsv8t5yf2, msse-en:7ojhoegiic, msse-en:mjuab43a4e, msse-en:nxft4gp7dt, msse-en:v31gebe8qc, msse-en:nqyyoqmgue. **Condition:** the operator runs `node tools/validate-content.js msse-en --strict --sweep` and `--base afcb2990` in the worktree first, and both give 0 errors (I could not run them).
- **Held (1):** msse-en:15pgejdyss (P2 Q19). The hint gives away the figure reading. The fix is a one-field hint edit in this branch, then a change audit.
- **Spot-check sample for the owner** (2% of 7 passed items, rounded up to 1; fixed seed 20261210; 20261210 mod 7 = 4; index 4 of the sorted passed ids): **msse-en:nqyyoqmgue** (P2 Q23, the masked crop).
- **Error rates:**
  - Key errors: 0 of 8 (95% Wilson interval 0-32%).
  - Crop errors: 0 of 8 (0-32%).
  - Item fail rate: 1 of 8 = 12.5% (2.2-47.1%). The one failure is a hint that was already live, not something this batch introduced.
- **Release step:** content-dist has not been rebuilt, so `node tools/build-content.js` must run.

## Scope and records

Each of the 8 rows was compared with the main checkout's approved row.

| Item | Line | rev | key | optionMarks | level / toughness | revisions (this batch) | log tail |
|---|---|---|---|---|---|---|---|
| 9p8jwqznbo P1 Q1 | 5 | 1 → 2 | [0] = [0] | none | medium-hard / 3 unchanged | 1 entry (rev 2) | approved → flagged (examstdy-operator) → draft (xp-content-author) |
| 3dsv8t5yf2 P1 Q17 | 21 | 2 → 3 | [0] = [0] | [2,2,0,0] unchanged | medium-hard / 3 unchanged | 1 entry (rev 3, round-2 sentence appended) | same |
| 7ojhoegiic P1 Q18 | 22 | 1 → 2 | [3] = [3] | none | medium-hard / 3 unchanged | 1 entry (rev 2) | same |
| mjuab43a4e P2 Q1 | 32 | 2 → 3 | [2] = [2] | none | medium / 1 unchanged | 1 entry (rev 3) | same |
| nxft4gp7dt P2 Q6 | 37 | 2 → 3 | [0] = [0] | none | medium-hard / 3 unchanged | 1 entry (rev 3) | same |
| v31gebe8qc P2 Q10 | 41 | 3 → 4 | [1] = [1] | none | medium / 1 unchanged | 1 entry (rev 4) | same |
| 15pgejdyss P2 Q19 | 50 | 1 → 2 | [0] = [0] | none | medium-hard / 3 unchanged | 1 entry (rev 2, round-2 sentence appended) | same |
| nqyyoqmgue P2 Q23 | 54 | 2 → 3 | [3] = [3] | none | medium-hard / 3 unchanged | 1 entry (rev 3, round-2 sentence appended) | same |

- **Rev and log:** rev was bumped exactly once per item. Round 2 was folded into the same revisions entry with no second bump, as the precedent asks. `resetProgress` is not set, which is correct because no option or key changed. Every status is `draft`.
- **Keys against `_pyq-keys`:**
  - P1 English medium: Q1 "1", Q17 "1OR2", Q18 "4".
  - P2 Marathi medium: Q1 "3", Q6 "1", Q10 "2", Q19 "1", Q23 "4".
  - All match the stored keys and optionMarks.
- **Unverified:** that `_pyq-keys` is untouched, and that no other row changed. Without git I could only confirm that the content is consistent, so the operator's `--base` run covers this.

## Crops (old built copy against new, both opened)

| Item | Old | New | Verdict |
|---|---|---|---|
| P1 Q1 | "01.", 3-line stem, cross-stitch border at left, 4 boxes | The 4 boxes with (1)-(4) labels; every mark present; no stem, number or border | OK. The picture options are kept, as required |
| P1 Q17 | "17.", stem, text options, top edge of next box | Over, bracket, 4 arrows, Overlook/Overcook/Overall, "?" box | OK |
| P1 Q18 | "18.", stem, options H/O/I/A, right border | All 14 cells: B _ N _ N _ column; C _ T, G R _ P E, H _ T | OK |
| P2 Q1 | "01.", stem, options, left border | Always circle, 4 arrows, 3 filled boxes, "?" box | OK |
| P2 Q6 | "06.", stem, slogans, right border | Whole logo with the grey photo ground, "भारत 2023 INDIA" | OK (the edge grey is the photo's ground, not ink) |
| P2 Q10 | "10.", stem, options, left border | Whole bubble with its tail and both lines | OK |
| P2 Q19 | "19.", both stem lines, options, left border | Whole clock (12 numerals, ticks, both hands with arrowheads) and the whole N sign | OK |
| P2 Q23 | "23.", stem with 'Sift', right border, 4 pictures | 4 pictures with (1)-(4) labels; no 'Sift' | OK, see the mask check |

**P2 Q23 mask check:**
- In the old image, 'Sift' sits at the left text column (about x 220-285), above the (1) label. Picture (1)'s ink starts at about x 315.
- In the new crop, the whitened rectangle maps to the top-left corner (new cols 0-89, rows 0-20). Picture (1) begins at about new x 105, and its top (the hand and the board corner) is the same as in the old image. Picture (2)'s arm, fingers and down-arrow are whole.
- No picture ink was taken. The solver's independent comparison agrees.

**Answer cues in the images:** none. The number, stem and text options are gone, and nothing marks an option.

## Keys (re-solved from the stem, options and figure only)

| Item | Working | Mine | Stored | |
|---|---|---|---|---|
| P1 Q1 | John said, “I will meet you at the park.” The marks in order are comma, open quotes, full stop, close quotes | 1 | [0] | agree; unique |
| P1 Q17 | Over+took and over+book are both words; Over is the root; None fails | 1 or 2 | [0] + optionMarks [2,2,0,0] | agree (exact accepted set) |
| P1 Q18 | A gives CAT, GRAPE, HAT, BANANA. O gives COT, GROPE, HOT but fails the column (BONONO). I fails on CIT and the column. H fails on CHT | 4 | [3] | agree; unique |
| P2 Q1 | "Always disobey parents" is the misfit | 3 | [2] | agree |
| P2 Q6 | G20 India 2023 logo; theme One Earth, One Family, One Future | 1 | [0] | agree |
| P2 Q10 | Praise of neat handwriting means Excellent | 2 | [1] | agree |
| P2 Q19 | N arrow up, so 12 is north. The minute hand at 10 is 300°, nearest NW (15° away; W is 30°, NE and SW far) | 1 | [0] | agree; best of four |
| P2 Q23 | Sift means to shake through a sieve; (4) is a sieve with motion lines | 4 | [3] | agree |

## Q17 ruling (3dsv8t5yf2): keep `correct:[0]` + `optionMarks [2,2,0,0]` with no key_disputed. Accepted, with one doc note.

1. **Scoring treats Overbook as right everywhere (code read).**
   - **Data path:** `tools/build-content.js:181` ships `py.om` from `provenance.pyq.optionMarks`, and `core/loader.js:190` decodes it to `q._pyq.optionMarks`.
   - **Practice:** mcq-single `score()` and `scoreSaved()` call `isAccepted()` (`core/qtypes.js:560-561`). `accepted()` (`:382-388`) returns the key plus every option at the top mark, so it returns [0, 1]. Option highlighting (`:573`), the review's correct-answer tags (`:590`) and `rightAnswer` ("Overtook / Overbook", `:585`) agree with it.
   - **Full papers:** `PYQ.schemeFor` (`core/pyq.js:352`) passes optionMarks through, with correct = 2 and wrong = 0. `SCORING.marks` (`core/scoring.js:281-284`) gives index 1 two marks, of kind "correct".
   - **Is the item in practice?** Yes. msse-4 has `pyq.exams[PUP].reserveRecentYears: 0` and the item has toughness 3, so it is above the floor. Overbook is right in practice as well as in papers, which makes the explanation's new "either is marked right here" true.
   - **Tests:** `tests/practice-option-marks-test.js` exists for this path. I did not run it (no shell).
2. **House precedent agrees.** In msse-intel `pup-pyq-2025.jsonl`:
   - Line 49 (xexupk0sg8, P2 **Q70**, "2 OR 4", [0,2,0,2]) and line 60 (u6nidhf33z, P2 **Q61**, "2 OR 3", [0,2,2,0]) carry optionMarks with no key_disputed.
   - Line 17 (three options accepted) carries key_disputed.
   - Lines 29, 43 and 54 carry key_disputed because they have a second defensible answer that MSCE did **not** accept.
   - Q17 itself was owner-approved in exactly this state on 2026-12-07, and this batch did not change it.
3. **Doc conflict (minor, for the owner and not blocking).** Read literally, both `SCHEMA.md` line 84 ("more answers fit than the question asks for") and `PYQ.md` line 26 ("another option is as defensible as the keyed one … even when the key's own answer is also right") would put Q17, and 2025 Q61 and Q70, under key_disputed, which takes them out of practice. Code and precedent say otherwise.
   - Recommendation: add one sentence to PYQ.md saying that a two-way official accept where both answers are sound uses optionMarks only and stays in practice, while three or more uses key_disputed.
   - If the owner rules the other way, all three items change together. This is filed to the operator.
4. **Solver's "high, ambiguous" finding:** closed as not a fault. The solver read only `key.correct`. A checklist row goes to the solver (below).

## Text, alts and hints

- **Changed explanations:**
  - **Q23:** "chopped vegetables being tipped into a pan, a pinch of something being sprinkled over a pan, and a steaming bowl of food with a spoon in it." Each part matches its picture, and the line is consistent with key (4). It names no extra cue. **Pass.**
  - **Q17:** consistent with optionMarks and with what the code does. **Pass.**
- **Q19 alt (rewritten):** I checked it against the crop. Minute hand with arrowhead to 10: yes. Short thick hour hand with arrowhead towards 6: yes. A cross of four lines with a circled N at the meet and an arrowhead on the upward line: yes. It has no direction word, so it does not leak. **Pass.**
- **Q23 alt (rewritten):** (4) is "two hands holding the rim of a round, shallow utensil with a speckled surface, and short curved lines beside it". It does not name sieve, sift or shake. (2) no longer says "stirring". Every part is true to the picture. **Pass.**
- **Unchanged alts:**
  - Q1, Q17, P2 Q1, Q6, Q10: true and leak-free.
  - Q18: true and leak-free, with one minor gap that does not block. The alt lists the across rows and the column separately but does not say that the across blanks are the column's 2nd, 4th and 6th cells. Because one letter fills every blank, this does not change the task.
- **Hint-plus-options test:**
  - **P2 Q19 15pgejdyss: FAIL, hint giveaway (major).** "Put N at 12 on the clock and find where 10 is." Combined with the stem ("the arrow of the minute hand"), this hint tells the student both facts the figure is there to supply: north is at 12, and the minute hand is at 10. Anyone who knows a clock face then gets North West from the options without looking at the figure. The hint was already live (main checkout line 50), but the item is open at draft now, and promoting it would re-approve the giveaway, as with 37an265nb4 and hxemkmbxf5 last cycle. Suggested fix, method only: "Line up the directions on the N sign with the clock face, then see which way the minute hand points from the centre."
  - **P1 Q17 3dsv8t5yf2: flag (minor, not blocking).** The hint "Join ‘over’ to the front of each option and see if it makes a real word" does not fit the options. They already begin with "Over", so joining gives "Overovertook". Suggest: "Check which options are real words made by adding a word after ‘over’." It is not a giveaway.
  - **Records (minor, not blocking):** Q17's rev-3 revisions note and the author's feedback row 13 cite "pup-pyq-2025 Q49 and Q60". Those are **line** numbers; the questions are P2 Q70 and Q61. Fix the wording in place if the row is touched again.
  - All other hints are method-only and pass.

## Level (no-easy rule)

- **None labelled easy.**
- **P2 Q1 and P2 Q10:** medium, playing easy (three options plainly misfit). Both already carry toughness 1, and `practice.pyq.floor: true` keeps them out of practice (`core/pyq.js belowFloor`). This is the documented MSCE-easy treatment, the same as 37an265nb4, so it is consistent. **Pass.**
- **Medium-hard items that play nearer medium (notes only, not faults under the rule):**
  - P1 Q18: the GRAPE row decides it.
  - P1 Q17: with two of the four options accepted, knowing either word is enough.
  - P2 Q6: the globe in the logo matches "One Earth" in option 1, so a student can pick it without knowing the G20 theme.
  - P1 Q1: plays at medium.
  - All are PYQs printed verbatim, with levels set in the 2026-12-07 audit. If the author wants to, they can review toughness 3 → 2 for Q17 and Q6.

## No-solve cues (8 items; no generator, so no seed sweep applies)

| Rule | Applicable | Hits on key | Note |
|---|---|---|---|
| Key position | 8 | indices 0:3, 1:1 (+Q17 alt), 2:1, 3:2 | printed order (fixedOrder); n too small to judge |
| Unique longest option | 3 (Q6, Q10, P2 Q1) | 2 of 3 | Q6 and Q10 keys are the longest; P2 Q1's key is the shortest |
| Semantic odd-one-out | 3 (Q6, Q10, P2 Q1) | 3 of 3 | Q10 and P2 Q1 are out of practice (toughness 1); Q6, see level note |
| Per-part consensus / medoid | 2 (Q1, Q19) | 2 of 2 | Q1 position-wise majority (, “ . ”) = key; Q19 North+West = key |
| Near-twin pair holding key | 2 (Q17, Q19) | Q17: the twin pair is the accepted set; Q19: no unique closest pair | |
| Figure/stem-to-option word overlap | 8 | Q6 (globe → "Earth") | |
| Hint-to-key overlap | 8 | Q19 (hint gives "10" and "N at 12") | **fault**, see above |
| Doubles / factor pairs, midpoints, precision, bounds, magnitudes | 0 | — | no numeric options |
| Statement / match-list rules | 0 | — | no such qtypes |

- Each heuristic beats a 25% guess on these few items, but n ≤ 3 per rule and the options are MSCE's printed text, which owner policy (2026-11-21) reproduces unchanged. So the cues are recorded as information, not faults. The exception is the Q19 hint, which is ours and is a fault.
- **Generator `--check` / `--sweep`:** not applicable, because every item has `generator: null`. The `--strict` run is still needed for the per-item cue codes.

## Scorecard

| id | verdict | reason |
|---|---|---|
| msse-en:9p8jwqznbo | pass | crop holds all 4 option boxes with labels, no stem or border; key 1 verified; alt true, lists boxes alike |
| msse-en:3dsv8t5yf2 | flag | crop OK; key set {1,2} verified and scored right in practice and papers (qtypes accepted(), scoring.marks); key_disputed not needed under precedent; minor: hint wording misfits the options; revisions note cites line numbers as Q numbers |
| msse-en:7ojhoegiic | pass | crop holds all 14 cells; key A verified unique; alt leak-free (minor: crossing positions not stated) |
| msse-en:mjuab43a4e | pass | crop OK; key verified; MSCE-easy, toughness 1 keeps it out of practice |
| msse-en:nxft4gp7dt | pass | crop holds whole logo; key verified; alt avoids the theme; level note (globe → "Earth") |
| msse-en:v31gebe8qc | pass | crop holds bubble and tail; key verified; toughness 1 floor |
| msse-en:15pgejdyss | fail | crop OK and alt fixed and true, but the live hint "Put N at 12 … find where 10 is" hands over both figure readings: answerable from hint and options alone |
| msse-en:nqyyoqmgue | pass | crop holds 4 pictures and labels; 'Sift' mask took no picture ink; alt leak fixed; explanation now matches the pictures |

## Feedback filed (appended to `reports/content/feedback/msse-en-fix-crops-pup-2026.jsonl`)

- **To author:**
  - 15pgejdyss hint giveaway (major, open).
  - 3dsv8t5yf2 hint wording and revisions-note line/Q mix-up (minor, open).
  - 7ojhoegiic alt crossing positions (minor, open, optional).
  - Level notes on 3dsv8t5yf2 and nxft4gp7dt (minor, open, optional).
- **To solver:**
  - It called the Q19 hint a "note" when it is a giveaway (major checklist miss).
  - It called Q17 ambiguous from `key.correct` alone. The checklist should read `provenance.pyq.optionMarks` and `key.acceptSets` and the `_pyq-keys` printed map first.
  - It reported "no doubles or near-twin" but missed the consensus/medoid cue on Q1 and Q19.
- **To operator:** the PYQ.md/SCHEMA.md key_disputed wording against two-way optionMarks precedent (minor, owner to settle).

## For round 2

Edit only the hint of 15pgejdyss (and, optionally, the Q17 hint and its revisions note) in this branch. Fold the change into the batch's existing revisions entry, with no rev bump and no resetProgress. Then send it back for a change audit of those rows plus the validator run.
