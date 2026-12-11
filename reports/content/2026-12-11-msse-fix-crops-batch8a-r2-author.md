# Crop sweep 8a, fix round 2 (after the blind solve)

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch8a-r2`, from `origin/msse-fix-crops-batch8a` a5d86e59
- **Input:** `reports/content/2026-12-11-msse-fix-crops-batch8a-solve.md` (copied into this branch from the main checkout) and the round 1 report `2026-12-11-msse-fix-crops-batch8a-author.md`.
- **Files touched:** `content/msse-intel/pss-pyq-2017.jsonl` (6 rows), `pss-pyq-2026.jsonl` (1), `pup-pyq-2026.jsonl` (2), the feedback file (9 appended lines), the solve report copy and this report. Not touched: `content/_pyq-keys/*`, images, review logs, earlier feedback lines, content-dist, other content files.
- **Row rules:** no key, option or optionMarks change; no rev bump. Each row's round 1 revisions entry (rev 3, or rev 2 on the 2026 rows) gets one "Round 2 (2026-12-11, ...)" sentence. tr.status and tr.rev unchanged. A script checked that every row round-tripped byte for byte in its own style before the edit (y1f76lghd0 keeps its Python `json.dumps` style) and that key, options, optionMarks, rev and review are unchanged after it.
- **Scratch:** `%TEMP%\crops8a-r2\` (`zoom.py`, `tri.js`, `fit.js`, `edit.py`, `fb.py`). Python ran with `-I`.

## Per item

| id | Paper/Q | Outcome |
|---|---|---|
| y7jmwzi3sp | PSS17 Q75 | Explanation rewritten. **(2) also fits** by edge order. **Proposed and set `key_disputed`** with a `key_dispute` note, for review. Key and optionMarks unchanged |
| y1f76lghd0 | PSS17 Q62 | Stays **flagged**. Explanation now lists all 19 triangles. key_disputed was already set at import. Proposal below |
| ljhv71mwq6 | PSS17 Q68 | medium-hard t3 changed to **medium t2** (label and msse-7 level) |
| puii70605k | PSS17 Q32 | Alt gives canopy, handle, hook, ring and tag for every umbrella. Wrong explanation corrected (see below) |
| d950yeouzm | PSS17 Q40 | Alt gives the turn direction. Each figure is described by the same facts. Explanation now states the rule |
| 6fthxh73hz | PSS17 Q51 | Alt lists the printed row symbol by symbol. The options use the same three facts |
| lypopvnxo7 | PSS26 Q46 | Alt gives arch, head, arrow and line for the question figure and for each option |
| agg600i48c | PUP26 Q43 | Alt gives the bat's spots, the ovals and the bottom-right arm for every figure. Explanation (en and mr) names what each wrong figure changes, and says bat, not bird |
| izzvybw8t2 | PUP26 Q53 | Alt gives circle, tip/arrow, shaded line, arrow start and second arrow for every figure |

### y7jmwzi3sp (Q75, hidden piece): where (1) and (4) sit, and the (2) trace
I zoomed the figure 4x and read off the corners. In the question image (px, square 17–219 × 101–304) these points matter:
- the corner TL;
- M, the middle of the right side;
- N, the middle of the top;
- Y, where the circle and the large arc cross low down. The line from M ends at Y.
- E, where the second line from TL meets the circle;
- X, where that line meets the large arc;
- R, where the N-to-bottom-right line crosses M–Y;
- Z, where the large arc crosses the top of the circle.

The pieces:
- **(1) = TL → M → Y → circle (bows in) → E → TL.** Edge order and curve direction match. Corner fit (scale and shift only): RMS 19 px. With a 9° rotation it is 10 px. Its top edge is drawn at 17° against 25° in the figure. That is the solver's "too shallow".
- **(4) = N → R → Y → circle (bows in) → Z → large arc (bows out) → N.** Edge order and curve directions match. RMS 17 px, or 10 px with an 11° rotation.
- **(2) has the same edge order as TL → M → Y → large arc (bows out) → X → TL**, which is a real region of the figure. Its corner fit is RMS 23 px. The misfit is all at the last corner: (2) draws its closing edge almost upright, but X lies about a third of the side to the right of TL.
  - The solver's 65° top angle would need the square's left side as the closing edge. The circle only touches that side, so there is no corner there, and the circle's lower half would make a deep curve where (2) has a shallow one. I don't think that trace holds.
  - The large-arc trace does hold by edge order.
- **(3)** is the mirror image of M → bottom-right corner → along the bottom to where the circle touches it → circle → Y → M. Its upright edge is on the wrong side, and its sharp tip is the circle touching the bottom.

**Verdict:** (2) fits as well by edge order and only a little worse in shape than the two accepted pieces, which are themselves hand-drawn and inexact. So I can't rule (2) out with confidence. PYQ.md covers this case: "another option is as defensible … even when the key's own answer is also right". I set:
- `provenance.pyq.key_disputed: true`;
- an English `key_dispute` note.

This keeps the item out of practice. It still appears in the full paper, scored by MSCE's key (optionMarks [2,0,0,2]). The item did not carry `key_disputed` before. This is a **proposal for the reviewer and operator**. Deleting the two fields undoes it, and nothing else depends on them.

The Marathi explanation now names the points (अ, ब, क, ड) and traces:
- (1) and (4) edge by edge;
- why (3) fails;
- that (2)'s order also occurs, with its last corner drawn further left, so it can't be ruled out with confidence.

### y1f76lghd0 (Q62, triangles): proposal
I recounted from the image with a script. Every triple of the seven segments that meets pairwise at three distinct points inside the segments gives **19**. The script's list matches the solver's list one for one.

Changes in the row:
- The Marathi explanation now names the 10 points (5 tips and 5 crossings) and lists all 19 triangles.
- It keeps the check 10 + 5 + 5 − 1 = 19.
- It says 19 is not offered and that MSCE keys 17.

`key_disputed` and `key_dispute` were set at import and are unchanged. The key stays [3] (17). The review status stays **flagged**; I didn't touch the log.

**Proposal:** approve it in this form. As key_disputed, it appears only in the full paper, scored by MSCE's 17, and the review shows the dispute note. That keeps the 2017 paper whole. Retiring it is the alternative, but it would drop the question from the full paper too. The reviewer and operator decide. Feedback line 20 (to the operator) stays open, and a new open line restates the proposal.

### ljhv71mwq6 (Q68)
I agree with the solver: one step (a dash and a semicolon are both punctuation marks and are disjoint). In this bank, medium pairs with t1–t2 and medium-hard with t3 (counts: medium t1 123, medium t2 101, medium-hard t3 471). msse-7's ladder has medium, so I set:
- `difficulty.label` medium;
- `toughness` 2;
- `packs.msse-7.level` medium.

### Alts
Each alt now follows the same pattern:
1. one sentence on what every figure shares;
2. one line naming the facts in order ("Each figure is given as: …");
3. the question figure and each option with exactly those facts, in that order and in the same words.

No option gets an extra adjective or a "turned"/"mirror" word. d950yeouzm is the one exception, and the extra words are in the question figure: its second figure says how it changed from the first (the capped arms turn a quarter turn clockwise, and the small circle moves a quarter turn anticlockwise, top to left). The brief asked for the turn direction; the options carry positions only.

Found while checking at zoom (fixed):
- **puii70605k explanation.** It said figure 4 is a mirror image, with "the tag and the handle's curl changing sides". In fact figure 4's hook curls up, which is what a clockwise quarter turn of figure 3 gives. Only the ring and the tag have swapped ends. The Marathi explanation now traces each rotation and says so. The key (figure 4) is unchanged.
- **d950yeouzm explanation.** It now states the rule: arms clockwise, small mark anticlockwise. The third figure's dot goes from lower left to lower right, and only (3) has that together with a circle.
- **agg600i48c explanation** said "bird". It is a bat. It now says what each wrong figure changes:
  - (1): two diamond spots, no round spot, and a separate bottom strip;
  - (2): the ovals are swapped;
  - (3): the round spot is at the bottom, and there is no bottom arm.

  I updated the en and mr text together. tr.rev still equals rev, and tr.status is still draft.

## Checks
- `node tools/validate-content.js --all`: 0 errors in every bank. The only warning is the allowed msse-intel:pruaz9g6bl `pyq-accept`.
- Triangle count script (`tri.js`): 19.
- Corner-fit script (`fit.js`) for Q75: the numbers quoted above.
- No rebuild: content-dist is not rebuilt. Run `node tools/build-content.js` after promotion. `tests/scholar-r19-test.js` already expects no link file for y7jmwzi3sp, and key_disputed keeps it that way.

## Feedback
I appended 9 lines to `reports/content/feedback/msse-fix-crops-batch8a.jsonl` and edited no old line:
- 8 `fixed` lines to the reviewer: y7jmwzi3sp, ljhv71mwq6, puii70605k, d950yeouzm, 6fthxh73hz, lypopvnxo7, agg600i48c and izzvybw8t2;
- 1 `open` line to the operator: y1f76lghd0, with the proposal above.

## For the reviewer
- **y7jmwzi3sp:** confirm or drop `key_disputed`. This is the one judgment call in the round.
- **puii70605k:** please re-check the explanation correction against the image (the hook direction in figures 3 and 4).
- The alts are long because each option repeats every fact. That is deliberate: a screen-reader user can then compare options fact by fact.
