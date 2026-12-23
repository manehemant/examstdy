# Blind solve: msse crop batch 8a (2026-12-11)

Recorded by the operator from the solver's (xp-item-solver) returned report. Bash was refused in the solver's session, so it could not commit. It read the images with the Read tool from the author's worktree (`msse-fix-crops-batch8a` @ a5d86e59), solved from the keyless file `%TEMP%/strip-keys/crops8a.jsonl` (`tools/strip-keys.js`; keys, optionMarks, explanations, hints, key notes, review and revisions removed), and saved its answers in `%TEMP%/solve8a/answers-locked.jsonl` before opening any key.

## Counts
18 items: **16 agree, 0 disagree, 1 ambiguous (y7jmwzi3sp), 1 factual error (y1f76lghd0, already flagged)**. One secondary level flag (ljhv71mwq6).

## Per item
| id | Paper/Q | Solver answer (working, confidence) | Key | Verdict | Figure / alt / level |
|---|---|---|---|---|---|
| puii70605k | PSS17 Q32 | (4): (3) turned 90° clockwise puts the ring at the bottom; (4) has it at the top, so (4) is the mirror image. (1) and (2) are true rotations. High. | (4) | agree | Crop clean. Alt doesn't give the ring/tag position per figure, which decides it. |
| d950yeouzm | PSS17 Q40 | (3): circle and hexagon swap and the figure turns 90°; (3) is the only circle option with the wavy figure turned. Medium. | (3) | agree | Crop clean. Alt says "turned" with no direction. |
| 8gr06dhrqm | PSS17 Q43 | (2): the point turns 90° clockwise each step; lines and circles go 1, 2, 3, 4. High. | (2) | agree | Crop clean. Alt matches. |
| 6fthxh73hz | PSS17 Q51 | (4): blocks of four (circle-left, square-top, circle-right, square-bottom); stroke ending per block dot, plain, T, double bar. High. | (4) | agree | Crop clean. Alt doesn't list the question row symbol by symbol. |
| **y1f76lghd0** | PSS17 Q62 | **19 triangles, not among the options.** High. | 17 (MSCE) | **factual error** | Crop clean; alt (7 segments) matches. Count agrees with the importer's 19. Already flagged. |
| ljhv71mwq6 | PSS17 Q68 | (4): dash and semicolon are both punctuation and don't overlap. High. | (4) | agree, **level mismatch** | Crop clean. One-step Venn; plays medium at most, labelled medium-hard t3. Suggest t2. |
| ahdd5b5ob6 | PSS17 Q72 | (1): open circle at bottom-right. Low (detail near resolution limit). | (1) | agree | Crop clean; solvable. |
| p9p3gu4wqa | PSS17 Q73 | (2). High. | (2) | agree | Crop clean. Alt matches. |
| muaj2on6ty | PSS17 Q74 | (4): two folds; (3) is the one-fold distractor. Medium-high. | (4) | agree | Crop clean. The folded quarter's bottom edge is printed dash-dot, which faintly supports (3); the official key stands. The reworded Marathi explanation is correct. |
| **y7jmwzi3sp** | PSS17 Q75 | (2), low confidence: traced piece; the top-corner angle (~65°) matches; (1)'s top edge is too shallow. | (1) or (4) (MSCE accepts both; optionMarks [2,0,0,2]) | **ambiguous** | Crop clean. The explanation never shows where (1) and (4) lie in the figure. |
| cl231mnv1s | PSS26 Q28 | B and D (F opposite D, A opposite B, C opposite E). High. | B and D | agree | Crop clean. |
| lypopvnxo7 | PSS26 Q46 | (3): top-to-bottom flip; (4) loses the inner circle. High. | (3) | agree | Crop clean. Alt only says "Four answer figures". |
| 7s5uyryn6k | PSS26 Q56 | (3): (2) and (4) are rotations of (1); (3) is the mirror. High. | (3) | agree | Crop clean. Alt matches. |
| paj9urlwa4 | PUP26 Q40 | 36: opposite sectors multiply to 144. High. | 36 | agree | Crop clean. |
| agg600i48c | PUP26 Q43 | (4). Low (details at resolution limit). | (4) | agree | Crop clean, details tiny. Alt ("differing in small details") doesn't say what differs. |
| izzvybw8t2 | PUP26 Q53 | (1): left-right flip, shaded wedge lower right. High. | (1) | agree | Crop clean. Alt doesn't describe the answer figures. |
| zv5hr5ufwn | PUP26 Q56 | (3): water image. High. | (3) | agree | Crop clean. Alt matches. |
| mpc3qg06as | PUP26 Q68 | More by 4 (7 triangles, 11 quadrilaterals). High. | more by 4 | agree | Crop clean. Toughness 5 fits. |

## y1f76lghd0 triangle count
Vertices T (top), L, R (side tips), BL, BR (bottom tips); segments TL, TR, LR, T–BL, T–BR, L–BR, R–BL; interior crossings P, Q (the horizontal line meets the two lines from T), A (T–BL × L–BR), B (T–BR × R–BL), C (L–BR × R–BL). Counting every three lines that meet pairwise at three distinct points gives 19: TLR, TLP, TLQ, TLA, TL‑BR, TRP, TRQ, TR‑BL, TRB, TPQ, PLA, PR‑BL, QL‑BR, QRB, LRC, TA‑BR, T‑BL‑B, A‑BL‑C, BR‑B‑C.

## Crop checks
All 18: no printed number or stem text left, (1)–(4) labels whole, nothing cut at an edge. The printed headers प्रश्नाकृती / उत्तराकृत्या and "Question Figure / Answer Figures" are kept. Hints are generic; no no-solve cues seen.

## Routed
- **Fact-checker / author, high:** y1f76lghd0: 19 triangles, no option correct (MSCE 17). It stays flagged (held from this batch's approval). Options: retire from practice, or keep as printed with a key-dispute note and an explanation listing all 19.
- **Author, medium:** y7jmwzi3sp: show exactly where (1) and (4) sit in the figure, and address the (2) trace.
- **Author, low:** ljhv71mwq6 toughness 3 → 2 suggested.
- **Author, low (alt):** lypopvnxo7, izzvybw8t2, agg600i48c (answer figures generic); puii70605k, 6fthxh73hz (deciding details missing). Describe each option with the same facts, so no option gets a wording cue.
- **Reviewer, info:** muaj2on6ty Marathi explanation correct.
