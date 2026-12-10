# msse-intel alt-text batch 11: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt11`, branch `msse-fix-alt-batch11` (head 01aaadda; changes not committed when this was written).
- **Scope (10 items, flagged "Alt-text batch 11: generic answer-figure alt text"):**
  - `ups-pyq-2026.jsonl` (MSCE UPS Class 7, April 2026, pack msse-7, reserved for full papers): 8e823x1aaq (Q39, water), ie3q8ex5qh (Q46, mirror), m6m0cazra0 (Q48, analogy), 9rb1cbyvxy (Q57, exact copy), bga15vxht4 (Q68, hidden figure).
  - `pss-pyq-2021.jsonl` (msse-7): jeowzi0mge (Q47, hidden figure), 1yskrw9sgr (Q51, paper folding), 5fk08io75f (Q52, paper folding).
  - `pup-pyq-2017.jsonl` (msse-4): jq9zm32h9i (Q38, series).
  - `pup-pyq-2023.jsonl` (msse-4): he0n7atf3l (Q63, series).
  - Six of them (jeowzi0mge, 1yskrw9sgr, 5fk08io75f, jq9zm32h9i, he0n7atf3l, bga15vxht4) are the "short generic answer summary" kind. I handled them as batch 1 did (muaj2on6ty, y7jmwzi3sp): every line of the question figure with its ends, each answer part by part or line by line.
- **Fields changed:**
  - **On all ten:** `fig.alt`, `rev` +1, `content.mr.tr.rev` to match, one appended `revisions` entry, `review.status` flagged → draft, one appended `review.log` entry.
  - **EN and MR explanation on nine** (all but 1yskrw9sgr, whose explanation is true and was kept).
  - **Levels on five:** `difficulty.label`, `difficulty.toughness` and the pack level, which agree on all ten.
  - **Hints on two** (EN and MR), both shipped wording: ie3q8ex5qh and bga15vxht4.
  - **`tr.status`:** "reviewed" on the five UPS 2026 items (MSCE's printed Marathi, proofread at import) and left so, as batch 6 did with d37o85p7qn; "draft" on the other five. See "For the reviewer" item 1.
  - **Not changed:** stems, options, keys, `fixedOrder`, images, provenance (including `key_note`), `notes`, `content/_pyq-keys/*`.
- **Revs:** 1yskrw9sgr and jq9zm32h9i 2 → 3; the other eight 1 → 2.
- **Method:**
  - Each PNG at ×1, then zoomed ×1.5 to ×8 with batch 6's `side.js`, with the question mirrored or flipped by script beside the answers where a transform matters. Sheets in `%TEMP%\alt11\`: `q39a`–`q39c`, `q46a`–`q46e`, `q57a`, `q57tl`/`q57tr`/`q57br`/`q57bl`, `q57tr5` (×4.5), `q68a`–`q68d`, `q47a`, `q47b`, `q51a`, `q51b`, `q52a`, `q52b`, `q38a`, `q38b`.
  - `prof.js` counts dark-line crossings along offset radii of each circle (Q57's hatch lines).
  - `hid2.js` (new; batch 7's `hid.js` extended to search every shift over the whole question figure, scales 0.85 to 1.15) fits each hidden-figure answer onto the question figure and writes overlays (`q68fit1-4`, `q47fit1-4`).
  - The edits were made by `%TEMP%\alt11\apply.js` (dry run, then `--write`); `--cues` gives the lengths; `diff.js` gives the field diff.
- **Visibility:** every mark named in an alt or explanation is visible in the print at ×1 (the smallest are Q68's 6 px overshoot of (4)'s slanting line, named in the alt only, and Q47's 12 px gap between the eye shape's points and the circle).

## Per item: key check and explanation

**UPS 2026 Q39 8e823x1aaq (water, key (2)), rev 1 → 2, mh t3 → medium t2**
- **Alt slots:** the star's black point, the crescent's black half, the leaf's black half. The star's points are named "upper/lower right-hand point" and the crescent's ends "upper/lower point", so each fact has one length (all four clauses 99).
- **Check (×2 and ×3, against the question flipped by script):** the question star points down with the lower of its two right-hand points black; flipped, that is the upper right-hand point. The crescent's black half is by its right-hand end, which becomes the upper end. The leaf's black half goes from the lower to the upper half.
  - (1): crescent half by the lower point. (3): star's lower right-hand point and leaf's lower half. (4): star's lower right-hand point and crescent's lower half.
- **Key from the alt:** (2).
- **Explanation fixed:** the old text gave no distractor reasons, and its Marathi said "सर्व छायांकित भाग बरोबर" ("correct"). It now traces each shape and gives all three reasons.

**UPS 2026 Q46 ie3q8ex5qh (mirror, key (3)), rev 1 → 2, mh t3 kept**
- **Alt slots:** arrow cut-out, mark at the upper right of the blade, mark at the lower left, lines across the handle.
- **Check (×1.3 to ×6, question mirrored by script):** (1) has the dot and ring swapped; (2)'s cut-out is a block arrow pointing down to the left (head corner at the lower left with both barbs, ×6 sheet `q46e`); (4) has four lines across the handle (counted at ×2.5: three in the question and in (1) to (3)).
- **Key from the alt:** (3).
- **Explanation fixed:** "figure (2) has a different arrow shape" was loose, and "figure (4) flips correctly" (MR "बरोबर उलटली") called a distractor correct.
- **Hint:** "Follow the arrow, the small circle and the dot one by one" named the parts that rule out (1) and (2). Replaced with the shipped mirror hint (the batch 10 wording, 12 items).

**UPS 2026 Q48 m6m0cazra0 (analogy, key (4)), rev 1 → 2, hard t4 kept**
- **Alt slots:** top-right cell (top shape first), bottom-left cell. The third figure's lower shapes are bars with rounded ends; the old alt and explanation called them ovals. All four clauses are 82 characters (the same words in different orders).
- **Check (×1):** by place, the bottom-right shape goes on top of the top-right cell over the top-left shape, and the top-right shape on top of the bottom-left cell over the bottom-left shape. That gives (4). (1) has each cell's pair the other way up, (2) has the two cells' pairs swapped, (3) has both.
- **Key from the alt:** (4) by place. **A colour reading also fits the first pair and gives (3)** (black shape on top in each cell). See "For the reviewer" item 2 and feedback line 1.
- **Explanation:** the old text was true but gave no reasons. It now gives all three, and says why (3) follows colour rather than place.
- **Level kept hard t4:** four shapes into two cells in a set order, plus a trap that fits the first pair. This goes beyond the relation-plus-one-trap norm.

**UPS 2026 Q57 9rb1cbyvxy (exact copy, key (1)), rev 1 → 2, hard t4 → medium t2**
- **Alt slots:** top-left short line, top-right parallel lines (count), top-right line from the centre, bottom-right line from the centre (runs on / stops).
- **Check (×2.5 to ×4.5, plus `prof.js` crossings):** the question's top-right quarter has three lines parallel to the square's side (crossings at 25, 46, 67 px from the centre, side at 89) and a crossing line from the centre.
  - (1): same in every quarter.
  - (2): two parallel lines (32, 59).
  - (3): the top-right quarter is **the same as the question's** (25, 46, 67, 88; `q57tr5`). Its only difference is the bottom-right line from the centre, which stops at the square's side.
  - (4): no top-left short line and no top-right line from the centre.
- **Key from the alt:** (1).
- **Explanation fixed:** "figure (3) has extra lines in the top-right quarter" was **false** (it came from the 2026-12-06 solver line 181). (3)'s real difference is now given.

**UPS 2026 Q68 bga15vxht4 (hidden figure, key (1)), rev 1 → 2, hard t4 kept**
- **Alt:** every question line with its ends: the three upright lines, the bottom level line, the V with arms at about half a right angle, the capsule, and both waves (where each dips). Each answer is described line by line in drawing order, with the angle of every slanting line. Correction made while writing: the side upright lines are about two thirds of the way out, not halfway (which would make the V's arms steeper than 45°).
- **Check (`hid2.js` over the whole figure, best fit):** (1) mean 0.39 px, 4.8% of ink more than 3 px off; (2) 15.3%; (3) 33.0%; (4) 18.9%. Overlays show the off lines.
- **Faults that hold wherever the shape is placed:**
  - The V's arms are the question's only slanting lines (45°).
  - (2)'s long line is about 53°, measured from end points at ×2.5.
  - (4)'s line slanting up to the right is about 28°.
  - (3) has two lines slanting up to the right that are not in one straight line.
- **Key from the alt:** (1).
- **Explanation:** the placement of (1) is kept, and its two short upright lines are added. The distractor reasons are new.
- **Hint:** "Look for the curved piece of each answer shape inside the circle" sent pupils inside the circle, but (1)'s curved piece is the circle's own edge. Replaced with the shipped hidden-figure hint from ei8333fmpu (EN and MR).

**PSS 2021 Q47 jeowzi0mge (hidden figure, key (1)), rev 1 → 2, hard t4 → mh t3**
- **Alt:** the question is described part by part: the diagonals, the circle (about 3/5 of the square's width), the bone, and the eye shape, whose points stop short of the circle. Each answer is described line by line. The answer boxes are the size of the question square (frames 190 to 193 px against 192).
- **Check (`hid2.js`):** (1) 0% of ink more than 3 px off; (2) 3.5%, all on its curve's run out to the circle; (3) 13.8%, its level line; (4) 7.5%, its long upright line above the bone and its straight-cut lobe.
- **Key from the alt:** (1).
- **Explanation:** the old text was true but generic. It now places each line of (1) and names each distractor's missing line.
- **Level:** (3) and (4) each fall on one line seen at a glance. (2) is the one fine trap. This is the y7jmwzi3sp and 3zwe407njj shape (mh t3).

**PSS 2021 Q51 1yskrw9sgr (paper folding, key (3)), rev 2 → 3, hard t4 kept**
- **Alt:** the solid eighth slice; the triangle at the centre (one side on each fold line, third side at right angles to the slanting fold); the horn piece, which starts at the circle and touches the slanting fold. Answers are described by the centre shape and by the count and places of the crescents.
- **Check (×5 and ×1.6):** the triangle unfolds to a square on its corner (its far vertex is the midpoint of the hypotenuse that the reflection makes). The horn joins its reflection into one crescent per diagonal. Result: diamond plus four crescents = (3). (1) has two crescents, (2) has three (one at the top on the upright line), (4) has an upright square.
- **Key from the alt:** (3).
- **Explanation unchanged** (EN and MR). It is true, including "Figures 1 and 2 have too few crescents".
- **Level:** the bank's paper-folding norm (hard t4).

**PSS 2021 Q52 5fk08io75f (paper folding, key (3)), rev 1 → 2, hard t4 kept**
- **Alt slots:** the arrowheads' backs, the shapes beside the centre, the shapes at the edges.
- **Check (×5, ×2):**
  - The half arrowhead has a notched back, so the unfolded arrowheads are notched.
  - The flat rectangle (about 22 × 10 px) stands on the level fold. It doubles to about 22 × 20, a square.
  - The rounded piece on the left edge sits on the fold and unfolds into two lobes.
  - (1) has single bumps and tall rectangles (about 22 × 37). (2) has arrowheads with a straight back. (4) has upright ovals.
- **Key from the alt:** (3).
- **Explanation fixed:** "a small square near the centre" was loose (it is a flat rectangle until unfolded), and there were no distractor reasons.
- **Level:** the bank's paper-folding norm (hard t4).

**PUP 2017 Q38 jq9zm32h9i (series, key (4)), rev 2 → 3, mh t3 → medium t2**
- **Alt:** the old alt said all four answers were "fish facing left". That is **false for (1)**. The new slots are head, dot near the head, and the five-sided shape's corner.
- **Check (×2.5, ×3):** in all four problem figures the corner points to the tail. (1) has the head to the right, (2) has the corner pointing left (towards the head), (3) has no dot.
- **Key from the alt:** (4).
- **Explanation:** the old text was true but gave no reasons. It now gives all three, and says the corner always points to the tail.
- **Level:** the answer is the first figure's position again, and each distractor falls on one detail. This is the kkzkmd02r9 / strub25ozv shape.

**PUP 2023 Q63 he0n7atf3l (series, key (1)), rev 1 → 2, hard t4 → mh t3**
- **Alt slots:** cross-bar (which end of which line), cloud quarter, dot quarter, plus the handle's direction in the question figures.
- **Check (×1):** the handle turns clockwise; the cross-bar goes bottom, left, top, so next right; the cloud goes anticlockwise LL, LR, UR, so next UL; the dot alternates LR/UL, so next UL. That gives (1). (2) has the bar at the left and the cloud and dot UR. (3) has the bar at the top of the handle's line and the dot LL. (4) has the cloud UR.
- **Key from the alt:** (1).
- **Explanation:** the old text gave reasons for (4) only. It now gives all three.
- **Level:** with the handle fixed by the answers, two checks decide (the bar, then the cloud). This is the r8xwad5th4 series shape.

## Transform and copy claims

- No explanation calls a distractor an exact copy or an exact transform.
- **Water/mirror (8e823x1aaq, ie3q8ex5qh):** the claims are stated part by part, and each was checked against the scripted flip or mirror at ×2 to ×6.
- **Analogy (m6m0cazra0):** the claim is about where each shape goes, checked cell by cell.
- **Hidden figures:** each "(1) is all there" claim rests on the sliding fit, where (1) is at most 1.0 px off for jeowzi0mge and 4.8% of ink more than 3 px off for bga15vxht4 (line ends). The distractor faults are absent lines or wrong angles, not placement claims.

## Levels

| Item | Before | After | Why |
|---|---|---|---|
| 8e823x1aaq | mh t3 | **medium t2** | Water item with two checks (star, then crescent); no one feature separates all four (s4x6m2ops0 shape). |
| ie3q8ex5qh | mh t3 | mh t3 | Two traps, one fine ((4)'s extra handle line), as on qsxi3ivhwc. |
| m6m0cazra0 | hard t4 | hard t4 | The colour reading fits the first pair and leads to (3). |
| 9rb1cbyvxy | hard t4 | **medium t2** | Exact copy; each distractor fails on its own detail, all visible at ×1 (tw06el6jnw shape). |
| bga15vxht4 | hard t4 | hard t4 | A tangle; (2) differs by an 8° steeper line. |
| jeowzi0mge | hard t4 | **mh t3** | Two distractors fall at a glance and one is a fine trap (y7jmwzi3sp shape). |
| 1yskrw9sgr | hard t4 | hard t4 | Bank paper-folding norm. |
| 5fk08io75f | hard t4 | hard t4 | Bank paper-folding norm. Each distractor falls on one shape, so the reviewer may judge mh t3; I kept the norm. |
| jq9zm32h9i | mh t3 | **medium t2** | Each distractor fails on one detail, and the answer repeats figure 1. |
| he0n7atf3l | hard t4 | **mh t3** | Two checks decide (r8xwad5th4 shape). |

- Five relabels, all downward. None is labelled easy and none goes to t1.
- **Printed-easy check:** I looked for one feature that separates all four answers on each item and found none.

## Hints

- **Replaced (EN and MR, shipped wording):**
  - ie3q8ex5qh: the mirror hint.
  - bga15vxht4: "Trace each answer shape on the question figure." / "प्रत्येक उत्तर आकृती प्रश्नाकृतीवर गिरवून पाहा." (ei8333fmpu, approved).
  - The reasons are given above.
- **Kept on eight,** each of which names a method:
  - 8e823x1aaq's shaded-half check;
  - m6m0cazra0's track-each-shape hint, which steers towards the place reading but settles nothing on its own;
  - 9rb1cbyvxy's quarter check;
  - jeowzi0mge's trace hint;
  - the two folding hints;
  - jq9zm32h9i's generic series hint;
  - he0n7atf3l's part-by-part hint.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)", so all ten pass.

## Cue check (`apply.js --cues`; clause from "(n) " to the next label, code points)

| Item | Lengths (1/2/3/4) | Key | Unique longest | Unique shortest | Cause |
|---|---|---|---|---|---|
| 8e823x1aaq | 99/**99**/99/99 | 2 | tie | tie | |
| ie3q8ex5qh | 157/158/**157**/156 | 3 | (2) | (4) | print: "down to the left"; "four" |
| m6m0cazra0 | 82/82/82/**82** | 4 | tie | tie | |
| 9rb1cbyvxy | **160**/158/165/154 | 1 | (3) | (4) | print: "stops at the square's side"; "none" ×2 |
| bga15vxht4 | **456**/454/513/546 | 1 | (4) | (2) | prose; number of lines in the piece |
| jeowzi0mge | **328**/267/299/405 | 1 | (4) | (2) | prose; (4) has the most parts |
| 1yskrw9sgr | 82/127/**77**/71 | 3 | (2) | (4) | print: third crescent; "level sides" |
| 5fk08io75f | 99/133/**132**/132 | 3 | (2) | (1) | "straight back" one character longer; (1) has single bumps |
| jq9zm32h9i | 95/93/91/**94** | 4 | (1) | (3) | "to the right"; "none" |
| he0n7atf3l | **90**/91/90/91 | 1 | tie | tie | |

- **Key strictly longest:** 0 of 10. **Key strictly shortest:** 0 of 10.
- **Wording fixes before writing (three):**
  - **8e823x1aaq:** in the first draft the key was strictly shortest (93 against 94/98/99), because "right-hand point" and "right point" are shorter than "lower-right point" and "lower-left point". The star's points are now "upper/lower right-hand point" and the crescent's ends "upper/lower point", which gives equal lengths for every fact.
  - **bga15vxht4 and jeowzi0mge:** the key was strictly shortest in the first draft, because (1) was written more tersely ("a V"). I brought (1) to the same grain as the others: each line of the V, the arc's path and the box contact. On bga15vxht4 an over-long first fix (492, strictly longest) was trimmed to 456.
  - **5fk08io75f:** "small ovals" became "upright ovals" and "plain triangles" became "with a straight back", so the key was no longer strictly longest.
- **Banned words:** the script checks the alts against the batch 10 list plus "odd" (0 hits), and the new explanations for "correct", "बरोबर", "option n", "पर्याय n", "mirror image of", "exact copy", "same picture" and "only the first/second…" (0 hits).
  - One false hit was fixed: "माशाबरोबर" ("with the fish") contains "बरोबर". It now reads "माशासोबत".
- **Per-slot plurality:** the key leads on 9rb1cbyvxy (4/3/3/2), ie3q8ex5qh and 5fk08io75f. This is print-inherent (one-change distractors).
- **Key positions:** 2, 3, 4, 1, 1, 1, 3, 3, 4, 1. These are fixed by the print.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl). It counts 1224 items: 1163 approved, 10 draft, 31 flagged, 20 retired.
- **Field diff against HEAD** (`diff.js`):
  - Only the ten lines changed, and each is compact JSON.
  - No disallowed field changed.
  - `review.log` and `revisions` are append-only, with one entry each.
  - Field counts: alt 10, EN and MR explanation 9, label/toughness 5, pack level 5 (msse-7 3, msse-4 2), EN and MR hint 2, rev 10, `tr.rev` 10.
- **`apply.js` guards:** the script aborts unless:
  - each line round-trips;
  - each item starts flagged with the batch 11 flag note, at the expected rev and key, in the expected pack;
  - `tr.rev` equals rev and `tr.status` is the expected value;
  - each old explanation contains the expected phrase;
  - the pack level agrees with the label;
  - each alt has five "(n) " labels after the answer cut and no banned word.
- **Solve from the alt alone:** (2), (3), (4)\*, (1), (1), (1), (3), (3), (4), (1). Each agrees with the stored key and with MSCE's final key in `key_note`. \*m6m0cazra0: see "For the reviewer" item 2.
- **Feedback:**
  - The only earlier lines on these ids (msse-pyq-2026 lines 174, 181, 185 and msse-pyq-old-2021 line 111) are already `fixed`. Line 181's suggested wording was the source of the false clause on 9rb1cbyvxy, now corrected.
  - New: `reports/content/feedback/msse-intel-fix-alt-batch11.jsonl` line 1 (m6m0cazra0, to the reviewer, info).
  - Open but outside scope: batch 10 line 4 (9dx202nfwk, "changes" for "turns"). That item is approved and not flagged, so it was not touched.

## For the solver and reviewer

1. **Marathi on the UPS 2026 items:** `tr.status` is "reviewed". With `tr.rev` moved to the new rev, the new Marathi explanations (all five) and the replaced Marathi hint (ie3q8ex5qh, bga15vxht4; both shipped wording) would ship as reviewed once the items are approved. They need the reviewer's Marathi proofread, as d37o85p7qn had in batch 6. The PSS and PUP items stay draft.
2. **m6m0cazra0:** the colour reading (black shape on top in each cell) fits the first pair as well as the place reading, and gives (3). The official key is 4 (both media), and the place reading is the usual one. The explanation now says why (3) follows colour, not place. Please rule (feedback line 1).
3. **9rb1cbyvxy:** please confirm on `q57tr5` (×4.5) that (3)'s top-right quarter matches the question's (three parallel lines plus the crossing line). The old explanation said otherwise.
4. **bga15vxht4:** angles were measured from line end points at ×2.5: V arm 45°, (2) 52.8°, (4) 27.8°. The explanation's distractor faults are angle and collinearity facts, so they do not depend on where a piece is placed.
5. **jeowzi0mge:** (2)'s fault is the 12 px gap between the eye shape's points and the circle (`q47a`, ×3). The fit overlay `q47fit2` shows it.
6. **Levels to rule on:** keeping hard t4 on 5fk08io75f (bank folding norm, against one-detail distractors) and on bga15vxht4.

## Round 2 (after the blind solve)

- **Input:** `reports/content/2026-12-10-msse-fix-alt-batch11-solve.md` and feedback lines 2 to 5. Keys matched 10/10; four items touched.
- **Method:** `%TEMP%\alt11\r2apply.js` (exact replacements, each found once; dry run, then `--write`), with crops from `r2z.js` (Q51 ×5, Q52 ×7, Q68 ×2). `r2diff.js` gave the field diff against HEAD 5b17dbe8.
- **Rules kept:**
  - no rev bump: each item's batch 11 `revisions` entry has a "Round 2 (...)" note added at its end, and earlier entries are untouched;
  - `review.log` is not touched (the items stay draft);
  - `tr.rev` and `tr.status` are unchanged;
  - no `_pyq-keys` change;
  - the other 228 lines in the four files are byte-identical.
- **Correction to round 1:** the 1yskrw9sgr entry above says the alt gave the triangle's third side. It did not, and the solver was right.

| Item | Field | Before | After |
|---|---|---|---|
| 1yskrw9sgr | `fig.alt` | "a small triangle at the centre, with one side on the level line and one on the slanting line;" | "... with one side on the level line, one on the slanting line, and its third side meeting the slanting line at a right angle;" |
| 1yskrw9sgr | EN / MR explanation | "figure 3", "Figures 1 and 2", "figure 4" / "आकृती 3", "आकृती 1 व 2", "आकृती 4" | bracketed: "figure (3)", "Figures (1) and (2)", "figure (4)" / "आकृती (3)", "आकृती (1) व (2)", "आकृती (4)" |
| 5fk08io75f | `fig.alt` | "a flat rectangle, wider than tall"; "a rounded piece against the left edge, sitting on the level line." | "a flat rectangle, about twice as wide as tall"; "a rounded piece against the left edge, most of a round disc, resting on the level line on a narrower base than its widest part." |
| m6m0cazra0 | `provenance.pyq.key_disputed` / `key_dispute` | absent | `true` / the note quoted below |
| m6m0cazra0 | EN / MR explanation, last sentence | (3) "follows colour, not place" | (3) also fits the first pair under the colour reading, so the item can be read two ways; MSCE's key follows place (the column reason kept) |
| bga15vxht4 | `fig.alt` | upper wave "dips to its lowest just right of the middle line"; (1) "dipping in the middle" | "dips to its lowest about two fifths of the way from the middle line to the right upright line, near the V's right arm,"; (1) "dipping to its lowest right of the middle" |

- **Checks against the print:**
  - **Q51 (×5):** the triangle's third side runs at 45°, down to the right, square to the slanting fold, so it opens into a square on a corner, which is (3).
  - **Q52 (×7):** the rectangle is about 2.1 : 1. The rounded piece is about 175 px at its widest and about 130 px at its foot.
  - **Q68 (×2):** the upper wave is lowest about 0.4 of the way from the middle line to the right upright, where the V's right arm crosses it. (1)'s wave is the same line, so its clause was changed to match. Without that, a reader could take (1)'s "in the middle" as a difference from the question.
- **m6m0cazra0 key dispute:**
  - **Why:** the bank sets `key_disputed` when a second option is as defensible as the key, for example 97twqy3o6q ("So 6 is defensible too ... the official key stays").
  - **What stays the same:** `key`, `key_note`, level (hard t4) and the hint.
  - **Scoring:** full papers still score by MSCE's (4).
  - **Practice:** the item is a reserved 2026 item, so it is already out of practice. With the flag it stays out after the reserve ends.
  - **key_dispute text:** "A colour reading fits the first pair as well: in each filled cell of the second figure the black shape sits above the white one. Applied to the third figure it gives figure (3) (black bar above white circle, black circle above white bar), so (3) is defensible too. MSCE's final key gives figure (4), which follows each shape by its place; the official key stays. Kept in the full past paper as printed and scored there by the official key, but left out of practice."
  - **New EN last sentences:** "Figure (3) also fits the first pair if you follow colour instead of place (each cell of the second figure has its black shape on top), so the item can be read two ways. MSCE's key follows place, the usual reading in these papers; because the black shapes are in the right-hand column in the first figure but in the left-hand column in the third, moving each shape by its place puts the white shapes on top."
- **Marathi changed on the five UPS 2026 items (`tr.status` reviewed; please proofread):**
  - **Only m6m0cazra0's explanation.** The last sentence is replaced by: "जागेऐवजी रंग पाहिला (दुसऱ्या आकृतीतील प्रत्येक कप्प्यात काळा आकार वर आहे) तर आकृती (3) सुद्धा पहिल्या जोडीशी जुळते, म्हणून हा प्रश्न दोन प्रकारे सोडवता येतो. MSCE ची उत्तरसूची जागेनुसार आहे, आणि या प्रश्नपत्रिकांत आकार सहसा जागेनुसारच पाहिले जातात; पहिल्या आकृतीत दोन्ही काळे आकार उजव्या स्तंभात आहेत, तर तिसऱ्या आकृतीत ते डाव्या स्तंभात आहेत, म्हणून प्रत्येक आकार त्याच्या जागेनुसार हलवल्यास पांढरे आकार वर येतात."
  - **No other Marathi changed in round 2.** bga15vxht4's change is to the English-only alt. The round 1 Marathi on all five (explanations, and the ie3q8ex5qh and bga15vxht4 hints) still needs the proofread asked for in item 1 above.
- **Cue lengths (answer clauses, same basis as round 1):**
  - 1yskrw9sgr 82/127/77/71 and 5fk08io75f 99/133/132/132 are unchanged; the edits are in the question part.
  - bga15vxht4 is now 504/454/513/546. The key (1) is neither longest nor shortest.
  - The banned-word checks on the alts and explanations found 0 hits.
- **Self-check:**
  - Field diff: 4 lines changed, all compact.
  - Changed fields:
    - 1yskrw9sgr: alt, EN and MR explanation, revisions;
    - 5fk08io75f: alt, revisions;
    - m6m0cazra0: EN and MR explanation, `key_disputed`, `key_dispute`, revisions;
    - bga15vxht4: alt, revisions.
  - Nothing outside the allowed set changed, and every revision entry was only extended.
  - Solve from the alt alone: 1yskrw9sgr now gives (3) only (an upright third side would be needed for (4)). 5fk08io75f gives (3) from the stated ratio and the narrow base.
  - Validator (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl). It counts 1224 items: 1163 approved, 10 draft, 31 flagged, 20 retired.
- **Feedback:** author responses appended as lines 7 to 10 (`status: fixed`), one each for lines 2 (m6m0cazra0), 3 (1yskrw9sgr), 4 (5fk08io75f) and 5 (bga15vxht4). Lines 1, 2 and 6 are addressed to the reviewer and are left open for the reviewer to rule on.
