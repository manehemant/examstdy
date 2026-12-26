# Alt-text batch 9: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt9`, branch `msse-fix-alt-batch9` (head a05cfe71). This was read only, apart from three files: this report, `reports/content/solver/msse-intel-fix-alt-batch9-2026-12-10.jsonl` and `reports/content/feedback/msse-intel-fix-alt-batch9.jsonl` (created).
- **Keyless copies:** `%TEMP%\strip-keys\alt9-2020.jsonl`, `alt9-2021.jsonl` and `alt9-2022.jsonl`. They carry no key, explanation, hint, review or revisions. Option order is as printed (`fixedOrder: true`).
- **Order of work:**
  1. I solved all ten from the alt alone.
  2. I solved all ten from the image.
  3. I computed the clause lengths from the keyless alts.
  4. Only after that did I open the source jsonl (through `%TEMP%\alt9solve\show.js` and `mr.js`) and the author report.
  - I never opened `content/_pyq-keys/*`, and I used none of the author's sheets.
- **Tools:**
  - `node --version` gave v24.15.0. `mkdir` and `cd` were refused, but `node <abs path>` ran.
  - Crops came from `%TEMP%\alt9solve\z.js` (nearest-neighbour, reusing batch 5's PNG decoder). They are q49 at ×3 (answers), ×5 (question) and ×8 (the top point of (3)), and q57 at ×2.5. The other eight items were read at ×1, and their deciding marks are 15 px or larger.
  - Lengths came from `%TEMP%\alt9solve\len.js`.

## Result
- **Solves:** all 20 (alt only and image, for each of the 10 items) agree with the stored key: (1), (2), (4), (3), (2), (3), (2), (1), (3), (4).
- **Alts:** every alt is true to the print and leaves exactly one answer. None names a transform or a relation.
- **Explanations:** all are correct against the print. One (84bzjww8il) has incomplete reasons for two distractors.

**Verdicts:** agree 9, style 1 (84bzjww8il, explanation). There are no disagree, ambiguous, factual-error, notation-error or level-mismatch verdicts.

| Item | Q | Alt | Image | Key | Verdict | Level (stored) | My view |
|---|---|---|---|---|---|---|---|
| s24fj102u4 | 2020 Q46 mirror | 1 | 1 | 1 | AGREE | medium t2 | agree |
| rgn11y6xoh | 2020 Q47 mirror | 2 | 2 | 2 | AGREE | medium t2 (from mh t3) | agree |
| s4x6m2ops0 | 2020 Q48 water | 4 | 4 | 4 | AGREE | medium t2 (from mh t3) | agree |
| u1arlx9buy | 2020 Q49 water | 3 | 3 | 3 | AGREE | mh t3 | agree, borderline |
| 84bzjww8il | 2020 Q57 exact copy | 2 | 2 | 2 | AGREE (style: explanation) | mh t3 | agree |
| 4qhamgcdhh | 2021 Q34 series | 3 | 3 | 3 | AGREE | mh t3 | agree |
| nbna2sy7h9 | 2021 Q36 mirror | 2 | 2 | 2 | AGREE | medium t2 | agree |
| 69qe132lya | 2021 Q45 analogy | 1 | 1 | 1 | AGREE | mh t3 (from hard t4) | agree |
| 903xabc686 | 2022 Q30 odd one | 3 | 3 | 3 | AGREE | mh t3 | agree |
| q2g14on5jz | 2022 Q37 series | 4 | 4 | 4 | AGREE | hard t4 | agree, borderline |

## Per item
1. **s24fj102u4.**
   - **Solve:** a side mirror reverses the order and flips each letter, giving Я Ƨ, which is (1).
   - **Distractors:** (2) has S facing forward, (3) has R facing forward, and (4) is Ƨ Я (old order).
   - **Alt and explanation:** the alt matches the print at ×1. The explanation is right on all four.
   - **Level:** medium t2. The three distractors fail on three different features.
2. **rgn11y6xoh.**
   - **Solve:** Ɔ U over a backward 5 and a backward P, which is (2).
   - **Distractors:** (1) flips the signs but leaves them in place, (3) has ∩ in the top right, and (4) has C facing forward.
   - **Alt and explanation:** both are faithful. The explanation's note that U looks the same either way round is right.
   - **Level:** the author's mh t3 → medium t2 is endorsed (mirror with one trap).
3. **s4x6m2ops0.**
   - **Solve:** ∀ at the top, M on the right, b at the bottom and W on the left, which is (4).
   - **Distractors:** (1) flips the letters but does not move them (b top, M right, ∀ bottom, W left), (2) has W on both sides, and (3) has A on its base.
   - **Level:** medium t2 is endorsed.
4. **u1arlx9buy.**
   - **Solve:** the answer is (3): head with eye at the lower left, moon at the lower right, body line high and sagging, and the mark at the top point.
   - **Zoom:** I checked at ×5 and ×8. The question's "small diamond" is the frame's point closed off by two short strokes that cross just past it. (3) has the same mark upside down at the top. (2)'s top mark is a cleaner diamond, and (4)'s is a triangle.
   - **Alt:** calling both the Q mark and (3)'s mark a "small diamond" is fair. The arching and sagging lines and the eye are all as the print shows.
   - **Explanation:** correct.
   - **Level:** mh t3 is kept, but it is borderline. Before the key I leaned medium t2: (1) is the unchanged figure and (2) falls on the head, which leaves (3) against (4) on the top mark. I accept the author's "two checks, one fine".
5. **84bzjww8il.**
   - **Solve:** I put the square on [-1,1]². A quarter turn clockwise maps the dot (0,1) to (1,0), its line end (1,-1) to (-1,-1), and the other line (0,-1)→(1,1) to (-1,0)→(1,-1). That is (2) exactly.
   - **Other turns:** the anticlockwise quarter turn gives dot left with the line to the top right, and the half turn gives dot bottom with the line to the top left. Neither is offered. (1), (3) and (4) are flipped copies.
   - **Alt:** true to the print at ×2.5. The question's dot sits a little left of the true middle, which doesn't matter.
   - **Explanation (style, minor):** it rejects (1) because the dot is "on the left" and (3) because it is "at the bottom". Turns can put the dot in both places, so these reasons are true but not sufficient. The line directions are what decide. See feedback line 1, which gives replacement wording for EN and MR.
   - **Level:** mh t3 agreed.
6. **4qhamgcdhh.**
   - **Solve:** each sign moves one point anticlockwise each step. That gives square at the top, star on the right, triangle at the bottom and circle on the left, which is (3).
   - **Explanation:** its swap reasons for (4) (star and circle) and (2) (triangle and square), and its "no triangle" for (1), all check out.
   - **Level:** mh t3 agreed.
7. **nbna2sy7h9.**
   - **Solve:** ᗺ И, which is (2).
   - **Distractors:** (1) is ᗺ N, (3) is И B and (4) is B И.
   - **Explanation and level:** the explanation is correct, and medium t2 is agreed.
8. **69qe132lya.**
   - **Solve:** first copy: the mark goes to the bottom and the top half is split. Second copy: the mark stays at the top and the bottom half is split. Applied to the capsule, that gives (1).
   - **Distractors:** (3) is the same two copies in reverse order, and (2) and (4) have one circle only.
   - **Level:** the author's hard t4 → mh t3 is endorsed (relation plus one trap).
9. **903xabc686.**
   - **Solve:** reading clockwise from the top, (1), (2) and (4) are the same cyclic ring, APBRCQ. (3) reads APCRBQ, with B and C swapped, so (3) is the odd one.
   - **Explanation:** dropping "one hexagon turned" is right. The letters are upright in the print, so the figures are not turns of one hexagon.
   - **Hint:** the new hint ("find what three of them share") is method-only.
   - **Level:** mh t3 agreed.
10. **q2g14on5jz.**
    - **Solve:** I numbered the parts 1 to 8 clockwise from "top, right of the upright line".
      - The dot goes 8→6→4→2 (−2 each step).
      - The triangle goes 3→5→7→1 (+2).
      - The plus goes 5→7→1→3 (+2).
      - So the fifth figure is the first: dot 8, triangle 3 pointing up, plus 5. That is (4).
    - **Distractors:** (1) has the triangle pointing down and the plus at 6, (2) has × in place of +, and (3) has the dot at 1 and the plus at 6. The explanation lists exactly these.
    - **Level:** hard t4 is kept, but it is borderline. Seeing that the period is 4 (the answer equals figure 1), together with the medoid, gives a shortcut, so mh t3 is defensible, as the author notes.

## Alt-only solve
Each alt leads to exactly one option, the same as the image, on all ten. I found nothing in any alt that is untrue of the print. Things the alt leaves out on purpose, none of which bears on the answer:
- the stray stroke in u1arlx9buy (4);
- the heavier upright line in q2g14on5jz (1);
- the slightly off-centre dot in 84bzjww8il.

## Hints and no-solve cues
- **Hints:** all ten are method-only. The options are "Figure (n)" / "आकृती (n)", so the hint-plus-options test settles nothing on any item.
- **Near-twins and medoid:** these are print-inherent. MSCE's one-change distractors sit round the key on s24fj102u4, nbna2sy7h9, rgn11y6xoh, s4x6m2ops0, 4qhamgcdhh, 69qe132lya and q2g14on5jz. In q2g14on5jz the key also equals question figure 1. As ruled in batches 3 to 8, I raise no flag for this.
- **Doubles, rank cues and match lists:** none.

## Cue rates: clause lengths (script; "(n) " included, so +5 on the author's basis, same ranks)
| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest |
|---|---|---|---|---|
| s24fj102u4 | 52/52/52/52 | 1 | tie | tie |
| rgn11y6xoh | 100/100/117/100 | 2 | (3), print (∩) | tie |
| s4x6m2ops0 | 58/58/53/58 | 4 | tie | (3) |
| u1arlx9buy | 154/154/152/151 | 3 | tie | (4) |
| 84bzjww8il | 146/146/144/140 | 2 | tie | (4) |
| 4qhamgcdhh | 60/61/61/61 | 3 | tie | (1) |
| nbna2sy7h9 | 52/52/52/52 | 2 | tie | tie |
| 69qe132lya | 178/176/178/176 | 1 | tie | tie |
| 903xabc686 | 21/21/21/21 | 3 | tie | tie |
| q2g14on5jz | 103/123/102/123 | 4 | tie | (3) |

- **Key strictly longest:** 0 of 10, and 0 of 1 unique-longest item. Pooled on the unique-longest basis, 0 of 19.
- **Key strictly shortest:** 0 of 5 unique-shortest items. Pooled, 5 of 28 (17.9%, against 25% by chance), so there is no cue.
- **Batch 8 line 8 checklist:**
  - The only unique-longest distractor clause (rgn11y6xoh (3)) is print-caused, not wording-caused.
  - Same-fact slots are equal-length.
  - All ten items have a content.mr block, so no Marathi sits ungated in content.en.

## Feedback (`reports/content/feedback/msse-intel-fix-alt-batch9.jsonl`, created)
1. **84bzjww8il, to the author (minor):** fix the distractor reasons in the explanation (EN and MR).
2. **Batch cue-length, to the reviewer (info):** counts and pooling as above.
3. **To the reviewer, re batch 8 line 8:** marked `fixed` (both checklist points applied).

I edited no question file and no earlier feedback file, and I made no commit.
