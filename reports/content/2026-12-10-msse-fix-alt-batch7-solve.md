# Alt-text batch 7: blind solve

- **Solver:** xp-item-solver, 2026-12-10.
- **Tree:** `.claude/worktrees/alt7`, branch `msse-fix-alt-batch7` (head 6e91d9d8). Read only, apart from this report, `reports/content/solver/msse-intel-fix-alt-batch7-2026-12-10.jsonl` and `reports/content/feedback/msse-intel-fix-alt-batch7.jsonl`.
- **Keyless copies:** the five `%TEMP%\strip-keys\pss-pyq-202x-2026-12-10T06-17-*.jsonl` files from the operator. They carry no key, explanation, hint, review, revisions or notes. The option order is kept, because the images print (1) to (4) (`fixedOrder: true`).
- **Order of work:** I recorded every alt-only answer, image answer and level view in `%TEMP%\alt7-solve\answers-before-key.txt` before I opened the source jsonl or the author report. I never opened `content/_pyq-keys/*`.
- **Tools:** Bash was denied in this session, so I could not run node, `crop.js`, `cue.js` or a key extractor.
  - **Zoom:** for zoom I viewed the author's pixel crops in `%TEMP%\alt7\*.png`. They are images only, but a few panels are the author's own constructed transforms. I used them for the print panels and checked the transforms myself. I did not open the author's scripts or text files there.
  - **Keys and cue rates:** I read keys from the source lines with Read/Grep, and scored the cue rates by hand (see "Cue rates").

## Result
All 20 solves (alt only and image, for each of the 10 items) agree with the stored key.
- **Alts:** every alt is true to the print and leaves exactly one answer, with no key cue.
- **Explanations:** all ten (EN and MR) are correct.

Verdicts: 9 agree, 1 style (minor), on gqedg8itwv. That item has two problems:
- The author's record says its strip ends match no answer. In fact they confirm (3).
- Its hint points at a one-part check that settles the item on its own.

I endorse all eight relabels, including **ehms5lunh1 at medium t1**, and the three kept levels. Three of the level calls are borderline: 1n3siof5t4, tl0qaqe70y and gqedg8itwv. Before I saw the key I had all three at medium t2. I say below why I accept mh t3.

## Per item
1. **meb2pglgi9 (PSS 2022 Q27, odd one out, stars, mh t3 → medium t2): (3)/(3), AGREE.**
   - **Solve:** going clockwise from the arc, (1), (2) and (4) read arc, white, black, and (3) reads arc, black, white.
   - **Zoom (author crop ×2 of (2) and (4)):** (2) is (1) turned a third of a turn anticlockwise, and (4) is (1) turned a third clockwise. The back triangle's doubled side and doubled point turn with the star, as the alt and the explanation say.
   - **Level: medium t2 agreed.** (1) and (3) are drawn at the same tilt, so the swap shows side by side. One invariant ("white comes after the arc") then settles which of the two is odd.
2. **1n3siof5t4 (PSS 2022 Q52, analogy, mh t3 kept): (3)/(3), AGREE (level borderline).**
   - **Solve:** the second figure is the first mirrored left to right. Mirroring the third gives: band still across the top of the tall arm, triangle at the left pointing right, side arm on the right, star above, square below. That is (3).
   - **Zoom (author crop q52d, about ×1.5):** (2)'s band sits across the top of the side arm, under the star.
   - **Explanation:** correct, including (1) (tall arm running down, star and square swapped, no band).
   - **Level:** before the key I had medium t2, because the mirror relation is the easiest kind to find and (1) and (4) fall at a glance. I accept mh t3 for two reasons. (2)'s band is a small one-part trap. And it keeps 1n3siof5t4 in line with gqedg8itwv and pbqxnbp7iq, which have the same shape (relation, then one trap).
3. **tl0qaqe70y (PSS 2023 Q38, water, hard t4 → mh t3): (3)/(3), AGREE (level borderline).**
   - **Solve:** flipped top to bottom: bar at the bottom, stepped edge still on the left, arrow up, bumps near the top.
   - **Zoom (author crop q38a):** (4) has the knob and bump on the right. It is Q turned half a turn, as the explanation says.
   - **Level: mh t3 agreed.** Before the key I had medium t2. What holds it at mh is (4): a half turn is the classic distractor for a water image, because it differs from the right answer only in left and right. The batch 6 water items moved to t2 (xd02pi7stp, pk8cirhu5c) had no half-turn distractor.
4. **fj7ev3iaw4 (PSS 2023 Q57, odd one out, strips, hard t4 → mh t3): (2)/(2), AGREE.**
   - **Solve:** trace from the plain end round the bend to the curl. The path turns clockwise in (1), (3) and (4) and anticlockwise in (2). I checked that (1) is (3) turned 90° clockwise, (4) is (3) turned about 90° anticlockwise, and (2) is (3) mirrored. All match the explanation.
   - **Level: mh t3 agreed.** The (2)/(3) mirror pair leaves two candidates at a glance, but a quarter-turn check is still needed.
5. **btsjxm7wq9 (PSS 2023 Q65, series, hard t4 kept): (1)/(1), AGREE (level borderline).**
   - **Solve:** the arrow moves clockwise TR → BR → BL → TL, and the star moves clockwise BL → TL → TR → BR. The circle moves anticlockwise TL → BL → BR → TR. The half-circle alternates, so it goes to the top.
   - **Second route:** reading the star and circle as a pair reflected each step gives the same answer.
   - **Explanation:** correct.
   - **Level: hard t4 agreed, borderline.** (2) falls on the half-circle and (4) on the arrow. Splitting (1) from (3) needs one more cycle traced, with the parts moving in mixed directions.
   - **Hint nit (not raised):** "they need not move the same way" gives away the item's twist. It settles no option, though.
6. **gqedg8itwv (PSS 2024 Q37, analogy, hard t4 → mh t3): (3)/(3), AGREE on key; STYLE (minor).**
   - **Solve:** every sign moves one side clockwise (top → right → bottom → left → top), so the answer has the plus on the right, the division sign on the left, the square at the top and the star at the bottom. That is (3). (4) is the anticlockwise version.
   - **Strip ends (author crops q37a/q37b, about ×1.4):** these are the corners where a strip's end is slanted.
     - **First figure:** TL, TR, BL.
     - **Second figure:** TL, BL, BR. This is a quarter turn **anticlockwise**, as the author says, while the signs move clockwise.
     - **Third figure:** TL and BR only. The top strip is slanted at its left end, and the bottom strip at its right end.
     - **After a quarter turn:** for two opposite corners, a turn either way gives **BL and TR**. That is exactly (3): left strip slanted at its bottom end only, right strip at its top end only.
     - **Other options:** (1) and (4) keep TL and BR, and (2) has TR and BL but with the strips at the top and bottom.
   - **So the frame confirms (3) on its own,** under the same turn the first pair shows. The revisions note ("follow no one turn ... match no answer") and the author report (a "left strip with both ends slanted" that "no answer" has, which "MSCE's key ignores") are wrong. The report mapped strip to strip by type instead of corner by corner.
   - **Does a blind solver need the strip ends? No.** The signs decide (3) on their own, and the ends only agree. Leaving them out of the alt is acceptable. One clause per figure could now go in, since they agree with the key.
   - **Hint:** "Follow where the top symbol of the first picture goes in the second" points at a one-part check: the triangle goes from top to right, so the plus goes to the right strip, and only (3) has that. This is near-failing the hint-plus-options test, and it plays the item below mh.
   - **Explanation:** correct.
   - **Level: mh t3 agreed, borderline.** Before the key I had medium t2: (1) and (2) fall at a glance, and (4) is the one trap, on direction. The frame turning against the signs is real print noise that a sighted pupil has to reason past, so I accept mh.
7. **qj4g8fb3ld (PSS 2024 Q75, hidden figure, hard t4 kept): (2)/(2), AGREE.**
   - **Solve from the alt:** (1) has a vertical drop and a level step that Q's description lacks, because Q's inner lines meet in a rounded V. (4) has a straight slant from the arm's foot to the bottom point, where Q has only the S-wave. (3) has a level line joining two right-hand curve tops, and Q's only level line joins the middle lines high up.
   - **(2) maps onto Q's lines:**
     - the left arm and its end line;
     - the inner line, through the V and along the dome's top to where the dome crosses the circle (the sharp tip);
     - the circle, back over the top to the arm;
     - the S-wave;
     - the lower-left crescent, made of the circle, the dome's side, its slant and its base.
   - **Zoom:** the author's crops of Q and all four options confirm this.
   - **Explanation and level:** the explanation is correct. **Hard t4 agreed.**
8. **pbqxnbp7iq (PSS 2025 Q31, analogy, hard t4 → mh t3): (3)/(3), AGREE.**
   - **Solve:** the shapes swap places and each keeps its own way up. The small outside mark goes with its shape, to the outer side. So the bar goes above the strip, and the cup is upright with the diamond inside. That is (3).
   - **Explanation:** correct.
   - **Level: mh t3 agreed.** (2), with the bar left at the bottom, is a real trap, because "the mark stays at the bottom" is a tempting misreading.
9. **ehms5lunh1 (PSS 2025 Q62, mirror, digits, mh t3 → medium t1): (1)/(1), AGREE. t1 endorsed.**
   - **Solve:** a mirror on the right reverses the order to 7, 9, 2 and moves the notch to the left. That is (1).
   - **Zoom (author crops q62a/b/c):** every digit in all four answers is mirrored in the same way, so the alt is right to say this once.
   - **t1 or t2: t1.** All four answers use the same mirrored glyphs, so the pupil never has to tell a mirrored digit from an unmirrored one, which is the step that makes digit mirrors slow. The order alone separates all four answers ((1) 792, (2)/(3) 297, (4) 729), and the mirrored 7's bar-and-stroke is easy to spot even reversed. The notch only confirms. A pupil who naively reverses the order also lands on (1), so there is no trap.
   - **Comparison with vj69ssbq7b:** vj69ssbq7b stays at t2 because its (4) can only be told from the key by a second feature (the black corner). The digit-orientation precedents at mh t3 (hfwi98dtsx and others) have distractors that differ in one digit's orientation, and this item has none.
10. **vj69ssbq7b (PSS 2026 Q39, mirror, letters, mh t3 → medium t2): (1)/(1), AGREE.**
    - **Solve:** order S, Ʒ, A; A upright; corner at the top right. (2) has the A upside down, (3) keeps the order, and (4) leaves the corner unmoved.
    - **Explanation and level:** the explanation is correct. **Medium t2 agreed.**

## Author's level calls
| Item | Author | My view (pre-key → final) | Call |
|---|---|---|---|
| meb2pglgi9 | mh t3 → medium t2 | medium t2 | agree |
| vj69ssbq7b | mh t3 → medium t2 | medium t2 | agree |
| tl0qaqe70y | hard t4 → mh t3 | medium t2 → mh t3 | agree, borderline (half-turn distractor) |
| fj7ev3iaw4 | hard t4 → mh t3 | mh t3 | agree |
| gqedg8itwv | hard t4 → mh t3 | medium t2 → mh t3 | agree, borderline (frame turns against the signs); but see hint |
| pbqxnbp7iq | hard t4 → mh t3 | mh t3 | agree |
| ehms5lunh1 | mh t3 → medium t1 | medium t1 (pre-key I wrote t2) | agree: the order alone decides, and the glyphs are the same in all four answers |
| 1n3siof5t4 | mh t3 kept | medium t2 → mh t3 | agree, borderline |
| btsjxm7wq9 | hard t4 kept | hard t4 (borderline) | agree |
| qj4g8fb3ld | hard t4 kept | hard t4 | agree |

- **Where I moved after reading the author's reasons:** on four level views (1n3siof5t4, tl0qaqe70y, gqedg8itwv and ehms5lunh1) I accept the author's argument against my own pre-key note. For the three analogy and water items, the reviewer should settle one class norm: is "relation plus one trap" medium t2 or mh t3? Then 1n3siof5t4 and gqedg8itwv move together. None of them crosses the owner's no-easy line.
- **ehms5lunh1:** at t1 it leaves practice.

## Hints and no-solve cues
- **Hints:**
  - **Generic method hints:** meb2pglgi9 and fj7ev3iaw4 ("find what three share"), tl0qaqe70y, ehms5lunh1 and vj69ssbq7b ("one part at a time"), 1n3siof5t4 ("say in one phrase ... check every small part"), pbqxnbp7iq ("track each shape and mark") and qj4g8fb3ld ("exact copy, same size, same angle"). With the options, none of these leaves only the key.
  - **gqedg8itwv:** the hint names the single part whose move settles the item (feedback line 1).
  - **btsjxm7wq9:** the hint reveals the mixed directions. That is a nit, and it settles nothing.
- **No rank, doubles or match-list cues.**
- **Near-twins** (all in the print):
  - meb2pglgi9: (1)/(3), on the swapped small triangles;
  - 1n3siof5t4: (2)/(3), on the band;
  - tl0qaqe70y: (2)/(3) on the arrow, and (3)/(4) on the stepped side;
  - btsjxm7wq9: (1)/(2) on the half-circle, and (1)/(3) on the star and circle;
  - pbqxnbp7iq: (2)/(3), on the bar;
  - ehms5lunh1: (2)/(3), on the notch;
  - vj69ssbq7b: (1)/(2) on the A, and (1)/(4) on the corner.
- **gqedg8itwv has no near-twin holding the key.**

## Cue rates (batch 6 feedback lines 5 and 8 applied)
- **Method:** hand-scored, because Bash was denied. Ties are split evenly, and chance is 2.5/10.
- **Slots:** the alts' answer slots, compared by position. My parse is finer than the author's on two items: fj7ev3iaw4 is split into plain end / path / curl / shape side / point, and meb2pglgi9 is scored on five corner slots.
- **qj4g8fb3ld:** prose clauses, so it counts at chance on every slot rule (0.25).
- **Bases:**
  - **Literal:** slot values compared word for word.
  - **Figure-against-figure:** differs only on the two odd-one-out items, meb2pglgi9 and fj7ev3iaw4. There, three options are one figure turned, so consensus, medoid and near-twin pick all score 0.

| Rule | Literal | Figure-against-figure | Call |
|---|---|---|---|
| Per-slot consensus picks key | 4.92/10 (+24.2) | 2.92 (+4.2) | print-inherent |
| Medoid (least total slot distance) picks key | 5.58/10 (+30.8) | 3.58 (+10.8) | print-inherent |
| Near-twin, pick (random closest pair, random member) | 3.71/10 (+12.1) | 2.71 (+2.1) | under the line |
| Unique closest pair holding the key | meb2pglgi9 1-3, 1n3siof5t4 2-3, fj7ev3iaw4 2-4, btsjxm7wq9 1-2 (4 of 5 unique pairs; gqedg8itwv 1-2 lacks the key) | 1n3siof5t4, btsjxm7wq9 (2 of 3) | one-detail print near-twins |

- **Per item (literal consensus / medoid / pick):**
  - meb2pglgi9 1 / 1 / 0.5 (0 / 0 / 0 figure-against-figure);
  - 1n3siof5t4 0.5 / 0.5 / 0.5;
  - tl0qaqe70y 0.33 / 0.33 / 0.5;
  - fj7ev3iaw4 1 / 1 / 0.5 (0 / 0 / 0 figure-against-figure);
  - btsjxm7wq9 1 / 1 / 0.5;
  - gqedg8itwv 0 / 0 / 0;
  - pbqxnbp7iq 0.33 / 1 / 0.375;
  - ehms5lunh1 0 / 0 / 0.25;
  - vj69ssbq7b 0.5 / 0.5 / 0.33;
  - qj4g8fb3ld 0.25 each.
- **Reconciliation with the author:** these match the author's numbers exactly (4.17 and 3.46 literal, 2.92 and 2.71 rotation-aware) once fj7ev3iaw4 is scored on the author's coarser single "strip" slot. The author then gets a four-way consensus tie (0.25 against my 1) and no closest pair (0.25 against my 0.5).
- **Where the literal excess comes from:** the two odd-one-out items, where position slots make the odd figure look central. It disappears when the figures are compared against each other.
- **Medoid:** adds pbqxnbp7iq, where each distractor changes one part of the key.
- **All print-inherent.** The alts word the options in parallel slots in the same order, so they add no difference the print lacks.
- **Not computed:** length, word-share and "never the odd one out" rules (no script). The author reports none above chance.
- **Key positions** (print order, fixed): (1) ×3, (2) ×2, (3) ×5, (4) ×0. No banned words appear in any alt.

## Zoom record
- **Viewed zoomed** (author crops, about ×1.4 to ×2.5):
  - q37: every panel;
  - q75: Q and (1) to (4);
  - q62: Q, (1) to (4) and single glyphs;
  - q52: first, second and (1) to (3);
  - q38: (1) to (4);
  - q27: (2) and (4).
- **Left at ×1:**
  - q57 (fj7ev3iaw4) entirely: strip paths cross the whole box;
  - q65 (btsjxm7wq9) entirely: marks about 20 px, quadrants plain;
  - q31 (pbqxnbp7iq) entirely: bar and diamond positions;
  - q39 (vj69ssbq7b) entirely: letters about 70 px, corner triangles large;
  - q27 (1) and (3): triangle colours;
  - q52 (4) and the third figure;
  - the q38 question figure itself.
- I mark these as **unverified at zoom**. None of them is a fine detail.
- **Constructed panels:** a few of the author's crop panels are constructed transforms (in q37a, q38a and q62a). I compared print panels only, and made the transforms in my head.

## Summary

| Item | Alt only | Image | Key | Verdict | Level view |
|---|---|---|---|---|---|
| meb2pglgi9 | 3 | 3 | 3 | agree | medium t2 agreed |
| 1n3siof5t4 | 3 | 3 | 3 | agree | mh t3 agreed (borderline) |
| tl0qaqe70y | 3 | 3 | 3 | agree | mh t3 agreed (borderline) |
| fj7ev3iaw4 | 2 | 2 | 2 | agree | mh t3 agreed |
| btsjxm7wq9 | 1 | 1 | 1 | agree | hard t4 agreed (borderline) |
| gqedg8itwv | 3 | 3 | 3 | style (minor) | mh t3 agreed (borderline) |
| qj4g8fb3ld | 2 | 2 | 2 | agree | hard t4 agreed |
| pbqxnbp7iq | 3 | 3 | 3 | agree | mh t3 agreed |
| ehms5lunh1 | 1 | 1 | 1 | agree | medium t1 endorsed |
| vj69ssbq7b | 1 | 1 | 1 | agree | medium t2 agreed |

**Counts:** agree 9, style 1, disagree 0, ambiguous 0, factual-error 0, notation-error 0, level-mismatch 0.

**Feedback lines:** `reports/content/feedback/msse-intel-fix-alt-batch7.jsonl` (created):
- **Line 1:** gqedg8itwv, to the author.
- **Line 2:** cue rates, info, to the author.
- **Line 3:** to the reviewer, answering batch 6 line 8 (`fixed`: every proposed fix checked against the batch's field set, none out of set). I didn't edit the batch 6 file.

Per-item lines: `reports/content/solver/msse-intel-fix-alt-batch7-2026-12-10.jsonl`.
