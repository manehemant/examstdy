# msse-intel alt-text batch 4: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/alt4`, `msse-fix-alt-batch4` @ a614d942 (working tree clean before this report). Compared with `origin/msse-fix-alt-batch3` (9766a990) through the flag commit 00a5e607, author round 1 (3577afc0), the solve (6d07b603) and author round 2 (a614d942).
- **Inputs:**
  - the author report `2026-12-10-msse-fix-alt-batch4-author.md` (rounds 1 and 2);
  - the blind solve `2026-12-10-msse-fix-alt-batch4-solve.md`;
  - the feedback file `reports/content/feedback/msse-intel-fix-alt-batch4.jsonl` (lines 1 to 7);
  - my batch 3 review, for the standard;
  - the ten PNGs in `content/msse-intel/img/`.
- **Scope (10 items):**
  - `pss-pyq-2022.jsonl`: 4jhugb2nbl (Q31), vc4u07rjyz (Q42), 2jxkn65fuz (Q60).
  - `pss-pyq-2023.jsonl`: sd9zvawss4 (Q39), xoccvcwln8 (Q48).
  - `pup-pyq-2023.jsonl`: mxlfcyz4n1 (Q28), z6dr8tm66e (Q73), 4tujldtlex (Q75).
  - `pss-pyq-2024.jsonl`: 7qi9lzaurs (Q40), vdn8w7dh0p (Q41).
- **What I did not do:** change anything in `content/`, change a status, or commit.
- **Scratch files:** `%TEMP%\alt4rev\`: `diff.js`, `show.js`, `revext.js`, `cue.js`, `words.js`, `crop.py` and the crops.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation (EN/MR) | Level | Verdict |
|---|---|---|---|---|---|
| 4jhugb2nbl (2022 PSS Q31) | (3) agree | true | round 2 sentence true | hard t4 (unchanged) | **PASS** |
| vc4u07rjyz (2022 PSS Q42) | (4) agree | true | unchanged, correct | medium t2 (unchanged) | **PASS** |
| 2jxkn65fuz (2022 PSS Q60) | (1) agree | true | corrected (two rounds), true | medium t2 → medium-hard t3 | **PASS** (report note) |
| sd9zvawss4 (2023 PSS Q39) | (1) agree | true | corrected, true | medium-hard t3 → medium t2 | **PASS** |
| xoccvcwln8 (2023 PSS Q48) | (3) agree | true | corrected, true | hard t4 → medium-hard t3 | **PASS** |
| mxlfcyz4n1 (2023 PUP Q28) | (1) MSCE; (3) also defensible | true; keeps the print's ambiguity | unchanged, states both readings | hard t4 (unchanged) | **PASS** (key_disputed; full papers only) |
| z6dr8tm66e (2023 PUP Q73) | (2) agree | true | unchanged, correct | medium t2 (unchanged) | **PASS** |
| 4tujldtlex (2023 PUP Q75) | (1) agree | true | corrected, true | medium t2 (net unchanged; raised in r1, restored in r2) | **PASS** |
| 7qi9lzaurs (2024 PSS Q40) | (4) agree | true | corrected, true | hard t4 → medium-hard t3 | **PASS** |
| vdn8w7dh0p (2024 PSS Q41) | (3) agree | true | corrected (two rounds), true | hard t4 → medium-hard t3 | **PASS** |

There are three new non-blocking feedback lines (section 8):
- one author line: the author report says the 2jxkn65fuz hint was replaced, but it was not;
- one batch note on print-inherent cues;
- one solver checklist line.

None of them touches a key, introduces a cue through the alt, or flags a statement that leads to a wrong option.

## 1. What changed (bookkeeping)

I ran a field-level diff (`diff.js`) of every item across the four commits, using `git show <ref>:`.

- **Line counts:** unchanged (61, 60, 55 and 57 records). No other line in the four files changed.
- **Other paths:** `git diff --stat` shows nothing under `content/_pyq-keys/` or `content/msse-intel/img/`.
- **Flag commit (00a5e607):** `review.status` (approved → flagged) and one appended `review.log` entry, on all ten.
- **Author round 1 (3577afc0), on all ten:**
  - `rev` +1, with `content.mr.tr.rev` moved with it;
  - `fig.alt`;
  - `review.status` (flagged → draft);
  - one appended `review.log` entry;
  - one appended `revisions` entry.
- **Round 1 explanations (EN and MR):** 2jxkn65fuz, sd9zvawss4, xoccvcwln8, 4tujldtlex, 7qi9lzaurs and vdn8w7dh0p.
- **Round 1 hints (EN and MR):** vc4u07rjyz, sd9zvawss4, xoccvcwln8, z6dr8tm66e, 4tujldtlex, 7qi9lzaurs and vdn8w7dh0p. That is **seven**, not the eight the author report states. The 2jxkn65fuz hint is byte-identical to the base (section 6).
- **Round 1 levels:** 2jxkn65fuz, xoccvcwln8, 4tujldtlex, 7qi9lzaurs and vdn8w7dh0p (label, toughness and pack level, which agree).
- **Author round 2 (a614d942):**
  - explanations (EN and MR) on 4jhugb2nbl, 2jxkn65fuz and vdn8w7dh0p;
  - levels on sd9zvawss4 and 4tujldtlex;
  - the last `revisions` entry on those five.
  - No rev bump and no `review.log` entry.
- **Revisions extended, not re-bumped (`revext.js`):** on all five round 2 items:
  - the last entry keeps its `rev`, `at` and `by`;
  - its note starts with the round 1 note byte for byte, followed by " Round 2 (blind solve 2026-12-10, …)".
- **History:** the base `review.log` and `revisions` arrays are exact prefixes of the new ones.
- **Revs now:**
  - rev 2 (`tr.rev` 2): 4jhugb2nbl, vc4u07rjyz, 2jxkn65fuz, sd9zvawss4, xoccvcwln8 and 7qi9lzaurs;
  - rev 3 (`tr.rev` 3): mxlfcyz4n1, z6dr8tm66e, 4tujldtlex and vdn8w7dh0p.
  - That is one bump per item. `tr.status` is draft on all ten.
- **Unchanged on all ten, in EN and MR:**
  - stem, options and `key`;
  - `fixedOrder` (true), `fig.src` and `fig.kind`;
  - provenance, including `key_note` (which matches every stored key) and mxlfcyz4n1's `key_disputed: true` and `key_dispute`;
  - notes.
- **Feedback file:** between the solve commit and HEAD, lines 1 to 7 changed only by adding `status`, `fixedIn` and `note`. Each `issue` and `fix` is byte-identical.
- **Allowed set:** every changed field is in the allowed set.

## 2. Keys: solved from the image before reading the alt

I solved each item from the PNGs and zoomed crops (×1.6 to ×3.5) before comparing with the alt and the key. All ten agree with the stored key and with MSCE's final key in `key_note`. In nine items exactly one option survives. mxlfcyz4n1 is the known exception.

- **2022 PSS Q31 (series):**
  - The star goes left, top, right, so next it is at the bottom. The circle goes right, bottom, left, so next it is at the top.
  - The disc's dark half goes top, upper right, right, so next it is at the lower right (an eighth of a turn clockwise each step).
  - The blob's long axis turns an eighth each step. The stroke and the doubled edge each turn three eighths: the stroke goes lower right, left, upper right, then bottom; the doubled edge goes upper left, right, lower left, then top.
  - That gives (3). (1) has the star and circle in the corners, (2) has an upright blob, and (4) has its dark half at the upper left and the stroke and doubled edge swapped.
- **2022 PSS Q42 (mirror):** the inner line goes to the leaf's left and the doubled edge to the right arm, with the leaf still at the top. That is (4).
  - (3) is the question unchanged.
  - (2) moves the inner line but keeps the doubled edge on the left arm.
  - (1) is upside down with no doubled edge.
- **2022 PSS Q60 (water):** the tabs go to the lower right and the order from the tabbed edge becomes line, 7, 5.
  - The 7's long stroke stays steep and now leaves the bar's lower end. The 5's stem rises from the bar's upper end, with the bowl above.
  - That is (1).
  - (2) puts the 5 next to the tabs. (3)'s 7 has a shallow stroke from the bar's upper end (checked at ×2.2). (4) has the tabs on the lower left.
- **2023 PSS Q39 (water, letters):** the order A, T, N stays. The A's point and the T's bar go to the bottom, and the N reads as И. That is (1).
  - (2) has a normal N.
  - (3) reads И A T with the A and T upright.
  - (4) has the T's bar at the top.
- **2023 PSS Q48 (mirror):**
  - The rectangle now slopes down to the right. The jagged shape moves to the left, the crest points up to the right and the snout left. The wing spreads to the lower right.
  - The round body stays at the bottom and crosses the lower edge. That is (3).
  - At ×3.5, (2)'s body only touches the edge, tangentially. (1) is a top-to-bottom flip and (4) a half turn, and both put the body at the top.
- **2023 PUP Q28 (analogy, disputed):** the bottom row is a left-right mirror. The P's bowl moves to the upper left, which a half turn cannot produce.
  - A and T cannot tell a top-to-bottom flip from a half turn.
  - A flip of the top row gives an R with its upright stroke on the left and its bowl at the bottom: that is (1), MSCE's key.
  - A half turn gives the R with its upright stroke on the right: that is (3).
  - (2) has a normal E and (4) a lying I. Two answers are defensible; see section 5.
- **2023 PUP Q73 (mirror):** the tick goes to the right end, and the long line and its downward triangle go to the left. The upright arrow goes to the right. The slanting arrow runs from a bar at the top left down to the right. That is (2).
  - (1) reverses the slanting arrow.
  - (3) is the question unchanged.
  - (4)'s triangle points up.
- **2023 PUP Q75 (water):** the body moves to the top, the tail sweeps down to the bottom right and the knob moves to the lower left. The four dots stay, and the eye moves to the top with its black half still on the right. That is (1).
  - (2) has the black half on the left.
  - (3) has three dots.
  - (4) is unflipped, with its eye changed.
- **2024 PSS Q40 (mirror):** the striped corner moves to the top left with two lines. The U's straight arm moves to the right. The 3-shaped curl moves to the right with its bumps on the left. That is (4).
  - At ×2.2 the question has two corner lines, (3) has three, and (1), (2) and (4) have two.
  - (1) leaves the 3 unreversed, and (2) leaves the U as it was.
  - The author's pixel score prefers (3). That is a hand-drawing artefact: a count you can see overrides a whole-figure score, as the solver also says.
- **2024 PSS Q41 (water):**
  - The 3-shaped curl moves to the lower left, tilted, with its bumps at the left and the bottom. The crossbar moves to the stem's lower-right end.
  - The C moves to the upper right, still left of its stem, now joined at the upper end.
  - The loose curl moves to the upper left: its tail rises from the lower left over the top, and its hook curls down on the right. That is (3).
  - (4)'s loose curl is unflipped: its tail runs along the bottom and its hook rises over the top, as in the question.
  - (1) and (2) stand the 3 upright.

## 3. Alt text against the print

I checked every clause of every alt against the crops. All are true to the print and enough to solve blind. Most turn on one stated detail, as listed below.

- **Q31:**
  - Every slot in the three question figures and all four answers is true: the blob axis, the dark half, the stroke, the doubled edge, the star and the circle.
  - The "in the lower-right corner" / "upper-left corner" wording for (1), against "at the bottom" / "at the top", carries the one difference from the key.
- **Q42:**
  - The question's inner line "along the leaf's right side" is true: it runs down from high on the right edge.
  - (1)'s "on neither arm" for the doubled edge is true.
- **Q60:**
  - Tab edges, row orders, and the 5's and 7's bar, stem and bowl directions are true in all four answers.
  - "Steeply" against "at a shallow slant", and "lower end" against "upper end", carry the (1)/(3) difference correctly.
- **Q39:**
  - The question box is described as having its point at the top, and the answers as having their points at the bottom. Both are true.
  - The N's stroke directions are true for all four answers. (3)'s И is correctly "from top right to bottom left".
- **Q48:**
  - "One round body" is true; the old "two overlapping circles" is gone.
  - All six slots are true for all four answers. (2)'s "wholly inside, touching the lower edge" is exactly what ×3.5 shows.
- **Q28:**
  - The second question circle's "P reversed left to right (its bowl on the left)" is true.
  - "Every M with its middle strokes meeting at the top" is true of all four answers.
  - The R, I and E slots are true.
  - The alt does not favour (1) or (3).
- **Q73:** the tick, line, triangle and both arrows are as stated in all four answers.
- **Q75:**
  - The body, tail, knob, dot count and eye are as stated.
  - Dot counts: four in (1), (2) and (4), three in (3).
- **Q40:** the corner position and line count, the U arms and the 3's bumps are as stated. "Every one with a hooked curl opening to the right at its left side" is true of all four answers.
- **Q41:**
  - The question description is true part by part; the "Om-like shape" is gone.
  - (3)'s and (4)'s loose-curl clauses are true and carry the only difference between them.
- **Same slots everywhere:** `cue.js` parses identical slot labels in the same order for the four answers on all ten items. The shared-features-once ruling holds: each lead-in states only features true of all four answers.
- **Visibility:** every number, letter and label named is visible and unclipped: 5, 7, A, T, N, H, P, M, R, I, E and (1) to (4).
- **Banned or key-cue words (`words.js`):**
  - Searched for: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed.
  - The one hit is "reversed" in mxlfcyz4n1. It describes the printed second question circle ("a P reversed left to right"), which the student is given, not an answer. That is allowed.
  - "Mirror line" and "water line" name printed objects. No clause states a rule.

## 4. Explanations (EN and MR)

The test, as in batches 1 to 3: an explanation fails if it states something the print contradicts, or if it states a rule that, applied as written, leads to a wrong option.

- **4jhugb2nbl:** the round 2 sentence (stroke and doubled edge three eighths clockwise; next the stroke is at the bottom and the doubled edge at the top; this also rules out (4)) is true, and I measured it on the crops. MR "तीन अष्टमांश फेरी" matches. **Pass.**
- **2jxkn65fuz:** true.
  - "Flipped top to bottom" / "वर-खाली उलटतात" can no longer be read as a half turn.
  - "Figure 4 puts the notches on the lower left, so it is not a water image" is true and claims nothing about (4) being a turn.
  - "Figure 2 moves the 5 next to the notches" and "figure 3 … shallow slant instead of a steep one" are true.
  - **Pass.**
- **sd9zvawss4:** "each is flipped top to bottom" and the N's new direction lead only to (1). Each reason given for (2), (3) and (4) is true. **Pass.**
- **xoccvcwln8:**
  - "One round body … crossing the lower edge" is true.
  - (1) is correctly called a top-to-bottom flip and (4) a half turn.
  - The near-twin sentence on (2) is true.
  - MR matches.
  - **Pass.**
- **mxlfcyz4n1 (unchanged):** it states MSCE's reading, then the half-turn reading that gives (3), then "MSCE's key is figure 1". That is honest and consistent with `key_dispute`. **Pass.**
- **4tujldtlex:** "Figure 4 is not flipped at all: its tail still rises to the top right and only the eye's black half has moved" is true; the old "left-right mirror image" was false. "The tail runs along the bottom to the right" is a little loose against the alt's "sweeping down to the bottom-right corner", but it points at the same feature. **Pass.**
- **7qi9lzaurs:** the corner "still drawn with two lines", the 3-curl's bumps on the left, the hooked curl opening right and the U's straight arm on the right lead only to (4). The reasons for (1), (2) and (3) are true. **Pass.**
- **vdn8w7dh0p:**
  - The round 2 part-by-part text matches the print and the alt for (3).
  - "Option 4 is the same except that its small loose curl … is not flipped: its hook is at the top, as in the question figure" is true.
  - MR matches.
  - **Pass.**
- **Unchanged (vc4u07rjyz, z6dr8tm66e):** correct. vc4u07rjyz's "figure 1 is upside down" leaves out (1)'s missing doubled edge. That is incomplete, not false.
- **Style (not a fault):** 7qi9lzaurs and vdn8w7dh0p say "Option 4" / "पर्याय 4", while the rest of the batch says "figure 4". vdn8w7dh0p already used "Option" before this batch. Not worth reopening.
- **Pre-existing, out of scope:** the notes on both 2024 items read "MSCE MSCE PSS Class 8". Notes are not shown to students.

## 5. Levels

The MSCE packs carry `practice.pyq.floor: true`, and `core/pyq.js` `belowFloor` keeps out of practice any item labelled easy or with toughness 1. No item in this batch is labelled easy or has toughness 1.

- **sd9zvawss4, medium-hard t3 → medium t2 (round 2):** correct.
  - (3) falls on the letter order.
  - (2) and (4) each fail on one familiar upright letter.
  - It has the same shape as n0sknittag (medium t2, approved in batch 3).
  - It does not play easy: (2) against (1) needs the N's flip, which is the concept being tested.
- **4tujldtlex, medium t2 (round 1 raised it to medium-hard t3; round 2 restored it):** correct.
  - (4) falls at a glance.
  - (2) and (3) each fail on one large detail: the eye's black half, and the dot count.
  - It has the same shape as z6dr8tm66e on the same paper.
  - Two details have to be carried through, so it is not easy.
- **2jxkn65fuz, medium t2 → medium-hard t3:** correct.
  - Only (4) falls at a glance.
  - (2) and (3) each differ from the key in one inside detail on tilted digits.
  - It has the same shape as 3vw1xjeimq.
- **xoccvcwln8, hard t4 → medium-hard t3:** correct.
  - There is one change.
  - (1) and (4) fall on the body's position.
  - The near-twin (2) is a tangency trap.
  - It has the same shape as lm9wh4ujla.
- **7qi9lzaurs, hard t4 → medium-hard t3:** correct. Each distractor differs from the key in one part, and (3)'s third corner line is subtle.
- **vdn8w7dh0p, hard t4 → medium-hard t3:** correct. (1) and (2) fall at a glance, and the near-twin (4) needs the loose curl flipped through.
- **4jhugb2nbl, hard t4 (unchanged): accepted, at the lower edge.**
  - In practice the star rule alone leaves (3) and (4), and the disc's dark half then decides.
  - Still, the student has to find two different rates (a quarter turn and an eighth turn) among six moving parts, and (1) is a near-twin that a careless quarter-turn reading lets through.
  - That is the hardest pattern type in the paper. The solver agreed.
- **mxlfcyz4n1, hard t4 (unchanged):** a different change for each row. It is disputed and out of practice either way.
- **vc4u07rjyz and z6dr8tm66e, medium t2 (unchanged):** in each, two distractors fall at a glance, and one trap needs a part carried through the mirror: (2)'s unchanged arm in vc4u07rjyz, (1)'s reversed arrow in z6dr8tm66e. That is medium, not easy.

### mxlfcyz4n1: key_disputed and promotability

- **State:** `provenance.pyq.key_disputed` is still `true` and `key_dispute` is unchanged.
- **How that keeps it out of practice:** the loader maps it to `_pyq.keyDisputed`, and `PYQ.inPractice` excludes disputed items through `isDisputed`.
- **Links:** `core/qlink.js` refuses `keyDisputed` items.
- **Where it shows:** only in the 2023 PUP full paper, as printed, scored by MSCE's key.
- **Why the alt is right:** it keeps the print's ambiguity, which is the honest choice, and the explanation names both readings.
- **Promotable:** yes. It is promotable on the same basis as the key_disputed items promoted in earlier rounds. Promotion here approves the alt fix, not the key. The dispute stays open and the item stays out of practice.

## 6. Hints

- **New (round 1, seven items):**
  - the generic mirror hint ("Picture the question figure in the mirror and compare each answer with it one part at a time."): vc4u07rjyz, xoccvcwln8, z6dr8tm66e, 7qi9lzaurs;
  - the generic water hint: 4tujldtlex, vdn8w7dh0p;
  - the letter hint: sd9zvawss4.
  - Each old hint stated the method. On 7qi9lzaurs it pointed at the deciding corner, which is worse.
  - The new ones name no step and no feature.
- **Marathi:** the hints are the batch 3 wordings, natural and plain, and they match the EN.
- **Kept (three items):**
  - 4jhugb2nbl ("Follow one small part at a time … how far it moves each step") is generic.
  - mxlfcyz4n1 ("Treat the top row and the bottom row separately") does not separate (1) from (3).
  - **2jxkn65fuz** ("Imagine the water line under the tile and decide which edges swap and which stay."):
    - The author report lists it as replaced with the generic water hint, but the field is byte-identical to the base.
    - The hint itself passes the test. It names the concept but no direction. Followed, it removes only (4), which falls at a glance anyway, and it says nothing about the row order or the 7's stroke that separate (1), (2) and (3).
    - This is a report-accuracy error, not an item fault (feedback line 8).
- **Hint-plus-options test:** the options are "Figure (n)", and the only shared word is "figure" (`words.js`). Nothing is settled. **Pass on all ten.**

## 7. Answer-cue sweep across the batch (n = 10)

My parse (`cue.js`) reproduces the author's clause lengths and plurality counts exactly. Rank 1 is the longest. A guess is 25%. Ties are broken at random.

| Item | (1) | (2) | (3) | (4) | Key | Key's length rank | Plurality slots (1/2/3/4) |
|---|---|---|---|---|---|---|---|
| 4jhugb2nbl | 202 | 183 | **176** | 175 | 3 | 3 | 4/0/**6**/3 |
| vc4u07rjyz | 151 | 113 | 114 | **114** | 4 | 2–3 | 1/3/3/**2** |
| 2jxkn65fuz | **300** | 300 | 311 | 334 | 1 | 3–4 | **4**/3/3/1 |
| sd9zvawss4 | **110** | 110 | 104 | 107 | 1 | 1–2 | **4**/3/2/4 |
| xoccvcwln8 | 220 | 236 | **221** | 218 | 3 | 2 | 2/5/**5**/3 |
| mxlfcyz4n1 | **109** | 110 | 110 | 110 | 1 | 4 | **3**/2/2/2 |
| z6dr8tm66e | 228 | **231** | 230 | 229 | 2 | 1 | 3/**4**/0/3 |
| 4tujldtlex | **211** | 210 | 213 | 209 | 1 | 2 | **5**/4/4/0 |
| 7qi9lzaurs | 149 | 148 | 150 | **148** | 4 | 3–4 | 2/2/2/**3** |
| vdn8w7dh0p | 321 | 315 | **383** | 392 | 3 | 2 | 2/2/**3**/3 |

| Rule | Expected hits / 10 | Rate | vs guess | Pooled with batch 3 (n = 20) |
|---|---|---|---|---|
| Longest | 1.50 | 15% | −10 | 3.25 (16%) |
| Shortest | 2.00 | 20% | −5 | 3.75 (19%) |
| "Never the longest" removes the key | 1.50 | 15% | not near zero | |
| **Per-slot consensus (most plurality slots)** | 7.50 | 75% | **+50** | 14.5 (72.5%) |
| **Medoid (most slot agreements)** | 7.50 | 75% | **+50** | 14.5 (72.5%) |
| Odd one out (fewest agreements) | 0.00 | 0% | −25 | 1.5 (7.5%) |
| **"Never the odd one out" removes the key** | 0.00 | **0%** | **near-zero elimination** | 1.5 / 20 |
| **Near-twin (member of the closest slot pair)** | 4.75 | 47.5% | **+22.5** | 7.75 (38.8%) |
| Most bigram share with the question description | 2.75 | 27.5% | +2.5 | batches 1–4: 14.25 / 35 (41%) |
| Least bigram share | 0.75 | 7.5% | −17.5 | |
| Most unigram share (stopwords out) | 2.92 | 29% | +4 | |
| **"Never the least unigram share" removes the key** | 0.25 | **2.5%** | **near-zero elimination** | batch 3 least-unigram: 1.25 / 10 |

- **Length rules:** under the threshold.
  - The key is strictly longest only in z6dr8tm66e (231 against 230, 229 and 228). The difference is one direction word in one slot, and it cannot be heard.
  - "Never the longest" is not a near-zero rule.
- **Consensus / medoid (+50), and their mirror image "never the odd one out" (0%):**
  - These are the same fact read two ways. MSCE built each distractor from the key by changing one or two parts, so the key sits at the centre of the four.
  - The odd one out is always a distractor here: 4jhugb2nbl (2), z6dr8tm66e (3), 4tujldtlex (4), and so on.
  - It is in the printed paper. The order and options are fixed (`fixedOrder`, PYQ), and a sighted candidate sees exactly the same structure.
  - **Ruling: print-inherent, not an alt fault, not blocking** (batch 3 line 12). The solver reported consensus and medoid at 7.0 against my 7.5; the difference is only in how ties are broken.
- **Near-twin (+22.5):** this rises from batch 3's 30% for the same reason.
  - When every distractor is the key with one part changed, every closest pair contains the key: 2jxkn65fuz, sd9zvawss4, 4tujldtlex and 7qi9lzaurs tie at one or two slots, all involving the key.
  - The unique closest pair holds the key in xoccvcwln8 ((2)/(3)) and vdn8w7dh0p ((3)/(4)), each a one-detail near-twin in the print. Neither is a wording artefact.
  - **Ruling: print-inherent, not blocking.** The solver did not measure it (line 10).
- **Least unigram overlap (2.5%):** the distractors' differing slots carry features the question lacks, such as "three dots", "lying on its side" and "wholly inside". So the option with the least word overlap is almost never the key.
  - This is the same mechanism as the batch 3 bigram finding, read from the other side. It is the information a sighted candidate gets by looking.
  - **Ruling: print-inherent.**
  - Its counterpart, "most overlap", is near a guess this batch (27.5%). The pooled bigram rate is drifting down (46% over batches 1–3, 41% over 1–4).
- **Key positions:** 3, 4, 1, 1, 3, 1, 2, 1, 4, 3, that is (1)×4, (2)×1, (3)×3, (4)×2. They are fixed by the print, so not a cue.
- **Other cue families** (doubles and factor pairs, midpoints, precision, bounds, statement frequency, match lists, magnitudes): not applicable. The options are figure labels and there is no generator, so the 500-seed sweep and generator `--check` do not apply.

## 8. Validator and feedback

- **Validator:** `node tools/validate-content.js msse-intel --strict --sweep` and `--strict --base origin/production` give the same result.
  - **Items:** 1224 (1163 approved, 10 draft, 31 flagged, 20 retired).
  - **Result:** 0 errors, 1 warning: the existing `pyq-accept` on pruaz9g6bl (2018 PSS Q36), outside scope.
- **Solver lines 1 to 7:**
  - Lines 1 to 5 are correctly closed as fixed. I checked each fix in the item: the sd9zvawss4 and 4tujldtlex levels, the 2jxkn65fuz wording, and the vdn8w7dh0p and 4jhugb2nbl sentences.
  - Lines 6 (mxlfcyz4n1) and 7 (print-inherent consensus) are correctly `wontfix`.
- **Batch 3 lines:** line 13 (solver to measure consensus and n-gram echo) was followed.
- **Feedback:** I appended three lines (8 to 10). Lines 1 to 7 are unchanged.

| Line | Item | To | Severity | Rule | Action |
|---|---|---|---|---|---|
| 8 | 2jxkn65fuz | author | minor | report-accuracy | the report says the hint was replaced with the generic water hint; it wasn't. The current hint passes, so no item edit. Correct the self-check habit (diff hints per item); swap to the generic water hint only when the item is next opened |
| 9 | batch | author | info | cue-print-inherent | consensus/medoid +50, near-twin +22.5, "never odd one out" 0% and "never least unigram overlap" 2.5% are all print-inherent; no edit; keep reporting, pooled |
| 10 | batch | solver | minor | cue-checklist | add near-twin and the elimination forms ("never odd one out", "never least overlap") to the figure-batch cue checklist, each with a print-inherent call |

## 9. Spot-check (for the owner)

- **Sample:** seed 20261210, 2% of the 10 passed items, rounded up to one. A second pick is given because a 1 to 2 item sample was asked for.
- **Pick 1:** the sorted passed ids are [2jxkn65fuz, 4jhugb2nbl, 4tujldtlex, 7qi9lzaurs, mxlfcyz4n1, sd9zvawss4, vc4u07rjyz, vdn8w7dh0p, xoccvcwln8, z6dr8tm66e]. 20261210 mod 10 = 0, which picks **msse-intel:2jxkn65fuz (2022 PSS Q60)**.
- **Pick 2:** from the remaining nine, floor(20261210 / 10) mod 9 = 5, which picks **msse-intel:vc4u07rjyz (2022 PSS Q42)**.
- **2jxkn65fuz, what to check:** open `content/msse-intel/img/pss-2022-p2-both-q60.png`.
  - The question tile should have three tabs on its upper-right edge, with 5, 7 and a straight line inside, in that order from the left corner.
  - (1) and (3) should both have the tabs on the lower right and the order line, 7, 5 from the tabbed edge. The 7's long stroke should be steep in (1) and shallow in (3).
  - (2) should have the 5 next to the tabs, and (4) the tabs on the lower left.
  - The level should read medium-hard (toughness 3). The explanation should say "flipped top to bottom".
- **vc4u07rjyz, what to check:** open `content/msse-intel/img/pss-2022-p2-both-q42.png`.
  - The question leaf's inner line should run along its right side, with the doubled edge on the left arm.
  - (4) should have the inner line on the left and the doubled edge on the right arm. (2) should have the inner line on the left but the doubled edge still on the left arm. (3) should be unchanged, and (1) upside down with no doubled edge.
  - The level should read medium (toughness 2).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:4jhugb2nbl, msse-intel:vc4u07rjyz, msse-intel:2jxkn65fuz, msse-intel:sd9zvawss4, msse-intel:xoccvcwln8, msse-intel:mxlfcyz4n1, msse-intel:z6dr8tm66e, msse-intel:4tujldtlex, msse-intel:7qi9lzaurs, msse-intel:vdn8w7dh0p.
  - All are `draft` and go to approved through the coordinator, with this report, the solve and the author report as evidence.
  - mxlfcyz4n1 is promotable as key_disputed: it stays out of practice and appears only in the full 2023 PUP paper, scored by MSCE's key.
  - `tr.status` stays draft pending the usual Marathi proofread: seven changed MR explanations (six in round 1, of which 2jxkn65fuz and vdn8w7dh0p were revised again in round 2, plus the round 2 sentence on 4jhugb2nbl) and seven new MR hints.
- **Held:** none.
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - **Key errors:** 0 of 10 (0% to 30.8%). mxlfcyz4n1's dispute is pre-existing and flagged, not a key error.
  - **Alt-text errors:** 0 of 10 (0% to 30.8%).
  - **Notes:** one minor report-accuracy line, one info-level batch cue note and one solver checklist line. None blocks.
  - Every item was checked in full, so the interval only reflects the small n.
- **Built output:** `content-dist/` is not rebuilt on this branch.
