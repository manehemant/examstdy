# msse-intel alt-text batch 10: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt10`, branch `msse-fix-alt-batch10` (head 8bf3e933; changes not committed when this was written).
- **Scope (10 items, flagged "Alt-text batch 10: generic answer-figure alt text"):** MSCE PUP Class 5 old-format Paper 2 (pack msse-4) and one PSS Class 8 item (pack msse-7). All ten have a Marathi block.
  - `pup-pyq-2022.jsonl`: mliicpm697 (Q46, analogy), qsxi3ivhwc (Q62, mirror).
  - `pup-pyq-2023.jsonl`: 9dx202nfwk (Q57, odd one out).
  - `pup-pyq-2024.jsonl`: cigce8qa35 (Q33, analogy), tw06el6jnw (Q37, exact copy), r8xwad5th4 (Q71, series).
  - `pup-pyq-2025.jsonl`: strub25ozv (Q29, water), nekzisjf58 (Q32, analogy).
  - `pup-pyq-2026.jsonl`: 89dxa3scom (Q55, water).
  - `pss-pyq-2026.jsonl`: 7s5uyryn6k (Q56, odd one out).
- **Fields changed:**
  - **On all ten:** `fig.alt`, the EN and MR explanation, `rev` +1, `content.mr.tr.rev` to match (`tr.status` stays draft), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Levels on seven:** `difficulty.label`, `difficulty.toughness` and the pack level, which agree on all ten.
  - **Hints on three** (EN and MR): qsxi3ivhwc, 9dx202nfwk and 7s5uyryn6k. Each now uses hint wording already shipped in the bank.
  - **Not changed:** stems, options, keys, `fixedOrder`, images, provenance (including `key_note`), `notes` and `content/_pyq-keys/*`.
- **Revs:** cigce8qa35 and r8xwad5th4 go from 2 to 3. The other eight go from 1 to 2.
- **Method:**
  - I looked at each PNG at ×1, then zoomed it ×1.5 to ×6 with batch 6's `side.js`. Where a transform mattered, I laid a copy of the figure, mirrored, flipped or turned by script, next to the answers. The sheets are in `%TEMP%\alt10\`:
    - `q46a` (×1.5);
    - `q62a` (×4: the question, the question mirrored by script, and the answers) and `q62b` (stroke tips at ×6);
    - `q57a` (×2: figures (1) and (2) with half turns) and `q57b` (×2: (1) turned clockwise next to (4), and anticlockwise next to (3));
    - `q33a` (×1.5);
    - `q37a` and `q37b` (×3), and `q37c` (the centre and top-right hook at ×6);
    - `q32a` (×2: the third figure half-turned next to the answers) and `q32b` (×2: the first figure half-turned and flipped next to the second);
    - `q55a` (×4: the question flipped top to bottom next to the answers);
    - `q56a`, `q56b` (×6) and `q56c` (PSS Q56: (2) mirrored next to (3), (1) turned next to (2), and (4) half-turned next to (1)).
  - I wrote each alt first, solved the item from the alt alone, and compared the result with the key.
  - The edits were made by `%TEMP%\alt10\apply.js`: a dry run first, then `--write`. The same script runs the `--cues` check. `%TEMP%\alt10\diff.js` gives the field diff.
- **Visibility:** every sign, tick, dot, line and label (1) to (4) named in an alt or explanation can be seen in full in the print.

## Per item: key check and explanation

**2022 Q46 mliicpm697 (analogy, key (2)), rev 1 → 2, hard t4 → mh t3**
- **Alt:** the three question figures in full. Each answer has a top slot and a bottom slot. Each slot says whether the line is upright or level, and which side and which end of the line the half-circle is on.
- **Check (×1.5):**
  - (1): top d, bottom b, both with upright lines.
  - (2): top line with the half-circle hanging below its right end; bottom line with the half-circle standing on its right end.
  - (3): as (2), except the top half-circle is at the left end.
  - (4): top b, bottom d, both with upright lines.
- **Key from the alt:** (2).
- **Explanation:** I worked the turns out by coordinates. The first figure (M over W) is symmetric, so a clockwise quarter turn also gives the second figure. On the third figure, a clockwise turn would put both half-circles at the left ends, and no answer shows that.
  - The old text was true but implied that only the anticlockwise turn fits. A sentence now says so.
  - "Figures 1 and 4 are not turned at all" became "only stack the two signs one above the other, with their lines still upright".

**2022 Q62 qsxi3ivhwc (mirror, key (3)), rev 1 → 2, mh t3 kept**
- **Alt slots:** tall side, curve, dot, stroke tops, the left stroke's tick, the right stroke's tick.
- **Check (×4, with the tips at ×6, against the question mirrored by script):**
  - (1): the inside is mirrored, but the outline is not (the tall side is still on the right).
  - (2): the left tick goes out to the left and ends in a small downward hook.
  - (3): this is the mirror arrangement.
  - (4): the curve is at the bottom, the stroke tops lean right, and the ticks are at the lower ends of the strokes.
- **Key from the alt:** (3).
- **Explanation:** two clauses were loose and are now exact.
  - "Figure 2 has the left tip bent the wrong way" now says what (2) actually has.
  - "Figure 4 is turned upside down" is now a description of (4) rather than a transform claim.
- **Hint:** "…then check the small tips of the two strokes" pointed at the one detail that separates (2) from (3). It is replaced with the shipped mirror hint ("Picture the question figure in the mirror and check each answer one part at a time.", with its shipped Marathi). That hint is on 11 approved items.

**2023 Q57 9dx202nfwk (odd one out, key (2)), rev 1 → 2, hard t4 → mh t3**
- **Alt slots:** the arms of the cross that end in dots; the pointed leaf; the oval leaf; the star (its quarter, and which lines it sits between); the square.
- **Check (×2, scripted turns):**
  - All four figures have the **same, unturned outline**. Only the arrangement inside turns.
  - (4) is (1)'s arrangement turned a quarter turn clockwise, and (3) is (1)'s arrangement turned a quarter turn anticlockwise.
  - Half a turn of (1) puts the dots at the top and right, as in (2). But it puts the square in the upper-left quarter and the star in the lower-left quarter, between the slanting line and the upright line.
  - (2) has the square in the lower-right quarter, and its star is between the slanting line and the level line.
- **Key from the alt:** (2).
- **Explanation fixed:**
  - "the same figure turned by quarter turns" was false for the outline.
  - The old claim about the star and the square was true, but only against the half turn. It is now spelled out.
  - The turns are stated for the arrangement only, not as exact copies, because the slanting line's angle is not drawn the same in the turned figures.
- **Hint:** "check where the star and the square land" named the two signs that decide. It is replaced with the shipped odd-one-out hint (9 approved items).

**2024 Q33 cigce8qa35 (analogy, key (3)), rev 2 → 3, hard t4 → mh t3**
- **Alt slots:** top left, top right, middle (which way the triangle points, which way the horseshoe opens), bottom left, bottom right. An empty slot says "nothing".
- **Check (×1.5):** the rule is that top and bottom swap, and each small shape keeps its side and the way it points.
  - (3): this is the result of the rule.
  - (1): the triangle points up and the horseshoe opens upward.
  - (2): the arrows are on the other sides.
  - (4): the arrows have not moved, and the triangle points up.
- **Key from the alt:** (3).
- **Explanation:** the old text was true but thin, and called the key "option 3". It now traces each part and gives a reason for each distractor.

**2024 Q37 tw06el6jnw (exact copy, key (2)), rev 1 → 2, mh t3 → medium t2**
- **Alt slots:** the top-right hook, the right-corner dot, the mark above the upright line, how thick the upright line is, and the end of the short line going up to the right.
- **Check (×3; centre and corner at ×6):**
  - (1) has three differences: the hook opens to the right, the upright line is thick, and there is no oval.
  - (3) has a half-white dot on the right corner.
  - (4) has a small white ring instead of the small black dot above the upright line.
  - (2) agrees with the question in every detail.
- **Key from the alt:** (2).
- **Explanation:** the old text was true but generic, and called the key "option 2". It now lists every difference.

**2024 Q71 r8xwad5th4 (series, key (3)), rev 2 → 3, hard t4 → mh t3**
- **Alt slots:** open side, arrow, dot.
- **Check (×1):**
  - (1) has the dot at the top right.
  - (2) is open on the right.
  - (4) has the arrow pointing down.
- **Key from the alt:** (3).
- **Explanation:** only the last sentence changed. "Option 3" became "Figure (3)", and one sentence with the three distractor reasons was added in EN and MR.

**2025 Q29 strub25ozv (water, key (4)), rev 1 → 2, hard t4 → medium t2**
- **Alt slots:** the four cells. The L-like and P-like signs are named by where the bar or bowl sits on the upright line ("bar at its foot (L)" / "bar at its head (Γ)", "bowl at its head (P)" / "bowl at its foot (Ь)"), so one fact has one length in every option.
- **Check (×1):**
  - (1) has an L that is not flipped.
  - (2) has a wide oval.
  - (3) has a P that is not flipped.
- **Key from the alt:** (4).
- **Explanation fixed:**
  - The EN text left out (3).
  - The MR text gave no reasons and ended "आकृती (4) बरोबर" ("correct"). Both now give the three reasons.

**2025 Q32 nekzisjf58 (analogy, key (1)), rev 1 → 2, mh t3 kept**
- **Alt slots:** the end of the lemon shape that has the small bump, and the quarter of the black square that is white (named by the two corners it lies between).
- **Check (×2, with the third figure half-turned by script):**
  - (2) has the white quarter at the upper left.
  - (3) has the bump still at the left end.
  - (4) has the white triangle unmoved.
- **Key from the alt:** (1).
- **Explanation fixed:**
  - The old text never mentioned the bump, which is (3)'s only fault.
  - It called the white quarter a "corner".
  - It gave no reasons for the distractors. All three are now given.

**2026 Q55 89dxa3scom (water, key (1)), rev 1 → 2, mh t3 → medium t2**
- **Alt:** the diagonals' four triangles are named. The slots are the two triangles the half-circle covers, then the triangle holding the black dot and the one holding the white dot.
- **Check (×4, against the question flipped by script):**
  - (2) has the half-circle over the top and right triangles.
  - (3) has it over the right and bottom triangles.
  - (4) has it over the left and top triangles, but with the dots swapped.
- **Key from the alt:** (1).
- **Explanation fixed:**
  - "The half-circle moves from below the centre to above it" was loose: the half-circle covers the left and bottom triangles.
  - "The black dot (lower right)" was also loose: the dot sits straight below the centre.
  - The explanation now names the triangles and gives all three reasons.

**PSS 2026 Q56 7s5uyryn6k (odd one out, key (3)), rev 1 → 2, mh t3 kept**
- **Alt slots:** where the head points, and the sides of the box holding the curved line, the wavy line and the triangle.
- **Check (×2 and ×6, scripted):**
  - (1) turned clockwise is the arrangement of (2), and (4) half-turned is the arrangement of (1).
  - (2) mirrored has the arrangement of (3).
  - At ×6, though, (3)'s wavy line is half a wave out of step with (2) mirrored. The turned pairs also show small offsets.
- **Key from the alt:** (3).
- **Explanation fixed:**
  - The old text said "the same picture turned round" and "a flipped (mirror) copy". Both are exact-copy claims that fail at ×6.
  - It now gives the arrangement test. Turn each figure so that the head points up: the curved line is then on the left in (1), (2) and (4), but on the right in (3).
- **Hint:** "is any one flipped?" gave the deciding test. It is replaced with the shipped odd-one-out hint.

## Transform claims and the ×6 rule

No explanation calls a distractor an exact transform. These are the transform claims that remain, and how I checked each one:
- **mliicpm697:** the relation is a quarter turn (anticlockwise, or clockwise), and figure (2) is the third figure under that turn. I checked this by coordinates and at ×1.5. The figures are simple line signs, and the claim is about where each sign goes.
- **9dx202nfwk:** this claim is about the **arrangement** only. (4) and (3) are (1)'s arrangement turned a quarter turn either way, checked by scripted overlay at ×2. I do not claim an exact copy, because the slanting line's angle differs. The half turn is used only to say where it would put the square and the star.
- **nekzisjf58:** the first pair's half turn is the relation. A scripted half turn at ×2 gives the same arrangement, but MSCE's drawing is not a pixel copy (the handle's slope differs). No answer is called a copy.
- **qsxi3ivhwc, strub25ozv, 89dxa3scom:** these are mirror and water rules, stated part by part. I checked them against the scripted mirror or flip at ×4 to ×6.
- **7s5uyryn6k:** the exact-copy claims were removed because they failed at ×6, as described above.

## Levels

| Item | Before | After | Why |
|---|---|---|---|
| mliicpm697 | hard t4 | **mh t3** | Relation plus one trap. (1) and (4) fall at a glance because their lines are still upright; (3) is the trap. This is the analogy norm. |
| qsxi3ivhwc | mh t3 | mh t3 | Two traps, one of them fine: (1) has the inside mirrored but not the outline, and (2) differs by a small tick. This is the u1arlx9buy / tl0qaqe70y shape. |
| 9dx202nfwk | hard t4 | **mh t3** | One turned arrangement and one odd figure, found by a handedness check. This is the fj7ev3iaw4 shape (hard t4 → mh t3 in batch 7). |
| cigce8qa35 | hard t4 | **mh t3** | Relation plus one trap. (1) and (4) fall at a glance; (2), with the arrows on the other sides, is the trap. |
| tw06el6jnw | mh t3 | **medium t2** | Each distractor falls on its own detail, visible at ×1, and no one feature separates all four. This is the kkzkmd02r9 shape. |
| r8xwad5th4 | hard t4 | **mh t3** | Three parts each move one quarter step round four places, and each distractor fails on one part. This is the 4qhamgcdhh series shape, simpler than the eight-part q2g14on5jz that was kept hard. |
| strub25ozv | hard t4 | **medium t2** | A water item where each distractor falls on one shape and no one feature separates all four. This is the s4x6m2ops0 shape. The label drops two notches; it is not t1. |
| nekzisjf58 | mh t3 | mh t3 | Relation plus two traps: (2) has the white quarter on the other side, and (3) has the bump left in place. |
| 89dxa3scom | mh t3 | **medium t2** | Water with one trap: (2) and (3) fall on where the half-circle is, and (4), with the dots swapped, is the trap. This is the s4x6m2ops0 shape. |
| 7s5uyryn6k | mh t3 | mh t3 | This is the batch 7 precedent itself. |

- Seven relabels, all downward. None goes to t1, and nothing is labelled easy.

## Hints

- **Replaced on three items** (EN and MR), each time with hint wording already shipped in the bank:
  - qsxi3ivhwc: the mirror hint;
  - 9dx202nfwk and 7s5uyryn6k: the odd-one-out hint.
  - The reasons are given above.
- **Kept on seven,** each of which names a method:
  - mliicpm697's turn hint. It says the relation is a turn, which the pupil sees at a glance; I kept it, but the reviewer may prefer the analogy hint.
  - cigce8qa35, r8xwad5th4, tw06el6jnw and nekzisjf58: these name a method.
  - strub25ozv and 89dxa3scom: these state the water method.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)", so all ten pass.

## Cue check (`apply.js --cues`: each answer clause runs from "(n) " to the next label, counted in code points)

| Item | Lengths (1/2/3/4) | Key | Unique longest | Cause |
|---|---|---|---|---|
| mliicpm697 | 124/**113**/112/124 | 2 | tie | |
| qsxi3ivhwc | 205/237/**204**/212 | 3 | (2) | print: (2)'s tick has an extra hook. The key is strictly shortest by 1 against (1), and the only difference is "left" against "right" for the tall side, which is a print fact. |
| 9dx202nfwk | 175/**170**/173/169 | 2 | (1) | wording varies with the slot values |
| cigce8qa35 | 160/164/**164**/162 | 3 | tie | |
| tw06el6jnw | 171/**179**/211/180 | 2 | (3) | print: the half-white dot |
| r8xwad5th4 | 53/51/**52**/54 | 3 | (4) | "pointing down" |
| strub25ozv | 127/124/127/**127** | 4 | tie | |
| nekzisjf58 | **73**/72/72/75 | 1 | (4) | "left and bottom corners" |
| 89dxa3scom | **95**/97/103/95 | 1 | (3) | "right and bottom" |
| 7s5uyryn6k | 85/86/**86**/84 | 3 | tie | |

- **Key strictly longest:** 0 of 10. **Key strictly shortest:** 1 of 10 (qsxi3ivhwc, print-caused as noted in the table).
- **One wording fix before writing:** nekzisjf58's key clause was strictly longest by one character, because "upper-right" is longer than "upper-left" and "lower-left". The quarters are now named by the two corners they lie between, in the alt's question text as well. That fix changed the distractor clauses as well as the key clause.
- **Same fact at two lengths:** none. These pairs were set up to have equal length:
  - "bar at its foot (L)" / "bar at its head (Γ)";
  - "bowl at its head (P)" / "bowl at its foot (Ь)";
  - "small circle" / "wide oval";
  - "upward" / "downward" appear in the same slot on every option.
- **Per-slot plurality:** the key leads on seven items. This is the usual print-inherent pattern, with MSCE's one-change distractors sitting round the key.
- **Banned words:** the script checks every alt against the batch 7 list plus "as in the question", and found 0 hits. It also checks the new explanation text for "correct", "बरोबर", "option n" and "पर्याय n", and found 0 hits. No alt or explanation calls an answer "mirror image of" anything.
- **Key positions:** 2, 3, 2, 3, 2, 3, 4, 1, 1, 3. These are fixed by the print.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl). It counts 1224 items: 1163 approved, 10 draft, 31 flagged and 20 retired.
- **Field diff against HEAD** (`diff.js`):
  - Line counts are unchanged, and only the ten lines changed. Every changed line is compact JSON.
  - No disallowed field changed.
  - `review.log` and `revisions` are append-only, with one entry each.
  - Field counts: alt 10, EN and MR explanation 10, label/toughness/pack level 7, EN and MR hint 3, rev 10, `tr.rev` 10.
- **`apply.js` guards:** the script aborts unless:
  - each line round-trips;
  - each item starts flagged with a batch 10 flag note, at the expected rev and key;
  - `tr.rev` equals rev and `tr.status` is draft;
  - each old explanation contains the expected phrase, and each replaced sentence occurs exactly once;
  - the pack level agrees with the label;
  - each alt has five "(n) " labels and no banned word.
- **Solve from the alt alone:** each alt leaves exactly the stored key: (2), (3), (2), (3), (2), (3), (4), (1), (1), (3). Each key also agrees with MSCE's final key in `key_note`.
- **Feedback:** the only lines that name these ids (alt batches 6 and 7, and line 38 of msse-pyq-old-2024) are already `fixed`. I raised no new feedback line, so there is no batch 10 feedback file.

## For the solver and reviewer

1. **qsxi3ivhwc (2):** its left tick's downward hook is small but clear at ×6 (`q62b`). It is visible at ×1 as a different shape.
2. **9dx202nfwk:** the old star clause was true against the half turn: (2)'s star is on the other side of the slanting line. The false part was the turned outline. Please check `q57a`.
3. **7s5uyryn6k:** the wavy-line phase check is in `q56b` (×6). The new explanation makes no copy claim.
4. **mliicpm697:** the added clockwise sentence rests on the M-over-W figure's symmetry, which I worked out by coordinates. The hint was kept; see Hints.
5. **strub25ozv** drops two notches (hard t4 → medium t2). The shape is the same as s4x6m2ops0 (batch 9, medium t2).
6. **Marathi:** ten changed MR explanations (one of them a single added sentence, on r8xwad5th4) and three changed MR hints (shipped wording) need the usual proofread. `tr.status` stays draft.
