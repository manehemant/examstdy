# 2017 PSS Paper 2 alt-text fix: author

- **Author:** xp-content-author, 2026-12-10
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017` (base f92b911e), not committed
- **Trigger:** alt-text notes in `reports/content/2026-12-10-msse-fix-crops-review.md` on two items, flagged by the operator in f92b911e
- **Changed file:** `content/msse-intel/pss-pyq-2017.jsonl`. Only these two items changed: `fig.alt`, `rev` and a new `revisions` entry. Stem, options, key, explanation, hint, image and review log are unchanged. The items stay `flagged` until re-review; no review-log line was added or edited.

## Method

I read each new PNG in `content/msse-intel/img/` and the booklet page renders `%TEMP%\crops\pages5\p23.png` (Q56, Q57), `p24.png` (Q58), and `p26.png` (Q64, checked by the reviewer). I described only what is printed. The answer figures are described part by part (corners, orientation, knob and dot), which is what a sighted student sees. Nothing says which figure is the reflection or how the circles relate to the animals.

**Languages:** these items have one alt string, `fig.alt`, in English. There is no `content.mr` and no Marathi alt anywhere on them (the Marathi question text sits in `content.en`, see the item notes), so there was no Marathi alt to update. I did not add one: the schema's `fig.alt` is a single string.

## msse-intel:zikcve4gms (Q56), rev 2 → 3

**Before:**
> A question figure in a box: a circle holding a flower with a stem and leaves, a triangle cut off one corner; a hatched water line below. Answer figures (1) to (4): the same picture upright, mirrored, upside down, and upside down and mirrored.

**After:**
> A question figure in a square box: diagonal lines cut across the top-right and bottom-left corners; inside, a circle holds an upright flowering plant with a black dot just above the top flower, two pairs of small leaves, and a wide two-lobed leaf at the bottom with a small round knob at its right tip. A hatched water line runs below the box. Answer figures (1) to (4), each the plant in a circle in a square box with two corners cut by diagonals: (1) top-right and bottom-left corners cut, plant upright, a small open circle above the flower, knob at the left tip of the wide leaf; (2) top-left and bottom-right corners cut, plant upright, a small open circle above the flower, knob at the right tip; (3) top-left and bottom-right corners cut, plant upside down with the wide leaf at the top, knob at its right tip, black dot at the bottom; (4) top-left and bottom-right corners cut, plant upside down with the wide leaf at the top, knob at its left tip, black dot at the bottom.

**Why:** the figure has diagonals across two opposite corners, not one corner cut off, and the key depends on them. The old summary of the answers ("upright, mirrored, upside down, upside down and mirrored") was also wrong for (1) and (2): (1) keeps the question's corners and moves only the knob, and (2) changes the corners but keeps the plant upright.

**Key check from the new alt alone:** a water reflection flips top and bottom. The corners move to top-left and bottom-right, the plant turns upside down, the knob stays on the right, and the dot goes to the bottom. Only (3) fits. That matches key index 2 (MSCE final key: 3) and the explanation.

**Top mark in (1) and (2):** the question's dot is solid black. In (1) and (2), the page render shows a small open circle at the top instead. I described them as printed. The difference does not affect the key.

## msse-intel:dsyczf4p5s (Q69), rev 3 → 4

**Before:**
> Four Venn figures: (1) a big circle containing two separate circles, (2) a big circle containing a small circle, with a separate circle outside touching it, (3) three concentric circles, (4) three overlapping circles.

**After:**
> Four Venn figures: (1) a big circle containing two separate circles, (2) a big circle containing a small circle, with another small circle outside it at its upper right, separate and not touching it, (3) three concentric circles, (4) three overlapping circles.

**Why:** there is a clear gap between the outer small circle and the big circle in (2), and the explanation calls it separate (वेगळे). The alt now agrees with both. Key index 1 (MSCE: 2) is unchanged.

## Re-check of the other five re-cropped items (report only, nothing edited)

| Item (Q) | Alt vs new image | Note |
|---|---|---|
| `3yuel38ptj` (Q61) | matches | Base with notches under both ends, low step on the left, raised middle block sloping down to the right, box-shaped block on the right: all visible. |
| `aov3apmu3a` (Q64) | matches | All 16 numbers agree entry for entry (top row 7, 4, 1, 7 now visible). |
| `drqhiawoco` (Q57) | matches, loosely | "Diamond-shaped card" is fair for the four-pointed curved card. Answer (3) divides the card with a vertical and a horizontal line, not diagonals. "Turned in different ways" covers this, but a stricter alt could say so. Not a mismatch. |
| `bslrvka2td` (Q58) | matches | "425" reads upwards (4 at the bottom). Answer (1)'s label is flipped (rounded end at the top), which "turned in different ways" covers. |
| `0clu08tjc1` (Q71) | minor imprecision | "A square split into four smaller squares with diagonals" suggests every quarter has diagonals. In fact the top two quarters have crossing diagonals, the bottom-left has one diagonal, and the bottom-right is blank (as the alt says). The figure also has two shapes, not one "leaf-like shape": a two-lobed, bow-like shape across the top half, and a lobed, heart-like shape with an arrow in the bottom-left. This doesn't mislead about the missing quarter. It is a candidate follow-up if the item is ever flagged. |

## Self-check

- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 4 warnings.** The warnings are the existing `pyq-accept` ones on 2018 Q36, 2021 Q38, 2022 Q50 and 2023 Q44, not touched here. Counts: 1224 items, 1169 approved, 35 flagged, 20 retired.
- Untouched: `content/_pyq-keys/*`, all images, the review logs. No promote or approve was run.
- `git diff` could not be run in this session (Bash denied for git). The edit used exact-string replacement on the two alt strings, plus a node script that rewrote only the two matching lines (rev and revisions). The operator should glance at `git diff --stat` (expected: 1 file, 2 lines changed, plus this report).

## Round 2

- **Trigger:** `reports/content/2026-12-10-msse-fix-alt-review.md` (FAIL on zikcve4gms, one phrase; follow-ups on Q57, Q58, Q71) and the 4 lines in `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`. The operator flagged drqhiawoco, bslrvka2td and 0clu08tjc1 in 642d707c.
- **Changed:** `content/msse-intel/pss-pyq-2017.jsonl`, 4 lines. Only `fig.alt`, `rev` and one new `revisions` entry per item changed. Stem, options, key, explanation, hint, image, packs, difficulty and review log are untouched. The items stay `flagged`. dsyczf4p5s (passed) was not touched.
- **Method:** I opened each PNG and made enlarged scratch crops (×2 to ×5). For Q58 I also made rotated and mirrored copies of the question label and of each answer label, so that each digit could be read upright and compared with its mirror image. That way, the "reversed / normal / flipped" calls rest on the pixels, not on guesses. Scratch files are in `%TEMP%\altr2\` and are not committed.

### msse-intel:zikcve4gms (Q56), rev 3 → 4
I used the reviewer's wording as given: "an upright plant with one flower at the top of its stem and a black dot just above the flower, one pair of small leaves on the stem, and a wide two-lobed leaf". I checked it against the image: one two-petalled flower and one pair of small leaves. The rest of the alt is unchanged.

### msse-intel:drqhiawoco (Q57), rev 2 → 3
**After:**
> A question figure: a square containing a card with four points (at the top, bottom, left and right) and inward-curved sides between them. Two diagonal lines crossing at the centre divide the card into top, right, bottom and left parts, holding N at the top, S on the right, T at the bottom and R on the left. The letters read normally and are written tilted, their tops leaning to the left. A vertical mirror line stands to the right of the square. Answer figures (1) to (4), each a card in a square: (1) the same card, points at the top, bottom, left and right, with diagonal dividers; N at the top, S on the left, R on the right, T at the bottom; N, S and R are mirror-reversed, and the T leans to the right; (2) the card turned so that its four points are at the corners of the square, with dividing lines running corner to corner; T at the top and N at the bottom, R on the left and S on the right; T, N and R are upside down; (3) the same card divided by one vertical and one horizontal line into four quarters: N top left, S top right, R bottom left, T bottom right, all reading normally, and the T leans to the left; (4) the same card with diagonal dividing lines; R at the top, N on the right, S on the left, T at the bottom; R and N are mirror-reversed, S reads normally, and the T leans to the right.

**Key check from the alt alone:** a vertical mirror swaps left and right. So R and S change sides, N and T stay at the top and bottom, and every letter is reversed. Only (1) fits. (4) has R at the top, (3) is not reversed, and (2) is turned over. This matches key index 0 (MSCE: 1).

**Not claimed:** I describe the lean only for the T in each answer, because only the T's lean is unambiguous at this scan resolution. In (2), S's orientation is not stated: the drawn S could be read either way, and (2) is already ruled out by its card shape and letter positions.

### msse-intel:bslrvka2td (Q58), rev 2 → 3
**After:**
> A question figure: a square containing an upright label whose top edge curves inwards and whose bottom end is rounded. The number 425 is written sideways on it, reading upwards: 4 at the bottom, 2 in the middle and 5 at the top, with the tops of the digits towards the left; the digits are normal, not reversed. A vertical mirror line stands to the right of the square. Answer figures (1) to (4), each the label in a square with the digits written sideways, the tops of the digits towards the right, and 5, 2, 4 from top to bottom. Turned so that the digits stand upright, they read 5, 2, 4 from left to right, and: (1) the label is turned over, with its rounded end at the top and the inward-curved edge at the bottom; all three digits are mirror-reversed; (2) the label is upright, with its inward-curved edge at the top and its rounded end at the bottom; the 5, the 2 and the 4 are all mirror-reversed; (3) inward-curved edge at the top and rounded end at the bottom; the 5 and the 2 are mirror-reversed, but the 4 is normal; (4) inward-curved edge at the top and rounded end at the bottom; the 2 and the 4 are mirror-reversed, but the 5 is flipped top to bottom, with its curve above and its flat stroke below.

**Key check:** the mirror keeps top and bottom, so the label shape and the digit order stay. The digit tops turn to the right, and every digit is reversed. Only (2) fits. This matches key index 1 (MSCE: 2).

**Evidence:** on the rotated crops, the 4 in (3) has its slanted stroke on the left of its upright, which is a normal 4. In (2) the stroke is on the right. The 5 in (4) has its bowl above and its flat stroke below.

### msse-intel:0clu08tjc1 (Q71), rev 3 → 4
**After:**
> A question figure: a large square divided into four equal quarters by a vertical and a horizontal line through its centre. In each top quarter, a full diagonal runs from the middle of the big square's top edge down to the outer bottom corner of that quarter, so the two diagonals form an upside-down V; a short line runs from each outer top corner of the big square inwards to meet that diagonal near its middle. A two-lobed, bow-like shape sits on the horizontal middle line, centred on the vertical line, with one lobe in each top quarter. In the bottom-left quarter, a diagonal runs from its bottom-left corner up to the centre of the big square, ending there in a notched arrowhead; on this line sits a heart-shaped figure with a small rounded flap on each side, its two lobes at the top and its point at the bottom. The bottom-right quarter is blank. Answer figures (1) to (4), each a small square with a line running down to its bottom-right corner, a notched arrowhead near the top-left corner, and a heart-shaped figure with side flaps: (1) the line runs from the top-left corner to the bottom-right corner, with the arrowhead at its top-left end; the figure is upside down, its point at the top and its lobes at the bottom; (2) the line runs from the top-left corner to the bottom-right corner, with the arrowhead at its top-left end; the figure is upright, its two lobes at the top, its point at the bottom and a flap on each side; (3) the line starts on the top edge about a third of the way in from the left, not at the corner, and runs to the bottom-right corner; the arrowhead sits in the top-left corner beside the line, not on it; the figure is upright; (4) the line runs from the top-left corner to the bottom-right corner, with the arrowhead at its top-left end; the figure is turned on its side, its lobes on the left and its point on the right.

**One correction to the review's wording:** the top quarters do not have two full crossing diagonals. Each has one full diagonal and a short line from the outer top corner that stops where it meets it. The alt says this.

**Key check:** the top quarters mirror each other left to right, so the blank quarter should mirror the bottom-left one. That gives a line from the bottom-right corner to the centre, the arrowhead at the centre, and the heart upright. Only (2) fits. This matches key index 1 (MSCE: 2).

### Cue check (all four)
No alt says "reflection", "mirror image of", "correct" or "as in the question" about an answer. Each answer is described with the same features in the same order. The reader still has to apply the mirror, water or pattern rule, which is the sighted task. **Clause lengths** (characters per answer clause, (1) to (4)):
- Q57: 209, 219, 192, 185 (key (1))
- Q58: 141, 147, 122, 184 (key (2))
- Q71: 187, 208, 227, 193 (key (2))
- Q56: 134, 118, 139, 137 (key (3))

In my first draft, the keyed clause was the shortest in Q57, Q58 and Q71, because it is the "plain" case. I lengthened each by restating facts that are already true (the card's points, the label upright, the heart's flaps), so now none of them is the shortest or the longest.

**Open question for the reviewer (Q56):** the keyed clause (3) is the longest by 2 characters. I left it, because this round's brief for Q56 was the one phrase and the reviewer passed the rest of the string. Say if you want it trimmed.

### Template-phrase sizing (report only, nothing edited)
I scanned every `fig.alt` in `content/msse-*/` with a node script. Only `msse-intel` has hits. The scan is a lower bound, because a vague alt that uses none of the searched words is missed.
- **Core template, 41 items** ("flipped / turned / reversed in different ways", "flipped versions", "placed differently", "other positions"; almost all mirror or water-image items): xobu8wg5u3, tdv1fh081w, 5sane7s40r, ikgy0o7ijv, ja5e6eanno, 4jhugb2nbl, vc4u07rjyz, 2jxkn65fuz, sd9zvawss4, xoccvcwln8, 7qi9lzaurs, vdn8w7dh0p, q5pr77v1k0, smbxvqcrj6, sma7n00jph, 132wf7ptnk, b0hu1jz5dy, 8a36xzh9t7, 5eml1yr506, i23w0y83d2, om3e5b4vgi, 7raa4akeve, vrw2yh7fs7, 0qz3mwfv7l, a6mpw6sf1x, 6n1vqysms6, 0f9c5rey3f, 3vw1xjeimq, lm9wh4ujla, n0sknittag, mxlfcyz4n1, z6dr8tm66e, 4tujldtlex, 1hruo90l0e, y0iv15yeud, znnlnrjvh9, hfwi98dtsx, g0o6q57gk5, s7ar926nq0, mm8wysqs29, d37o85p7qn.
- **Same problem, different wording, 53 items** ("in different places / positions / orders / orientations / turns / angles", "similar designs", "other arrangements"; series, analogy, odd-one-out and embedded-figure items as well as mirror items): umpu4gwwcj, 8swy6i26fs, 36r9ohm0r3, eee37ond38, 7kv2d7vuvf, mocz1pmq25, du0mv4l6fu, pk8cirhu5c, xd02pi7stp, meb2pglgi9, 1n3siof5t4, tl0qaqe70y, fj7ev3iaw4, btsjxm7wq9, gqedg8itwv, qj4g8fb3ld, pbqxnbp7iq, ehms5lunh1, vj69ssbq7b, 7s5uyryn6k, kkzkmd02r9, fo8y8eao3p, gfvgothel6, z8blkxn0n5, imnun8qud1, vbd5b8381f, 3fiqf2pngx, cyeewog8vy, 2itdfpf0l6, inc0ud9rbu, s24fj102u4, rgn11y6xoh, s4x6m2ops0, u1arlx9buy, 84bzjww8il, 4qhamgcdhh, nbna2sy7h9, 69qe132lya, 903xabc686, q2g14on5jz, mliicpm697, qsxi3ivhwc, 9dx202nfwk, cigce8qa35, tw06el6jnw, r8xwad5th4, strub25ozv, nekzisjf58, 89dxa3scom, 8e823x1aaq, ie3q8ex5qh, m6m0cazra0, 9rb1cbyvxy.
- **Short generic answer summary, 12 items** (for example "pieces with straight sides and a curved side"): 8gr06dhrqm, ahdd5b5ob6, p9p3gu4wqa, muaj2on6ty, y7jmwzi3sp (these five are on this 2017 paper), jeowzi0mge, 1yskrw9sgr, 5fk08io75f, jq9zm32h9i, he0n7atf3l, bga15vxht4, ann2hodhb4.
- **Partial, 2 items** (one answer described vaguely, the rest per option): habjtw237l, uhsvgyzhhf.
- **Total: 106 items, plus 2 partial.** All are approved. The per-option alts the scan also picked up (jiminvma5k, hidiwn2k0f, npq13lzpzc, s4g6fm2hs8, zv5hr5ufwn, e0hqktzvzj, pnoboe6rtv, tl79qxvh2l) are fine and are not counted.
- **Cost:** each one needs the image read at zoom. Mirror and number items take about the effort of Q58 here. That suggests batches of about 10 per round, grouped by paper, rather than one-off rounds.

### Self-check (round 2)
- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 4 warnings** (the existing `pyq-accept` ones on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk and sgt2yjdm38). Counts: 1224 items, 1166 approved, 38 flagged, 20 retired.
- The edits were made by node scripts. The first applied the alts, rev and revisions, after checking each item's starting rev and the exact Q56 phrase. A second applied the length balancing by exact-phrase replacement. Both rewrote only the 4 matching lines and left every other line byte-identical (lines are compact JSON, and untouched lines are passed through unchanged).
- Feedback: I appended 4 response lines (`status: fixed`, `fixedIn`, `note`) to `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`. The original 4 lines are unchanged.
- Untouched: `content/_pyq-keys/*`, images, review logs, dsyczf4p5s. No promote or approve was run. Git is not available to me in this session, so the operator should check `git diff --stat` (expected: the jsonl with 4 lines changed, the feedback file with 4 lines added, and this report).

## Round 3

- **Input:** `reports/content/2026-12-10-msse-fix-alt-review2.md` (FAIL on Q57 only), feedback lines 9 and 10 of `reports/content/feedback/msse-intel-fix-alt-2017.jsonl`.
- **Scope:** msse-intel:drqhiawoco (2017 PSS Paper 2 Q57) only. No other item touched.

### drqhiawoco (Q57), rev 3 to rev 4
- **Image check:** I looked at `content/msse-intel/img/pss-2017-p2-mr-q57.png`. The reviewer is right. In the question figure and in all four answers, the card is a circle. Its arcs bulge outwards and flare inwards briefly into four small pointed tips. My "inward-curved sides" described a concave star, which is wrong.
- **Change:** the opening sentence of `fig.alt` now reads: "A question figure: a square containing a round card with four small pointed tips (at the top, bottom, left and right); its sides bulge outwards between the tips." This is the reviewer's wording as given. It reads naturally as the sentence's object, so no other wording needed adjusting. The answer clauses still say "points" (for example "points at the top, bottom, left and right", and in (2) "its four points are at the corners"). That still refers clearly to the tips, and the brief was to change nothing else, so the clause lengths in the round 2 table stand.
- **rev** 3 to 4, with a revisions entry (2026-12-10, xp-content-author).
- **Field diff against HEAD** (node): only `fig`, `rev` and `revisions` differ on this line. Every other line in `pss-pyq-2017.jsonl` is byte-identical, and the edited line re-serialises in the same compact format.
- **Solve from the alt alone:** unchanged. A vertical mirror keeps N at the top and T at the bottom, swaps S and R, and reverses each letter. Only (1) fits, which is key [0].

### Feedback
- Line 9 (drqhiawoco, alt-mismatch): I appended a response line with `status: fixed`, `fixedIn: rev 4 (alt round 3, uncommitted)` and a note. Earlier lines are unchanged.
- Line 10 (zikcve4gms, length-cue batch note): this asks for no change to any item in this round, so it stays open until the template batch.
- **Advice for future batches (the 106-item template-phrase set):** do not balance lengths by padding only the keyed clause until it is neither the shortest nor the longest. Over many items, that leaves the key in the top half every time and creates a "skip the two shortest" rule. Instead, give every answer clause the same feature list in the same order (pad the distractors too), let the key's length rank fall where it does, and report the key's rank per item and its spread across the batch.

### Self-check (round 3)
- `node tools/validate-content.js msse-intel --strict --base origin/production`: **0 errors, 4 warnings** (the existing `pyq-accept` ones on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk and sgt2yjdm38, outside scope). Counts: 1224 items, 1166 approved, 38 flagged, 20 retired.
- No promote, approve or commit. Expected `git diff --stat`: `content/msse-intel/pss-pyq-2017.jsonl` (1 line changed), the feedback file (1 line added) and this report.
