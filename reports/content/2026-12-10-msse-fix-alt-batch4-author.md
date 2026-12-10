# msse-intel alt-text batch 4: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt4`, branch `msse-fix-alt-batch4` (head 00a5e607, uncommitted when written).
- **Fields changed:**
  - **On all ten lines:** `fig.alt`, `rev` +1, `content.mr.tr.rev` (moved with rev), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Levels changed on five:** 2jxkn65fuz, xoccvcwln8, 4tujldtlex, 7qi9lzaurs, vdn8w7dh0p (`difficulty.label`, `difficulty.toughness` and the pack level, which agree).
  - **Explanations changed on six (EN and MR):** 2jxkn65fuz, sd9zvawss4, xoccvcwln8, 4tujldtlex, 7qi9lzaurs, vdn8w7dh0p.
  - **Hints changed on eight (EN and MR):** all except 4jhugb2nbl and mxlfcyz4n1.
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note` and mxlfcyz4n1's `key_dispute`), `fixedOrder`, notes and `_pyq-keys`.
- **Revs:** one bump per item. The 2022 and 2023 PSS items and 7qi9lzaurs go 1 → 2; mxlfcyz4n1, z6dr8tm66e, 4tujldtlex and vdn8w7dh0p go 2 → 3. A round 2 would extend this entry rather than bump again.
- **Method:** zoomed crops (×1.6 to ×6); whole-figure chamfer scores of each answer against the question under all eight turns and reflections (`d8.py`) for 2022 Q60, 2023 PSS Q48, 2024 Q40 and Q41; side-by-side sheets of the flipped question against an answer (`side.py`). Each alt was written first, then solved from the alt alone, then compared with the key. Scratch files are in `%TEMP%\alt4\`.
- **Visibility:** every figure, label (1) to (4), letter and digit named in an alt or explanation is fully visible.

## Per item: before → after, key check, explanation

**2022 PSS Q31 4jhugb2nbl (series, key (3)), rev 1 → 2**
- **Before:** "…a wavy blob around a disc that is half dark, a thick curved stroke, a small star and a small circle placed in different positions and turns… Answer figures: four boxes with the same parts in other positions."
- **After:** all three question figures and every answer in six slots: which way the blob is longest, the disc's dark half, the thick stroke, the doubled edge (a thin second line along part of the blob's edge), the star, the circle.
- **Answers as checked at ×3 to ×6:** (1) has the star and circle in the lower-right and upper-left corners; (2) is upright with the dark half at the bottom; (4) has the dark half at the upper left, the thick stroke at the top and the doubled edge at the bottom.
- **Key from the alt:** star left, top, right, so bottom; circle right, bottom, left, so top; dark half top, upper right, right, so lower right. Only (3) fits. The blob's long axis turns an eighth clockwise each step and the stroke and doubled edge three eighths, which also gives (3).
- **Explanation:** right as it stands, unchanged.

**2022 PSS Q42 vc4u07rjyz (mirror, key (4)), rev 1 → 2**
- **Before:** "Question figure: a fleur-de-lis design with a mirror line on its right. Four answer figures show the design flipped, turned or changed in small ways."
- **After:** slots are the tall leaf (top or bottom), the side of the tall leaf its inner line is on, and the arm with the doubled edge. (1) is upside down with the inner line on the right and no doubled edge on either arm; (2) has the inner line on the left but the doubled edge still on the left arm; (3) is the question figure unchanged.
- **Key from the alt:** inner line to the left of the leaf, doubled edge to the right arm, leaf still at the top. Only (4) fits.
- **Explanation:** right as it stands, unchanged ("figure 1 is upside down" leaves out that (1) also drops the doubled edge; incomplete, not false).
- **Hint:** "Pick two details that are only on one side and see where a side-to-side flip sends them." states the method → "Picture the question figure in the mirror and compare each answer with it one part at a time."

**2022 PSS Q60 2jxkn65fuz (water, key (1)), rev 1 → 2**
- **Before:** "Question figure: a tilted tile with a notched edge and figures drawn inside… Four answer figures show the tile turned or flipped in different ways."
- **After:** the tile stands on one corner with three tabs on its upper-right edge; inside, a leaning 5, a leaning 7 and a straight line. Slots are the tabbed edge, the row order from the tabbed edge, the 5 (bar, stem, bowl), and the 7 (bar, long stroke).
- **Whole-figure scores:** (1) fits a top-to-bottom flip at 1.0, against 2.9 or more for anything else. (2) and (3) are closest to the flip (2.4 and 2.1) but differ inside: (2) has the order 5, 7, straight line from the tabbed edge; (3)'s 7 has a shallow long stroke from the bar's upper end. (4) has the tabs on the lower-left edge; its best fit is a reflection in the top-left to bottom-right diagonal (2.0), then a half turn (2.3).
- **Key from the alt:** tabs to the lower right, order kept, the 5's and the 7's strokes flipped top to bottom (the 7's stroke now rises steeply from the bar's lower end). Only (1) fits.
- **Explanation fixed (EN and MR):** "Figure 4 puts the notches on the left (a turn, not a reflection), and figures 2 and 3 change the drawing inside." becomes "Figure 4 puts the notches on the lower left, so it is not a water image; figure 2 moves the 5 next to the notches, and in figure 3 the 7's long stroke has a shallow slant instead of a steep one." The "turn" claim could not be supported.

**2023 PSS Q39 sd9zvawss4 (water, letters, key (1)), rev 1 → 2**
- **Before:** "…Answer figures: four boxes with the point at the bottom showing ATN flipped or turned in different ways."
- **After:** slots are the order, then the A (where its point is), the T (where its bar is) and the N (which way its slanting stroke runs). The five-sided box with its point at the bottom and the letters in its upper part are common to all four, so they are stated once.
- **Answers as checked at ×3:** (2) has a normal N; (3) has the order N, A, T with the A and T upright; (4) has the T's bar at the top.
- **Key from the alt:** order A, T, N; A point down, T bar down, N stroke from top right to bottom left. Only (1) fits.
- **Explanation fixed (EN and MR):** "each is turned upside down" can be read as a half turn, which leaves the N unchanged, and that is figure (2). The new text says each letter is flipped top to bottom, where the A's point, the T's bar and the N's stroke go, and why (2), (3) and (4) are out.
- **Hint:** "Flip top to bottom without changing the order of the letters." gives both steps → "Compare each answer with the question figure one letter at a time." (the n0sknittag wording).

**2023 PSS Q48 xoccvcwln8 (mirror, key (3)), rev 1 → 2**
- **Before:** "…a tilted rectangle with a bird-like shape and two overlapping circles at the bottom…". This was wrong: there is one round body.
- **After:** slots are the rectangle's slope, the jagged shape, the crest, the snout, the wing and the round body (where it is and whether it crosses the box edge).
- **Whole-figure scores:** (1) top-to-bottom flip 0.4; (4) half turn 0.2; (2) and (3) both left-right (0.3 and 0.4). At ×3 they differ only in the round body: in (3) it crosses the lower edge as in the question; in (2) it sits wholly inside, only touching the edge.
- **Key from the alt:** slope down to the right, jagged shape at the left, crest up to the right, snout left, wing lower right, body at the bottom crossing the lower edge. Only (3) fits.
- **Explanation fixed (EN and MR):** "the two circles" is now the one round body; "Figures 1 and 4 … are turned, not mirrored" is now "Figure 1 is the question figure flipped top to bottom and figure 4 is the question figure turned half a turn", and a sentence says why the near-twin (2) is out.
- **Hint:** "Swap left and right only; nothing moves up or down." → the generic mirror hint.

**2023 PUP Q28 mxlfcyz4n1 (analogy, key (1), key disputed), rev 2 → 3**
- **Before:** "…Four answer circles show M R turned in different ways on top and I E or I with mirrored E below; in (4) the I is lying on its side."
- **After:** the question row is given in full. Every M has its middle strokes meeting at the top, so that is stated once. The slots are the R (upright stroke, bowl, leg), the I (standing or lying) and the E (which way its arms point). (2) has a normal E; (3) has the R's upright stroke on the right; (4) has the I lying down.
- **Key from the alt:** a top-to-bottom flip of the top row plus a left-right reversal of the bottom row gives (1). A half turn of the top row gives (3). The alt keeps the print's ambiguity, as the explanation and `key_dispute` already say; this is unchanged (full papers only, out of practice).
- **Explanation:** right as it stands, unchanged.

**2023 PUP Q73 z6dr8tm66e (mirror, key (2)), rev 2 → 3**
- **Before:** "…Four answer figures show versions of it flipped in different ways."
- **After:** slots are the tick on the level line, the long upright line and its triangle, the upright arrow's side, and the slanting arrow's bar and head. The upright arrow's head-up, dot-at-foot form is common to all, so it is stated once. (1) has the slanting arrow reversed (head at the top left); (3) is the question unchanged; (4) has the triangle pointing up.
- **Key from the alt:** only (2) fits.
- **Explanation:** right as it stands, unchanged.
- **Hint:** "Swap left and right only; nothing moves up or down." → the generic mirror hint.

**2023 PUP Q75 4tujldtlex (water, key (1)), rev 2 → 3**
- **Before:** "…a rounded shape with a long curved tail rising to the top right, small dots and an eye-like mark… Four answer figures show it flipped or turned in different ways."
- **After:** slots are the body, tail, knob, dots (how many) and eye (where, which half black). (2) has the eye's black half on the left; (3) has three dots, not four; (4) keeps the body low and the tail rising to the top right, with the eye's black half on the left.
- **Key from the alt:** only (1) fits.
- **Explanation fixed (EN and MR):** "Figure 4 is a left-right mirror image instead." was false (its tail still rises to the top right; only the eye's black half has moved). It now reads "Figure 2 puts the black half of the eye on the left, figure 3 has only three dots, and figure 4 is not flipped at all: its tail still rises to the top right and only the eye's black half has moved to the left."
- **Hint:** "Flip the figure top to bottom only." → the generic water hint.

**2024 PSS Q40 7qi9lzaurs (mirror, key (4)), rev 1 → 2**
- **Before:** "…hand-drawn Devanagari-like curly strokes and a shaded corner… Four answer figures show the strokes and the shaded corner turned in different ways."
- **After:** every answer has the hooked curl opening right at its left side, so that is stated once. The slots are the striped corner (where it is, how many lines), the U (which arm is straight) and the 3-shaped curl (which way its bumps bulge). At ×5 the question corner has two lines, (3) has three and (1), (2), (4) have two. (1) has the 3 unreversed; (2) has the U unchanged.
- **Whole-figure scores:** all four are closest to a left-right reflection. (3) scores 1.9 against (4)'s 4.3, so (3) looks like a direct copy with an extra corner line, and (4) looks redrawn by hand. Side by side, (4) agrees with the mirrored question part for part. The key is MSCE's and the alt decides it on the corner count.
- **Key from the alt:** corner to the top left with two lines, U's straight arm to the right, 3 bumps to the left. Only (4) fits.
- **Explanation fixed (EN and MR):** "keeps the shaded corner in the right place" did not rule out (3), whose corner is in the same place but has three lines. The new text says what moves where and why (1), (2) and (3) are out.
- **Hint:** "Check the corner mark first, then the curls of the letters." pointed at the one feature separating (3) from (4) → the generic mirror hint.

**2024 PSS Q41 vdn8w7dh0p (water, key (3)), rev 2 → 3**
- **Before:** "Question figure: a square with a hand-drawn Om-like shape…". The print is not an Om. It is three hand-drawn Devanagari-like parts laid along a slant.
- **After:** the question is described part by part: a tilted 3-shaped curl on a stem with a crossbar, a C-shaped curl on a long stem, and a small loose curl. The answer slots are the 3-shaped curl, which end of its stem has the crossbar, the C-shaped curl against its stem, and the loose curl (where it is and which way its hook turns).
- **Whole-figure scores:** (3) and (4) are both closest to a top-to-bottom flip (4.8 and 3.8; hand-drawn, so the scores are loose). (1) and (2) are closest to a quarter turn. At ×3 and side by side with the flipped question, (3) and (4) differ only in the loose curl. In (3) its tail rises from the lower left over the top and the hook curls down on the right, as the flip requires. In (4) the tail runs along the bottom and the hook rises and curls over the top, which is the question's own way round.
- **Key from the alt:** only (3) fits; it agrees with MSCE's key.
- **Explanation (EN and MR):** the one-line explanation was true, but it gave no reason against the near-twin. Added: "Option 4 is the same except that its small loose curl at the top left is not flipped: its hook is at the top, as in the question figure. Options 1 and 2 stand the 3-shaped curl upright."
- **Hint:** "Turn the picture upside down without swapping left and right." → the generic water hint.

## Levels

| Item | Before | After | Why |
|---|---|---|---|
| 4jhugb2nbl | hard t4 | hard t4 | two separate rules at different rates (quarter turn for the star and circle, eighth turn for the disc), with a near-twin (1) |
| vc4u07rjyz | medium t2 | medium t2 | (1) and (3) fall at a glance; only (2)'s unchanged arm is a trap |
| 2jxkn65fuz | medium t2 | **medium-hard t3** | only (4) falls at a glance; (2) and (3) keep the tabs and each differs in one inside detail on tilted digits (like 3vw1xjeimq) |
| sd9zvawss4 | mh t3 | mh t3 | two one-letter traps ((2)'s N, (4)'s T) |
| xoccvcwln8 | hard t4 | **medium-hard t3** | one change; (1) and (4) fall at a glance; only the near-twin (2) is left (like lm9wh4ujla) |
| mxlfcyz4n1 | hard t4 | hard t4 | a different change for each row; key disputed, out of practice either way |
| z6dr8tm66e | medium t2 | medium t2 | (3) is unchanged and (4)'s upward triangle shows at a glance; only (1)'s reversed arrow is a trap |
| 4tujldtlex | medium t2 | **medium-hard t3** | (4) falls at a glance; (2) (eye) and (3) (three dots) are each one-detail traps (like 3vw1xjeimq). Raised from the 2026-12-07 medium t2 for that reason |
| 7qi9lzaurs | hard t4 | **medium-hard t3** | one change; each distractor differs from the key in one part ((3)'s three-line corner is the subtle one) |
| vdn8w7dh0p | hard t4 | **medium-hard t3** | one change; (1) and (2) fall at a glance; only the near-twin (4) is left |

## Hints

- **Replaced on eight items.** Each old hint stated the method (flip top to bottom, swap left and right, keep the order) or, on 7qi9lzaurs, pointed at the deciding feature. The new ones:
  - mirror (vc4u07rjyz, xoccvcwln8, z6dr8tm66e, 7qi9lzaurs): "Picture the question figure in the mirror and compare each answer with it one part at a time." / "प्रश्नाकृतीची आरशातील प्रतिमा डोळ्यासमोर आणा आणि प्रत्येक उत्तर एकेक भाग घेऊन तपासा."
  - water (2jxkn65fuz, 4tujldtlex, vdn8w7dh0p): "Picture the question figure reflected in the water and compare each answer with it one part at a time." / "प्रश्नाकृतीचे पाण्यातील प्रतिबिंब डोळ्यासमोर आणा आणि प्रत्येक उत्तर एकेक भाग घेऊन तपासा."
  - letters (sd9zvawss4): "Compare each answer with the question figure one letter at a time." / "प्रत्येक उत्तर प्रश्नाकृतीशी एकेक अक्षर घेऊन ताडून पाहा."
- **Kept on two items.** 4jhugb2nbl ("Follow one small part at a time…") is generic. mxlfcyz4n1 ("Treat the top row and the bottom row of the circle separately.") does not settle a row and was approved before.
- **Hint-plus-options test:** the options are "Figure (n)". The only word a hint shares with them is "figure".

## Clause lengths, the key's rank (rank 1 = longest), bigram overlap and slot consensus

| Item | (1) | (2) | (3) | (4) | Key | Key's rank | Slots in plurality (1/2/3/4) |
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

Expected hits out of 10, ties broken at random (a guess is 25%): longest 15%, shortest 20%, most bigram overlap with the question description 22.5%, least 7.5%, **per-slot consensus (medoid) 75%**.
- **Length:** the key is strictly longest only in z6dr8tm66e (231 against 230, 229 and 228), where its clause has "pointing down to the right" in the same slot as the others' "pointing down to the left" or "up to the left".
- **Bigram overlap:** this time it is under the guess rate.
- **Consensus (+50):** this is print-inherent, as batch 3 feedback line 12 rules. MSCE built each distractor from the key by changing one or two parts, and the alt only transcribes that. It is the same level as batch 3 (70%) and is reported here as that line asks. No edit.
- **Key positions:** 3, 4, 1, 1, 3, 1, 2, 1, 4, 3, fixed by the print.

## For the reviewer
- **mxlfcyz4n1:** the alt allows both readings, (1) and (3), exactly as the print does. That is intended (key_disputed).
- **7qi9lzaurs:** the image scores put (3) nearer the mirrored question than the key (4), because (3) looks like a direct copy with one extra corner line. By eye, (4) agrees part for part. The key stays MSCE's, and the item is decided on the corner count (two lines against three, checked at ×5).
- **2jxkn65fuz:** I dropped the old "a turn" for (4) rather than replacing it with "a reflection in the diagonal". The diagonal fit (2.0) is only a little better than the half turn (2.3), and the inside strokes match neither cleanly.
- **4tujldtlex:** the relabel raises the level that the 2026-12-07 solver fix round lowered. The reason is the one-detail-trap precedent (3vw1xjeimq, xobu8wg5u3). If the reviewer prefers to keep medium t2, nothing else depends on it.
- **Marathi:** six changed explanations and eight new hints need the usual proofread. `tr.status` stays draft.
- **Banned-word check:** the alts contain none of reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, or "image" on its own. "Mirror line" and "water line" name printed objects.

## Self-check
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Edit script safeguards** (dry run first; `%TEMP%\alt4\apply.js`). It aborts unless:
  - each target line round-trips through JSON byte for byte;
  - each item starts flagged, at the expected rev, with `tr.rev` equal to rev and the expected key;
  - each replaced explanation phrase occurs exactly once;
  - no alt contains a banned word.
- **Field diff against HEAD** (`%TEMP%\alt4\diff.js`): only the fields listed above changed, on only these 10 lines, and the line counts are unchanged. The old `revisions` and `review.log` arrays are exact prefixes, each followed by one new entry.
- **Feedback:** no open line names any of these ten items. Batch 3 line 12 (cue-print-inherent, batch level) is followed by reporting consensus and bigram overlap above. Line 11 (om3e5b4vgi) is outside this batch. No new lines were filed.

## Round 2

- **Input:** the blind solve (`reports/content/2026-12-10-msse-fix-alt-batch4-solve.md`, 10/10 AGREE) and `reports/content/feedback/msse-intel-fix-alt-batch4.jsonl` (7 lines).
- **Tree:** `msse-fix-alt-batch4` @ 6d07b603, uncommitted when written.
- **Edit script:** `%TEMP%\alt4\r2apply.js`, dry run first. It aborts unless:
  - each line round-trips through JSON;
  - each item is draft at its round 1 rev, with `tr.rev` equal to rev and the expected key;
  - the last `revisions` entry is the round 1 batch 4 entry and hasn't been extended yet;
  - each replaced phrase occurs exactly once;
  - the old level matches on both `difficulty` and the pack.
- **Bookkeeping:**
  - No rev bump. Each touched item's round 1 `revisions` entry is extended with "Round 2 (blind solve 2026-12-10, …): …".
  - No `review.log` entry, because the status stays draft and nothing moved.
  - Stems, options, keys, alts, hints, images, provenance and `_pyq-keys` are unchanged.

### Per item
- **4jhugb2nbl** (explanation, EN and MR):
  - Added one sentence: the thick stroke and the doubled edge each move three eighths of a turn clockwise per step (next, the stroke is at the bottom and the doubled edge at the top), which also rules out figure 4.
  - Checked against the alt. The stroke goes lower right, left, upper right, then bottom. The doubled edge goes upper left, right, lower left, then top.
- **2jxkn65fuz** (explanation): "the drawing inside turns upside down" is now "the drawing inside is flipped top to bottom". In Marathi, "आतली रेखाटने उलटी होतात" is now "आतली रेखाटने वर-खाली उलटतात". This reads naturally and echoes the sentence's opening "आकृती वर-खाली उलटते".
- **sd9zvawss4** (level): medium-hard t3 → **medium t2**, on both `difficulty` and `packs.msse-7.level`.
- **4tujldtlex** (level): medium-hard t3 → **medium t2** (restored), on both `difficulty` and `packs.msse-4.level`.
- **vdn8w7dh0p** (explanation, EN and MR):
  - "Option 3 is the only one flipped this way" is replaced by what the flip does to each part:
    - the tilted 3-shaped curl moves to the lower left, with its bumps at the left and the bottom;
    - the crossbar moves to the lower-right end of its stem;
    - the C-shaped curl moves to the upper right, still on the left of its stem but now joined to the stem's upper end;
    - the small loose curl moves to the upper left, with its tail rising over the top and its hook curling down on the right.
  - The sentence then ends "Option 3 shows all of this." The sentences on (4) and on (1) and (2) are kept.
- **mxlfcyz4n1:** no change. key_disputed stays.

### Level decisions
- **sd9zvawss4 → medium t2.** The solver is right.
  - The letters are upright and familiar. (3) falls at a glance on the letter order.
  - (2) and (4) each fail on one whole letter (the N, the T), which a pupil checks one letter at a time.
  - It has the same shape as n0sknittag (water MNZ, medium t2, approved). Round 1 hadn't weighed that item. Having two one-letter traps instead of one doesn't make it harder when every check is on a familiar upright letter.
- **4tujldtlex → medium t2.** I can't name anything that makes it harder than z6dr8tm66e on the same paper.
  - (4) falls at a glance. (2) and (3) each fail on one large, visible detail (the eye's black half; three dots against four).
  - The round 1 precedent, 3vw1xjeimq, doesn't fit. Its one-detail traps are on tilted digits, and this figure has none.
  - This restores the 2026-12-07 solver-round label. It also leaves the reasoning consistent: 2jxkn65fuz stays medium-hard t3 (the solver agreed) because its traps are on tilted digits.
- **Levels now:** 4jhugb2nbl hard t4, vc4u07rjyz medium t2, 2jxkn65fuz mh t3, sd9zvawss4 medium t2, xoccvcwln8 mh t3, mxlfcyz4n1 hard t4, z6dr8tm66e medium t2, 4tujldtlex medium t2, 7qi9lzaurs mh t3, vdn8w7dh0p mh t3.

### Feedback
- **Lines 1 to 5 → `fixed`**, each with `fixedIn` and a note.
- **Lines 6 and 7 → `wontfix`:**
  - mxlfcyz4n1: no change, by design.
  - Print-inherent consensus cue: no edit, per the batch 3 line 12 ruling.

### Self-check
- **Field diff against HEAD** (`%TEMP%\alt4\diff.js`): five lines changed, and only these fields:
  - 4jhugb2nbl, 2jxkn65fuz and vdn8w7dh0p: the EN and MR explanations, and `revisions`.
  - sd9zvawss4 and 4tujldtlex: `difficulty.label`, `difficulty.toughness`, the pack level, and `revisions`.
  - `review.log` and the line counts are unchanged.
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Marathi:** three changed explanations (4jhugb2nbl, 2jxkn65fuz, vdn8w7dh0p) need the usual proofread. `tr.status` stays draft.
