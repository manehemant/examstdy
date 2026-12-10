# msse-intel alt-text batch 6: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt6`, branch `msse-fix-alt-batch6` (head e4228880, uncommitted when written).
- **Scope (10 items, flagged "Alt-text batch 6: generic answer-figure alt text"):**
  - `pss-pyq-2018.jsonl`: umpu4gwwcj (Q59, mirror), 8swy6i26fs (Q75, hidden figure).
  - `pss-pyq-2019.jsonl`: 36r9ohm0r3 (Q28, odd one out), eee37ond38 (Q29, odd one out).
  - `pss-pyq-2021.jsonl`: 7kv2d7vuvf (Q48, identical figure), mocz1pmq25 (Q49, complete the figure), du0mv4l6fu (Q63, mirror, Devanagari), pk8cirhu5c (Q64, water, letters), xd02pi7stp (Q65, water).
  - `ups-pyq-2026.jsonl`: d37o85p7qn (Q45, mirror, Devanagari digits). This is from the April 2026 paper, which is reserved for full papers. It is fixed the same way as the others.
- **Fields changed:**
  - **On all ten lines:** `fig.alt`, the EN and MR explanations, `rev` +1 (with `content.mr.tr.rev` moved with it), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Levels changed on nine:** all except 36r9ohm0r3. On each, `difficulty.label`, `difficulty.toughness` and `packs.msse-7.level` agree.
  - **Hints changed on two (EN and MR):** 7kv2d7vuvf and d37o85p7qn.
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note`), `fixedOrder`, `notes`, `tr.status` and `_pyq-keys`.
- **Revs:** one bump per item. 8swy6i26fs, 7kv2d7vuvf, mocz1pmq25 and d37o85p7qn go 1 → 2. The other six go 2 → 3.
- **Method:**
  - Zoomed crops (×1.6 to ×9) and side-by-side sheets of each question as printed, flipped top to bottom, reversed left to right or turned half a turn, laid against each answer (`%TEMP%\alt6\side.js`). This reuses batch 5's node PNG decoder; Python is not available.
  - For 7kv2d7vuvf, a whole-figure chamfer comparison of each answer against the question (`cmp.js`).
  - Each alt was written first, then solved from the alt alone, then compared with the key.
  - Scratch files are in `%TEMP%\alt6\`.
- **Visibility:** every figure, label (1) to (4), letter, digit and mark named in an alt or explanation is fully visible in the print.

## Per item: before → after, key check, explanation

**2018 PSS Q59 umpu4gwwcj (mirror, key (1)), rev 2 → 3**
- **Before:** "…Answers: four versions with the side marks and centre shading in different places."
- **After:** the question is described part by part: a black cap at the top (with two tiny white flecks found only in the question), a hatched cap at the bottom, a small circle on a stem at the left, a U-shaped loop at the right, and a middle circle with its right half black. The answer slots are top, bottom, left, right, and which half of the middle circle is black.
- **Answers as checked at ×2 to ×6:**
  - (2) is the question figure unchanged.
  - (3) lies on its side: loop at the top, small circle at the bottom, caps at the left and right, lower half of the middle circle black.
  - (4) has the side marks moved, but the hatched cap is at the top, the black cap at the bottom, and the right half of the middle circle is still black.
- **Key from the alt:** black cap at the top, loop at the left, small circle at the right, left half black. Only (1) fits.
- **Explanation fixed (EN and MR):** "the dotted bottom mark" was wrong, because the bottom cap is hatched. The explanation now says where each part goes and why (2), (3) and (4) are out.

**2018 PSS Q75 8swy6i26fs (hidden figure, key (3)), rev 1 → 2**
- **Before:** "…each triangle holds a star, a small circle and a cross. Answers: four triangles with a star, a circle, a cross and a corner arc in different places."
- **After:**
  - The hexagon's corners are named, and each of the six triangles is described: which outer corner holds the white circle, which holds the star, and the cross beside the centre arc.
  - Each answer is described by its arc (or none) and its three corners.
- **Check on the print:** all six triangles were checked. Going clockwise round the hexagon, each triangle has its white circle at the first outer corner and its star at the second. The cross is always beside the arc.
  - The upper-left triangle stands exactly like the answers, with its point at the top and the centre at its lower right. It holds the star at the top, the circle at the lower left and the cross by the arc.
- **Answers:** (1) has the cross and the circle swapped. (2) has the cross at the top and the star by the arc. (4) has no arc.
- **Key from the alt:** only (3) fits.
- **Explanation (EN and MR):** the old text was true but said only that the others "put the marks or the arc in the wrong places". It now names the upper-left triangle and gives each distractor's fault.
  - "Wrong places" did not fit (4), which has no arc at all.
  - The `notes` line still says "We did not check every triangle at pixel level". Notes are outside the allowed field set, so it is left. This round did check every triangle.

**2019 PSS Q28 36r9ohm0r3 (odd one out, key (4)), rev 2 → 3**
- **Before:** "Four squares, each with a five-pointed star… the points carry marks (a black corner, a small triangle, a star-shaped mark, a dot) in different positions."
  - This listed four marks. There are five: there is also a tip crossed by two lines.
- **After:** each star is described point by point, clockwise from its position: black dot, white triangle, asterisk, black tip, or tip crossed by two lines.
- **Check at ×3:** clockwise from the dot, the marks run as follows:
  - (1), (2) and (3): dot, asterisk, crossed tip, black tip, triangle.
  - (4): dot, triangle, asterisk, black tip, crossed tip.
- **Key from the alt:** (4).
- **Explanation (EN and MR):** now gives both orders. The old text said only "the marks sit in a different order".

**2019 PSS Q29 eee37ond38 (odd one out, key (4)), rev 2 → 3**
- **Before:** "Four ringed coins with a hatched rim; inside each, a rectangle split into four cells holding a circle, a small square, a black bar and a hatched strip, drawn at different angles."
- **After:** each coin gives four things: the side the black bar is on, the hatched half of the rim, the two cells beside the bar, and the two cells beside the ticked strip.
- **Check at ×3:**
  - (3) is (1) turned half a turn, and (2) is (1) at a tilt.
  - In all three, the hatched rim is on the bar's side. The strip-side cells hold a striped circle (next to the plain circle) and a plain square (next to the black square).
  - (4) is drawn at the same tilt as (1), but its hatched rim is on the side away from the bar. Its strip-side cells hold a striped square and a plain circle.
- **Key from the alt:** (4).
- **Explanation fixed (EN and MR):** "the parts are not in the same order round the box" did not say what differs. It now names both differences.
- **Wording:** the strip is called "ticked" (my first draft's "ruled" tripped the banned-word check on "rule").

**2021 PSS Q48 7kv2d7vuvf (identical figure, key (4)), rev 1 → 2**
- **Before:** "…Answer figures 1 to 4: four hexagons with similar designs."
- **After:** slots are the stick (stops at the cup, or rises above it), the cup (top edges and height in the hexagon), the loops (where they hang and end), and the base.
- **Whole-figure comparison (`cmp.js`):** (4) sits within about a pixel of the question (mean distance 0.85, max 3.8). The others score 2.6 to 3.4, with maxima of 15 to 27.
  - (1) and (2) have a bottle-shaped base with a neck, a stick that stops at the cup's dip, and loops that end above the base. In (2) the loops also rise into the cup.
  - (3) has the cup's top edges sloping up to their ends, and the cup and loops sit lower in the hexagon.
- **Key from the alt:** (4) is the only answer that agrees with the question on every slot.
- **Explanation (EN and MR):** now says what each distractor changes. The old text said only "differs in at least one part".
- **Hint:** the old hint ("Compare the top, the middle and the base…") listed the parts where the differences lie. It is now the generic part hint, worded as on the other 2021 items: "Compare each answer with the question figure one part at a time." / "प्रत्येक उत्तराकृती प्रश्नाकृतीशी एकेक भाग घेऊन तुलना करा."

**2021 PSS Q49 mocz1pmq25 (complete the figure, key (1)), rev 1 → 2**
- **Before:** "…Answer figures 1 to 4: quarter-circle pieces with different lines and a small notched shape."
- **After:** the question figure is described line by line:
  - the two lines through the centre;
  - which part of the hexagon shows: all of it except the right half of the top edge and the upper-right side;
  - the jigsaw outline at the centre, quarter by quarter: a tall block beside the upright line, a lower step beside the level line, and a notch between them. The notch curves down towards the level line in the upper-left quarter and up towards it in the lower quarters.
- **Answer slots:** the hexagon line, the line from the corner, and the corner outline.
- **Checks at ×2.5 and ×9:**
  - (1) and (3) both continue the hexagon (level at about 0.6R, then slanting down to the bottom edge at about 0.64R) and the 45° line.
  - In (3) the notch curves sideways towards the upright edge. In (1) it curves down, as the mirrored upper-left quarter requires.
  - (2) has one straight slant with no level part.
  - (4)'s line from the corner rises steeply to near the top of the arc.
- **Key from the alt:** (1).
- **Explanation (EN and MR):** now says what each line must do in the missing quarter, and why (2), (3) and (4) are out.

**2021 PSS Q63 du0mv4l6fu (mirror, Devanagari, key (4)), rev 2 → 3**
- **Before:** "…a curved band holding Devanagari letters written along it… Answer figures 1 to 4: boxes with the band and letters in different orientations."
- **After:**
  - The word is named. Turning the question a quarter turn clockwise reads साक्षर.
  - The question figure is described in full: the band bulges left, the word reads from the स at the bottom up to the र at the top, the tops of the letters lie along the band's left edge, and the क्ष's loop is left of its dotted stroke, which slants up to the right.
  - Answer slots: the band's bulge, the letter at the top, the edge the letters' tops lie along, and the direction of the क्ष's dotted stroke. All four answers have the loop on the right, so that is stated once.
- **Side-by-side checks at ×3:**
  - (4) is the question reversed left to right, exactly.
  - (1) is the question turned half a turn.
  - (2) is the mirror except that the क्ष's dotted stroke slants down to the left.
  - (3) has the letters as in the mirror but the band still bulging left.
- **Key from the alt:** (4).
- **Explanation fixed (EN and MR):** "The others flip it upside down or leave letters unturned" fitted none of them exactly. It now gives each distractor's fault, and calls (1) the half turn (checked).

**2021 PSS Q64 pk8cirhu5c (water, letters, key (2)), rev 2 → 3**
- **Before:** "…Answer figures 1 to 4: four-cell boxes with these letters in different orders and orientations."
- **After:** each answer is described cell by cell:
  - which way the Z's and the N's slanting strokes run;
  - where the M's peaks are;
  - which way the S's upper curve opens.
- **Check at ×1.6 against the question flipped top to bottom:**
  - (2) is the flip exactly.
  - (1) leaves the N as printed, and (3) leaves the M as printed.
  - (4) flips each letter where it stands but keeps N, S in the top row.
- **Key from the alt:** (2).
- **Explanation (EN and MR):**
  - "flipped upside down" is now "flipped top to bottom". A half turn leaves the N and the S unchanged, so the old wording pointed to (1).
  - "leaves N upright" is now "leaves the N as printed".
  - The Marathi explanation, which gave no distractor reasons, now matches the English.

**2021 PSS Q65 xd02pi7stp (water, key (1)), rev 2 → 3**
- **Before:** "…Answer figures 1 to 4: squares with the flower and line in different positions."
- **After:** slots are the flower's place, the corners the band joins, the two lobes with a doubled edge, the direction of the inner double line, and other marks.
- **Side-by-side checks at ×3:**
  - (1) is the question flipped top to bottom, exactly.
  - (2) is the same plus a thin curved line across its lower-left lobe.
  - (4) is the question reversed left to right, exactly.
  - (3) is laid out like the question turned half a turn: flower at the lower right, band from the top-left corner, the same doubled lobes and the same inner lines. It is drawn slightly differently, so the explanation does not call it the half turn.
- **Key from the alt:** (1).
- **Explanation (EN and MR):** "figures 2 and 3 change the flower or the position of the line" is now specific: (2) has the extra line, (3) puts the flower at the lower right with the band still from the top-left corner, and (4) is the left-right mirror.

**2026 UPS Q45 d37o85p7qn (mirror, Devanagari digits, key (4)), rev 1 → 2**
- **Before:** "…Answer figures: four versions of the reversed numerals with the hatching and arrow in different corners."
- **After:** each answer has the three digit shapes, the number of corner lines, and the arrow's corner and direction.
  - The digit shapes are described, not named: which way the curves bulge and where the blob is.
  - They are not named because a ६ facing the other way looks like a ३, and a ३ facing the other way looks like a ६.
- **Checks at ×2 to ×4:**
  - The question has three corner lines. So do (1), (2) and (4); (3) has two.
  - (1) leaves the arrow at the bottom left, pointing up to the right.
  - (2) has each digit facing the other way but in the order २, ३, ६.
- **Key from the alt:** (4).
- **Explanation fixed (EN and MR):** "figure (2) does not show the digits correctly reversed" was wrong. Each digit in (2) faces the other way; only the order is kept. The explanation now says that.
- **Hint:** the old hint ("Check the corner marks first, then the shape of each digit.") pointed at the corner lines, which decide (3) against (4). It is now the generic part hint.
- **`tr.status`:** "reviewed" on this item, set on 2026-12-06 for MSCE's printed Marathi. I left it unchanged because it is outside the allowed field set. The Marathi explanation and hint are ours and are new; see "For the reviewer".

## Levels

| Item | Before | After | Why |
|---|---|---|---|
| umpu4gwwcj | mh t3 | **medium t2** | (2) (unchanged) and (3) (on its side) fall at a glance. Only (4) is a trap: its side marks have moved, but the caps are swapped top for bottom. This is the 1hruo90l0e and znnlnrjvh9 shape. |
| 8swy6i26fs | hard t4 | **mh t3** | (4) falls at a glance (no arc). (1) and (2) each fail on one mark once the cross is seen beside the centre in every triangle. This is the hfwi98dtsx shape. It is easier than the tangle-type hidden figures (ycjdluiws8, 1bfot1qlsz, hard t4). |
| 36r9ohm0r3 | hard t4 | hard t4 | Five marks on stars at four tilts. The odd one shows only when the cyclic order is traced, as on eqd9nmeuc1 and e0hqktzvzj (hard t4). |
| eee37ond38 | hard t4 | **mh t3** | (1) and (4) are drawn at the same tilt, so their two differences show side by side. (2) and (3) only confirm which of the two is the odd one. It is easier than 36r9ohm0r3, where an order has to be traced; meb2pglgi9 and 7s5uyryn6k are mh t3. |
| 7kv2d7vuvf | hard t4 | **medium t2** | (1) and (2) fall at a glance on the bottle base. Only (3)'s sloping, lower cup is left, as on q953e39x8c and 8u7hgqclvr (identical figure, medium t2). |
| mocz1pmq25 | hard t4 | **mh t3** | (2) and (4) fall at a glance on a line. The near-twin (3) needs the notch carried over from the other quarters. This is the vdn8w7dh0p and q5pr77v1k0 shape; 3ouzhm2n0g and jh0df7abli are mh t3. |
| du0mv4l6fu | mh t3 | **medium t2** | (1) (स at the top) and (3) (band unchanged) fall at a glance. Only (2)'s dotted stroke is a trap. This is the znnlnrjvh9 shape. |
| pk8cirhu5c | hard t4 | **medium t2** | (4) falls at a glance on the rows. (1) and (3) each fail on one familiar upright letter. This is the sd9zvawss4 shape (water letters, medium t2 after the batch 4 solver call). |
| xd02pi7stp | mh t3 | **medium t2** | (3) and (4) fall at a glance (flower on the right). Only (2)'s thin extra line is a trap. This is the znnlnrjvh9 shape. |
| d37o85p7qn | mh t3 | **medium t2** | (1) (arrow) and (2) (digit order) fall at a glance. Only (3)'s two corner lines are a trap. This is the znnlnrjvh9 shape. |

- **No item plays easy.** Each keeps at least one trap that needs a part carried through the move, so none is labelled toughness 1.
- **Earlier one-notch cuts.** umpu4gwwcj, du0mv4l6fu and xd02pi7stp were cut from t4 to t3 on 2026-12-07, while their hints still stated the method. This batch takes them to t2 on the batch 4 and 5 precedents, as 6n1vqysms6 was in batch 5.

## Hints

- **Replaced on two items** (7kv2d7vuvf and d37o85p7qn), as described above. Both now carry "Compare each answer with the question figure one part at a time." / "प्रत्येक उत्तराकृती प्रश्नाकृतीशी एकेक भाग घेऊन तुलना करा." This is the wording already used on du0mv4l6fu, pk8cirhu5c and xd02pi7stp.
- **Kept on eight items:**
  - umpu4gwwcj: picture it in the mirror, one part at a time.
  - 8swy6i26fs: compare with the six triangles one at a time.
  - 36r9ohm0r3 and eee37ond38: find what three share.
  - mocz1pmq25: note where each line reaches the missing quarter.
  - du0mv4l6fu, pk8cirhu5c and xd02pi7stp: the generic part hint.
  - Each names a method and no deciding feature.
- **Checked against the diff:** `diff.js` lists `content.en.hint` and `content.mr.hint` as changed on exactly 7kv2d7vuvf and d37o85p7qn.
- **Hint-plus-options test:** the options are "Figure (n)". The only word a hint shares with them is "figure", and no hint settles an option.

## Clause lengths, the key's rank (rank 1 = longest) and slot agreement

Slot values are compared after the slot label. For 36r9ohm0r3 the slots are positions, so its marks are compared as a sequence read clockwise from the dot.

| Item | (1) | (2) | (3) | (4) | Key | Key's rank | Slots in plurality (1/2/3/4) | Closest pair (slots shared) |
|---|---|---|---|---|---|---|---|---|
| umpu4gwwcj | **109** | 110 | 110 | 110 | 1 | 4 | **4**/3/0/3 | 1-2, 1-4 (2 of 5) |
| 8swy6i26fs | 108 | 108 | **108** | 87 | 3 | 1–3 | 2/2/**4**/3 | 3-4 (3 of 4) |
| 36r9ohm0r3 | 145 | 153 | 148 | **149** | 4 | 2 | 5/5/5/**2** | 1-2, 1-3, 2-3 (5 of 5) |
| eee37ond38 | 245 | 269 | 247 | **246** | 4 | 3 | 3/1/1/**3** | 1-4 (2 of 4) |
| 7kv2d7vuvf | 167 | 168 | 202 | **176** | 4 | 2 | 3/3/3/**4** | 1-2, 3-4 (3 of 4) |
| mocz1pmq25 | **288** | 283 | 305 | 268 | 1 | 2 | **3**/2/2/2 | 1-2, 1-3, 1-4 (2 of 3) |
| du0mv4l6fu | 148 | 148 | 145 | **146** | 4 | 3 | 3/4/3/**4** | 1-2, 2-4, 3-4 (3 of 4) |
| pk8cirhu5c | 212 | **212** | 209 | 212 | 2 | 1–3 | 3/**4**/3/0 | 1-2, 2-3 (3 of 4) |
| xd02pi7stp | **215** | 256 | 216 | 216 | 1 | 4 | **5**/4/1/2 | 1-2 (4 of 5) |
| d37o85p7qn | 244 | 244 | 242 | **244** | 4 | 1–3 | 4/3/4/**5** | 1-4, 3-4 (4 of 5) |

- **Length:** the key is strictly longest in none.
  - In my first draft of 7kv2d7vuvf the key was strictly shortest (176 against 189 to 202). The distractors' base clause was cut to "a bottle shape with a neck", which leaves the key at rank 2.
  - The two long distractor clauses describe real extra content in the print: xd02pi7stp (2)'s thin extra line and eee37ond38 (2)'s tilted cells.

**Cue rates: expected hits out of 10, ties broken at random (a guess is 2.5).**

| Rule | Batch 6 | vs guess | Pooled with batches 3–5 |
|---|---|---|---|
| Longest | 1.00 | −1.5 | |
| Shortest | 2.00 | −0.5 | |
| Per-slot consensus (most plurality slots) | 8.00 | +5.5 | 26.3 / 40 (66%) |
| Near-twin, **pick** (a closest pair at random, then a member at random) | 4.08 | +1.58 (+15.8 points) | with batch 5's 2.83: 6.9 / 20 (35%) |
| Near-twin, **membership** (key is in a closest pair) | 8.17 | | 21.6 / 40 |
| Unique closest pairs that hold the key | 3 of 3 (8swy6i26fs 3-4, eee37ond38 1-4, xd02pi7stp 1-2) | | |
| Odd one out (fewest slot agreements) | 1.00 | −1.5 | |
| "Never the odd one out" removes the key | 1.00 / 10 | | 5.0 / 40 (13%) |
| Most bigram share with the question text | 2.17 | −0.33 | batches 1–6: 18.4 / 55 (33%) |
| Least bigram share | 2.50 | 0 | |
| Most unigram share | 3.08 | +0.58 | |
| "Never the least unigram share" removes the key | 1.75 / 10 | | 4.5 / 40 (11%) |

- **Unigram stoplist** (batch 5 feedback line 6): `a an the of to and in at on its it with from by is are each one every this that`. Words are matched as `[a-z0-9'ऀ-ॿ]+`, lower-cased, so Devanagari letters count as words.
- **Consensus (+55)** is print-inherent, as the batch 3 and 4 rulings say. The eight items that are not odd-one-out score 7.5 of 8 between them.
  - In each of these, MSCE built the distractors from the key by changing one part (a mirror against a flip, one letter or digit, one mark), so the key sits at the centre of the four.
  - On the two odd-one-out items the rule works the other way: the key is the outlier by design, and consensus scores 0.5 of 2. The odd-one-out pick is the task itself there.
- **Near-twin pick (+15.8 points)** is just over the 15-point line. All three unique closest pairs hold the key, and each is a one-detail near-twin in the print: 8swy6i26fs (4) lacks the arc, eee37ond38 (1) is drawn at the same tilt as the key, and xd02pi7stp (2) has the extra thin line.
  - A sighted pupil gets the same signal by looking, and the alts use parallel slot wording in the same order for all four options. I call it print-inherent; no edit.
- **Key positions:** 1, 3, 4, 4, 4, 1, 4, 2, 1, 4. These are fixed by the print (`fixedOrder`, past paper).

## For the reviewer

- **Nine relabels.** This is more than batches 4 and 5. Every one is a downward move to a named precedent. The item set is mostly hard t4 labels from the old-format import, which predate the batch 4 standard.
  - pk8cirhu5c (hard t4 → medium t2) and 7kv2d7vuvf (hard t4 → medium t2) drop two notches. If the reviewer prefers mh t3 for either, nothing else depends on it.
- **36r9ohm0r3 kept at hard t4.** This is the one item where I judged the trace of five marks round a tilted star genuinely multi-step.
- **d37o85p7qn `tr.status`:** it is "reviewed" (MSCE's printed Marathi, proofread at import). Its Marathi explanation and hint are new this round and have not been proofread. I did not change `tr.status`, because it is outside the allowed field set.
  - The coordinator may want to set it to draft, or have the new Marathi proofread before release.
- **xd02pi7stp (3)** is laid out like the half turn but drawn slightly differently, so the explanation describes it rather than naming the move.
- **du0mv4l6fu (1)** was checked against a half-turned copy and agrees part for part, so the explanation names it.
- **Odd-one-out alts.** For 36r9ohm0r3 the alt lists the points clockwise from each star's own position, not from the dot. A blind solver still has to align the cyclic orders, as a sighted one does.
- **Marathi:** ten changed explanations and two new hints need the usual proofread. The hint wording is the one already used on the 2021 items. `tr.status` stays draft on nine items; d37o85p7qn is covered above.
- **Banned-word check:** the edit script checks every alt for these words: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed, identical. There are no hits. "Mirror line" and "water line" name printed objects.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl).
  - Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Edit script safeguards** (`%TEMP%\alt6\apply.js`, dry run first). It aborts unless:
  - each line round-trips through JSON;
  - each item starts flagged, at the expected rev, with `tr.rev` equal to rev and the expected key;
  - each old explanation contains an expected phrase (EN and MR);
  - the pack level agrees with `difficulty.label` before a relabel;
  - each alt has the four answer clauses and no banned word.
- **Field diff against HEAD** (`%TEMP%\alt6\diff.js`): only the allowed fields changed, on only these ten lines, and the line counts are unchanged.
  - The old `revisions` and `review.log` arrays are exact prefixes, each followed by one new entry.
  - Rev is +1 with `tr.rev` equal on each, and status went flagged → draft.
  - Hints changed on 2, levels on 9, explanations (EN and MR) on 10, as stated.
- **Solve from the alt alone:** done for all ten before comparing with the key. Each alt leaves exactly the stored key.
- **Feedback:**
  - `msse-intel-fix-alt-batch5.jsonl` line 6 (cue reporting, to author) → `fixed`: this report gives the near-twin pick rate beside membership, the unique closest pairs and the stoplist.
  - Line 5 (mm8wysqs29 style) stays open; that item is not in this batch. Line 7 is addressed to the solver.
  - No open author line names any of these ten items. The earlier lines on d37o85p7qn, umpu4gwwcj, du0mv4l6fu, xd02pi7stp and pk8cirhu5c are all closed (fixed).

## Round 2

- **Author:** xp-content-author, 2026-12-10. **Input:** `reports/content/2026-12-10-msse-fix-alt-batch6-solve.md` (10/10 agree) and feedback lines 1 to 3 in `reports/content/feedback/msse-intel-fix-alt-batch6.jsonl`.
- **Touched:** three items (8swy6i26fs, eee37ond38, 7kv2d7vuvf). There is no rev bump: each item's round 1 `revisions` entry is extended with a "Round 2 (2026-12-10 …)" sentence. `review.log`, `review.status` (draft), stems, options, keys, images, hints, `tr` and `_pyq-keys` are unchanged.
- **Scripts:** `%TEMP%\alt6\apply2.js` (dry run first, then write), `cues2.js` (the round 1 cue scoring, reading the alts from the files) and `diff2.js` (round 2 field diff against HEAD).

### Level calls

| Item | Round 1 | Round 2 | Reason |
|---|---|---|---|
| 8swy6i26fs | mh t3 | **medium t2** | I accept the solver's call. The answer triangle (upper left) already stands in the hexagon the way the answers do, so nothing has to be turned or carried over in the head. Every distractor also breaks the cross-beside-the-arc pairing that each of the six triangles shows at ×1: (4) has no arc, and (1) and (2) move the cross away from the arc. My round 1 precedent, hfwi98dtsx (mh t3), doesn't fit, because there every digit has to be reversed in the head. |
| eee37ond38 | mh t3 | **medium t2** | I accept the solver's call. "Is the hatched rim on the black bar's side?" can be read in each coin on its own, with no turning one coin onto another and no order to trace, and (4) is the only coin where the answer is no. (1) and (4) are drawn at the same tilt, so the difference shows at a glance. My round 1 precedents, meb2pglgi9 and 7s5uyryn6k (mh t3), each need a cyclic order or a mirror traced. That is the real gap, and it puts this item a notch below them. |

`difficulty.label`, `difficulty.toughness` and `packs.msse-7.level` agree on both. Neither plays t1: in 8swy6i26fs the pupil still has to find the one upright triangle among six, and in eee37ond38 the pupil has to see that (2) and (3) keep the rim-bar relation at a tilt.

### 8swy6i26fs `notes`
- **Appended, old sentence kept:** "Update 2026-12-10 (alt-text batch 6): every triangle has since been checked on the print, and all six agree with the alt; this replaces the sentence before."
- `diff2.js` confirms that the new `notes` starts with the old text unchanged.

### eee37ond38 alt (the solver's optional nit, taken)
- **Change:** (2) "hatched part of the rim: the left half" → "the lower-left half".
- **Print check:** on `q29a.png`, (2)'s hatching runs from about 10 o'clock round to about 5 o'clock. That is the lower-left half, which is consistent with its bar "along the lower-left side".
- **Cue effect:** (1) and (2) no longer share the rim slot. Literal per-slot consensus on this item moves from a two-way tie (0.5) to the key alone (1.0). Batch total: consensus 8.0 → **8.5/10**.
  - Rotation-aware scoring is unchanged: (1), (2) and (3) are one coin, as the solver scored it.
  - The closest pair is still (1)-(4), the only one. The near-twin pick stays 4.08.
  - I chose the truer wording over the half point on a literal-text rate. The rate is print-inherent: a sighted pupil sees (2) at its tilt too.

### 7kv2d7vuvf base wording (alt, EN, MR)
- **Print check (×2 crop `q48z.png` and the round 1 overlay `q48d.png`):** in Q, (3) and (4), the stick lines curve out into the base just under the inner loop, behind the outer loop. That makes a bottle with high, hidden shoulders. (1) and (2) have the shoulders well below the loops, with a long neck showing.
- **Alt, question figure:**
  - Before: "The base is a straight-sided block standing on the hexagon's bottom edge."
  - After: "The stick widens into the base, which stands on the hexagon's bottom edge; the base's shoulders, where its sides curve out from the stick, sit just under the inner loop, behind the outer loop."
- **Alt, base slot:**
  - (1) and (2): "shoulders well below the loops, with a long neck showing".
  - (3) and (4): "shoulders just under the inner loop, behind the outer loop".
- **EN:**
  - Q and (4): "…and the base's shoulders, where the stick widens into the base, sit just under the inner loop, behind the outer loop."
  - (1) and (2): "Figures (1) and (2) have a stick that stops at the cup, loops that end above the base (in figure (2) they also rise into the cup), and the base's shoulders well below the loops, with a long neck showing."
- **MR:**
  - Q and (4): "…आणि तळाचे खांदे (जिथे दांडी रुंद होऊन तळ बनते) आतल्या फासाच्या लगेच खाली, बाहेरच्या फासामागे आहेत."
  - (1) and (2): "आकृती (1) व (2) मध्ये दांडी कपापाशीच थांबते, फास तळाच्या वरच संपतात (आकृती (2) मध्ये ते कपाच्या आतही जातात), आणि तळाचे खांदे फासांच्या बरेच खाली असून लांब मान दिसते."
- **Checks:**
  - The script aborts if "straight-sided", "bottle-shaped", "ठोकळा" or "बाटली" is left in the alt or either explanation.
  - The alt has no banned word.
  - Clause lengths are now 197 / 198 / 238 / **212**, so the key is still rank 2.
  - The key was already the top bigram and unigram share on this item in round 1, and the batch totals are unchanged (most bigram 2.17, most unigram 3.08).

### d37o85p7qn: Marathi strings for the reviewer to proofread
`content.mr.tr.status` stays "reviewed", as instructed. These two MR strings were changed in round 1 and haven't been proofread yet.
- **`content.mr.explanation`:** "उजवीकडील आरशात डावी-उजवी बाजू बदलते: अंकांचा क्रम डावीकडून ६, ३, २ होतो आणि प्रत्येक अंक उलट दिशेला तोंड करतो, कोपऱ्यातील रेघा वर-डावीकडच्या कोपऱ्यात जातात आणि तीनच राहतात, आणि बाण खाली-उजवीकडच्या कोपऱ्यात जाऊन वर-डावीकडे दाखवतो. आकृती (4) मध्ये सर्व भाग असेच आहेत. आकृती (1) मध्ये बाण खाली-डावीकडेच राहून वर-उजवीकडे दाखवतो, आकृती (2) मध्ये प्रत्येक अंक उलट दिशेला आहे पण क्रम २, ३, ६ तसाच आहे, आणि आकृती (3) मध्ये कोपऱ्यात तीनऐवजी दोनच रेघा आहेत."
- **`content.mr.hint`:** "प्रत्येक उत्तराकृती प्रश्नाकृतीशी एकेक भाग घेऊन तुलना करा."
  - This is the same wording as on du0mv4l6fu, pk8cirhu5c and xd02pi7stp.
- The Marathi stem and options are MSCE's printed text and were not touched.

### Cue rates after round 2 (`cues2.js`, same scoring as round 1)
- **Changed:** consensus 8.50 (was 8.00), from the eee37ond38 nit above.
- **Unchanged:**
  - longest 1.00, shortest 2.00;
  - most bigram 2.17, least bigram 2.50;
  - most unigram 3.08, "never least unigram" 1.75;
  - odd one out 1.00;
  - near-twin membership 8.17 and pick 4.08;
  - unique closest pairs 3 of 3 holding the key.

### Self-check
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **`diff2.js` against HEAD:** only three lines changed, and no other fields.
  - 8swy6i26fs: level fields, `revisions`, `notes`.
  - eee37ond38: level fields, `fig.alt`, `revisions`.
  - 7kv2d7vuvf: `fig.alt`, EN and MR explanations, `revisions`.
  - Revs are unchanged, `revisions` has the same length with only the last note extended, and `review` is identical.

### Feedback
`msse-intel-fix-alt-batch6.jsonl`:
- **Lines 1 to 3 (to author)** → `fixed`, each with `fixedIn` and a note.
- **Line 4** is the solver's line to the reviewer, already `fixed`, and was not touched.
