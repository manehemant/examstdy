# Alt-text batch 8: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt8`, branch `msse-fix-alt-batch8` (head 4b66a1c8). Read only, apart from this report, `reports/content/solver/msse-intel-fix-alt-batch8-2026-12-10.jsonl` and `reports/content/feedback/msse-intel-fix-alt-batch8.jsonl` (created).
- **Keyless copies:** the four `%TEMP%\strip-keys\pup-pyq-20xx-2026-12-10T07-13-*.jsonl` files. They carry no key, explanation, hint, review, revisions or notes. Option order is kept as printed (`fixedOrder: true`).
- **Order of work:** I recorded all 20 answers in `%TEMP%\alt8-solve\blind-answers.txt` before I opened the source jsonl or the author report. Those are the 10 alt-only answers and the 10 image answers, plus the imnun8qud1 ambiguity note. I never opened `content/_pyq-keys/*`.
- **Tools:** Bash was refused (`node --version` was not run), so I had no crops and no scripts.
  - I read the images at x1 with the image viewer, and the two code tables from the set images (`pup-2019-p2-en-set-en-code.png`, `pup-2019-p2-mr-set-mr-code.png`).
  - I worked out every transform myself, using turn and bend signs by vector. I opened none of the author's sheets.
  - Lengths are hand counts.

## Result
All 20 solves (alt only and image, for each of the 10 items) agree with the stored key: (3), (3), (4), (4), (1), (4), (3), (1), (1), (4).
- **Alts:** every alt is true to the print at x1, and none names a transform or relation. Nine leave exactly one answer. imnun8qud1's alt is faithful too: its second reading comes from the print, not from the alt.
- **Explanations:** all ten (EN and MR, plus the Marathi-only 2itdfpf0l6) are correct. I checked every claim, including gfvgothel6's turn test, vbd5b8381f's bend sequence and inc0ud9rbu's quarter-turn moves.

**Verdicts:** agree 9, ambiguous 1 (imnun8qud1). There are no disagree, factual-error, notation-error, level-mismatch or style verdicts.

## Per item

1. **kkzkmd02r9 (2017 Q46, mirror): alt (3), image (3), key (3). AGREE.**
   - **Solve:** a side mirror moves N to the top left as И and moves M to the bottom right unchanged.
   - **Distractors:** (1) has the N unreversed, (2) has a W, and (4) leaves both letters in their old parts.
   - **Level:** medium t2 agreed. The three distractors fall on three different features, so no single feature separates all four.
2. **fo8y8eao3p (2017 Q56, exact copy): alt (3), image (3), key (3). AGREE.**
   - **Solve:** the arrow points lower right, lower left, upper right and upper left in (1) to (4). Only (3) matches Q's upper right.
   - **Level:** medium t1 endorsed. One feature separates all four, and there is no trap. It leaves practice.
   - **Explanation:** the distractor reasons check out on the print.
3. **gfvgothel6 (2017 Q68, group): alt (4), image (4), key (4). AGREE.**
   - **Turn test:** travelling along the long arm to the corner, then along the short arm, the cross products give:
     - group figures: +1 (anticlockwise), with the tick turning +1 again;
     - (4): +1 and +1;
     - (2) and (3): −1 (clockwise).
   - **(1):** its tick sits on the long arm.
   - **Level:** hard t4 → mh t3 agreed. It is a handedness check on a plain three-stroke line, with every figure drawn upright or level.
4. **z8blkxn0n5 (2018 Q36, mirror): alt (4), image (4), key (4). AGREE.**
   - **Solve:** only (4) has the black section at the top. It is also the mirror on every slot: strip on the right, raised corner on the left.
   - **(2) and (3):** at x1 they are drawn alike on every described slot (strip right; white, black, white; corner left). The small differences are drawing wobble only, so the identical alts are faithful.
   - **Cue:** the pair is a print-inherent doubles cue (both drop together). It is moot here, because the black section decides alone.
   - **Level:** medium t1 endorsed. Matching the question's black-top strip picks (4) even without mirror reasoning. It leaves practice.
5. **imnun8qud1 (2018 Q60, group): alt (1), image (1), key (1). AMBIGUOUS (minor).**
   - **The alt matches the print at x1.** I checked the circle and rectangle positions in all seven figures:
     - group 1: 1 inner line, 1 rectangle, 3 circles;
     - group 2: 3, 3, 5;
     - group 3: 2, 2, 4;
     - (1): 2, 2, 4;
     - (2): 2, 3, 5;
     - (3): 1, 2, 4;
     - (4): 2, 3, 2.
   - **Reading A (counts):** rectangles = inner lines, and circles = inner lines + 2. Only (1) fits. (2) and (3) each fail exactly one count, which shows the setter's design.
   - **Reading B (corner):** every group figure leaves exactly one corner without a circle. Only (4) fits, and (1) to (3) circle all three corners.
   - **No answer satisfies both,** and the finer rule (two corner circles, side circles = rectangles = inner lines) fits no answer at all.
   - **Ruling:** (1) is the better-supported answer: two independent relations against one positional feature, and it matches the distractor design. But the stem asks for "the same common feature", so (4) is a defensible reading, and the item does not have one clean answer.
   - **Recommendation:** keep MSCE's key and hard t4. Extend the explanation (EN and MR) to say that no answer keeps both features and that the counts decide. Optionally (reviewer's call), hold it out of practice. See feedback line 1.
6. **vbd5b8381f (2019 Q30, odd one out): alt (4), image (4), key (4). AGREE.**
   - **Solve:** going clockwise from the dotted arm:
     - (1), (2) and (3): bent CW, CW, fold on the CW side, bent CCW;
     - (4): bent CCW, CW, fold on the CCW side, bent CCW.
   - **Why that settles it:** a turn keeps bend sense, so no turn of the other three gives (4). This matches the explanation exactly.
   - **Level:** hard t4 agreed. Two figures are diagonal, there is no same-tilt pair, and an irregular arm has to be tracked.
7. **3fiqf2pngx (2019 Q58, series): alt (3), image (3), key (3). AGREE.**
   - **Solve:** strokes go top down, left before right, so the middle-right stroke goes next. That leaves the bottom pair, with the line running on below it.
   - **Distractors:** (1) has no run-on (the one trap), and (2) and (4) fall at a glance.
   - **Level:** mh t3 agreed, borderline. Before the key I had it between medium t2 and mh. It fits the relation-plus-one-trap norm (batch 7 line 5).
8. **cyeewog8vy (2019 Q72 English, coding): alt (1), image (1), key (1). AGREE.**
   - **Solve:** MAYOR reads triangle-dot, circle-cross, ||, =, star.
   - **Distractors:** (2) spells EMAOY, (3) MAORY and (4) TSEOR, as the explanation says.
   - **Level:** medium t2 agreed. It takes two checks (the first symbol, then the third), so it is not t1.
9. **2itdfpf0l6 (2019 Q72 Marathi, coding): alt (1), image (1), key (1). AGREE.**
   - **Solve:** चेहरा = च + े (मात्रा) + ह + र + ा (काना) = star, ||, circle-cross, circle-dot, =.
   - **Hint:** naming काना/मात्रा is **not a giveaway**:
     - the options are "आकृती (n)";
     - the hint gives no order and no symbol;
     - both signs are printed columns of the table, so the hint-plus-options test settles nothing.
   - **Hint caveat:** it does pre-empt the split step that holds the item at t3. That is acceptable, because level is judged without the hint. No change asked.
   - **Level:** mh t3 agreed, borderline.
10. **inc0ud9rbu (2020 Q36, series): alt (4), image (4), key (4). AGREE.**
    - **Solve:** every part moves a quarter turn clockwise, so the fifth figure is the first again.
    - **Distractors:** (1) has the triangle pointing inward (the trap), (3) has the arrow pointing right, and (2) has the arrow pointing down.
    - **Level:** mh t3 agreed, borderline. Before the key I leaned medium t2. I accept it on the relation-plus-one-trap norm.

## Author's calls
| Item | Author | Ruling |
|---|---|---|
| fo8y8eao3p | mh t3 → medium t1 | **Endorsed.** The arrow alone separates all four. Leaving practice is right under the no-easy rule. |
| z8blkxn0n5 | mh t3 → medium t1 | **Endorsed.** Only (4) has black at the top, and (2) and (3) drop together. Leaving practice is right. |
| kkzkmd02r9 | mh t3 → medium t2 | agree |
| cyeewog8vy | mh t3 → medium t2 | agree |
| gfvgothel6 | hard t4 → mh t3 | agree |
| imnun8qud1 | hard t4 kept | level agreed, but the item is ambiguous (see above) |
| vbd5b8381f | hard t4 kept | agree |
| 3fiqf2pngx, 2itdfpf0l6, inc0ud9rbu | mh t3 kept | agree, all three borderline (pre-key medium t2 to mh); kept for consistency with batch 7 line 5 |

- **No level-mismatch:** no item is labelled easy, and both t1 items leave practice.
- **Precedents:** I did not open the author's precedents (8a36xzh9t7, s7ar926nq0, umpu4gwwcj, fj7ev3iaw4, tl79qxvh2l). My rulings rest on the items themselves (batch 7 line 7 (b)).

## Hints and no-solve cues
- **Hints:** all ten are method-only and settle no option with the options (which are labels). 2itdfpf0l6 is discussed above.
- **Doubles:** z8blkxn0n5 (2)/(3). It is print-inherent and moot.
- **Near-twins holding the key** (all print, one-change distractors):
  - kkzkmd02r9: (2)/(3) on W/M;
  - 3fiqf2pngx: (1)/(3) on the tail;
  - inc0ud9rbu: (1)/(4) and (3)/(4);
  - cyeewog8vy: (1)/(3), a permutation;
  - 2itdfpf0l6: the key sits at the centre of three one-swap distractors.
- **Consensus and medoid:** they point at the key for the same reason, as ruled print-inherent in batches 3 to 7.
- **Not applicable:** rank cues and match lists.

## Cue rates: clause lengths (hand count; batch 7 line 7 (c))
- **Basis:**
  - A clause is the text after "(n) " up to the "; " before the next label, or up to the final full stop.
  - I recounted eight items in full or by character difference: kkzkmd02r9, fo8y8eao3p, gfvgothel6, z8blkxn0n5, imnun8qud1, cyeewog8vy, 2itdfpf0l6 and inc0ud9rbu. All reproduce the author's figures. vbd5b8381f and 3fiqf2pngx were checked by difference on the deciding slots.

| Item | Lengths (1/2/3/4) | Key | Unique longest | Unique shortest | Key strictly longest | Key strictly shortest |
|---|---|---|---|---|---|---|
| kkzkmd02r9 | 88/81/81/81 | 3 | (1) | tie | no | no |
| fo8y8eao3p | 160/173/174/175 | 3 | (4) | (1) | no | no |
| gfvgothel6 | 137/134/135/135 | 4 | (1) | (2) | no | no |
| z8blkxn0n5 | 95/95/95/95 | 4 | tie | tie | no | no |
| imnun8qud1 | 160/188/161/169 | 1 | (2) | (1) | no | **yes** (by 1) |
| vbd5b8381f | 199/300/206/291 | 4 | (2) | (1) | no | no |
| 3fiqf2pngx | 68/103/80/102 | 3 | (2) | (1) | no | no |
| cyeewog8vy | 100/105/100/84 | 1 | (2) | (4) | no | no |
| 2itdfpf0l6 | 98/98/90/98 | 1 | tie | (3) | no | no |
| inc0ud9rbu | 78/79/77/76 | 4 | (2) | (4) | no | **yes** (by 1) |

- **Key strictly longest:** 0 of 10 items, or 0 of 8 items that have a unique longest clause.
  - **Pooled on the unique-longest basis** (the reviewer's batch 7 basis): batch 6 0/5, batch 7 0/7, batch 8 0/8, so **0 of 20**. Chance is 0.75^20 = 0.32%.
  - **On an all-items basis:** 0 of 30.
  - The brief's "0 of 10 (0 of 20 pooled)" mixes the two bases. The pooled 20 is the unique-longest count.
- **Key strictly shortest:** 2 of 10, or 2 of 8 unique.
  - **Pooled:** batch 6 2/10 (umpu4gwwcj, xd02pi7stp), batch 7 1/6, batch 8 2/8, so **5 of 24 unique (20.8% against 25% chance)**. No cue.
- **Gain from "drop the strictly longest":** in batch 8 it removes a distractor on 8 items, so the expected score is 3.17/10 against 2.5 (+6.7 points).
  - **Mechanism:** the distractor clauses carry the altered part, and the keys are the plain arrangement. That is mostly print content.
  - **Tuning:** none found aimed at the key alone. The one length edit (3fiqf2pngx) evened all four clauses.
  - **Blocking:** under batch 7 line 6 ask (3), that ruling is the reviewer's (feedback line 2). If the reviewer rules it blocking, use parallel wording to reach exact ties: gfvgothel6 (135 vs 137) and fo8y8eao3p (174 vs 175) are 1 to 2 characters off. Do not pad keys.
- **Key positions:** (1)×3, (2)×0, (3)×3, (4)×4. These are fixed by the print.

## Zoom record (all at x1; Bash refused)
Deciding details I checked at x1 only, all unverified at zoom:
- **q46:** letter faces and parts.
- **q56:** arrow heads, dash sides, tick up or down.
- **q68:** tick slants and arm lengths.
- **q36 (2018):** black section position in all four answers, and the (2)/(3) likeness.
- **q60:** every circle and rectangle position, and the inner-line counts (inner chevrons and the small closed triangles in (1) and (4)).
- **q30:** bend and fold directions, and the dot positions.
- **q58:** stroke sides and the run-on below the lowest strokes.
- **q72 EN and MR:** symbol order in the answers and the two code tables.
- **q36 (2020):** triangle points and arrow heads.

None of these is finer than about 15 px at x1. The z8blkxn0n5 (2)/(3) likeness and the imnun8qud1 side-circle positions would benefit most from the reviewer's zoom.

## Feedback (`reports/content/feedback/msse-intel-fix-alt-batch8.jsonl`, created)
1. **imnun8qud1, to the author (minor, ambiguous):** add an explanation sentence admitting that no answer keeps both features; optionally hold the item out of practice.
2. **Batch cue-length, to the reviewer (minor):** the pooled counts and their bases, and the blocking call.
3. **To the reviewer, re batch 7 line 7 (`fixed`):** the checklist (a), (b) and (c) applied.
4. **To the reviewer, re msse-fix-old5-2026 line 4 (`fixed`):** I read the alts as a keyless solver would; none counts or classifies the asked quantity.

I edited no earlier feedback files.

Per-item lines: `reports/content/solver/msse-intel-fix-alt-batch8-2026-12-10.jsonl`.
