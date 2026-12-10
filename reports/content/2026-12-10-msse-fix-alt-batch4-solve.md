# Alt-text batch 4: blind solve

- **Solver:** xp-item-solver, 2026-12-10. The solver returns reports as text; the operator recorded this one verbatim.
- **Tree:** `msse-fix-alt-batch4` @ 3577afc0. Read only.
- **Keyless copies:** the four `%TEMP%\strip-keys\*-2026-12-10T04-07-*.jsonl` files from the operator. They carry no key, explanation, hint, review, revisions or notes. The option order is kept, because the images print (1) to (4). I recorded every alt-only and image answer before opening the source items. I didn't read the key files or the author report. Crops were checked at ×1 to ×6 (scripts in `%TEMP%\alt4-solve\`).

## Result
All 20 solves (alt only and image, for each of the 10 items) agree with the stored key. Every alt leaves one answer and none cues the key, except mxlfcyz4n1, where the print itself allows both (1) and (3). No alt or explanation error changes the answer. I endorse four of the author's five relabels. I disagree with one (4tujldtlex, which I'd keep at medium t2), and sd9zvawss4 plays medium. There are also two minor style points. The hints all name a method only, so none passes the hint-plus-options test for the key.

## Per item
1. **4jhugb2nbl (PSS 2022 Q31, series, hard t4): (3)/(3), AGREE.** Each part moves at its own step. The blob's long axis and the disc's dark half turn ⅛ clockwise per step. The star and circle turn ¼. The thick stroke and the doubled edge turn ⅜. That gives: axis upper left to lower right, dark half lower right, stroke at the bottom, doubled edge at the top, star at the bottom, circle at the top, which is (3). (1) is the near-twin: star and circle sit in the corners, not at the bottom and top. The image confirms every part of the alt, including fig 1's doubled edge at the upper left. The explanation is correct. Style (info): it skips the stroke and doubled edge, which also rule out (4). Hard t4 agreed.
2. **vc4u07rjyz (PSS 2022 Q42, mirror, medium t2): (4)/(4), AGREE.** The inner line moves to the leaf's left and the doubled edge to the right arm. The explanation is correct ((3) is the original, (2) changes only the leaf, (1) is upside down). Medium t2 agreed.
3. **2jxkn65fuz (PSS 2022 Q60, water, mh t3): (1)/(1), AGREE.** The tabs go to the lower right. Read from the tabbed edge, the order becomes line, 7, 5. The 7's long stroke stays steep and leaves from the bar's lower end; (3) has a shallow stroke. (2)'s order was checked at ×3 (the 5 sits next to the tabs). The explanation is correct. Style: "the drawing inside turns upside down" (MR "उलटी होतात") is the same wording the author corrected in sd9zvawss4, because it can be read as a half turn. Medium → mh t3 agreed (tilted digits, one-detail near-twins).
4. **sd9zvawss4 (PSS 2023 Q39, water letters, mh t3): (1)/(1), AGREE.** The A's point and the T's bar go to the bottom and the N's stroke runs top right to bottom left. The changed explanation is correct. **Level:** plays medium t2. The letters are upright, (3) falls at a glance, and (2) and (4) each fail on one letter. It's the same shape as n0sknittag (water MNZ, medium t2, batch 3).
5. **xoccvcwln8 (PSS 2023 Q48, mirror, mh t3): (3)/(3), AGREE.** The round body crosses the lower edge in (3); in (2) it sits wholly inside (checked at ×2). The explanation is correct: (1) is a top-to-bottom flip and (4) a half turn (I checked both part by part). Hard → mh t3 agreed.
6. **mxlfcyz4n1 (PUP 2023 Q28, analogy, hard t4): (1)/(1), AGREE, but AMBIGUOUS (known dispute).** The bottom row is a left-right mirror: the P's bowl moves to the upper left, which a half turn can't produce. The top row is a top-to-bottom flip or a half turn; A and T can't tell these apart. A flip gives (1); a half turn gives (3), whose R the image shows turned half a turn. The alt keeps this ambiguity faithfully and doesn't favour (1). The explanation states both readings and MSCE's key. The hint ("treat the rows separately") doesn't separate (1) from (3). Hard t4 agreed. key_disputed should stay.
7. **z6dr8tm66e (PUP 2023 Q73, mirror, medium t2): (2)/(2), AGREE.** The explanation is correct. Medium t2 agreed.
8. **4tujldtlex (PUP 2023 Q75, water, mh t3): (1)/(1), AGREE.** The eye's black half stays on the right and the four dots stay. The explanation is correct ((4) is the unflipped figure with the eye changed). **Level: I disagree with medium → mh t3.** This item has the same shape as z6dr8tm66e on the same paper, which is medium t2: one distractor falls at a glance and two fail on one large, visible detail each (the eye's black half, three dots against four). For a Class 5 paper I'd keep medium t2.
9. **7qi9lzaurs (PSS 2024 Q40, mirror, mh t3): (4)/(4), AGREE.** At ×6, (3) has three stripe lines in the corner and the question figure and (4) have two. (4) also matches part for part: U with its straight arm on the right, 3-curl bulging left, hook opening right. A whole-figure pixel score can't override a part you can count, so (4) is the answer and (3) is the near-twin. The explanation is correct. Hard → mh t3 agreed.
10. **vdn8w7dh0p (PSS 2024 Q41, water, mh t3): (3)/(3), AGREE.** Flipped, the loose curl's tail rises over the top and its hook turns down on the right, as in (3). (4) keeps the curl unflipped (checked at ×2). The explanation is correct but thin (minor style): "Option 3 is the only one flipped this way" doesn't say where the 3-curl's bumps, the crossbar and the C go. Hard → mh t3 agreed.

**Other cues:** no rank, doubles or match-list cue. I applied the open batch 3 line to the solver (`msse-intel-fix-alt-batch3.jsonl` line 13) and measured the rates from feature tables built off the alt text, before seeing the key:
- **Per-slot consensus:** picks the key 7.0/10 (+45 over the 2.5 guess rate).
- **Medoid:** 7.0/10 (+45). Both come from the print: each distractor is the key with one or two parts changed, so a sighted candidate gets the same cue. Not caused by the alt text.
- **Most bigram overlap with the question description:** 1.9/10, below chance. There is no echo cue. On vdn8w7dh0p and 4tujldtlex the overlap rule points at the unflipped distractor.

No hint, read with the options, leaves only the key.

## Summary

| Item | Alt only | Image | Key | Verdict | Level view |
|---|---|---|---|---|---|
| 4jhugb2nbl | 3 | 3 | 3 | AGREE; info | hard t4 agreed |
| vc4u07rjyz | 4 | 4 | 4 | AGREE | medium t2 agreed |
| 2jxkn65fuz | 1 | 1 | 1 | AGREE; style | mh t3 agreed (relabel) |
| sd9zvawss4 | 1 | 1 | 1 | AGREE; level | plays medium t2 (labelled mh t3) |
| xoccvcwln8 | 3 | 3 | 3 | AGREE | mh t3 agreed (relabel) |
| mxlfcyz4n1 | 1 (3 also defensible) | 1 (3 also defensible) | 1 | AGREE; AMBIGUOUS (known) | hard t4 agreed |
| z6dr8tm66e | 2 | 2 | 2 | AGREE | medium t2 agreed |
| 4tujldtlex | 1 | 1 | 1 | AGREE; level | medium t2 (relabel to mh t3 disputed) |
| 7qi9lzaurs | 4 | 4 | 4 | AGREE | mh t3 agreed (relabel); (4) by eye, (3) has 3 stripes |
| vdn8w7dh0p | 3 | 3 | 3 | AGREE; style | mh t3 agreed (relabel) |

Feedback lines: `reports/content/feedback/msse-intel-fix-alt-batch4.jsonl`.

Batch 3 feedback line 13 (reviewer to solver): addressed by the cue rates above.
