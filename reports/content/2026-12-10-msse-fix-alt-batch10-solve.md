# Alt-text batch 10: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt10`, branch `msse-fix-alt-batch10` (head 05c5dffa). I only read this tree, apart from three files: this report, `reports/content/solver/msse-intel-fix-alt-batch10-2026-12-10.jsonl` and `reports/content/feedback/msse-intel-fix-alt-batch10.jsonl` (created).
- **Keyless copies:** `%TEMP%\strip-keys\alt10-2022.jsonl`, `-2023`, `-2024`, `-2025`, `-pup2026` and `-pss2026`. They have no key, explanation, hint, review or revisions. Options are in print order (`fixedOrder: true`).
- **Order of work:**
  1. I solved all ten from the image and from the alt alone.
  2. I wrote the answers to `%TEMP%\alt10solve\answers-before-key.txt`.
  3. Only then did I open the content jsonl, through `%TEMP%\alt10solve\keys.js`.
  - I never opened `content/_pyq-keys/*` or the author report.
- **Tools:**
  - `node --version` gave v24.15.0. A compound shell command was refused, but `node <abs path>` ran.
  - Crops came from `%TEMP%\alt10solve\z.js` (nearest-neighbour, using batch 5's decoder):
    - q62 (2022): question ×5, answers (1) to (3) ×3, (4) ×5;
    - 2024 Q37: ×4;
    - 2026 Q55: question ×5, answers ×2.
  - The other items were read at ×1. Their deciding marks are 15 px or larger.
  - Lengths came from `len.js`. `fit.js` is an 8-symmetry pixel IoU, used on 2023 Q57 (see below).

## Result
- **Solves:** all 20 agree with the stored key (alt only and image, for each of the 10 items): (2), (3), (2), (3), (2), (3), (4), (1), (1), (3).
- **Alts:** every alt is true to the print and leaves exactly one answer. No alt names a transform or a relation.
- **Explanations:** all ten are correct against the print, including every distractor reason.
- **Verdicts:** agree 10. There are no disagree, ambiguous, factual-error, notation-error, level-mismatch or style verdicts.

| Item | Q | Alt | Image | Key | Verdict | Level (stored) | My view |
|---|---|---|---|---|---|---|---|
| mliicpm697 | PUP 2022 Q46 analogy | 2 | 2 | 2 | AGREE | mh t3 | agree |
| qsxi3ivhwc | PUP 2022 Q62 mirror | 3 | 3 | 3 | AGREE | mh t3 | agree |
| 9dx202nfwk | PUP 2023 Q57 odd one | 2 | 2 | 2 | AGREE | mh t3 | agree |
| cigce8qa35 | PUP 2024 Q33 analogy | 3 | 3 | 3 | AGREE | mh t3 | agree (medium arguable) |
| tw06el6jnw | PUP 2024 Q37 exact copy | 2 | 2 | 2 | AGREE | medium t2 | agree, borderline |
| r8xwad5th4 | PUP 2024 Q71 series | 3 | 3 | 3 | AGREE | mh t3 | agree |
| strub25ozv | PUP 2025 Q29 water | 4 | 4 | 4 | AGREE | medium t2 | agree |
| nekzisjf58 | PUP 2025 Q32 analogy | 1 | 1 | 1 | AGREE | mh t3 | agree |
| 89dxa3scom | PUP 2026 Q55 water | 1 | 1 | 1 | AGREE | medium t2 | agree |
| 7s5uyryn6k | PSS 2026 Q56 odd one | 3 | 3 | 3 | AGREE | mh t3 (msse-7) | agree |

## Per item
1. **mliicpm697.**
   - **First pair:** M over W becomes Σ on the left and backward Σ on the right. Three transforms fit this:
     - a quarter turn either way, because M over W looks the same after a half turn;
     - a mirror in the TL-BR diagonal.
   - **Third figure:** the anticlockwise turn (and the diagonal mirror) sends d to the top as a level line with its bowl below the right end, and b to the bottom with its bowl above the right end. That is (2).
   - **Clockwise:** this puts both bowls at the left ends, which no option shows.
   - **Distractors:** (3) has its bowls at mixed ends, and (1) and (4) are upright stacks.
   - **Alt and explanation:** both are faithful. The explanation's new clockwise sentence is right. I checked it stroke by stroke as above.
   - **Level:** mh t3 is agreed (two turns fit the first pair).
2. **qsxi3ivhwc.**
   - **Solve:** in the mirror the tall side is on the left, the dot at the right end, the tops lean left, the left tick goes down-left and the right tick goes out to the right. That is (3).
   - **Distractors (Q at ×5, answers at ×3 and ×5):**
     - (1) has the tall side on the right;
     - (2)'s left tick has a hook down at its end;
     - (4) has the curve at the bottom and the ticks at the lower ends.
   - **Alt:** I checked every clause of the alt, including (4), at ×5.
   - **Level:** mh t3 is agreed. (2) and (3) are near-twins in the print.
3. **9dx202nfwk.**
   - **Solve:** I measured angles from the pointed leaf.
     - The dots sit at +135° and +225° in all four figures.
     - (1), (3) and (4) have the star at +16° to +30° and the square at −90°.
     - (2) has the star at −17° and the square at +90°, which is the arrangement reflected. So (2) is the odd one.
   - **Explanation's transform claims:** (4) = (1) turned a quarter clockwise, and (3) = (1) turned a quarter anticlockwise. Both are verified by these feature positions. A top-to-bottom flip of (1) would put the star between the slanting line and the upright line and the square in the upper right, and (4) has neither.
   - **Pixel check:** I tried a scripted 8-symmetry IoU. It does not discriminate here: turns and flips both score 0.37 to 0.40, because the thin cross and slanting lines dominate. The feature check is the proof.
   - **Alt and explanation:** both are correct. The explanation's corrected note that the outline does not turn is right.
4. **cigce8qa35.**
   - **Solve:** top and bottom swap, and each part keeps its side and its direction. That gives the down-pointing triangle above the Ω (still opening down), the down arrow at the top right and the up arrow at the bottom left, which is (3).
   - **Other reading:** if the corners cycle clockwise, the result is an up arrow at the top right, which is not offered. So the answer is unique.
   - **Distractors and level:** the explanation's distractor reasons check out. mh t3 is agreed, though medium is arguable.
5. **tw06el6jnw.**
   - **Solve (×4):** (2) is the only exact match.
   - **Distractors:**
     - (1) has three differences: the hook opens right, the upright line is thick and there is no oval;
     - (3)'s right-corner dot is half white;
     - (4) has a white ring above the upright line.
   - **Alt and explanation:** both are exact.
   - **Level:** medium t2 is agreed, but it is borderline. The fine-detail match keeps it off easy.
6. **r8xwad5th4.**
   - **Solve:** three parts move independently:
     - the open side goes R, T, L, then B (anticlockwise);
     - the arrow goes R, D, L, then U (clockwise);
     - the dot goes BL, BR, TR, then TL (anticlockwise).
   - That gives (3). Each distractor fails on one feature, as the explanation says. mh t3 is agreed.
7. **strub25ozv.**
   - **Solve:** in water the rows swap and each sign flips top to bottom: O and Ь above, Γ and a down-pointing triangle below. That is (4).
   - **Distractors:** (1) keeps L, (2) has a wide oval and (3) keeps P.
   - **Hint:** it states the full water procedure. The options are only "Figure (n)", so the hint-plus-options test settles nothing.
   - **Level:** medium t2 is agreed.
8. **nekzisjf58.**
   - **First pair:** the white rectangle goes from TR to BL and the handle from L to R. That is a half turn: a left-right mirror would give TL and a top-bottom flip would give BR.
   - **Third figure:** a half turn of the lemon puts the bump on the right and the white triangle between the top and right corners, which is (1).
   - **Distractors:** (2) is the left-right-mirror quarter, (3) has the bump on the left and (4) is unmoved.
   - **Explanation and level:** the explanation is correct, and mh t3 is agreed.
9. **89dxa3scom.**
   - **Question (×5):** the half-circle covers the left and bottom triangles, with the white dot in the left one and the black dot in the bottom one.
   - **Water image:** the half-circle covers left and top, with the white dot left and the black dot top. That is (1) (×2).
   - **Distractors:** (4) has the dots swapped, (2) covers top and right, and (3) covers right and bottom.
   - **Explanation and level:** the explanation is correct, and medium t2 is agreed.
10. **7s5uyryn6k.**
    - **Solve:** I turned each figure head-up. (1), (2) and (4) then have the curved line on the left, the wavy line on the right and the triangle at the bottom. (3) has the curved line on the right and the wavy line on the left, so (3) is the odd one.
    - **Explanation:** it now makes no exact mirror-copy claim, and what it says is exact.
    - **Level:** mh t3 is agreed.

## Alt-only solve
Each alt leads to exactly one option, and it is the same one as the image gives, on all ten. I found nothing in any alt that is untrue of the print. The alt leaves out one thing on purpose, and it does not bear on the answer: the slightly shorter upright line under (4)'s ring in tw06el6jnw.

## Hints and no-solve cues
- **Hints:** all ten are method-only. strub25ozv's hint is a full procedure but still has to be applied. The options are "Figure (n)" / "आकृती (n)", so the hint-plus-options test settles nothing on any item.
- **Near-twins and medoid:** these come from the print. The medoid points at the key on r8xwad5th4, strub25ozv, tw06el6jnw, qsxi3ivhwc, 89dxa3scom and nekzisjf58, because MSCE's distractors each make one change from the key. As in batches 3 to 9, I raise no flag for this.
- **Doubles, rank cues and match lists:** none.

## Cue rates: clause lengths (script; "(n) " included, the batch 9 basis)
| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest |
|---|---|---|---|---|
| mliicpm697 | 129/118/117/129 | 2 | tie | (3) |
| qsxi3ivhwc | 210/242/209/217 | 3 | (2), print (hook) | (3) = key |
| 9dx202nfwk | 180/175/178/174 | 2 | (1) | (4) |
| cigce8qa35 | 165/169/169/167 | 3 | tie | (1) |
| tw06el6jnw | 176/184/216/185 | 2 | (3), print (half-white dot) | (1) |
| r8xwad5th4 | 58/56/57/59 | 3 | (4) | (2) |
| strub25ozv | 132/129/132/132 | 4 | tie | (2) |
| nekzisjf58 | 78/77/77/80 | 1 | (4) | tie |
| 89dxa3scom | 100/102/108/100 | 1 | (3) | tie |
| 7s5uyryn6k | 90/91/91/89 | 3 | tie | (4) |

- **Key strictly longest:** 0 of 10. Of the 6 items with a unique longest clause, the key is that clause in 0. Pooled with batch 9, 0 of 25.
- **Key strictly shortest:** 1 of 8 unique-shortest items (qsxi3ivhwc, 209 against 210). Pooled with batch 9, that is 6 of 36 (16.7%, against 25% by chance), so there is no cue.
- **Batch 8 line 8 checklist:**
  - Every unique extreme clause differs from its neighbours in a printed fact: hook, half-white dot, upright against level, up against down, or corner names. None carries the same fact in longer or shorter wording.
  - All ten items have a content.mr block, so the tr gate covers them.

## Feedback (`reports/content/feedback/msse-intel-fix-alt-batch10.jsonl`, created)
1. **Batch cue-length, to the reviewer (info):** counts and pooling as above.
2. **To the reviewer, re batch 9 line 7 (transform-claim checklist):** marked `fixed`.
   - I suggest no fix this batch.
   - Where a stored explanation names a transform, the check is recorded above: mliicpm697 stroke by stroke, 9dx202nfwk by feature angles (pixel IoU not discriminating) and nekzisjf58 by the white rectangle's quarter.

There are no author-addressed lines, because there is no non-agree item. I edited no question file and no earlier feedback file, and I made no commit.
