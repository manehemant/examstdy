# Alt-text batch 3: blind solve

- **Solver:** xp-item-solver, 2026-12-10. Recorded by the operator from the solver's reply (the solver returns reports as text).
- **Tree:** `msse-fix-alt-batch3` @ f27b7713. Read only.
- **Keyless copy:** `%TEMP%\alt3-solve\keyless.json`, built by `make.js`. It drops every listed field (key, explanations, hints, whys, review, revisions, `provenance.pyq.key_note`/`dispute`, `sources[].ref`/`.quote`, `key_*`, `acceptSets`, `optionMarks`, `factCheck`), and the leak check was clean. The option order is kept, because the images print (1) to (4). The author report was read only after all solves. Crops were checked at ×1 to ×4.

## Result
All 20 solves (alt only and image, for each of the 10 items) agree with the stored key. Every alt leaves exactly one answer, and none cues the key. No alt or explanation error changes the answer. All ten level labels are endorsed, including the author's five relabels. Minor points: 2 style, 3 hints that state the method.

## Per item
1. **i23w0y83d2 (2019 Q41, water, mh t3): (2)/(2), AGREE.** The corner triangle's black half staying along its upright edge rules out (4). The explanation is correct (the MR "छायांकित" fix is right). Style: it doesn't say why the near-twin (4) is out.
2. **om3e5b4vgi (2019 Q55, mirror letters, mh t3): (3)/(3), AGREE.** The four-part half is now described correctly. Two real traps (the normal D in (1), the R/P swap in (4)).
3. **7raa4akeve (2019 Q56, mirror shapes, mh t3): (4)/(4), AGREE.**
4. **vrw2yh7fs7 (2019 Q61, analogy, hard t4): (4)/(4), AGREE.** M→W and L→⅃ need a separate change per letter. Top-to-bottom flip on S plus reversal on J gives (4); a half turn on S plus reversal gives a normal S with a reversed J, which no option shows. So (4) is unique; considered ambiguous and rejected. The changed explanation (EN/MR) is correct; the old one led to (2). Hard is justified.
5. **0qz3mwfv7l (2021 Q37, mirror stick figure, mh t3): (4)/(4), AGREE.** Feet checked at ×2.
6. **a6mpw6sf1x (2021 Q39, water 245, medium t1): (4)/(4), AGREE.** Medium t1 is correct; all three distractors fall at a glance.
7. **0f9c5rey3f (2022 Q47, nested shapes, mh t3): (4)/(4), AGREE.** Hard → medium-hard agreed.
8. **3vw1xjeimq (2022 Q61, mirror 752, mh t3): (3)/(3), AGREE.** The 5 in (4) is turned half a turn (bowl at the top). The changed explanation is correct. Medium → medium-hard agreed. Hint (minor): states the method.
9. **lm9wh4ujla (2022 Q63, water figure, mh t3): (2)/(2), AGREE.** (3) is a half turn; (1) is a near-twin. The explanation fixes are right. Style: the EN "now opens from the lower left to the top" is loose. Hint (minor): states the method.
10. **n0sknittag (2022 Q64, water MNZ, medium t2): (1)/(1), AGREE.** Mh → medium t2 agreed. Hint (minor): gives the full two-step solution; the most directive of the three.

**Other cues:** no rank, doubles or match-list cue. The key is the longest clause only in vrw2yh7fs7 (78 against 77). No alt counts or classifies what the question asks (`msse-fix-old5-2026.jsonl` line 4). The hint-plus-options checklist (`msse-pyq-old-2023.jsonl` lines 171–182) was applied.

## Summary

| Item | Alt only | Image | Key | Verdict | Notes |
|---|---|---|---|---|---|
| i23w0y83d2 | 2 | 2 | 2 | AGREE; style | explanation doesn't say why the near-twin (4) is out |
| om3e5b4vgi | 3 | 3 | 3 | AGREE | |
| 7raa4akeve | 4 | 4 | 4 | AGREE | |
| vrw2yh7fs7 | 4 | 4 | 4 | AGREE | hard justified |
| 0qz3mwfv7l | 4 | 4 | 4 | AGREE | |
| a6mpw6sf1x | 4 | 4 | 4 | AGREE | medium t1 correct |
| 0f9c5rey3f | 4 | 4 | 4 | AGREE | |
| 3vw1xjeimq | 3 | 3 | 3 | AGREE; hint | |
| lm9wh4ujla | 2 | 2 | 2 | AGREE; style + hint | |
| n0sknittag | 1 | 1 | 1 | AGREE; hint | |

Feedback lines: `reports/content/feedback/msse-intel-fix-alt-batch3.jsonl`.
