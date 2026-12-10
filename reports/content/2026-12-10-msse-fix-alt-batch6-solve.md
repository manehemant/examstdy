# Alt-text batch 6: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt6`, branch `msse-fix-alt-batch6` (head e3d7fea3). Read only.
- **Keyless copies:** the four `%TEMP%\strip-keys\*-2026-12-10T05-26-*.jsonl` files from the operator. I checked that they carry no key, explanation, hint, review, revisions or notes. The option order is kept, because the images print (1) to (4) (`fixedOrder: true`). I recorded every alt-only and image answer and my level views before I ran the key extractor (`%TEMP%\alt6-solve\keys.js`). I didn't open the source jsonl, `content/_pyq-keys/*` or the author report before that point. I avoided the author's scratch files in `%TEMP%\alt6\` (`items.txt`, `apply.js`) and used only the batch-5 review tools (`%TEMP%\alt5rev\crop.js`, `cue.js`), with outputs in `%TEMP%\alt6-solve\`.
- **Zoom:** Node v24 works. I cropped with `crop.js` at ×2 to ×4, and built mirror and water transforms of the question figure (`fliph`, `flipv`) to compare against the options. See "Zoom record" for what was left at ×1.

## Result
All 20 solves (alt only and image, for each of the 10 items) agree with the stored key. Every alt is true to the print and leaves exactly one answer, with no key cue. All ten explanations (EN and MR) are correct. All hints name a method only, and none passes the hint-plus-options test.

Verdicts: 7 agree, 2 level-mismatch (minor), 1 style (minor).
- I endorse 7 of the author's 9 relabels.
- I'd take **8swy6i26fs** and **eee37ond38** one notch further, from mh t3 to medium t2.
- 36r9ohm0r3 at hard t4 is agreed, though it is borderline.

## Per item
1. **umpu4gwwcj (PSS 2018 Q59, mirror, medium t2): (1)/(1), AGREE.**
   - **Solve:** the mirror keeps the black cap at the top and the hatched cap at the bottom, moves the U loop to the left and the circle on its stem to the right, and puts the black half of the middle circle on the left.
   - **Zoom (×4):** the hatching runs "/" in Q and "\" in (1), correctly mirrored. (2) is Q unchanged, and (4) swaps the caps but keeps the right half of the circle black.
   - **Alt nit:** the two white flecks on Q's black cap are absent from every option's cap. The print does this, the alt states it ("with two tiny white flecks" on Q only), and it decides nothing.
   - **Explanation and level:** the explanation is correct. **mh t3 → medium t2 agreed:** (2) and (3) fall at a glance, and (4) is the one trap.
2. **8swy6i26fs (PSS 2018 Q75, hidden figure, mh t3): (3)/(3), AGREE on key; LEVEL-MISMATCH (minor).**
   - **Solve:** three of the six triangles stand upright: upper-left (TL, L, O), upper-right (TR, O, R) and bottom (O, BL, BR). Only the upper-left one has its arc at the lower right, with the star at the top, the circle at the lower left and the cross by the arc. That is (3). The upper-right triangle has its arc at the lower left and the bottom triangle has its arc at the top, so neither matches any option. I checked every triangle against the alt's corner list, and all six hold.
   - **Explanation:** correct.
   - **Level:** the key triangle sits in the hexagon already upright, in the answers' orientation, so no rotation is needed. (4) falls on the missing arc, and (1) and (2) each swap two marks that are plain at ×1. **This plays medium t2, not mh t3** (compare mocz1pmq25, where a feature has to be carried over).
   - **Notes nit:** `notes` still says "We did not check every triangle at pixel level", which rev 2 now contradicts.
3. **36r9ohm0r3 (PSS 2019 Q28, odd one out, stars, hard t4): (4)/(4), AGREE.**
   - **Zoom (×2):** the clockwise order from the dot is D, asterisk, crossed tip, black tip, triangle in (1), (2) and (3). In (4) it is D, triangle, asterisk, black tip, crossed tip, which is neither a turn nor a mirror of the others.
   - **Explanation:** gives exactly these orders, and they are correct.
   - **Level: hard t4 kept, agreed, but borderline.** A neighbour check on the dot settles it in under a minute: it sits between the asterisk and the triangle in (1) to (3), and between the triangle and the crossed tip in (4). Most class 7 to 8 students will trace all five marks under four tilts instead, so hard is defensible.
4. **eee37ond38 (PSS 2019 Q29, odd one out, coins, mh t3): (4)/(4), AGREE on key; LEVEL-MISMATCH (minor).**
   - **Zoom (×2):** (3) is (1) turned half a turn, cell by cell and rim included. (2) is (1) turned a little, with the bar at the lower left and the hatching round the left and lower-left rim. (4) has the hatched rim away from the bar, and a striped square and a plain circle by the strip.
   - **Explanation:** correct.
   - **Level:** (1) and (4) are drawn at the same tilt, so the hatched rim on opposite sides shows at a glance. A check of (2) and (3) ("hatching on the bar's side") then settles it in seconds. **This plays medium t2.** The author's own reason for mh is the side-by-side contrast, and that contrast is what makes it quick.
   - **Alt nit:** in (2), "hatched part of the rim: the left half" is closer to "the lower-left half" on the print. It is consistent with the bar and changes nothing.
5. **7kv2d7vuvf (PSS 2021 Q48, identical figure, medium t2): (4)/(4), AGREE; STYLE (minor, alt and explanation).**
   - **Zoom (×3):** Q and (4) match line for line. (3) has the sloping cup set lower, and (1) and (2) have the stick stopping at the cup and a separate bottle base below the loops.
   - **Alt wording:** the alt (and the EN and MR explanations) call Q's base "a straight-sided block" and contrast it with "(1)/(2) a bottle shape with a neck". On the print, Q's stick lines also widen into the base, just under the loops, behind the outer loop. Q is a bottle too, with its shoulders high and hidden; in (1) and (2) the shoulders are low and the neck is visible below the loops. The contrast still picks (4), but "straight-sided block" undersells Q.
   - **Level: hard t4 → medium t2 agreed.** The two-notch drop is right: (1) and (2) fall at a glance, and only (3)'s cup is left.
6. **mocz1pmq25 (PSS 2021 Q49, complete the figure, mh t3): (1)/(1), AGREE.**
   - **Zoom (×3 on Q, ×4 on corners):** the two lower quarters of the jigsaw outline mirror each other about the upright line, and the upper-left quarter mirrors the lower-left about the level line. So the top-right quarter is the upper-left mirrored about the upright line: tall block beside the upright edge, notch curving down, step to the right. That is (1). (3)'s notch curves towards the left edge, (2) has no level hexagon edge, and (4)'s line is too steep. The hexagon's top edge sits about 0.64 of the radius above the centre, so "about two thirds" holds.
   - **Explanation:** correct.
   - **Level: hard t4 → mh t3 agreed.**
7. **du0mv4l6fu (PSS 2021 Q63, mirror, Marathi word, medium t2): (4)/(4), AGREE.**
   - **Solve:** I mirrored Q (×3) and compared it with (2) to (4) (×2). In the mirrored Q the dot sits up and to the left of the क्ष loop, which matches (4). In (2) the dot is down and to the left.
   - **(1) is Q turned half a turn:** it has the स at the top, and the tops of the letters lie along the right edge.
   - **Explanation and level:** the explanation is correct. **mh t3 → medium t2 agreed**, though it is borderline, because the deciding stroke is small. It is visible at ×1 once you know where to look.
8. **pk8cirhu5c (PSS 2021 Q64, water, letters, medium t2): (2)/(2), AGREE.** Rows swap, and each letter flips top to bottom: the Z's stroke runs TL to BR, the M becomes a W, the N becomes an И and the S becomes an Ƨ. (1) keeps the N and (3) keeps the M. The explanation is correct. **hard t4 → medium t2 agreed:** hard was far too high, and the two-notch drop is right.
9. **xd02pi7stp (PSS 2021 Q65, water, medium t2): (1)/(1), AGREE.**
   - **Solve:** a top-to-bottom flip of Q (×3) matches (1) line for line. Q has no thin curved line anywhere, so (2)'s extra line on the lower-left lobe is a real print difference, visible at ×1.
   - **(4) is a left-right mirror:** checked as the flower at the upper right, with the doubled lobes at the upper left and lower right.
   - **Explanation and level:** the explanation is correct. **mh t3 → medium t2 agreed.**
10. **d37o85p7qn (UPS 2026 Q45, mirror, digits, medium t2): (4)/(4), AGREE.**
    - **Solve:** I mirrored Q (×2.5): three corner lines move to the top left, and the arrow moves to the bottom right, pointing up to the left. (3) has two lines (×2 confirms), (1)'s arrow is not moved, and (2) keeps the order २ ३ ६ with each digit turned the other way.
    - **Alt:** describes the shapes, not the digit names, which is right because a turned ६ reads as ३.
    - **Explanation and level:** the explanation is correct. **mh t3 → medium t2 agreed.**

## Author's level calls
| Item | Author | My view | Call |
|---|---|---|---|
| umpu4gwwcj | mh t3 → medium t2 | medium t2 | agree |
| du0mv4l6fu | mh t3 → medium t2 | medium t2 (borderline) | agree |
| xd02pi7stp | mh t3 → medium t2 | medium t2 | agree |
| d37o85p7qn | mh t3 → medium t2 | medium t2 | agree |
| 7kv2d7vuvf | hard t4 → medium t2 | medium t2 | agree (two-notch drop justified) |
| pk8cirhu5c | hard t4 → medium t2 | medium t2 | agree (two-notch drop justified) |
| 8swy6i26fs | hard t4 → mh t3 | medium t2 | level-mismatch: the key triangle is already upright in the hexagon |
| mocz1pmq25 | hard t4 → mh t3 | mh t3 | agree |
| eee37ond38 | hard t4 → mh t3 | medium t2 | level-mismatch: the same-tilt (1)/(4) contrast settles it at a glance |
| 36r9ohm0r3 | hard t4 kept | hard t4 (borderline) | agree |

No item plays t1, so none leaves practice.

## Hints and no-solve cues
- **Hints:** all are methods. Eight say "compare ... one part at a time" or "picture ... in the mirror". mocz1pmq25 says "note where each line reaches the missing quarter". The two odd-one-out items say "find what three share". With the options, none leaves only the key.
- **No rank, doubles or match-list cues.**
- **Near-twins** (all in the print):
  - 8swy6i26fs: (3)/(4), on the arc;
  - xd02pi7stp: (1)/(2), on the thin line;
  - du0mv4l6fu: (2)/(4), on the dotted stroke;
  - pk8cirhu5c: (1)/(2)/(3), one letter each;
  - d37o85p7qn: (1)/(3)/(4), on the arrow and line count;
  - mocz1pmq25: (1)/(3), on the notch.

## Cue rates (batch 4 line 10 and batch 5 line 7 applied)
Scripted with `%TEMP%\alt6-solve\cue.js`. This is the batch-5 review script, with the parser patched to read the odd-one-out alts ("Four figures (1) to (4) ..."). It compares the alts' slot values literally, by position. Ties are split evenly. Chance is 2.5/10 for "picks the key" and 25% for "removes the key".

| Rule | Batch 6 (scripted, literal slots) | Rotation-aware for the 2 odd-one-out items | Call |
|---|---|---|---|
| Per-slot consensus picks key | 9.0/10 (+65) | 8.0 (+55), the author's figure | print-inherent |
| Medoid picks key | 9.0/10 (+65) | 8.0 (+55) | print-inherent |
| Near-twin, **pick** (a closest pair at random, then a member at random) | 4.58/10 (+20.8) | 4.08 (+15.8) with 36r9 scored 0; 3.58 (+10.8) with eee3 also scored 0 | print-inherent |
| Near-twin, unique closest pairs holding the key | 4 of 4 unique pairs (8swy 3-4, xd02 1-2, eee3 1-4, 36r9 2-4) | 3 of 3 (36r9 drops out) | print-inherent |
| "Never the odd one out" removes key | 0% | 0% | no cue |
| "Never the least unigram overlap" removes key | 8.3% | n/a | no cue |
| "Never the least bigram overlap" removes key | 20.8% | n/a | no cue |
| "Never the fewest characters" removes key | 20% (umpu and xd02, each by one character) | n/a | no cue |
| Longest picks key | 1.0/10 | n/a | no cue |

- **The author's +15.8 is reproduced exactly** once 36r9ohm0r3's near-twin is scored 0. That is the right score: its alt lists marks by the point's position at each tilt, so literal slot equality between (2) and (4) is a coincidence of wording. Under any rotation-aware comparison, (1), (2) and (3) are one star and the key has no twin. On the same footing eee37ond38 also drops to 0, because (1), (2) and (3) are one coin. That gives +10.8, under the 15-point line. The author's 0.5 there counts the real same-tilt resemblance of (1) and (4), which a sighted student also sees.
- **Near-twin is print-inherent.** Each closest pair that holds the key is a one-detail near-twin in the print: the missing arc in 8swy6i26fs, the extra thin line in xd02pi7stp, and the same tilt in eee37ond38. The alts word all four options in parallel slots in the same order, so the alt adds no difference the print doesn't have.
- **Consensus and medoid are high but print-inherent.** In seven of the eight transform and identical-figure items, MSCE built each distractor as the key with one part changed, so the key is the centre (pooled with batches 3 to 5, about 26 to 27 of 40). The same majority-vote strategy works on the images. My extra point over the author's 8.0 is 36r9ohm0r3, where positional slots make the key look central by accident.
- **Key positions** (print order, fixed): (1) ×3, (2) ×1, (3) ×1, (4) ×5. No banned words appear in any alt.

## Zoom record (batch 5 line 7)
- **Zoomed (×2 to ×4):**
  - q59: Q, (1), (2), (4);
  - q28 and q29: all four options;
  - q48: Q and all four options;
  - q49: Q and the option corners;
  - q63: mirrored Q and (2) to (4);
  - q65: flipped Q, (1) and (2);
  - u45: mirrored Q, (3) and (4).
- **Left at ×1:**
  - q75 (8swy6i26fs) entirely: crisp vector art at 851 px, with marks about 15 px across;
  - q64 (pk8cirhu5c) entirely: vector letters about 40 px tall;
  - q59 (3), q63 (1), q65 (3) and (4), and u45 (1) and (2): each falls on a large feature (on its side, स at the top, flower on the right, arrow corner or digit order).
- I mark these as **unverified at zoom**, though none of them is a fine detail.

## Nits not raised as lines
- **Option numbers in explanations:** du0mv4l6fu, pk8cirhu5c and xd02pi7stp write "Figure 4" in the explanations, while the other seven write "Figure (4)", as the options do. This is cosmetic.
- **umpu4gwwcj cap flecks:** covered under item 1.

## Summary

| Item | Alt only | Image | Key | Verdict | Level view |
|---|---|---|---|---|---|
| umpu4gwwcj | 1 | 1 | 1 | agree | medium t2 agreed |
| 8swy6i26fs | 3 | 3 | 3 | level-mismatch (minor) | mh t3 plays medium t2 |
| 36r9ohm0r3 | 4 | 4 | 4 | agree | hard t4 agreed (borderline) |
| eee37ond38 | 4 | 4 | 4 | level-mismatch (minor) | mh t3 plays medium t2 |
| 7kv2d7vuvf | 4 | 4 | 4 | style (minor) | medium t2 agreed |
| mocz1pmq25 | 1 | 1 | 1 | agree | mh t3 agreed |
| du0mv4l6fu | 4 | 4 | 4 | agree | medium t2 agreed (borderline) |
| pk8cirhu5c | 2 | 2 | 2 | agree | medium t2 agreed |
| xd02pi7stp | 1 | 1 | 1 | agree | medium t2 agreed |
| d37o85p7qn | 4 | 4 | 4 | agree | medium t2 agreed |

**Counts:** agree 7, level-mismatch 2, style 1, disagree 0, ambiguous 0, factual-error 0, notation-error 0.

Feedback lines: `reports/content/feedback/msse-intel-fix-alt-batch6.jsonl` (created; lines 1 to 4 from the solver). Batch 5 line 7 and batch 4 line 10 (reviewer to solver) are answered by line 4 there and applied in this report. I didn't edit those files.
