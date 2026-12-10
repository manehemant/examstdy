# msse touch-ups round 3 (parts A and B): blind solve, 2026-12-11

- Branch: `msse-fix-touchups-3-solve`, from `origin/msse-fix-touchups-3b` (43fd794d).
- Input: the operator's keyless copy `strip-keys/touchups3-keyless.jsonl` (20 rows: 13 questions and 7 set stimuli).
- Method: I opened every figure at natural size and enlarged it (2x to 5x crops in a temp scratch folder). I solved from the stem, the options and the figure, and wrote my answers to scratch before I opened any stored row. Two items got a pixel check as well:
  - 3zwe407njj: each answer outline was fitted over the question figure.
  - 8h8gx56n7o: each answer was scored against the bottom-right quarter rebuilt from the other quarters by rotation and by mirroring.
- Checklist: I applied the open solver feedback line `msse-fix-old5-2026.jsonl:4` ("FAIL any alt that classifies or counts what the question asks for").

## Summary

| | count |
|---|---|
| Questions solved | 13 |
| agree | 12 |
| disagree | 0 |
| ambiguous | 1 (bx7q7zmoki, already carried by `key_disputed`) |
| Set stimuli (figure and alt check only) | 7 |
| Figure or alt problems | 1 major (vgm9cd45lj: the alt states the answer), 3 minor |
| level-mismatch | 2 (vgm9cd45lj, c2w3gtectq) |

No figure is cut and no booklet text bleeds in on any of the 20 re-crops. The PSS 2022 P2 heading crops ("Question Figure:" and "Answer Figures:") are clean, and the option numbers (1) to (4) are all present.

## Per item

| id | my answer | key | verdict | notes |
|---|---|---|---|---|
| intel:tf80f7cqdw | (4) | (4) | agree | Unfolded across both folds: half-circles at the middle of the left and right edges, triangles at the middle of the top and bottom edges, four corner squares, and an X with dots. (3) has half-triangles. The figure is complete. The alt matches, but it summarises the answer figures only as "different black patterns" (minor). |
| math:vgm9cd45lj | 7/3 | 7/3 | agree; **figure-alt FAIL**; level-mismatch | The figure is clean, and the O and P labels are restored. The alt says "P is one third of a unit to the right of 2". That states the quantity the question asks for, which breaks checklist line old5:4. Fix: describe the ticks and the labels only, for example "P is marked above a tick between 2 and 3; the unlabelled ticks between whole numbers split each unit into equal parts". The item plays easy (read one tick in thirds), and the hint "Count the small parts between 2 and P" gives the method away. The medium-hard label is too high. |
| intel:m6m0cazra0 | (4) | (4) | agree | The cell-move rule applied to the circles and bars gives: top-right cell, white bar above black circle; bottom-left cell, white circle above black bar. The alt matches the picture shape by shape. Hard is fair. |
| intel:bx7q7zmoki | जर-तर (4) | बेलभांडार (2) | ambiguous | No figure. I found a third defensible rule. Each given word has 4 akshara and splits 2+2 into two words (बोल+भांड, लग्न+कार्य, शेती+वाडी), and only जर-तर is 2+2 among the options (बेलभांडार, कामचुकार and पुर्नभरण are all 2+3). The stored explanation already concedes कामचुकार, so the item now has three candidate rules, and MSCE gives no reason for its key. It stays covered by `key_disputed` (full papers only). I suggest adding the akshara-count reading to the explanation's list of alternatives. |
| intel:df3wa44z2m (set) | n/a | n/a | figure OK | Symbol table: nine columns, all symbols legible, matches the alt and the stimulus text. |
| intel:vyrzqbmm5k (set) | n/a | n/a | figure OK; minor notation | Code table: complete, matches the alt. The stimulus types the "triangle with a vertical line" as ⚠, a warning sign with "!". The alt is right, but the glyph is loose. A plain △ with a note, or "triangle with a line", would be safer. |
| intel:id6m1avzq7 (set) | n/a | n/a | figure OK | Six-column table, matches the alt and the stimulus. |
| intel:oppr15yc23 (set) | n/a | n/a | figure OK | I checked every number's region against the three outlines: 7 and 2 Delhi only, 8 Delhi and Mumba, 5 all three, 6 Delhi and Paltan, 9 and 11 Mumba only, 7 Mumba and Paltan, 5 and 4 Paltan only. The alt is correct. |
| intel:n9n3w6od7b (set) | n/a | n/a | figure OK; alt partly unverified | The figure is complete. I confirmed these parts of the alt: front block 6 wide and 4 high, base 6 deep, 2x2 tower 6 high at the front edge, back-left block 6 high, back-right step 4 high. I could not fully confirm that the whole middle-back section is 6 high, because of overlapping perspective. Low risk. The child questions were not in this batch. |
| intel:4jhugb2nbl | (3) | (3) | agree | Star and circle move a quarter turn clockwise each step (star: left, top, right, so bottom). The disc turns an eighth of a turn (dark half: top, upper right, right, so lower right). The blob turns 45 degrees each step. (1) is a near-twin that differs only in where the star and circle sit, which is a fair distractor. The alt matches the enlarged figure. |
| intel:to1yqk2nlt | (4) | (4) | agree | (1) is the question figure unchanged, (2) has one ring, and (3) loses the band. The alt is brief and does not leak the answer. |
| intel:vc4u07rjyz | (4) | (4) | agree | The mirror moves the inner leaf line to the left side and the doubled edge to the right arm. The alt matches each option. |
| intel:2jxkn65fuz | (1) | (1) | agree | The water image puts the tabs at the lower right, keeps the left-to-right order 5, 7, line, and makes the 7's stroke rise steeply. (3) has the shallow stroke. The alt matches. |
| intel:3zwe407njj | (1) | (1) | agree | Traced by hand: from the head, the shield's right edge, the upper edge of the arrow, the square's diagonal, the left side of the lower rectangle, then the S-curve into the round bottom. The pixel fit also ranks (1) first (0.80, against 0.65 to 0.71 for the others). |
| intel:8h8gx56n7o | (4) | (4) | agree | The design is mirror-symmetric about the vertical line. The left-to-right mirror of the bottom-left quarter matches (4) almost pixel for pixel (score 0.999, against 0.95, 0.98 and 0.63 for the others). The small black tip at the top edge closes the top-right stroke, just as the top-left stroke closes into the bottom-left quarter. (3), with its long black bar, is the near-twin. |
| intel:q953e39x8c | (3) | (3) | agree | (1) is flipped, (2) has the arc above the eye, and (4) has three band lines. |
| intel:8u7hgqclvr | (2) | (2) | agree | (1) has an extra line inside the loop, and (3) and (4) move the dot. |
| en:uzv6hzwve3 (set) | n/a | n/a | figure OK | Children in uniform at the flag-hoisting, flag with chakra, school building behind. The alt matches. The torn-paper border is part of the original. |
| en:5h876q60cu (set) | n/a | n/a | figure OK; minor | The 17 rows and the paper-clip icons are all readable, and they match the stimulus transcript. The right edge of the screenshot is cut ("Try the", "Filt", and the dates column truncated). This is probably as printed and is not needed for Q22, but check it if Q23 uses dates. |
| en:c2w3gtectq | 6 | 6 | agree; level-mismatch | There are six paper-clip rows. The stimulus transcript also tags each one "(attachment)", so the count is trivial. The item is labelled medium with toughness 1, which plays easy under the no-easy rule. |

## Hint-plus-options test

- Settles the item: vgm9cd45lj ("Count the small parts between 2 and P").
- Points to the method without settling the item: 8h8gx56n7o, 2jxkn65fuz.
- Neutral: all the others.

## No-solve cues

None decisive. 4jhugb2nbl (options 1 and 3) and 8h8gx56n7o (options 3 and 4) each have a near-twin pair, but the extra feature that separates each pair has to be checked, so the pairs are fair.

## Feedback lines (for the author)

- **major**, vgm9cd45lj: the fig.alt states P's value ("one third of a unit to the right of 2"). Rewrite it without the position of P, and tighten the hint. Relabel the level, or mark it level-mismatch.
- **minor**, c2w3gtectq: level-mismatch, plays easy.
- **minor**, bx7q7zmoki: add the 2+2 akshara reading (giving जर-तर) to the explanation's list of alternatives. `key_disputed` stays.
- **minor**, vyrzqbmm5k: the ⚠ glyph in the stimulus stands for a triangle with a vertical line.
- **minor**, 5h876q60cu: the right edge of the screenshot is truncated. Confirm against the booklet.
