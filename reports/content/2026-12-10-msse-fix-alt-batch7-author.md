# msse-intel alt-text batch 7: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt7`, branch `msse-fix-alt-batch7` (head 5e5fde4a, uncommitted when written).
- **Scope (10 items, flagged "Alt-text batch 7: generic answer-figure alt text"):**
  - `pss-pyq-2022.jsonl`: meb2pglgi9 (Q27, odd one out), 1n3siof5t4 (Q52, analogy).
  - `pss-pyq-2023.jsonl`: tl0qaqe70y (Q38, water), fj7ev3iaw4 (Q57, odd one out), btsjxm7wq9 (Q65, series).
  - `pss-pyq-2024.jsonl`: gqedg8itwv (Q37, analogy), qj4g8fb3ld (Q75, hidden figure).
  - `pss-pyq-2025.jsonl`: pbqxnbp7iq (Q31, analogy), ehms5lunh1 (Q62, mirror, digits).
  - `pss-pyq-2026.jsonl`: vj69ssbq7b (Q39, mirror, letters). This is the **22 February 2026 PSS** paper (old format), not the April 2026 UPS paper.
- **`tr.status`:** "draft" on all ten, including vj69ssbq7b. No item in this batch carries MSCE's reviewed Marathi, so there are no reviewed-Marathi strings to quote. The edit script aborts if any item is not draft.
- **Fields changed:**
  - **On all ten:** `fig.alt`, the EN and MR explanations, `rev` +1 (with `content.mr.tr.rev`), one appended `revisions` entry, `review.status` flagged → draft, and one appended `review.log` entry.
  - **Levels changed on seven:** all except 1n3siof5t4, btsjxm7wq9 and qj4g8fb3ld. On each, `difficulty.label`, `difficulty.toughness` and `packs.msse-7.level` agree.
  - **Hints changed on five (EN and MR):** meb2pglgi9, tl0qaqe70y, fj7ev3iaw4, ehms5lunh1, vj69ssbq7b.
  - **Unchanged:** stems, options, keys, images, provenance (including `key_note`), `fixedOrder`, `notes`, `tr.status` and `content/_pyq-keys/*`.
- **Revs:** tl0qaqe70y and gqedg8itwv go 2 → 3. The other eight go 1 → 2.
- **Method:**
  - Zoomed crops (×1.3 to ×5) and side-by-side sheets of each question as printed, flipped, mirrored, turned a quarter or a half turn, laid against each answer. These use batch 6's `side.js` and batch 5's PNG decoder.
  - For the hidden figure (qj4g8fb3ld), a new sliding check, `%TEMP%\alt7\hid.js`. It slides each answer's lines over the question figure (shifts of ±40 px, scales 0.9 to 1.1) and reports how far the answer's pixels lie from the nearest question line.
  - Each alt was written first, then solved from the alt alone, then compared with the key.
  - Scratch files are in `%TEMP%\alt7\`: `show.js`, `prec.js`, `peek.js`, `hid.js`, `apply.js` (edits and `--cues`), `diff.js`, `fb.js`, and the crops.
- **Visibility:** every figure, label (1) to (4), letter, digit and mark named in an alt or explanation is fully visible in the print.

## Per item: before → after, key check, explanation

**2022 PSS Q27 meb2pglgi9 (odd one out, key (3)), rev 1 → 2**
- **Before:** "Four six-pointed stars made of two overlapping triangles, some sides drawn double. Inside each star are an arc, a small black triangle and a small white triangle in different places."
- **After:** each star is described corner by corner. Three slots for the corners of the front triangle (top, lower right, lower left: arc, white or black triangle), then the back triangle's doubled side and the back point drawn double on both sides.
- **Check at ×2 and ×3.5:**
  - Clockwise from the arc, (1), (2) and (4) read arc, white, black, and (3) reads arc, black, white.
  - (2) and (4) are (1) turned a third of a turn either way.
  - The back triangle's double lines turn with the star in all four figures: they are on the back side that crosses the front triangle next to the arc, and on the back point opposite the arc. So they decide nothing, and (3) has them exactly where (1) does.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** the old text was true but vague ("the inner triangle"). It now gives the order, the turns, the double lines, and why (3) is the odd one.

**2022 PSS Q52 1n3siof5t4 (analogy, key (3)), rev 1 → 2**
- **Before:** "…a tube-like shape with a star, a triangle and a small square… Answer figures: four tube-like shapes with a star, a triangle and small squares in different places."
- **After:** the first two figures are described part by part, so that a blind solver can find the left-right reversal. The third figure gets the same treatment, including the band across the top of the tall arm. Answer slots: tall arm, band, triangle, side arm, star and square.
- **Check (×2 to ×4, third figure mirrored beside the answers):**
  - (3) is the mirrored third figure.
  - (2) is the same except that the band is across the top of the side arm, not the tall arm.
  - (1) has the tall arm running down, the star below the side arm, the square above it, and no band.
  - (4) lies on its side: long arm pointing right, triangle below pointing up, star and square along the top bar. It is close to the third figure turned a quarter turn clockwise, but with the star and the square swapped, so the explanation says only "lies on its side".
  - The first pair has small print blemishes: a nick on the first figure's right arm, a kink on the second figure's blade, and a bolder right edge on both squares. These are ignored.
- **Key from the alt:** (3).
- **Explanation fixed (EN and MR):**
  - "Figure 2 has lost the band at the top" was incomplete, because (2) has its band on the side arm.
  - "Figure 1 moves the star and the square" left out the arm running down and the missing band.
  - "Figure 4 is turned" is now "lies on its side".

**2023 PSS Q38 tl0qaqe70y (water, key (3)), rev 2 → 3**
- **Before:** "…Four answer figures show the same circle and figure drawn in four different orientations."
- **After:** the question figure is described (the T-shape's bar, a stepped left edge with a knob and a bump, a straight right edge, the arrow pointing down, and two curved side lines with bumps near their lower ends). Answer slots: bar, stepped edge, arrow, and where the bumps on the side lines are.
- **Side-by-side at ×1.8:**
  - (3) is the question flipped top to bottom, exactly.
  - (4) is the question turned half a turn, exactly.
  - (1) is the left-right mirror (bar still at the top, stepped edge on the right).
  - (2) is the flip with the arrow still pointing down.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** now gives each distractor's fault. The old text gave none.

**2023 PSS Q57 fj7ev3iaw4 (odd one out, key (2)), rev 1 → 2**
- **Before:** "Four boxes each with the same kind of drawing: a pointed shape with a small circle, a long curved strip and a curly piece, in different positions."
- **After:** each figure has two slots:
  - the strip, from its plain end to its curl, with the path between them;
  - the pointed shape, where it sits and where its point is.
  - The pointed shape always stands inside the strip's bend. So the handedness can be read from the alt, as from the print, by following the strip's turn.
- **Side-by-side at ×1.4:**
  - (1) is (3) turned a quarter turn clockwise.
  - (4) is (3) turned about a quarter turn anticlockwise (its tilt is a few degrees off a quarter turn, hence "about").
  - (2) is (3) reversed left to right, exactly.
- **Key from the alt:** going from the plain end round the bend to the curl turns clockwise in (1), (3) and (4), and anticlockwise in (2).
- **Explanation (EN and MR):** the old text was true. It now gives the test and the turns.

**2023 PSS Q65 btsjxm7wq9 (series, key (1)), rev 1 → 2**
- **Before:** "Three circles divided into quarters, each with an arrow, a star, a small circle and a half-circle mark… Four answer circles show other arrangements."
- **After:** every figure (three question figures and four answers) is described quarter by quarter: the arrow, the white circle, the star and the half-circle mark.
- **Check at ×1:** all features are large (marks about 25 px across).
  - The arrow turns clockwise, the star moves clockwise, the circle moves anticlockwise, and the mark alternates bottom, top.
  - (2) has the mark at the bottom, (3) has the star and the circle swapped, and (4) is the first figure except for the mark.
- **Key from the alt:** (1).
- **Explanation (EN and MR):** the old text was true. The distractor reasons are added.

**2024 PSS Q37 gqedg8itwv (analogy, key (3)), rev 2 → 3**
- **Before:** "…Figure 1: triangle at top, small square on the left, a moon shape on the right, a star at the bottom…" The question figures were described, but the answers were not ("arrange … in different places").
- **After:** each figure gives the sides the strips run along, the sign in each strip, and the two shapes in the middle. Answer slots: strips, signs in the strips, middle.
- **Check at ×1.5:**
  - From the first figure to the second, every sign moves one side clockwise.
  - (3) moves the third figure's signs the same way.
  - (4) moves them anticlockwise.
  - (1) moves each sign to the opposite side.
  - (2) only swaps the star and the black square.
- **Left out on purpose:** the strips' ends are cut square at some corners and slanted at others.
  - From the first figure to the second, the slanted ends move as a quarter turn **anticlockwise** (top strip with both ends slanted → left strip with both ends slanted; bottom strip slanted at the left end → right strip slanted at the bottom end).
  - Applied to the third figure, that would give a left strip with both ends slanted, and no answer has one.
  - The ends follow no single move and decide nothing. MSCE's key rests on the signs, so the alt and the explanation leave the ends out.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** the old text was true. It now uses words for the signs (the old EN used ◆ and ☆) and gives the distractor reasons.

**2024 PSS Q75 qj4g8fb3ld (hidden figure, key (2)), rev 1 → 2**
- **Before:** "Question figure: overlapping curves, a circle and a V-shaped strip. Four answer figures show different parts made of curves and strips."
- **After:** the question figure is described line by line:
  - the Y-shaped arms, with their end lines and middle lines;
  - the level line joining the middle lines;
  - the rounded V and the upright line down to the bottom point;
  - the S-shaped wavy lines;
  - the circle through the bottom point;
  - the dome-shaped outline, whose base is two shallow arcs meeting at the bottom point.
  - Each answer is described by its own lines, in plain geometric terms.
- **Sliding check (`hid.js`), mean and maximum distance of the answer's pixels from the question's lines:**

| Answer | Best fit | Mean | 90th percentile | Max | Pixels more than 3 px off |
|---|---|---|---|---|---|
| (1) | scale 1.00, no shift | 2.10 | 10.1 | 18.0 | 16.2% |
| **(2)** | **scale 1.00, no shift** | **0.23** | **1.0** | **1.0** | **0.0%** |
| (3) | scale 0.96, shift (3, 7) | 1.08 | 1.4 | 19.0 | 5.9% |
| (4) | scale 1.00, shift (−1, 0) | 1.99 | 8.0 | 21.0 | 16.7% |

- **What the overlays show (×3) as the extra line in each distractor:**
  - (1): the right arm's inner line drops straight down and steps across to the upright line. The question figure has a rounded V there.
  - (3): a level line joins the tops of the two right-hand curves. The left arm is also cut short, so its end stroke sits lower than any end line in the question.
  - (4): a straight line slants from the left arm's foot to the bottom point, the circle stops at the lower left in a sharp tip, and the right arm's outer line has a sharp corner. The question figure has only the S-shaped wavy lines there, and a whole circle.
- **Key from the alt:** (2) is the only answer whose every line is one the question figure has.
- **Explanation (EN and MR):** now names the lines that make up (2), and the extra line in each distractor. The old text gave no distractor reasons.

**2025 PSS Q31 pbqxnbp7iq (analogy, key (3)), rev 1 → 2**
- **Before:** "…Four answer figures with the bell, wavy shape, diamond and bar in different positions."
- **After:** the three question figures are described part by part, including that both shapes keep their own way up. Answer slots: above the wavy strip, the cup (which way up), inside the cup, below the cup.
- **Check (×1.3 to ×2.5):**
  - From the first figure to the second, the shapes swap places, each the same way up. The dot stays inside the crown, and the triangle goes from just above the cloud to just below it.
  - (3) puts the bar above the strip and the cup upright below it, with the diamond inside.
  - (1) has the cup upside down and no bar.
  - (2) leaves the bar below the cup.
  - (4) swaps the diamond and the bar.
  - The strip is drawn the same way up in all answers.
- **Key from the alt:** (3).
- **Explanation (EN and MR):** the old text was true. The distractor reasons are added.

**2025 PSS Q62 ehms5lunh1 (mirror, digits, key (1)), rev 1 → 2**
- **Before:** "Question figure: 297 inside a frame with a notched right edge, mirror on the right. Four answer figures with reversed and flipped versions."
- **After:**
  - The question's digit shapes and frame are described.
  - The alt says once that every digit in every answer faces the other way, with the shape words given: the 2's curve bulging left, the 9's stem on the left, the 7's stroke hanging from the left end of its bar.
  - Answer slots: the notched edge, and the digits from left to right.
  - Batch 6 line 7's point is met: the shape words carry through the mirror, because no mirrored Latin digit here looks like another digit.
- **Check (×1.3 to ×3):**
  - (1) is the question mirrored, exactly.
  - Each question digit was mirrored in place and laid beside the answers. The answers' digits are those mirrored glyphs in every case.
  - (2) has the frame unchanged (notch on the right) and the order 2, 9, 7.
  - (3) has the notch on the left and the order 2, 9, 7.
  - (4) has the notch on the left and the order 7, 2, 9.
- **Key from the alt:** (1).
- **Explanation fixed (EN and MR):** "each digit is flipped, and the notched shape is flipped too" did not say which way and gave no distractor reasons. It now says so.

**2026 PSS Q39 vj69ssbq7b (mirror, letters, key (1)), rev 1 → 2**
- **Before:** "Question figure: the letters A, Ʒ, S in a box with a black triangle in the top left corner and a mirror on the right. Four answer figures with reversed letters and the black corner in different places."
- **After:**
  - The Ʒ (flat top bar, bowl bulging right) and the S are described.
  - The alt says once that in every answer the Ʒ's bowl bulges left and the S's upper curve opens left.
  - Answer slots: the letters from left to right, the A's point, and the black corner.
- **Check (×1.3 and ×2.5):**
  - (1) is the question mirrored, exactly.
  - (2) has the A with its point at the bottom.
  - (3) keeps the order A, Ʒ, S.
  - (4) leaves the black corner at the top left.
- **Key from the alt:** (1).
- **Explanation (EN and MR):** distractor reasons are added. The old explanation gave none.

## Levels

Precedents were pulled with `prec.js` and `peek.js`, by syllabus topic, from the approved items with figures.

| Item | Before | After | Why |
|---|---|---|---|
| meb2pglgi9 | mh t3 | **medium t2** | (1) and (3) are drawn at the same tilt (arc at the top), so their swapped black and white triangles show side by side. (2) and (4) only confirm which of the two is odd. This is the eee37ond38 shape (odd one out, medium t2 after the batch 6 solve). Batch 6 round 2 cited meb2pglgi9 as a mh t3 item "needing a cyclic order traced". On the print that order is three parts at three tilts, with a same-tilt pair, so the citation overstated it. |
| 1n3siof5t4 | mh t3 | mh t3 (kept) | (1) and (4) fall at a glance. (2)'s moved band is the one trap. The relation has to be found first, as on jgjkkcfyq4 (mirror analogy, mh t3). |
| tl0qaqe70y | hard t4 | **mh t3** | (1) falls at a glance (bar at the top). (2) (arrow) and (4) (stepped edge) are one-detail traps. Two traps is the common water shape (16 approved water items at mh t3). Hard was too high. |
| fj7ev3iaw4 | hard t4 | **mh t3** | (2) and (3) sit side by side as left-right mirrors of each other, which leaves two candidates at a glance. One quarter-turn check of (1) against (3) settles it. 7s5uyryn6k ("is any one flipped?", mh t3) is the same task. tl79qxvh2l (hard t4) has no such side-by-side pair. |
| btsjxm7wq9 | hard t4 | hard t4 (kept) | Four parts tracked separately, two of them in opposite directions. aktapadxdm (the same layout, three parts) is hard t4. |
| gqedg8itwv | hard t4 | **mh t3** | (1) and (2) fall at a glance (strips still at the top and bottom). Only (4), the opposite direction, is a trap. Analogy precedents jgjkkcfyq4 and 7noxqittp7 are mh t3. |
| qj4g8fb3ld | hard t4 | hard t4 (kept) | A tangle in which each distractor differs by one line. It has to be traced, like the other hidden-figure tangles (hard t4). |
| pbqxnbp7iq | hard t4 | **mh t3** | (1) (cup upside down) and (4) (marks swapped) fall at a glance. Only (2) is a trap (where the outside mark goes), with the relation to find first, as on jgjkkcfyq4. |
| ehms5lunh1 | mh t3 | **medium t1** | The digit shapes are the same in all four answers. Reading the order 7, 9, 2 alone leaves only (1), and all three distractors fall at a glance. This is the s7ar926nq0 precedent (batch 5, medium t1), where every distractor kept the printed order. Practice leaves it out (PYQ.inPractice floor), and full papers keep it. |
| vj69ssbq7b | mh t3 | **medium t2** | (2) (A pointing down) and (3) (order kept) fall at a glance. Only (4)'s black corner is a trap. This is the znnlnrjvh9 and d37o85p7qn shape (medium t2). |

- **All moves are downward.** Seven relabels: six by one notch, and ehms5lunh1 from t3 to t1.
- **ehms5lunh1 at t1** is the call most open to dispute. Mirrored digits take a moment to read as digits, more than plain letters do. If the solver or reviewer judges that this keeps it at medium t2, nothing else depends on it. The digit-orientation precedents at mh t3 (hfwi98dtsx, g0o6q57gk5, 3vw1xjeimq) each have distractors that differ in a digit's orientation. This item has none.

## Hints

- **Replaced on five items (EN and MR):**
  - **meb2pglgi9:** "Go round each star clockwise from the arc and write down the order of the small parts." gave the starting point and the order to trace. It now reads "Compare the four figures and find what three of them share." / "चारही आकृत्यांची तुलना करा आणि तिघींमधील साम्य शोधा.", the wording on 36r9ohm0r3 and eee37ond38.
  - **fj7ev3iaw4:** "…see which one cannot be matched by turning alone." said the odd one is a mirror. It now carries the same odd-one-out hint.
  - **tl0qaqe70y:** "Flip the figure top to bottom only; check the arrow and which side each curve is on." named the arrow and the side, which decide (2) and (4). It now reads "Compare each answer with the question figure one part at a time." / "प्रत्येक उत्तराकृती प्रश्नाकृतीशी एकेक भाग घेऊन तुलना करा."
  - **ehms5lunh1:** "Read the figure from right to left and flip each part." stated both steps. It now carries the same part hint.
  - **vj69ssbq7b:** "Watch the black corner and the letter order." named the features that decide every option. It now carries the same part hint.
- **Kept on five items,** each naming a method and no deciding feature:
  - 1n3siof5t4: say how the first became the second, then do it to the third;
  - btsjxm7wq9: follow each part separately;
  - gqedg8itwv: follow where the top symbol goes (rewritten to a method on 2026-12-07);
  - qj4g8fb3ld: look for an exact copy;
  - pbqxnbp7iq: track each shape and mark.
- **Counted from the diff:** `diff.js` lists `content.en.hint` and `content.mr.hint` as changed on exactly these five.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". The only shared word is "figure" / "आकृती", and no hint settles an option.

## Cue rates (scripted: `%TEMP%\alt7\apply.js --cues`, reading the alts from the script)

- **Expected hits out of 10, ties broken at random (a guess is 2.5).**
- **Unigram stoplist:** `a an the of to and in at on its it with from by is are each one every this that`. Words are matched as `[a-z0-9'ऀ-ॿƷ]+`, lower-cased.
- **Scoring basis per item (batch 6 feedback line 5):**
  - **Literal:** slot values compared by position after the slot label. Eight items are scored literally on both bases.
  - **Rotation-aware:** differs on two items only, the odd-one-out items.
    - meb2pglgi9: the order clockwise from the arc, the back side doubled across the arc, and the back point opposite the arc.
    - fj7ev3iaw4: the turn of the strip from its plain end to its curl.
  - **qj4g8fb3ld:** its answer clauses are prose, not slots. It counts only on the length and word-share rules. On the slot rules it is counted at chance (consensus and "never odd" 0.25, near-twin membership 0.5, pick 0.25) on both bases.

| Item | Lengths (1/2/3/4) | Key | Key's rank | Plurality slots, literal | Closest pair, literal | Rotation-aware (if different) |
|---|---|---|---|---|---|---|
| meb2pglgi9 | 187/193/**187**/193 | 3 | 3–4 | 3/1/**5**/1 | 1-3 (3 of 5), unique, holds key | plurality 3/3/**2**/3; closest 1-2, 1-4, 2-4 (3 of 3); key alone |
| 1n3siof5t4 | 222/214/**214**/248 | 3 | 3–4 | 2/5/**5**/0 | 2-3 (5 of 6), unique, holds key | |
| tl0qaqe70y | 107/106/**104**/105 | 3 | 4 | 2/4/**4**/4 | 2-3, 3-4 (3 of 4) | |
| fj7ev3iaw4 | 185/**181**/179/182 | 2 | 3 | 0/**0**/0/0 | all six pairs (0 of 2) | plurality 1/**0**/1/1; closest 1-3, 1-4, 3-4; key alone |
| btsjxm7wq9 | **102**/105/102/101 | 1 | 2–3 | **4**/3/2/1 | 1-2 (3 of 4), unique, holds key | |
| gqedg8itwv | 161/161/**163**/163 | 3 | 1–2 | 2/2/**1**/1 | 1-2 (2 of 3), unique, not key | |
| qj4g8fb3ld | 399/**469**/344/487 | 2 | 2 | prose | prose | |
| pbqxnbp7iq | 135/137/**137**/137 | 3 | 1–3 | 3/3/**3**/2 | 1-2, 1-3, 2-3, 3-4 (2 of 4) | |
| ehms5lunh1 | **58**/59/58/58 | 1 | 2–4 | **1**/1/2/1 | 1-3, 1-4, 2-3, 3-4 (1 of 2) | |
| vj69ssbq7b | **81**/84/80/80 | 1 | 2 | **3**/2/2/3 | 1-2, 1-4, 3-4 (2 of 3) | |

| Rule | Literal | Rotation-aware | Call |
|---|---|---|---|
| Longest | 0.83 (−16.7) | 0.83 | no cue |
| Shortest | 2.33 (−1.7) | 2.33 | no cue |
| Per-slot consensus | 4.17 (+16.7) | 2.92 (+4.2) | just over the line on the literal basis; print-inherent (see below) |
| "Never the odd one out" removes the key | 1.00 / 10 | 2.75 / 10 | literal low; print-inherent, as in batch 6 |
| Near-twin, pick (random closest pair, random member) | 3.46 (+9.6) | 2.71 (+2.1) | under the line |
| Near-twin, membership | 6.92 | 5.42 | membership, not a pick |
| Unique closest pairs holding the key | 3 of 4 | 2 of 3 | print-inherent one-change near-twins |
| Most bigram share with the question text | 1.58 (−9.2) | 1.58 | no cue |
| Least bigram share | 2.08 | 2.08 | no cue |
| Most unigram share | 2.42 (−0.8) | 2.42 | no cue |
| "Never the least unigram share" removes the key | 2.75 / 10 | 2.75 / 10 | no cue |

- **Length:** the key is strictly longest in none. In my first draft of fj7ev3iaw4 the key was strictly longest (188 against 167 to 186). The answers' path wording was evened out: "up the left side" and "down the right side" were added to (1) and (4), and "along the bottom to the right" became "right along the bottom" in (2) and (3). The key is now rank 3.
- **Consensus (+16.7 literal)** is the lowest of batches 3 to 7. It comes from items where MSCE built each distractor by changing one part of the key:
  - 1n3siof5t4: (2) moves only the band.
  - btsjxm7wq9: (2) moves only the half-circle.
  - meb2pglgi9 (literal only): (1) and (3) differ only in the swapped small triangles.
  - A sighted pupil sees the same centre. On the rotation-aware basis it falls to +4.2.
- **Unique closest pairs holding the key:** meb2pglgi9 1-3 (literal only), 1n3siof5t4 2-3 and btsjxm7wq9 1-2. Each is a one-detail near-twin in the print: the swapped triangles at the same tilt, the band on the wrong arm, and the half-circle mark.
  - All four options use parallel slot wording in the same order, so the alt adds no difference the print lacks.
- **Key positions:** 3, 3, 3, 2, 1, 3, 2, 3, 1, 1. These are fixed by the print (`fixedOrder`, past paper).

## For the reviewer

- **gqedg8itwv strip ends** are left out of the alt and the explanation, because they follow no single move (see the item section). If the reviewer wants them described, I'd add one clause per figure ("strip ends: slanted at …"). It would not change the key. On a literal read, though, it would show that no answer continues the frame's change from the first figure to the second, which MSCE's key ignores.
- **qj4g8fb3ld alt length:** the clauses are long (344 to 487 characters), which is the price of a solvable hidden-figure alt.
  - The deciding line in each distractor is stated in plain geometry, not as "not in the question". The blind solver still has to check it against the question's description: the rounded V, the wavy lines, the whole circle, and no level line on the lower right.
  - The (3) clause states its short arm and end stroke without saying they sit lower than the question's. The level line decides (3) on its own.
- **fj7ev3iaw4 (4)** is "about" a quarter turn of (3): its tilt is a few degrees off. This does not affect the answer.
- **1n3siof5t4 (4)** is described as lying on its side, not as a named move. It is near a quarter turn clockwise of the third figure, but with the star and the square swapped.
- **ehms5lunh1 at medium t1:** see Levels. This is the one call I would expect to be challenged.
- **meb2pglgi9 at medium t2:** this changes an item that batch 6 round 2 cited as a mh t3 precedent. That citation was made without opening this item's image.
- **Marathi:** ten changed explanations and five changed hints need the usual proofread. The hints are byte-identical to wording already shipped (the part hint on du0mv4l6fu and others; the odd-one-out hint on 36r9ohm0r3). `tr.status` stays draft on all ten. No reviewed-Marathi strings changed.
- **Banned-word check:** `apply.js` checks every alt for these words: reflect, mirror image, water image, correct, same as, match, rule, turned, rotat, half a turn, image, flipped, upside down, reversed, identical. There are no hits. "Mirror line" and "water line" name printed objects.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Edit script safeguards** (`%TEMP%\alt7\apply.js`, dry run first). It aborts unless:
  - each line round-trips through JSON;
  - each item starts flagged, at the expected rev, with `tr.rev` equal to rev, `tr.status` draft and the expected key;
  - each old explanation contains an expected phrase (EN and MR);
  - the pack level agrees with `difficulty.label`;
  - each alt has the four answer clauses and no banned word.
- **Field diff against HEAD** (`%TEMP%\alt7\diff.js`): only the allowed fields changed, on only these ten lines, and the line counts are unchanged.
  - The old `revisions` and `review.log` arrays are exact prefixes, each followed by one new entry.
  - Rev is +1 with `tr.rev` equal on each, and status went flagged → draft.
  - Explanations (EN and MR) changed on 10, alts on 10, levels on 7, hints on 5.
  - `git status` shows only the five content files. The feedback file and this report were edited after that check.
  - `notes` was not touched on any item, so no out-of-set field needed the coordinator (batch 6 line 6).
- **Solve from the alt alone:** done for all ten before comparing with the key. Each alt leaves exactly the stored key: (3), (3), (3), (2), (1), (3), (2), (3), (1), (1).
- **Feedback** (`msse-intel-fix-alt-batch6.jsonl`):
  - **Line 5 (cue scoring basis, to author) → `fixed`:** this report gives literal and rotation-aware columns, names the basis per item, and says how prose clauses are scored.
  - **Line 6 (`notes` outside the allowed set, to author) → `fixed`:** no out-of-set field was touched.
  - **Line 7 (d37o85p7qn shape words) stays open:** that item is not in this batch. Its point was applied to ehms5lunh1 and vj69ssbq7b, whose shape words carry through the mirror.
  - **Line 8** is addressed to the solver.
  - No open author line names any of these ten items.

## Round 2 (2026-12-10)

- **Input:** blind solve `reports/content/2026-12-10-msse-fix-alt-batch7-solve.md` (10/10 AGREE, every level call endorsed) and `reports/content/feedback/msse-intel-fix-alt-batch7.jsonl` lines 1 and 2.
- **Changed:** one item, gqedg8itwv (`pss-pyq-2024.jsonl` line 13). Fields: EN and MR hint, EN and MR explanation (one sentence added), and the rev 3 `revisions` entry (one sentence appended). No rev bump, no status change (still draft), no `review.log` entry. Stems, options, key, image, alt, levels, `notes` and `content/_pyq-keys/*` are untouched. `git diff --stat` shows that one line only.

### gqedg8itwv: strip ends (correction to the item section and the reviewer note above)
- **The solver is right, and my round 1 record was wrong.** Checked on the print (`content/msse-intel/img/pss-2024-p2-both-q37.png`) and the q37a/q37b crops, corner by corner. Slanted corners:
  - first figure: top left, top right, bottom left;
  - second figure: top left, bottom left, bottom right (a quarter turn anticlockwise of the first);
  - third figure: top left, bottom right (top strip slanted at its left end, bottom strip at its right end);
  - (3): bottom left, top right (left strip slanted at its bottom end, right strip at its top end). This is the third figure's pair after a quarter turn either way;
  - (1) and (4): top left, bottom right. (2): top right, bottom left, with the strips still at the top and bottom.
- **Where round 1 went wrong:** I mapped strip to strip by type ("both ends slanted" goes to the left strip). The third figure has no strip with both ends slanted, so that mapping found no answer. Mapped corner by corner, the frame confirms (3).
- **So these statements above are wrong:** in the item section, "Applied to the third figure, that would give a left strip with both ends slanted, and no answer has one" and "The ends follow no single move and decide nothing". In "For the reviewer", "they follow no single move" and "no answer continues the frame's change ... which MSCE's key ignores". The ends do follow one move and agree with MSCE's key. The text above is left as written; this section corrects it.
- **Record:** the rev 3 revisions note keeps its round 1 sentence and gains a "Round 2 correction" sentence that states the corner mapping and the reason for the error.
- **Explanation (EN and MR):** one sentence added after the key sentence, giving the strip ends as confirmation:
  - EN: "The slanted strip ends agree: they turn a quarter turn anticlockwise from the first figure to the second, and that turn takes the third figure's slanted corners (top left, bottom right) to figure (3)'s (bottom left, top right)."
  - MR: "पट्ट्यांची तिरकी टोकेही हेच सांगतात: पहिल्या आकृतीतून दुसरीत ती घड्याळाच्या उलट दिशेने पाव फेरा फिरतात, आणि तसाच फेरा तिसऱ्या आकृतीतील तिरकी टोके (वर डावीकडे, खाली उजवीकडे) आकृती (3) मधील जागी (खाली डावीकडे, वर उजवीकडे) नेतो." ("पाव फेरा" as on pup-pyq-2017 and pse-pyq-2026 approved items.)
- **Alt: left unchanged.** The signs decide (3) on their own, so a blind solver loses nothing. Describing the ends would mean a clause in all three question figures and all four answers, about 30 to 40 more characters each, and would have to be re-scored for cues. No solving gain justifies that. The current answer lengths (161/161/163/163, key tied longest with (4), never strictly longest) stay as they are.

### gqedg8itwv: hint
- **Old:** "Follow where the top symbol of the first picture goes in the second." / "पहिल्या चित्रातील वरचे चिन्ह दुसऱ्या चित्रात कुठे गेले ते पाहा." It points at one part (the triangle goes top → right), which puts the plus in the right strip, and only (3) has that. In round 1 I kept it as a "method" hint. That was wrong.
- **New:** "Compare the first two figures one part at a time, then make the same changes to the third." / "पहिल्या दोन आकृत्या एकेक भाग घेऊन तुलना करा आणि तेच बदल तिसऱ्या आकृतीत करा." This is byte-identical to the generic analogy hint on six approved `msse-intel.analogy.figures` items (counted by script across the bank).
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". The hint names no part, side or direction, and it settles no option. So the round 1 "Hints" list above ("gqedg8itwv: follow where the top symbol goes") is now out of date: six of the ten items carry a replaced hint.

### Level
- **mh t3 kept,** as the solver endorsed. With the generic hint, the item is no longer played below its label. The solver's class-norm question (is "relation plus one trap" medium t2 or mh t3, for 1n3siof5t4 and gqedg8itwv together) is for the reviewer. I made no change.

### Feedback lines
- **Line 1 (gqedg8itwv, to author) → `fixed`:** (a) the record is corrected (revisions note extended, this section added), and the explanation gains one confirming sentence; the alt is unchanged, with the reason given. (b) The hint is replaced in EN and MR.
- **Line 2 (cue rates, info, to author) → `wontfix`:** this line is for the record and asks for no change. The alts are untouched this round, so the rates stand. The ask (report the medoid and name the slot granularity per item) is noted for the next cue script.
- **Line 3** is addressed to the reviewer and was already `fixed`.

### Self-check
- **Edit script:** `%TEMP%\alt7\r2.js`, dry run first. It aborts unless the line round-trips through JSON, rev and `tr.rev` are 3, status is draft, the key is (3), the old hints match exactly, each explanation anchor occurs once, and the last revisions entry is rev 3 with the expected tail. It also checks that the line count is unchanged.
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Feedback file:** all three lines parse, with statuses fixed, wontfix and fixed.
- **Marathi:** the new MR hint is shipped wording. The new MR explanation sentence needs the usual proofread. `tr.status` stays draft.

## Round 3 (2026-12-10)

- **Input:** quality review `reports/content/2026-12-10-msse-fix-alt-batch7-review.md` (9 of 10 pass; tl0qaqe70y held) and `reports/content/feedback/msse-intel-fix-alt-batch7.jsonl` lines 4 to 6.
- **Changed:** one item, tl0qaqe70y (`pss-pyq-2023.jsonl` line 17). Fields: EN and MR explanation (last sentence) and the rev 3 `revisions` entry (one sentence appended). No rev bump, no status change (still draft), no `review.log` entry. Stems, options, key, image, alt, hint, level, `notes` and `content/_pyq-keys/*` are untouched. A field diff against HEAD shows only `content.en.explanation`, `content.mr.explanation` and `revisions[1].note` changed on that one line, with 61 lines before and after.

### tl0qaqe70y: the slanting point at the end of the stem
- **The reviewer is right, and my round 1 record was wrong.** I checked on the print (`content/msse-intel/img/pss-2023-p2-both-q38.png`) at native size, on the reviewer's raw tip crops (`%TEMP%\alt7rev\q38a1bot.png`, `q38a2tip.png`, `q38a3tip.png`, `q38a4tip.png`), and on my own round 1 sheet `%TEMP%\alt7\q38a.png`. That sheet puts the scripted water image and the scripted half turn beside the four raw answers. Python was blocked this session, so I made no new crops.
  - Question: the point's low corner is on the left.
  - Scripted water image: high corner on the left. (3) is the same, so the key holds, tip included.
  - Scripted half turn: high corner on the right. (4) has it on the left, so (4) is not exactly the half turn.
  - Left-right mirror: needs the low corner on the right. (1) has it on the left, so (1) is not exactly the mirror.
  - (2): high corner on the right, so it differs from the water image in the point as well as in the arrow.
- **Where round 1 went wrong:** on the ×1.8 side-by-side I matched the large parts (bar, stepped edge, arrow, bumps) and took the small tip as matching without checking it. "Exactly" was claimed on parts I had not compared.
- **So these round 1 statements above are wrong:** in the item section, "(4) is the question turned half a turn, exactly", "(1) is the left-right mirror (bar still at the top, stepped edge on the right)" (the parenthesis is true, the named move is not exact) and "(2) is the flip with the arrow still pointing down" (it also differs at the tip). "(3) is the question flipped top to bottom, exactly" stands. In the Levels table, "(4) (stepped edge) are one-detail traps" undercounts (4) by the tip. The reviewer kept mh t3 on its own basis (line 5), so the level does not change. The text above is left as written; this section corrects it.
- **Explanation, new last sentence** (the reviewer's wording, unchanged; every clause checked on the print):
  - EN: "Figure (1) keeps the bar at the top and moves the stepped edge to the right, figure (2) leaves the arrow pointing down, and figure (4) has the stepped edge on the right."
  - MR: "आकृती (1) मध्ये पट्टी वरच आहे व पायऱ्यांची कड उजवीकडे गेली आहे, आकृती (2) मध्ये बाण खालीच दाखवतो, आणि आकृती (4) मध्ये पायऱ्यांची कड उजवीकडे आहे."
  - The optional tip clause for (2) is left out. It is true, but the arrow already rules (2) out. Adding it would mean describing a feature that the alt does not describe for any option.
  - The rest of the explanation is unchanged and true. "the stem's point to the top" names where the point goes, not which way it slants.
- **Record:** the rev 3 revisions note keeps its round 1 sentence and gains a "Round 3 correction" sentence.

### Feedback lines
- **Line 4 (tl0qaqe70y, to author) → `fixed`.**
- **Line 5 (level norm, info):** noted. Later analogy relabels will cite it. No change.
- **Line 6 (length cue):** acknowledged, no change now. The key has never been strictly longest across the 12 pooled items (batch 6 and 7). In this report's round 1 table I called "Longest 0.83 (−16.7)" no cue. That reading was wrong, because a rule that never picks the key rules options out. The fj7ev3iaw4 evening-out (above, "Length") is the tuning the reviewer names. For batch 8: lengths either fall as the wording falls or all four clauses are brought within about 2 characters by parallel wording, never adjusted only when the key is longest. "Never the strictly longest" and "never the strictly shortest" will be reported with pooled counts across batches. The line stays open for batch 8.
- **Line 7** is addressed to the solver.

### Self-check
- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): 0 errors, 1 warning (the existing pyq-accept on pruaz9g6bl). Counts: 1224 items (1163 approved, 10 draft, 31 flagged, 20 retired).
- **Banned words:** the explanation is not checked against the alt list, but the new sentence names no move ("mirror", "half turn" and "flipped" are gone from the last sentence).
- **Marathi:** the new MR sentence is the old one with the two parentheses and "उलटलेली आहे पण" removed, plus "मध्ये" for (2). It needs the usual proofread. `tr.status` stays draft.
