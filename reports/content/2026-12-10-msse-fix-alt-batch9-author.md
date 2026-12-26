# msse-intel alt-text batch 9: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt9`, branch `msse-fix-alt-batch9` (head 3863937a, uncommitted when written).
- **Scope (10 items, flagged "Alt-text batch 9: generic answer-figure alt text"):** all MSCE PUP Class 5 old-format Paper 2 items, served in pack msse-4 only. All ten have a Marathi block.
  - `pup-pyq-2020.jsonl`: s24fj102u4 (Q46, mirror), rgn11y6xoh (Q47, mirror), s4x6m2ops0 (Q48, water), u1arlx9buy (Q49, water), 84bzjww8il (Q57, exact copy).
  - `pup-pyq-2021.jsonl`: 4qhamgcdhh (Q34, series), nbna2sy7h9 (Q36, mirror), 69qe132lya (Q45, analogy).
  - `pup-pyq-2022.jsonl`: 903xabc686 (Q30, odd one out), q2g14on5jz (Q37, series).
- **Fields changed:**
  - **On all ten:** `fig.alt`, `rev` +1, `content.mr.tr.rev` with it (`tr.status` stays draft), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Explanations (EN and MR) on eight.** They are unchanged on 84bzjww8il and 69qe132lya, which were checked and found true.
  - **Levels on three:** rgn11y6xoh, s4x6m2ops0 and 69qe132lya. `difficulty.label`, `difficulty.toughness` and `packs.msse-4.level` agree on all ten.
  - **Hint on one:** 903xabc686 (EN and MR).
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note`), `fixedOrder`, `notes` and `content/_pyq-keys/*`.
- **Revs:** q2g14on5jz goes 1 → 2 (its `revisions` array was empty and now has one entry). The other nine go 2 → 3.
- **Method:**
  - Each PNG was read at ×1, then at ×1.5 to ×6 using batch 6's `side.js` and batch 5's decoder. The sheets are in `%TEMP%\alt9\`:
    - `q46a`, `q47a`, `q48a` at ×2;
    - `q49a`–`q49g` at ×2.5 to ×6, with the question flipped top to bottom by script beside the answers, and the points and body lines at ×5 to ×6;
    - `q57a`–`q57c` at ×3 to ×6, with the question turned a quarter turn clockwise by script beside (2);
    - `q45a` at ×1.5;
    - `q37a` at ×1.6, with the eight part boundaries worked out from the corner coordinates for every sign in all eight figures.
  - Each alt was written first and solved from the alt alone (`apply.js --solve`), then compared with the key.
  - Edits were made by `%TEMP%\alt9\apply.js`: dry run first, then `--write`. The script also does `--cues`.
  - The field diff is `%TEMP%\alt9\diff.js`.
- **Visibility:** every letter, sign, mark, line and label (1) to (4) named in an alt or explanation can be seen in full in the print.

## Per item: before → after, key check, explanation

**2020 Q46 s24fj102u4 (mirror, key (1)), rev 2 → 3**
- **Before:** "…Four answer boxes with the two letters in different orders and orientations."
- **After:** the question box, with S and R written the usual way and the hatched mirror line on the right. Each answer has the slots left and right. Each letter is given as "a backward R (Я)" / "a backward S (Ƨ)" or "R/S facing forward".
- **Check (×2):**
  - (1) Я Ƨ.
  - (2) Я S.
  - (3) R Ƨ.
  - (4) Ƨ Я.
- **Key from the alt:** (1).
- **Explanation (EN and MR):** the old text was true. It now names the letter left facing forward in (2) (S) and in (3) (R), and says that (4) keeps the S first.

**2020 Q47 rgn11y6xoh (mirror, key (2)), rev 2 → 3**
- **Before:** "…Four answer circles with the signs in different places and orientations."
- **After:** each answer has four quarter slots (top left, top right, bottom left, bottom right), each with its sign and which way it faces.
- **Check (×2):**
  - (1): U, Ɔ / backward P, backward 5. Every sign faces the other way but stays in its old quarter.
  - (2): Ɔ, U / backward 5, backward P.
  - (3): as (2), except the U opens downward (∩).
  - (4): as (2), except the C faces forward.
- **Key from the alt:** (2).
- **Explanation (EN and MR):** the old text was true. The reasons for the distractors are now exact: (1) leaves each sign in its old quarter, (3) has the U opening downward, and (4) leaves the C facing forward.

**2020 Q48 s4x6m2ops0 (water, key (4)), rev 2 → 3**
- **Before:** "…Four answer squares with the letters in different places and orientations."
- **After:** slots for top, right, bottom and left. The A is given as "A on its point (∀)" or "A on its base".
- **Check (×2):**
  - (1): b, M, ∀, W. The letters are turned upside down but left in their old places.
  - (2): ∀, W, b, W.
  - (3): A, M, b, W.
  - (4): ∀, M, b, W.
- **Key from the alt:** (4).
- **Explanation (EN and MR):** the old text was true. (1)'s reason is now complete: the letters are turned upside down but not moved.

**2020 Q49 u1arlx9buy (water, key (3)), rev 2 → 3**
- **Before:** "…Four answer figures of the same frame with the bird and moon in different positions."
- **After:** the question figure in full. The frame has four rounded points. The bird faces left, with an eye at the upper left. An upward-arching curved line crosses its lower body. The moon is above its back on the right. A small diamond sits in the bottom point.
- **Answer slots:** head (where, and whether it has an eye), moon, the line across the body (high or low, arching up or sagging down), and the mark (which shape, in which point).
- **Check (×2.5 to ×6, with the question flipped by script):**
  - (1) is not turned: head and moon at the top, diamond at the bottom.
  - (2) has the head at the lower right with **no eye**. Its moon is low in the middle, and the diamond is at the top.
  - (3) has the head at the lower left with an eye, the moon at the lower right, a sagging line high up, and the diamond at the top.
  - (4) is like (3), but has **a small triangle** in the top point, and its line across the body **arches up**.
- **Key from the alt:** (3).
- **Explanation fixed (EN and MR):**
  - "the feet are at the top" was false. The bird has no feet; the mark is a small diamond in the frame's point.
  - "Figure 3 shows exactly this" made an exact claim, which I did not need and did not test at ×6.
  - "figures 2 and 4 change the bird's head or the small mark" is now exact for each figure.

**2020 Q57 84bzjww8il (exact copy, key (2)), rev 2 → 3**
- **Before:** "…Four answer squares with the dot and extra lines in different places."
- **After:** the question figure: a dot at the middle of the top side with a line from it to the bottom-right corner, and a line from the middle of the bottom side to the top-right corner. Answer slots: the dot's side; the line from the dot; the other line (from where, to where).
- **Check (×3 to ×6):**
  - (1): dot on the left side, line to the bottom right; other line from the right side to the bottom left.
  - (2): dot on the right side, line to the bottom left; other line from the left side to the bottom right.
  - (3): dot on the bottom side, line to the top right; other line from the top side to the bottom right.
  - (4): dot on the right side, line to the top left; other line from the left side to the top right.
- **Key from the alt:** (2). The quarter turns and the half turn of the question give (2) only.
- **Explanation:** unchanged. Its claim, "Figure 2 is the question figure turned a quarter turn clockwise", holds at ×6 against the scripted quarter turn (`q57c`), and its reasons for (1), (3) and (4) are true.

**2021 Q34 4qhamgcdhh (series, key (3)), rev 2 → 3**
- **Before:** "…four small signs … at its top, right, bottom and left points in different orders."
- **After:** every figure has slots for top, right, bottom and left.
- **Check (×1):**
  - The question figures go star/triangle/circle/square, then triangle/circle/square/star, then circle/square/star/triangle.
  - (1): star, nothing, square, circle (no triangle).
  - (2): triangle, star, square, circle.
  - (3): square, star, triangle, circle.
  - (4): square, circle, triangle, star.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** the last sentence only. "figures 1 and 2 have a sign missing or in the wrong place" was loose. It now says (2) has the triangle and the square swapped, and (1) has only three signs (no triangle, and the star still at the top).

**2021 Q36 nbna2sy7h9 (mirror, key (2)), rev 2 → 3**
- **Before:** "…Four answer boxes show the two letters in different orders, some of them turned round."
- **After:** the same left/right slots as Q46, using "a backward B (ᗺ)", "a backward N (И)" and "facing forward".
- **Check (×1):**
  - (1) ᗺ N.
  - (2) ᗺ И.
  - (3) И B.
  - (4) B И.
- **Key from the alt:** (2).
- **Explanation (EN and MR):** the old text was true but did not say how each distractor fails. It now gives one reason for each of (1), (3) and (4).

**2021 Q45 69qe132lya (analogy, key (1)), rev 2 → 3**
- **Before:** "…four answer figures, each with two capsules carrying small circles and dividing lines in different places."
- **After:** the first pair described in full (which circle has the plus where, and which half is split). Each answer capsule has slots for where its small circles are, how many there are, and which half is split by an upright line.
- **Check (×1.5):**
  - (1): left capsule, top half split with two circles below; right capsule, two circles on top with the bottom half split.
  - (3): the two capsules in the other order.
  - (2) and (4): one small circle each.
- **Key from the alt:** (1).
- **Explanation:** unchanged. It was checked and is true.

**2022 Q30 903xabc686 (odd one out, key (3)), rev 2 → 3**
- **Before:** "Four hexagons, each cut into six triangles holding the letters A, B, C, P, Q and R in different places."
- **After:** the hexagon's shape and triangle names, with each figure's letters read clockwise from the top.
- **Check (×1):**
  - (1) A P B R C Q.
  - (2) C Q A P B R.
  - (3) A P C R B Q.
  - (4) B R C Q A P.
- **Key from the alt:** (3).
- **Explanation fixed (EN and MR):** "so they are one hexagon turned" / "(एकच षट्कोन फिरवलेला)" was false. The letters stand upright in every figure, so the drawings are not turns of one another; only the ring order is shared. The clause is removed, and the rest is unchanged.
- **Hint replaced (EN and MR):** the old hint gave the whole deciding method: "Write the letters of each hexagon clockwise and see whether one ring is the same as another started at a different letter." It now has the odd-one-out hint already shipped on fj7ev3iaw4, byte for byte: "Compare the four figures and find what three of them share." / "चारही आकृत्यांची तुलना करा आणि तिघींमधील साम्य शोधा."

**2022 Q37 q2g14on5jz (series, key (4)), rev 1 → 2**
- **Before:** "…four answer hexagons with a dot, a sign and a triangle placed in different parts."
- **After:**
  - The alt now says how the eight parts are made and names them in clockwise order: top right of the upright line, upper right, lower right, bottom right of the upright line, bottom left of it, lower left, upper left, top left of the upright line.
  - Each figure has slots for the dot, the triangle (with which way it points, in the answers) and the + or × sign.
- **Check (×1.6, with the part boundaries computed from the corner coordinates):**
  - The dot goes top-left half → lower left → bottom-right half → upper right, which is 2 parts anticlockwise each time.
  - The triangle goes lower right → bottom-left half → upper left → top-right half, which is 2 parts clockwise each time.
  - The plus goes bottom-left half → upper left → top-right half → lower right, which is 2 parts clockwise each time.
  - So the fifth figure has the first figure's arrangement.
  - (1): the triangle points down and the plus is in the lower left.
  - (2): × instead of +.
  - (3): the dot is in the top-right half and the plus is in the lower left.
  - (4) has the first figure's arrangement.
- **Key from the alt:** (4).
- **Explanation (EN and MR):** the old reasons left out half of what is wrong in (1) and (3). It also said "plus at the bottom left", which could be read as the lower-left part, where (1) and (3) have it.
  - It now gives both faults for (1) and (3).
  - It names the parts the same way as the alt and says how the eight parts are made.

## Levels

| Item | Before | After | Why |
|---|---|---|---|
| s24fj102u4 | medium t2 | medium t2 (kept) | (2), (3) and (4) each fall on a different single feature (S facing forward, R facing forward, order), and no one feature separates all four. This is the kkzkmd02r9/vj69ssbq7b shape. |
| rgn11y6xoh | mh t3 | **medium t2** | (1) (signs left in their old quarters) and (3) (U opening down) fall at a glance, and (4) (C facing forward) is the one trap. Mirror-with-one-trap is medium t2 (batch 6 and 7 rulings; vj69ssbq7b, kkzkmd02r9). No one feature separates all four, so it is not t1. |
| s4x6m2ops0 | mh t3 | **medium t2** | (2) (W on both sides) and (3) (A upright) fall at a glance, and (1) (letters turned upside down but not moved) is the one trap. It has the same shape as kkzkmd02r9 (4), and water-with-one-trap is medium t2 (batch 6). |
| u1arlx9buy | mh t3 | mh t3 (kept) | There are two traps: (2) moves the head to the other side (with no eye), and (4) differs only in a small mark at the top point and the bend of one line, which is a fine detail. This is the tl0qaqe70y shape (two checks, one fine). |
| 84bzjww8il | mh t3 | mh t3 (kept) | Turns are allowed, and each distractor is a turned figure seen from the back. So the dot's side alone does not decide, since (2) and (4) share it, and each answer needs a handedness check. |
| 4qhamgcdhh | mh t3 | mh t3 (kept) | The movement has to be found first. (1) and (2) fall at a glance, and (4) (star and circle swapped) is the one trap: the relation-plus-one-trap norm. |
| nbna2sy7h9 | medium t2 | medium t2 (kept) | Same shape as s24fj102u4. |
| 69qe132lya | hard t4 | **mh t3** | The relation has to be found. Then (2) and (4) fall at a glance on the number of small circles, and (3) (copies in the other order) is the one trap. This is the analogy norm from batch 7 review line 5. |
| 903xabc686 | mh t3 | mh t3 (kept) | Six letters are read round four hexagons and compared as rings, and the odd one differs by one swapped pair. With the method hint gone, it plays at least medium-hard. |
| q2g14on5jz | hard t4 | hard t4 (kept) | Three signs move in two directions round 8 parts. (1) and (2) fall on shape, but (3) against (4) needs the dot's or the plus's cycle traced. This is the btsjxm7wq9/aktapadxdm shape, which the batch 7 review kept hard ("borderline"). It could be argued to be mh t3 under the relation-plus-one-trap norm; I kept the series precedent. |

- There are three relabels, all downward by one notch, and none to t1.
- No item is labelled easy.

## Hints

- **Changed on one item:** 903xabc686 (see above).
- **Kept on nine,** each of which names a method and no deciding feature:
  - the mirror/water "picture … check each answer one part at a time" hints (Q46, Q47, Q48, Q49);
  - the part hint (Q57, Q36);
  - "Follow each sign through the three figures, one sign at a time." (Q34);
  - the analogy method hint (Q45);
  - "Follow one sign at a time … count how many parts it moves each step." (q2g14on5jz). This says signs move by parts, which is a method, not a direction or a count.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)", so it passes on all ten.

## Cue check (`%TEMP%\alt9\apply.js --cues`; answer clauses counted in code points from "(n) " to the next label)

| Item | Lengths (1/2/3/4) | Key | Unique longest | Cause |
|---|---|---|---|---|
| s24fj102u4 | **47**/47/47/47 | 1 | tie | |
| rgn11y6xoh | 95/**95**/112/95 | 2 | (3) | print: (3) has a different glyph, "U opening down (∩)", where the others have "U" |
| s4x6m2ops0 | 53/53/48/**53** | 4 | tie | ((3) shortest: "A on its base") |
| u1arlx9buy | 149/149/**147**/146 | 3 | tie | |
| 84bzjww8il | 141/**141**/139/135 | 2 | tie | |
| 4qhamgcdhh | 55/56/**56**/56 | 3 | tie | |
| nbna2sy7h9 | 47/**47**/47/47 | 2 | tie | |
| 69qe132lya | **173**/171/173/171 | 1 | tie | |
| 903xabc686 | 16/16/**16**/16 | 3 | tie | |
| q2g14on5jz | 98/118/97/**118** | 4 | tie | |

- **Key strictly longest:** 0 of 10. **Key strictly shortest:** 0 of 10.
- **One item has a unique longest clause,** rgn11y6xoh (3), and that is print-caused: a different sign, not the same fact at two lengths.
- **Same-fact slots were set to equal length:**
  - "a backward R (Я)" against "R facing forward" (16/16), and the same on Q36;
  - "A on its point (∀)" in every answer that has it;
  - "+ sign" against "× sign".
- **Wording edits before writing, made only to bring the lengths level with neighbouring clauses** (none was made to a key clause to move it):
  - u1arlx9buy (2): "near the bottom, in the middle" → "at the lower middle" (was the unique longest, 160);
  - q2g14on5jz: "plus (+)" / "cross (×)" → "+ sign" / "× sign" ((2) was the unique longest by one character).
- **Per-slot plurality:** the key leads on 6 items (s24fj102u4, s4x6m2ops0, u1arlx9buy, 4qhamgcdhh, nbna2sy7h9, 903xabc686) and ties on q2g14on5jz. This is the usual print-inherent pattern: MSCE's one-change distractors sit round the key. In 903xabc686 the odd one is the key, so its shared letters lead. The slots are parallel, in the same order, and each value is a print feature.
- **Banned words:** `apply.js` checks every alt against the batch 7 list plus "as in the question", with 0 hits. "Mirror line" and "water line" name printed objects. No alt says "correct" or calls an answer a transform.
- **Key positions:** 1, 2, 4, 3, 2, 3, 2, 1, 3, 4, which is (1)×2, (2)×3, (3)×3, (4)×2. These are fixed by the print.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl). It counts 1224 items: 1163 approved, 10 draft, 31 flagged and 20 retired. The 10 drafts are this batch.
- **Field diff against HEAD** (`%TEMP%\alt9\diff.js`):
  - Line counts are unchanged, and only the ten lines changed (`git diff --stat`: 5/3/2 lines in the three files).
  - Every changed line is compact JSON.
  - No disallowed field changed.
  - `review.log` and `revisions` are append-only, with one entry each.
  - Field counts: alt 10, EN/MR explanation 8, level fields 3, EN/MR hint 1, rev 10, `tr.rev` 10.
- **`apply.js` guards:** the script aborts unless:
  - each line round-trips;
  - each item starts flagged, at the expected rev and key;
  - `tr.rev` equals rev and `tr.status` is draft;
  - each old explanation contains the expected phrase;
  - each replaced sentence occurs exactly once;
  - the pack level agrees with `difficulty.label`;
  - each alt has the five "(n) " labels and no banned word.
- **Solve from the alt alone:** each alt leaves exactly the stored key: (1), (2), (4), (3), (2), (3), (2), (1), (3), (4).
- **Feedback:** no open author line names these ten items. The older lines on 69qe132lya, 4qhamgcdhh and 903xabc686 in `msse-pyq-old-2021/2022` are already `fixed`. I raised no new feedback line.

## For the solver and reviewer

1. **u1arlx9buy (4):** the fault is two fine details, the small triangle in the top point and the line across the body arching up. Both are clear at ×5 to ×6 (`q49e`–`q49g`). (4) also has a short stray stroke inside the upper left, which the alt leaves out because nothing turns on it.
2. **84bzjww8il:** the explanation keeps its exact quarter-turn claim, checked at ×6 against the scripted turn (`q57c`). No distractor is called a transform.
3. **q2g14on5jz** is kept at hard t4 on the series precedent. If the reviewer applies relation-plus-one-trap here, mh t3 is the alternative, and nothing else depends on it.
4. **903xabc686:** the hint was replaced, which is outside the alt itself. The reason is in the revisions note.
5. **Marathi:** eight changed MR explanations (two of them a single sentence or clause) need the usual proofread, and the changed MR hint is shipped wording. `tr.status` stays draft.

## Round 2 (2026-12-10)

Input: solve report `reports/content/2026-12-10-msse-fix-alt-batch9-solve.md` (10/10 agree) and line 1 of `reports/content/feedback/msse-intel-fix-alt-batch9.jsonl` (84bzjww8il, explanation style). One item was touched, and only two things changed: its last explanation sentence (EN and MR) and its rev 3 `revisions` note. There was no rev bump: `tr.rev` stays 3, `review.status` stays draft, and no `review.log` entry was added (the batch 8 round 2 practice). No stem, option, key, alt, image, level, hint, `notes` or `_pyq-keys` changed.

1. **84bzjww8il (feedback line 1) → `fixed`.** The solver is right. Turns are allowed, so the dot's side alone does not rule anything out: an anticlockwise quarter turn also puts the dot on the left, and a half turn puts it at the bottom.
   - **Check:** I checked the print (`img/pup-2020-p2-both-q57.png`) against the question figure turned by script (x right, y up).
     - An anticlockwise quarter turn sends the line from the dot to the top-right corner. Figure (1) has it going to the bottom-right.
     - A half turn sends it to the top-left. Figure (3) has it going to the top-right.
     - The clockwise quarter turn (the key) ends both lines at the bottom corners. Figure (4) ends them at the top corners.
   - **Before (EN):** "Figure 1 puts the dot on the left, figure 3 at the bottom, and figure 4 joins the lines to the top corners."
   - **After (EN):** "Figure 1 has the dot on the left, as an anticlockwise quarter turn would, but the line from the dot goes to the bottom-right corner instead of the top-right. Figure 3 has the dot at the bottom, as a half turn would, but the line from the dot goes to the top-right corner instead of the top-left. Figure 4 has the dot on the right, as in figure 2, but joins its lines to the top corners instead of the bottom ones. These three are flipped copies, not turned ones."
   - **One change from the suggested wording:** for (3) I wrote "the line from the dot goes to the top-right corner" rather than "its lines go to the top-right corner", because (3)'s other line runs from the top middle to the bottom-right.
   - **MR:** the matching four sentences replace "आकृती 1 मध्ये टिंब डावीकडे, आकृती 3 मध्ये खाली, आणि आकृती 4 मध्ये रेषा वरच्या कोपऱ्यांना जोडल्या आहेत." They need the usual Marathi proofread.
2. **Revisions:** a "Round 2" sentence was appended to the rev 3 note.
3. **Feedback:** I appended a response line (`from: author`, `re` line 1, `status: fixed`, `fixedIn`, note). Line 2 is for the reviewer and was left alone.

**Self-check**
- **Edit script:** `%TEMP%\alt9\r2.js` (dry run first). It aborts unless:
  - the line round-trips;
  - the item is draft at rev 3, and its last revision is rev 3 dated 2026-12-10;
  - each replaced sentence occurs exactly once;
  - the key, stems, options, `fig`, hints, `notes`, `packs`, `difficulty`, `review`, `rev` and `tr` are all unchanged.
- **Diff:** `git diff --stat` shows 1 changed line in `pup-pyq-2020.jsonl`, plus the feedback file and this report.
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors**, 1 warning (the existing `pyq-accept` on pruaz9g6bl). Counts are 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
