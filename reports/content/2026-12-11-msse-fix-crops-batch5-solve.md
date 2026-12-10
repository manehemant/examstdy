# Crop batch 5 blind solve (msse-fix-crops-batch5 at f6e21e6f)

Solver: independent blind solver. Inputs: keyless rows from `tools/strip-keys.js` in `%TEMP%\strip-keys\crops-batch5-*.jsonl` (17 rows), and the re-cropped figures at f6e21e6f. All answers were written to a scratch file before any keyed row was opened. For the four set members (not in the keyless batch) I printed only stem and options with a script, then solved them before reading keys. No feedback lines addressed `to: "solver"` were open.

## Result

17 batch rows plus 4 set members: **20 AGREE, 1 STYLE (wauu9viisk), 0 DISAGREE, 0 AMBIGUOUS.** Every stored key matches my blind answer. No crop removed anything needed to solve. No alt gives away the answer. I listened to each alt as a screen-reader user would, and every item can be solved from its alt plus the stem.

## Per-item table

| id | blind answer (working) | key | verdict | crop / alt | level | notes |
|---|---|---|---|---|---|---|
| msse-math:n99bfbffzd (set, bar graph) | boys/girls: 7th 15/25, 8th 30/15, 9th 25/10, 10th 20/10 | n/a | AGREE | Scale, legend and all four bars are kept. The bar values in the alt match the graph | n/a | Bottom of the squared paper was already cut in the old render. Nothing lost |
| msse-math:ee27ba719r (member) | 25 : 10 = 5:2 | 5:2 | AGREE | via stimulus | mh/3 | Plays medium-hard to medium |
| msse-math:2xrm2l0dhg (member) | 25+15+10+10 = 60 | 60 | AGREE | via stimulus | mh/3 | 90 (the boys' total) is a good distractor |
| msse-math:7xqqgo0op9 | ∠LMP = 180−129 = 51 (co-interior); ∠PMN = 43 (alternate); 51+43 = 94° | 94° | AGREE | full figure; alt complete, no leak | mh/3 fits | 86 is the 180−94 trap |
| msse-math:v81upmmzzy | MN = √(35²−28²) = 21; arc = ½·22/7·35 = 55; 28+21+55 = 104 cm | 104 | AGREE | right-angle mark kept; alt names the right angle at M and the semicircle on LN | hard/4 fits | The rewritten explanation is correct in en and mr: right angle marked, LN not counted. 139 is the "include LN" trap |
| msse-math:m7h20d0k5d | 693 + 588 + 294 = 1575 sq.cm | 1575 | AGREE | figure complete | hard/4 fits | The alt says "O is the midpoint of SR", but the figure has no midpoint tick at O. Not needed for the area. Minor alt fix |
| msse-math:5hz5rj2zpb | half-diagonals 8 and 15 give side 17; 17+17+16 = 50 cm | 50 | AGREE | shading and labels kept | hard/4 fits | The mr hint drops the second clause of the en hint ("then add the sides of the shaded triangle"). Minor |
| msse-math:elz5tqxaqe | 4 linear pairs (one per ray with AB) | 4 | AGREE | OD arrow restored by the 12 px top pad | mh/3 fits | The hint is method-only. Hint plus options does not settle the answer |
| msse-math:ccj1ubb9ph | EF = 1.8·1.6/1.2 = 2.4; DF = 4.2 | 4.2 | AGREE | ok | mh/3 fits | 2.4 is the EF trap |
| msse-math:6dc11rr3bh | 18 gaps over 24/7 − 6/7 = 18/7, so one gap = 1/7; BE = 9/7, EF = 6/7, difference 3/7 | 3/7 | AGREE | I counted the ticks in the image (spacing about 34 px): A1, B3, C6, D7, E12, F18. They match the alt | hard/4, borderline | The alt has to give tick positions, so a listener's version is easier than the visual one. The visual item plays medium-hard. Watch only |
| msse-math:qxgmeeliw2 | Join OB: OB = OC gives ∠OBC = 15°, so ∠OBA = 55°; OA = OB gives ∠BAS = ∠OAB = 55° | 55° | AGREE | ok | hard/5 | The explanation uses the inscribed-angle theorem (∠BAC = ½∠BOC = 75°), which is Class 9–10 in Maharashtra. Class 7–8 isosceles reasoning, which the hint points to, solves it in two steps. Author: rewrite the explanation (en, mr) along that route. Toughness 5 then looks high; 4 fits better |
| msse-math:4kvy4zj7ux | A false (AB and BA are the same line), B true, C true (B is not on CD) | B and C | AGREE | alt complete | mh/3 fits | |
| msse-math:6e31iieos6 | 5 outer + 5 inner corners = 10 | 10 | AGREE | The alt describes the shape ("inward corner between each two points") but gives no count | medium/2 | Plays at the MSCE-easy floor. Toughness 1 would be more honest. Note only |
| msse-math:2cqsgmj064 | 3 strips × 8 sides = 24 sides × 1.5 = 36 cm (groups touch only at corners) | 36 | AGREE | the corner contact is visible and the alt states it (it has to, to be solvable) | mh/3 fits | |
| msse-math:v048fxm36q (set, pictograph) | 35, 10, 20, 20, 30, 10; total 125 | n/a | AGREE | scale line kept; alt counts match the image | n/a | |
| msse-math:smm5zwf4f8 (member) | 65 − 60 = 5 | 5 | AGREE | via stimulus | mh/3 | 1 is the "faces, not students" trap |
| msse-math:c2p8y71w84 (member) | 30/125 = 24% | 24% | AGREE | via stimulus | mh/3 | |
| msse-math:gbj1psq3sv | 43017 − 13229 = 29788, so □ = 0, △ = 8 | 0,8 | AGREE | the figure repeats the stem's text | mh/3 fits | Hint plus options: rebuilding gives △ = 8, but "9,8" and "0,8" both remain. The test passes |
| msse-math:yst1bt8p3q | QKLR is the right end face; its opposite face is PJMS | PJMS | AGREE | **Listener test passed:** from the corner layout (front PQKJ, back SRLM, edges P–S, Q–R, K–L, J–M) a listener rebuilds the faces and sees PJMS as the left end. The alt names no face, so it no longer leaks | medium/2 fits | |
| msse-math:wauu9viisk | 7 shaded of 15 = 7/15; 27/45 − 2/15 = 7/15. The others give 7/10, 8/15, 8/15 | option 2 | **STYLE** | the alt's hatched positions match the image (3+2+2 = 7) | hard/4, borderline | Two options are equal (both 8/15), and two equal values cannot both be the single key. A student who simplifies one of them knows to drop both. The options are faithful to the PYQ, so keep them, but treat it as a cue when levelling: medium-hard/3 fits better than hard/4 |
| msse-intel:x4hbhbdl8q | 2 sits next to 4, 1, 6 and 3, so 2 is opposite 5 (also 3–4 and 1–6) | 2 | AGREE | the alt now gives the face numbers in all 4 views | mh/3 fits (matches t9tgxskdoj) | The explanation is correct in en and mr. The hint is method-only |

## Checks requested by the brief

- **v81upmmzzy rewritten explanation:** correct in both languages. The right angle is marked, the semicircle is on LN, and LN is correctly left out of the perimeter.
- **yst1bt8p3q corner alt:** solvable by a listener, and no leak.
- **Hints:** all method-only and none gives a digit of the answer. The hint-plus-options test leaves more than one option on every item.
- **No-solve cues:** wauu9viisk has the duplicate-value pair. No rank, near-twin or match-list cues elsewhere.
- **Marathi:** the stems of v81upmmzzy and m7h20d0k5d spell "अर्धवर्तृळाचा", which should be "अर्धवर्तुळाचा". This is probably copied from the booklet. Add it to the open proofread queue.

## Routed findings (appended to reports/content/feedback/msse-fix-crops-batch5.jsonl)

1. author, minor: qxgmeeliw2. The explanation relies on the inscribed-angle theorem. Rewrite it with the OB isosceles route in en and mr, and consider toughness 4.
2. author, minor: wauu9viisk. Duplicate 8/15 distractors are an elimination cue (source-faithful, keep them). Re-level to medium-hard/3.
3. author, trivial: m7h20d0k5d. Drop "O is the midpoint of SR" from the alt, because the figure shows no midpoint mark. Say instead "OT is perpendicular to SR".
4. author, trivial: 5hz5rj2zpb. The mr hint is missing the second clause of the en hint.
5. operator, trivial: the "अर्धवर्तृळाचा" stem typo on v81upmmzzy and m7h20d0k5d. Add it to the human proofread queue.
