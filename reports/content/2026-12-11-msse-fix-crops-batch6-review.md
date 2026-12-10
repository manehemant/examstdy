# Crop batch 6: quality review (13 msse-intel items, PSS 2017 and 2018 Paper 2)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Branch:** `msse-fix-crops-batch6-review`, from `origin/msse-fix-crops-batch6-r2` (c9d474f8)
- **Input:** author report `2026-12-11-msse-fix-crops-batch6-author.md` (sweep and round 2), solve report `2026-12-11-msse-fix-crops-batch6-solve.md`, feedback `feedback/msse-fix-crops-batch6.jsonl` (lines 1-29), the r36 images (`origin/scholar-r36`), and the 13 rows.
- **Scratch:** `%TEMP%\rv6\`. Python ran with `-I`. Scripts: `zoom.py` (nearest-neighbour enlargements), `oldimgs.py` (r36 blobs and sizes), `diff.py` (offset search, pixel equality, removed-ink images), `rowdiff.py` (field diff against r36), `spot.py` (sample and interval).
- **Not touched:** `content/`, application code, review logs, item statuses.

## Verdict: PASS

All 13 items pass, 4u7fnqxorh included. **The extra diagonal on 4u7fnqxorh is there.**

**Promotable now (13):** msse-intel:fo0pa63gtm, msse-intel:s4ppnmg417, msse-intel:vsji01frz6, msse-intel:8sfz9dzp1s, msse-intel:jzekgpgh9s, msse-intel:4u7fnqxorh, msse-intel:zikcve4gms, msse-intel:drqhiawoco, msse-intel:bslrvka2td, msse-intel:3yuel38ptj, msse-intel:aov3apmu3a, msse-intel:dsyczf4p5s, msse-intel:0clu08tjc1.

Some of these stay out of practice through the app's own rules (`core/pyq.js`), not through this review:
- **jzekgpgh9s:** `provenance.pyq.key_disputed` is set, so it appears in the full paper only, as before the crop.
- **dsyczf4p5s:** now toughness 1, so it is out of practice and stays in the full paper.

**Spot-check sample** (2% of 13, rounded up to 1; seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`): **msse-intel:dsyczf4p5s**.
- I also recommend the owner looks at **msse-intel:4u7fnqxorh** by eye. It is outside the random sample. It is the only item in the batch whose key was contested: open option (2) at 4× zoom.

**Error rate:**
- Wrong or indefensible keys: **0 of 13**, Wilson 95% interval **0-22.8%**.
- The jzekgpgh9s dispute is not counted as an error. It is MSCE's official key, already recorded as `key_disputed` with optionMarks [2,2,0,0].

## 1. Key question: 4u7fnqxorh (PSS 2018 Q72)

**Method.** I enlarged option (2) 4× (nearest neighbour, crop x 700-829, y 280-405 of the new image) and traced each line. I did the same for option (4) and for the question figure (3×).

**What option (2) contains.** It has three lines inside its square:
1. the short tilted edge, from about 0.6 along the top side to about 0.6 down the left side;
2. **a full diagonal from the bottom-left corner to the top-right corner.** It is unbroken, of the same weight as the other lines, and it crosses line 3 near the centre;
3. a diagonal from the bottom-right corner that stops on the tilted edge.

**Ruling: the author is right and the solver missed line 2.** On the solver's 2× zoom, (2) and (4) are not the same piece.

**The question figure.**
- Each complete quarter has exactly one diagonal. It runs in from the big square's outer corner and stops at the tilted square.
- No quarter has a line from its inner corner to its far corner. The bottom-left-to-top-right line in (2) would run from the bottom midpoint of the big square to its right midpoint. No other quarter has that line, so (2) adds a foreign line.
- (1) has both full diagonals. (3) runs the diagonal through to the top-left corner. Both are out.
- (4) has the tilted edge and the stopping diagonal only.
  - Its cut-away corner is the triangle inside the tilted square.
  - The other two sides of that triangle are the vertical and horizontal dividers, which the big figure draws in full.
  - So the completed figure is whole.

**Key (4) [index 3]: PASS.** This agrees with MSCE's official key (Marathi and English set A: 4) and with the 2026-12-07 solver.

**Option positions.** I measured them on the zoom:
- (4)'s tilted edge meets the top side at 0.59 and the left side at 0.60;
- in the big figure, the tilted square's right and bottom vertices sit at about 0.54 and 0.57 of the blank quarter.

These are within the drawing tolerance of the print, and (2) has the same positions, so position does not separate the options. The extra line does.

**New explanation (en and mr): PASS.**
- It describes the big figure correctly: four quarters, the dividers running through the tilted square, one diagonal per quarter stopping at the edge.
- Each option's reason fits that option. The (2) sentence names the extra bottom-left-to-top-right diagonal.
- The cut-corner argument is correct.
- The Marathi follows the English sentence for sentence.

**New alt: PASS.**
- It describes the question figure and every option's lines without saying which option fits.
- It is what a non-visual solver needs, and it says no more than the picture shows.
- The opening "each is a small square" is corrected for (4) in its own clause ("the small corner beyond the short line is cut away"). That is acceptable.

**Notes:** the old "did not trace every line" sentence is replaced by the tracing result. That is correct, and notes are stripped for solvers.

**Hint ("Extend every line that reaches the edge of the blank quarter"): pass, with a minor note.**
- It is not a giveaway. Read with the options it settles nothing, because every option has the tilted edge.
- It is weak and slightly misleading. The lines that reach the blank quarter's edge are the tilted square's edges. Extended straight, they would run the wrong way: the square's edge turns at the vertex.
- No diagonal reaches the blank quarter at all.
- Suggested replacement for a later round, not a hold: "Check how many lines each complete quarter has and where each one ends." (feedback line, minor).

**Level hard t4: agreed.**
- The options differ by a single line each.
- The deciding line is easy to miss, as the blind solve showed.
- It needs a whole-figure rule (one diagonal per quarter, stopping at the edge), not just continuing lines.

## 2. Crops against r36

**Method (`oldimgs.py`, `diff.py`):**
- Fetched each r36 image with `git show origin/scholar-r36:<path>`. All 13 "before" sizes match the author's table.
- Searched for the offset of the new image inside the old one.
- Compared every ink pixel of the new image (< 200) with the old pixel at that offset.
- Wrote an image of every old dark pixel (< 160) that is not reproduced in the new image, and opened all 13 of those images.

| Id | Image | Old → new | Offset in old | Ink mismatches | What was removed (opened) | Edge ink (outer 2 px) | Verdict |
|---|---|---|---|---|---|---|---|
| fo0pa63gtm | q38 (2018) | 1024×694 → 921×686 | (77, 17) | 0 | "38." only | none (min 255) | pass |
| s4ppnmg417 | q44 (2018) | 930×297 → 419×54 | (81, 3) | 0 | "44." and the printed pairs (1) 卐✶ (2) ✶卐 (3) 卐+ (4) 卐∗, which match the typed options | none | pass |
| vsji01frz6 | q52 (2018) | 1048×486 → 944×477 | (85, 15) | 0 | "52." only; picture options (1)-(4) intact | none | pass |
| 8sfz9dzp1s | q63 (2018) | 898×254 → 774×261 | (83, 5) | 0 | "63." only; all three circles whole | none | pass |
| jzekgpgh9s | q69 (2018) | 961×276 → 837×243 | (82, 20) | 0 | "69." only | none | pass |
| 4u7fnqxorh | q72 (2018) | 945×529 → 829×535 | (61, −2) | 0 | "72." only; picture options intact | none | pass |
| zikcve4gms | q56 (2017) | 1314×669 → 1209×620 | (105, 56) | 0 | "56." and the stem line (typed) | none | pass |
| drqhiawoco | q57 (2017) | 1315×585 → 1206×588 | (109, −2) | 0 | "57." only | none | pass |
| bslrvka2td | q58 (2017) | 1314×603 → 1207×603 | (108, 0) | 0 | "58." only | none | pass |
| 3yuel38ptj | q61 (2017) | 1140×570 → 754×317 | (283, 106) | 0 | "61.", the stem line, and the printed options 15/13/16/11 (typed) | none | pass |
| aov3apmu3a | q64 (2017) | 1164×365 → 1062×170 | (102, 0) | 0 | "64." and the printed options 27/24/32/26 (typed) | none | pass |
| dsyczf4p5s | q69 (2017) | 1318×406 → 1216×322 | (102, 84) | 0 | "69." and the stem line (typed) | none | pass |
| 0clu08tjc1 | q71 (2017) | 1318×464 → 1207×347 | (111, 117) | 0 | the set heading, its instruction line (typed) and "71." | none | pass |

**Results:**
- **Nothing cut.** In every image the removed-ink picture holds booklet text and nothing else. Every figure, label, mirror line, water line, "?" and (1)-(4) label survives.
- **No printed booklet text left**, except the figure labels on 0clu08tjc1 (below).
- Modes are kept: 2017 RGB, 2018 L.

**Notes:**
- **0clu08tjc1:** the labels प्रश्नाकृती / उत्तराकृत्या stay. The coordinator decided this (feedback line 29, closed). They give nothing away. Not a fault.
- **s4ppnmg417:** the image is now only the printed series, which the stem also types. That is acceptable, following the batch-5 precedent: it shows the printed glyphs. The typed stem `✶卐∗+×卐∗+×✶∗+×??` matches the image symbol for symbol.
- **aov3apmu3a (landing hook, `/msse-7/?q=aov3apmu3a`): the shape changes a lot.**
  - The aspect ratio goes from 3.19:1 (1164×365) to 6.25:1 (1062×170). The strip is about half as tall for its width, now that the option rows are gone.
  - The digits are the same pixels in an image 9% narrower. At any given drawn width they come out the same size or slightly larger, so legibility does not drop.
  - The landing fit (scholar-r22/r24: fitted to height, 0 px over at 360/390/1366) can only get shorter.
  - `tests/scholar-r22-test.js` does not hard-code the image size or hash.
  - Still, the r22/r24 landing measurements were taken on the old image. After `node tools/build-content.js`, re-run that test and look at the landing at 360×740 (feedback line to the operator, info).

## 3. Row changes against r36

I diffed every leaf field against `origin/scholar-r36` (`rowdiff.py`), leaving out the review log and the revisions.

- **All 13:** `rev` and `review.status` changed.
- **Key, options, stem, hint, provenance and `fixedOrder`** are unchanged on every row.
- **Other changes, all as the author reports:**
  - fo0pa63gtm, vsji01frz6, dsyczf4p5s: level and toughness;
  - s4ppnmg417: alt;
  - 8sfz9dzp1s: alt and explanation (en, mr);
  - jzekgpgh9s: explanation (en, mr);
  - 4u7fnqxorh: alt, explanation (en, mr) and notes;
  - the 2018 rows: `content.mr.tr.rev` moved with rev.
- No `resetProgress` is needed: no key or option changed.

## 4. Per-item verdicts

I solved each item from the figure and typed stem with the key out of view. Numerics were checked by hand and in the solve.

| Id | Q | My answer | Key | Level (after r2) | Verdict | Notes |
|---|---|---|---|---|---|---|
| fo0pa63gtm | 2018 Q38 | (1) | (1) | medium-hard t3 | **pass** | Each mark moves one cell clockwise and its shading reverses (circle TL→TR black→white, triangle BL→TL white→black). So: white circle TL, black square BL. **Level ruling: medium-hard t3 agreed.** Two transforms on two marks, plus the frame change, is more than one step but one concept. Not hard, and it does not play easy. Alt matches each option. |
| s4ppnmg417 | 2018 Q44 | ✶卐 | ✶卐 | hard t4 | **pass** | The block ✶卐∗+× drops its 1st, then 2nd, then 3rd symbol, so the next block is ✶卐+×. Hard is kept, because the segmentation is hidden. Cue recorded (section 5): ✶卐 is the only option not starting with 卐, and it pairs with its reverse 卐✶. These are printed options, so the cue is not held. |
| vsji01frz6 | 2018 Q52 | (4) | (4) | medium-hard t3 | **pass** | The 6-cycle ○ △ □ ⊕ ⍋ ⊞ fills the blanks with △ ⊕ ○ □ ⊞. **Level ruling: medium-hard t3 agreed.** The options agree on the first three blanks, but finding the period across a broken line with look-alike signs is more than one step. Alt matches the line and every option. |
| 8sfz9dzp1s | 2018 Q63 | 220 | 220 | medium-hard t3 | **pass** | 77+49+94 = 220; with the side numbers, 16+61+49+94 = 220. Checks: 244 and 158. The new alt and explanation placement is correct: the paired numbers are outside the triangle, upper left and upper right. The mr explanation leaves out the en's last sentence (apex and base numbers not used). That is an omission, not a contradiction (info). Cue recorded: 220 is the midpoint of 210/230 and the ×2 partner of 110 (printed). |
| jzekgpgh9s | 2018 Q69 | 50 | 48 (official; 50 also full marks) | medium-hard t3 | **pass** (key dispute recorded, unchanged) | (L+R)−(B−T): 36, 42, 50. The new explanation matches the stored key and optionMarks: MSCE prints 48 and accepts 50, both earn full marks, no rule gives 48. `key_disputed` stays, so it is out of practice and in the full paper only. It was approved in that state before the crop. |
| 4u7fnqxorh | 2018 Q72 | (4) | (4) | hard t4 | **pass** | Section 1. Hint note: minor, not held. |
| zikcve4gms | 2017 Q56 | (3) | (3) | medium-hard t3 | **pass** | Water image: the cut corners go to TL/BR, the plant inverts, the knob stays right, the dot goes below. (4) has the knob on the left. |
| drqhiawoco | 2017 Q57 | (1) | (1) | medium-hard t3 | **pass** | Vertical mirror: S and R swap sides, all reversed, T leans the other way. (4) has R at the top. |
| bslrvka2td | 2017 Q58 | (2) | (2) | medium-hard t3 | **pass** | Label upright, all three digits reversed, order 4-2-5 bottom to top kept. (1) is turned over; (3) and (4) each have one digit wrong. The alt names each distractor's flaw. That is borderline-direct, but it is the same information as the picture, as earlier audits accepted. |
| 3yuel38ptj | 2017 Q61 | 15 | 15 | hard t4 | **pass** | I counted the front profile: 13 edges, so 13 lateral faces + front + back = 15. The explanation's 2+4+4+5 breakdown is the same 13+2. Hard t4 is kept: the hidden notch faces have to be counted. |
| aov3apmu3a | 2017 Q64 | 32 | 32 | medium-hard t3 | **pass** | L×R+T+B: 20, 27, 22, so 2×8+7+9 = 32. The typed stem lists every box value and matches the figure. Landing-shape note in section 2. |
| dsyczf4p5s | 2017 Q69 | (2) | (2) | medium t1 | **pass** | The earthworm is inside invertebrates; the snake is separate. **Level ruling: medium t1 agreed.** It is a one-fact classification that plays easy, so t1 is the house mechanism (`core/pyq.js` excludes toughness 1 from practice; precedent: the 2026-12-07 audit's "Set t1" rulings). No item is labelled easy, and practice never serves it. |
| 0clu08tjc1 | 2017 Q71 | (2) | (2) | medium-hard t3 | **pass** | The bottom-right quarter mirrors the bottom-left: line to the BR corner, arrowhead at the centre end, heart upright. (1) has the heart inverted, (3) the line off the corner, (4) the heart on its side. The figure labels are kept by decision. |

**Hints (hint-plus-options test).**
- No hint settles an item or leaves only the key. All of them name a method.
- 4u7fnqxorh's hint is weak (section 1). That is minor.
- No hint shares a deciding word with a key: all keys are pictures or numbers.

## 5. No-solve cues

These options are printed past-paper options, so nothing is held on cues alone. That is the standing rule of the 2026-12-07 and 2026-12-08 audits, which also hold the paper-wide rates for these papers. No option changed here, so those rates stand. There is no generator, so there is no seed sweep and no `--check`.

Per-item rule firings on these 13:

| Rule | Fires | Points at key | Items where it hits |
|---|---|---|---|
| Odd one out (visual or first symbol) | 2 | 2 | s4ppnmg417 (✶卐 is the only one not starting with 卐), 4u7fnqxorh ((4) is the only non-square piece) |
| Near-twin pair holds key | 4 | 2 | s4ppnmg417 (卐✶/✶卐), 3yuel38ptj (15/16). It misses on aov3apmu3a (26/27) and jzekgpgh9s (even spacing, no unique pair). |
| Midpoint of two others | 3 | 1 | 8sfz9dzp1s (220 between 210 and 230). It misses on 3yuel38ptj (13) and jzekgpgh9s (50 and 52 are both midpoints). |
| Factor pair (×2) | 1 | 1 | 8sfz9dzp1s (110 ↔ 220) |
| Magnitude outlier | 1 | 1 | aov3apmu3a (32 against 24/26/27) |
| Per-part consensus / medoid (picture options) | 5 | 1 | 0clu08tjc1 ((2) is the medoid). It misses on fo0pa63gtm (medoid (4)), vsji01frz6 (medoid (1)/(2)), zikcve4gms (three-way tie) and 4u7fnqxorh (four-way tie). |
| Numeric rank | 4 numeric single-key | max 1, 2nd 1, 3rd 1, min 0 (jzekgpgh9s left out) | No rank is ruled out at this n. |
| Bounds, absurd magnitude, stem-readable option | 0 | | |

- The n is too small for rates. These firings are recorded for the owner, not held.
- **The solver's report said "no option is the odd one out".** That missed the s4ppnmg417 and 4u7fnqxorh odd-one-out cues and the 8sfz9dzp1s midpoint and ×2 cue (feedback line to the solver).

## 6. Checks

- `node tools/validate-content.js msse-intel --strict --sweep`: **0 errors, 1 warning.** The warning is the known msse-intel:pruaz9g6bl `pyq-accept`. Counts: 1224 items (1143 approved, 31 draft, 30 flagged, 20 retired).
- `node tools/figure-crop-check.js`: "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- No generator, so there is no `--check`.
- **Copyright step:** only our own explanation, alt and notes text changed; the printed PYQ text and options are unchanged. Owner policy 2026-11-21 covers reproduction. No new external phrasing was found that needs a search.

## 7. Feedback appended

Appended to `reports/content/feedback/msse-fix-crops-batch6.jsonl` (append only, lines 30-36):

| To | Id | Severity | Status | Content |
|---|---|---|---|---|
| author | 4u7fnqxorh | major | closed | Key (4) upheld on the reviewer's own 4× trace; explanation and alt pass |
| author | 4u7fnqxorh | minor | open | Hint is weak and slightly misleading; suggested replacement |
| author | 8sfz9dzp1s | info | open | mr explanation lacks the en's last sentence |
| author | fo0pa63gtm, vsji01frz6, dsyczf4p5s | minor | closed | Level rulings agreed |
| solver | 4u7fnqxorh | major | open | Checklist: enlarge picture options to at least 4× and trace every line before ruling "ambiguous" |
| solver | batch | minor | open | Checklist: run the odd-one-out, near-twin, midpoint and factor rules on printed options too, and report the firings |
| operator | aov3apmu3a | info | open | Landing re-check after the content build |

## 8. Release

- **Promote:** the 13 ids above, as `reviewed`. The owner then approves.
- **Then:** `node tools/build-content.js`, and the landing re-check for aov3apmu3a.
