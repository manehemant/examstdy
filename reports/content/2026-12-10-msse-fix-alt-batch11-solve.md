# Alt-text batch 11: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt11`, branch `msse-fix-alt-batch11` (head 47ef9c03). I only read this tree, apart from three files:
  - this report;
  - `reports/content/solver/msse-intel-fix-alt-batch11-2026-12-10.jsonl`;
  - `reports/content/feedback/msse-intel-fix-alt-batch11.jsonl`. Its author line 1 is kept word for word, and I appended lines 2 to 6.
- **Keyless copies:** `%TEMP%\strip-keys\alt11-ups2026.jsonl`, `-pss2021`, `-pup2017` and `-pup2023`.
  - I checked that they have no key, explanation, hint, review or revisions.
  - Options are in print order (`fixedOrder: true`).
- **Order of work:**
  1. I solved all ten from the image and from the alt alone.
  2. I recorded the answers in my working notes. I did not write them to a file before opening the keys.
  3. Only then did I open the content jsonl, through `%TEMP%\alt11solve\keys.js`.
  - I never opened the author report or `content/_pyq-keys/*`.
  - I read feedback line 1 (the author's note on m6m0cazra0) only after I had reached my own view on that item.
- **Tools:**
  - `node --version` gave v24.15.0. Compound shell commands and `git` were refused.
  - Crops came from `%TEMP%\alt11solve\z.js` (nearest-neighbour, using batch 5's decoder) at these zooms:
    - q68: ×3 and ×4;
    - q46: ×2 and ×3;
    - q57: ×2.5 and ×6 (top-right quarters);
    - pss q47: ×4;
    - pss q51 and q52: ×6;
    - pup 2017 q38: ×1.6 and ×2.5.
  - The other images were read at ×1.
  - Lengths came from `len.js`.

## Result
- **Keys:** all ten agree with the stored key: (2), (3), (4), (1), (1), (1), (3), (3), (4), (1).
- **Image solve:** gives the key on all ten. On m6m0cazra0, (3) is equally consistent.
- **Alt-only solve:** gives exactly one answer, the key, on 7 items. The three exceptions:
  - **m6m0cazra0:** (3) or (4), the same split as the print.
  - **1yskrw9sgr:** (3) or (4). The alt leaves out the centre triangle's third side.
  - **5fk08io75f:** (3) on a natural reading, but the rectangle's ratio and the lobe shape are only implied.
- **Alt accuracy:** I found nothing in any alt that is untrue of the print. One loose clause is in bga15vxht4 (the wave's lowest point).
- **Explanations:** all ten are correct against the print, including every distractor reason.
- **Verdicts:** agree 8, ambiguous 1 (m6m0cazra0), style 1 (1yskrw9sgr, alt gap). There are no disagree, factual-error, notation-error or level-mismatch verdicts.

| Item | Q | Alt | Image | Key | Verdict | Level (stored) | My view |
|---|---|---|---|---|---|---|---|
| 8e823x1aaq | UPS 2026 Q39 water | 2 | 2 | 2 | AGREE | medium t2 | agree |
| ie3q8ex5qh | UPS 2026 Q46 mirror | 3 | 3 | 3 | AGREE | mh t3 | medium t2-3, mh acceptable |
| m6m0cazra0 | UPS 2026 Q48 analogy | 3 or 4 | 4 (3 also fits) | 4 | AMBIGUOUS | hard t4 | agree |
| 9rb1cbyvxy | UPS 2026 Q57 exact copy | 1 | 1 | 1 | AGREE | medium t2 | agree |
| bga15vxht4 | UPS 2026 Q68 hidden | 1 | 1 | 1 | AGREE | hard t4 | mh-hard, hard defensible |
| jeowzi0mge | PSS 2021 Q47 hidden | 1 | 1 | 1 | AGREE | mh t3 | agree |
| 1yskrw9sgr | PSS 2021 Q51 fold (eighths) | 3 or 4 | 3 | 3 | STYLE (alt gap) | hard t4 | agree |
| 5fk08io75f | PSS 2021 Q52 fold (quarters) | 3 (implied) | 3 | 3 | AGREE (minor alt note) | hard t4 | mh t3, hard defensible by bank norm |
| jq9zm32h9i | PUP 2017 Q38 series | 4 | 4 | 4 | AGREE | medium t2 | agree, at the floor |
| he0n7atf3l | PUP 2023 Q63 series | 1 | 1 | 1 | AGREE | mh t3 | agree |

No item is labelled easy, and none plays easy. No hard item plays medium.

## Per item
1. **8e823x1aaq.**
   - **Solve:** in a water image top and bottom swap. The arcs go to the top-left corner. The star goes to the lower left, points up, and has its upper right-hand point black. The crescent goes to the lower right; its black half stays by its right point, which is now the upper point. The leaf goes to the upper right, with its upper half black. That is (2).
   - **Distractors:** (1) has the crescent's black half by the lower point, (3) has the star's lower point and the leaf's lower half black, and (4) has the star's lower point and the crescent's lower half black.
   - **Alt and explanation:** both are exact.
2. **ie3q8ex5qh.**
   - **Solve:** the mirror is on the right, so the handle runs down to the right, the arrow points up to the right, the ring is at the upper right and the dot at the lower left. That is (3).
   - **Handle lines (×3):** the question has 3, (3) has 3 and (4) has 4.
   - **Distractors:** (1) has the ring and dot swapped, and (2)'s cut-out is a block arrow pointing down to the left (wider end lower left).
   - **Alt and explanation:** both are exact.
   - **Level:** the stored mh t3 is acceptable. I would put it at medium, because only the line count is fine work.
3. **m6m0cazra0 (independent view, formed before I read feedback line 1).**
   - **First pair:** the top-right cell holds the black triangle over the white rectangle, and the bottom-left cell holds the black rectangle over the white triangle.
   - **Place rule:** the BR shape goes over the TL shape into TR, and the TR shape goes over the BL shape into BL. On the third figure this gives the white bar over the black circle (TR) and the white circle over the black bar (BL). That is (4).
   - **Colour-and-row rule:** each cell takes the black shape of one row over the white shape of the other. This gives the black bar over the white circle and the black circle over the white bar. That is (3).
   - **Shape type:** both rules also keep the shape-type mapping (rectangle to circle, triangle to bar), so shape type does not break the tie.
   - **Why both fit:** in pair 1 the black shapes are in the right-hand column, and in pair 3 they are in the left-hand column. The two rules therefore split exactly on this item, and nothing in pair 1 rules either one out.
   - **My view:** the reversal looks deliberate, and following shapes by place is the convention in these papers, so (4) is the intended key. Even so, the item has two defensible answers.
   - **Options:** they form a flip/swap group: (1) is (4) with each cell's pair flipped, (2) has the pairs swapped and (3) has both changes. So there is no medoid cue for either answer.
   - **Explanation:** it is true under the place rule. Its last sentence calls (3) a colour-not-place reading, but it should also admit that the colour reading fits the first pair. Wording is in feedback line 2.
   - **Alt:** faithful to the print, so it is ambiguous in the same way.
   - **Hint:** "Track where each of the four shapes goes" steers the pupil to the place rule. That is acceptable, and it does not settle the item from the options.
   - **Level:** hard t4 is agreed.
4. **9rb1cbyvxy.**
   - **Top-right parallel lines (×6):** the question has 3, (1) 3, (2) 2, (3) 3 and (4) 3.
   - **Other differences:** in (3) the bottom-right line from the centre stops at the square's side. (4) has no top-left short line and no top-right line from the centre.
   - **Bottom-left lines:** five slanting lines in all four options, so the alt's "all four" clause holds.
   - **Answer:** (1). The alt and explanation are exact.
5. **bga15vxht4.**
   - **Solve (×4):** (1) overlays the upper half at 1:1. Its V spans 136 px and is 68 px deep, the same as the question's V. It traces:
     - the V down to the centre;
     - the middle line up to the circle's top;
     - the arc to the right upright's top;
     - the top parts of the two side uprights;
     - the upper wave.
   - **Distractors:**
     - (2)'s long line is steeper than 45°;
     - (4) has a line much flatter than 45°;
     - (3) has two parallel lines slanting up to the right, one of them running below the rest of the shape.
   - **Explanation:** its claims hold, including "the V's arms are the only slanting lines".
   - **Alt nit:** the upper wave's lowest point is about 38% of the way from the middle line to the right upright, not "just right of" the middle line. This does not affect the answer.
6. **jeowzi0mge.**
   - **Solve (×4):** (1) traces the bone's top-left lobe, which meets the circle, then the circle's left arc to the bone's lower-left neck. It then goes up the bone's left side to the eye's lower curve and follows that curve to the eye's right point.
   - **Distractors:**
     - (2)'s curve runs on to the circle, but the eye's points stop short of it;
     - (3) has a straight level line;
     - (4) has an upright line reaching the box top and a diagonal starting from the eye's point.
   - **Alt and explanation:** both are exact.
7. **1yskrw9sgr.**
   - **Solve:** this is an eighth fold. At ×6 the centre triangle's third side runs (445,605)→(550,710). That is 45°, at right angles to the slanting fold, so the triangle opens into a square on a corner. The horn touches the slanting fold, so it opens into four crescents. That is (3).
   - **Alt gap:** the alt does not say which way the third side runs.
     - At right angles to the slanting line, it gives (3).
     - Upright (at right angles to the level line), it gives the level-sided square of (4).
     - An isosceles reading would give an octagon, which no option shows.
   - **So from the alt alone (3) and (4) both fit.** The fix wording is in feedback line 3.
   - **Explanation:** correct. One style nit: it writes "figure 3" and "Figures 1 and 2" without brackets.
8. **5fk08io75f.**
   - **Solve (×6):**
     - the half arrowhead's back meets the fold above the barb, so the whole arrowhead has a notched back;
     - the rectangle is 137×65 at ×6 (2.1:1), so it doubles into a square;
     - the rounded piece is 148 wide at its widest and 108 at its foot on the line, so it mirrors into two lobes.
   - **Answer:** (3).
   - **Alt:** "wider than tall" and "sitting on" only imply the square and the lobes, so I suggest a minor wording change (feedback line 4).
   - **Level:** with two folds it plays mh t3 for me. Hard is defensible by the bank's paper-folding norm, and it does not play medium, so I raise no flag.
9. **jq9zm32h9i.**
   - **Solve:** the fish turns a quarter turn clockwise at each step, so the fifth figure repeats the first: head left, dot near the head, corner pointing to the tail. That is (4).
   - **Distractors (×2.5):** (1) has the head to the right, (2) has the corner pointing left and (3) has no dot.
   - **Level:** medium t2 is at the floor. It is not easy, because two of the distractors are fine-detail traps (the dot and the corner).
10. **he0n7atf3l.**
    - **Solve:** the parts move separately:
      - the handle points L, U, R, so next D;
      - the cross-bar goes lower, left, upper (clockwise), so next it is at the right end;
      - the cloud goes LL, LR, UR (anticlockwise), so next UL;
      - the dot alternates LR, UL, LR, so next UL.
    - **Answer:** (1). I get the same answer working in the handle's own frame.
    - **Distractors:** the explanation's reasons hold. (3)'s cross-bar sits on the handle's line.

## Hints and no-solve cues
- **Hints:** all ten are method-only. The options are "Figure (n)", so the hint-plus-options test settles nothing on any item. On m6m0cazra0 the hint steers the pupil to the place rule (see above).
- **Medoid cue:** on ie3q8ex5qh, 9rb1cbyvxy, 1yskrw9sgr, 5fk08io75f, jq9zm32h9i and he0n7atf3l, the key takes the majority value on every feature. This comes from MSCE's one-change distractors, and as in batches 3 to 10 I raise no flag for it.
- **Medoid exceptions:** m6m0cazra0 (a symmetric group of options) and 8e823x1aaq (the features split 2-2) have no medoid cue.
- **Doubles, rank cues and match lists:** none.

## Cue rates: clause lengths (script; "(n) " included, the batch 9 basis)
| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest |
|---|---|---|---|---|
| 8e823x1aaq | 105/105/105/104 | 2 | tie | (4) |
| ie3q8ex5qh | 163/164/163/161 | 3 | (2) | (4) |
| m6m0cazra0 | 88/88/88/87 | 4 | tie | (4) = key (last-clause '.' vs '; ') |
| 9rb1cbyvxy | 166/164/171/159 | 1 | (3) | (4) |
| bga15vxht4 | 490/460/519/551 | 1 | (4) | (2) |
| jeowzi0mge | 334/273/305/410 | 1 | (4) | (2) |
| 1yskrw9sgr | 88/133/83/76 | 3 | (2), print (third crescent) | (4) |
| 5fk08io75f | 105/139/138/137 | 3 | (2) | (1) |
| jq9zm32h9i | 101/99/97/99 | 4 | (1) | (3) |
| he0n7atf3l | 96/97/96/96 | 1 | (2) | tie |

- **Key strictly longest:** 0 of 8 unique-longest items. Pooled with batches 9 and 10, 0 of 33.
- **Key strictly shortest:** 1 of 9 unique-shortest items (8e823x1aaq's 104 counts as unique-shortest too). The one is m6m0cazra0, a 1-character artefact: the last clause ends in "." and the others in "; ". Pooled, that is 7 of 45 (15.6%, against 25% by chance), so there is no cue.
- **Batch 10 line 5 checklist:** I tested every "each ..." clause in the answer-figure alts against every option, including the odd ones. All hold, for example (2)'s top crescent in 1yskrw9sgr and (3)'s cross-bar on the handle line in he0n7atf3l.
- **Earlier feedback:** no open lines are addressed to the solver.

## Transform check
None of my suggested fixes names a transform. Where an explanation names a turn, I checked it by tracing features:
- jq9zm32h9i (quarter turn clockwise): head and corner direction at each step;
- he0n7atf3l (cross-bar clockwise, cloud anticlockwise): absolute positions, and again in the handle's frame.

## Feedback (`reports/content/feedback/msse-intel-fix-alt-batch11.jsonl`)
1. (author, kept as written)
2. **m6m0cazra0, to the reviewer (major, non-blocking):** ambiguous. Keep key (4), add a key-dispute note or hold the item out of practice, and use the suggested last sentence for the explanation.
3. **1yskrw9sgr, to the author (major, blocking for alt-only solvability):** add the triangle's third side, "meeting the slanting line at a right angle".
4. **5fk08io75f, to the author (minor):** add "about twice as wide as tall" and "a narrower base than its widest part".
5. **bga15vxht4, to the author (minor):** say where the wave's lowest point is.
6. **Batch cue-length, to the reviewer (info).**

I edited no question file and made no commit.
