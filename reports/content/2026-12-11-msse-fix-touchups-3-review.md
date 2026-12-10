# msse touch-ups round 3 (parts A–D): quality review

- **Reviewer:** xp-quality-reviewer (strict final audit), 2026-12-11.
- **Branch:** `msse-fix-touchups-3-review` from `origin/msse-fix-touchups-3d` (d1e2cb35). Diff base `3a00a815` (`origin/scholar-r34`).
- **Read:**
  - the author reports `2026-12-11-msse-fix-touchups-3-author.md` and `-3b-author.md` (parts B, C, D);
  - the blind solve `2026-12-11-msse-fix-touchups-3-solve.md`;
  - the set-figures review (commit 30d54268; it is not on `origin/examstdy-ops`);
  - the feedback file `reports/content/feedback/msse-fix-touchups-3.jsonl` (rows 1–36);
  - `core/pyq.js` (`belowFloor`, `inPractice`) and `packs/msse-7/pack.json` (`practice.pyq.floor: true`).
- **Scope:** 22 items, all `draft`, each with rev +1.

## Method

1. **Field diff, every item, base → HEAD** (a script over `content/`). Changed fields are only the ones the author reports name: images, alts, the bx7q7zmoki / m6m0cazra0 explanations and `key_dispute`, the vgm9cd45lj hint/level/alt/notes, the vyrzqbmm5k and taxxdasqvf symbol text, the Daga name, `rev`, `tr.rev`, `revisions` and `review` (appended only). **No key, option, `optionMarks`, `fixedOrder` or stem changed** on any item (except taxxdasqvf's stem symbol), so no `resetProgress` is needed.
2. **Figures (15 files):** I extracted each old file from `origin/scholar-r34` and opened old and new at full size, and enlarged them (2× to 5×) where a mark decides the answer.
   - **Edge check script:** every new file has 12–13 px white on all four sides, with **0 ink pixels on any edge**. The old files had ink on 13 of the 15 edges.
   - **My own alignment (FFT, ink masks):** for each pair I placed the old crop inside the new one. I then listed every blob that differs strongly (by more than 100 grey levels) even after allowing a 1 px shift. All the blobs are one of three things: 1 px frame or rule registration lines; the '16' tab (uzv6hzwve3, removed on purpose); or the id6m1avzq7 cell text (see the ruling below). **No mark in any figure is missing or added.**
   - **The Marathi table (df3wa44z2m):** the new file is an exact sub-image of the old one. 208,575 of 208,692 pixels are equal, and only the 10 top rows of painted-out matras differ.
3. **Keys:** I re-solved p760ar7clk, taxxdasqvf, vgm9cd45lj and tf80f7cqdw myself, and recomputed the oppr15yc23 regions (21, 38) and the c2w3gtectq count (6). The other PSS keys match the solve. Their figure content is unchanged, as shown by the alignment, and I checked the deciding marks at 4–5× (the q31 discs, q41 band, q75 dot).
4. **Validator:** `node tools/validate-content.js msse-intel msse-math msse-en --strict --sweep` (and `--base origin/scholar-r34`) gives 0 errors and 1 warning, the known `msse-intel:pruaz9g6bl pyq-accept`. Drafts: msse-intel 18, msse-math 1, msse-en 3, which is 22.
5. **Figure crop check:** `node tools/figure-crop-check.js` reports 697 files and 0 warnings.
6. **Generators:** none. All items are past papers, so no seed sweep applies.

## Judgement calls

### uzv6hzwve3: the '16' painted out — acceptable
- The '16' is a page number from the picture's own source, scanned into MSCE's raster on a black tab *below* the picture's bottom border. It is not part of the scene, and it is not a question label. MSCE's question is the picture and the two headings, and neither child depends on it (Independence Day, Republic Day).
- **"As printed"** (owner policy 2026-11-21) protects question content: stems, options and figures. A stray page number that a child could read as a label is booklet furniture, like the question numbers and headings the crops already drop.
- **Checked at 4×:** the scene and the border are untouched. The only change is the removed tab, and it leaves a clean edge.

### vyrzqbmm5k / taxxdasqvf: the symbol written in words — acceptable
- **The figure shows the real drawing**, so a sighted student never needs the words. `[triangle with a vertical line]` / `[उभी रेषा असलेला त्रिकोण]` is unambiguous, and the alt, stimulus, notes and child use the same words.
- **The old ⚠** was a different symbol (a warning sign with '!'), which is worse.
- **I considered U+23C3 ⏃** ("dentistry symbol light vertical with triangle"). It is the nearest code point, but phone fonts often lack it, and a missing glyph box would be worse than words.
- **The answer options are digits**, so the words cannot cue the answer.
- **Promote the two items together**, so the set and its child always use the same words.

### bx7q7zmoki: a third rule added to the dispute — right
- **Checked akshar by akshar:**
  - बो-ल-भां-ड, ल-ग्न-का-र्य and शे-ती-वा-डी have 4 each, split 2 + 2;
  - जर-तर has 4, split 2 + 2;
  - बे-ल-भां-डा-र, का-म-चु-का-र and पु-र्न-भ-र-ण have 5 each, split 2 + 3.
- **The rule is true, and it picks out option 4 alone.** The record would be dishonest without it.
- **Explanation and dispute note agree:** the Marathi explanation and the English `key_dispute` list the same three readings in the same order. Both end with MSCE's key standing and options 3 and 4 defensible. "Options 3 and 4" maps correctly to कामचुकार and जर-तर.
- **The earlier sentence still holds:** "‘जर-तर’ रेषेने जोडले आहे" is the grammatical reading's exclusion, and the new rule is offered as an alternative, so the text stays consistent.
- **Serving is unchanged:** `key_disputed: true`, full papers only, never in practice. The hint is unchanged and passes, as ruled in touchups-2.

### The home-built renderer: id6m1avzq7's text sits higher — does not matter
- **Measured:** relative to the middle rule, the cell text sits 4–6 px higher (1.5–2 pt) in the new crop. The text is also **about 8 % larger**: "Numbers" 131 vs 121 px, "Symbol" 108 vs 101 px, "5" 13×24 vs 12×22. The row height between the rules is identical (66 px).
- **What that means:** the ratio fits 13 pt type against 12 pt (13/12 = 1.083), and the author reads `Tf 13` in this booklet. So the old crop most likely came from another printing, as the author suspected. It is not a renderer fault.
- **Cross-check:** the renderer's text matches the pdftoppm-era crops to the pixel elsewhere (the q56 O, P and numerals; the PSS headings and labels).
- **For students** every cell holds the same number and symbol, nothing is clipped, and the text is centred in its cells. No effect.
- **Renderer note (not blocking, feedback row):** `render3.stroke_mask` rounds stroke width to whole 3× pixels, with a 1 px floor. In the new crops every thin frame or rule comes out about 1.25 px wide. The old crops showed two weights (0.87 and 1.75 px): the q67 question frame and option (2) frame, the q41 (3)/(4) frames, the q75 (3) frame, and the PUP 2023 group dividers. In none of these items does line weight carry meaning, so the new crops are fine. But a figure where weight *is* the difference (bold against thin outlines) must not be re-cut with this renderer without checking against a reference render.

### PSS 2022 headings ("Question Figure:", "Answer Figures:") — acceptable
- These headings are printed booklet text. They are the panel labels of the figure block, though, like the (1)–(4) labels, not stem or instructions.
- The stem points at them ("Question Figure and Answer Figures (shown in the figure)").
- Whole is far better than the old half-cut lines.

## Per item

| # | id | Part | Verdict | Notes |
|---|---|---|---|---|
| 1 | msse-intel:tf80f7cqdw | A | pass | Key (4), re-solved: triangles top and bottom, half-circles at the side midpoints, corner squares, X with dots. |
| 2 | msse-math:vgm9cd45lj | A+C | pass | 7/3. The 18 ticks are at the old positions; 2 is at x 830 and P over x 890. The alt narrows P to 7/3 or 8/3 (9/3 is the labelled 3) but does not settle it, which is enough for the old5:4 rule. The hint names the method and passes the hint-plus-options test. **Toughness 1 (MSCE-easy): accepted.** The item does play easy, but it is MSCE's verbatim question. `belowFloor` keeps toughness-1 past papers out of practice and links (msse-7 `floor: true`), and 2026 is a reserved year, so it appears only in the full paper. This is the bank's established handling (r34: 6e31iieos6, 4kvy4zj7ux, yst1bt8p3q; c2w3gtectq). A medium-hard label would overstate it. |
| 3 | msse-intel:m6m0cazra0 | A | pass | The convention claim is gone; the new sentence is true against the alt. |
| 4 | msse-intel:bx7q7zmoki | A+C | pass | See the ruling above. |
| 5 | msse-intel:df3wa44z2m | B | pass | Table only; the heading is still in the stimulus. |
| 6 | msse-intel:vyrzqbmm5k | B+C | pass | Table whole; "with a plus" is right for ⊞ ⊕. |
| 7 | msse-intel:id6m1avzq7 | B | pass | See the ruling above. |
| 8 | msse-intel:4jhugb2nbl | B | pass | All seven discs identical at 5×. |
| 9 | msse-intel:to1yqk2nlt | B | pass | Ring and band identical. |
| 10 | msse-intel:vc4u07rjyz | B | pass | |
| 11 | msse-intel:2jxkn65fuz | B | pass | |
| 12 | msse-intel:3zwe407njj | B | pass | Frame weights only. |
| 13 | msse-intel:8h8gx56n7o | B | pass | |
| 14 | msse-intel:q953e39x8c | B | pass | |
| 15 | msse-intel:8u7hgqclvr | B | pass | |
| 16 | msse-intel:oppr15yc23 | B | pass | All 11 numbers placed geometrically; the alt is true. It lists regions, which a Venn alt must do to be usable, and does not do the addition. |
| 17 | msse-intel:n9n3w6od7b | B | pass | Q62's 192 no longer follows from the alt, and the alt is true to the drawing. |
| 18 | msse-en:uzv6hzwve3 | B | pass | See the ruling above. |
| 19 | msse-en:5h876q60cu | B | pass | "Daga" checked against the screenshot. |
| 20 | msse-en:c2w3gtectq | B | pass | 6 clips, re-counted. |
| 21 | msse-intel:p760ar7clk | C | pass | (1); blocks of five, the 4th block = striped triangle, white triangle, black triangle, striped left half, white right half. (4) also gets full marks (MSCE). The image is now whole. |
| 22 | msse-intel:taxxdasqvf | D | pass | 952 = ★ 9, triangle 5, ⊞ 2. |

Per-item lines: `2026-12-11-msse-fix-touchups-3-review.scorecards.jsonl`.

## Levels
- Only vgm9cd45lj changed level (ruled above).
- Every other level is unchanged and inside its pack's ladder (msse-4 and msse-7: medium to hard served).
- No item is labelled easy.
- c2w3gtectq and vgm9cd45lj play easy, and both carry toughness 1 with the MSCE-easy note, which keeps them out of practice.

## No-solve cues
- **No option text changed** in this round, so no new cue is possible. Ten questions have "Figure (1)–(4)" options, which carry no text cue.
- **Text-option items** (4: vgm9cd45lj, c2w3gtectq, bx7q7zmoki, taxxdasqvf). All are MSCE's printed options with `fixedOrder`, as printed, and not ours to change:
  - **taxxdasqvf:** a per-digit consensus of 852 / 956 / 952 / 928 gives 952, the key (medoid cue).
  - **c2w3gtectq:** 6 is double 3 and triple 2 (factor-pair cue).
  - **bx7q7zmoki:** the key is the longest option (already recorded in touchups-2).
  - **vgm9cd45lj:** 7/3, 8/3, 9/3 is an evenly spaced chain. A midpoint guess picks 8/3, which is wrong. −10/3 is the odd one out (negative).
- **Key position over the 15 questions:** 3 / 4 / 3 / 5. No rank is starved.
- **Hit rates:** with n = 4 text items they mean nothing, so I list the hits above instead.
- **Alts and hints:** none settles an item (vgm9cd45lj, oppr15yc23 and n9n3w6od7b are discussed above).

## Marathi
- **Proofread here (fields under `tr.status: reviewed`):** both are correct and natural, so those parts of rows 5 and 35 are closed:
  - m6m0cazra0: the new explanation sentence;
  - vgm9cd45lj: the new hint.
- **Read but not proofread (no `tr` block or `tr` draft):** nothing wrong seen.
  - bx7q7zmoki: the third-rule sentences;
  - vyrzqbmm5k / taxxdasqvf: `[उभी रेषा असलेला त्रिकोण]`.

## Out of scope, noted
- `content/msse-intel/img/pss-2018-p2-both-q38.png` (msse-intel:fo0pa63gtm, approved) includes the printed question number "38." at the left. This is minor; a feedback row goes to the operator.

## Error rate
- **Errors:** 0 in 22 items (0 wrong keys, 0 text errors, 0 new cues, 0 cut or contaminated figures).
- **Interval:** Wilson 95 %, 0 % to 14.9 %.
- **Coverage:** every changed field and every new image was checked.

## Owner spot-check sample (2 %, fixed seed)
- **Method:** 2 % of 22 rounds up to 1. Ids sorted; seed 20261211 mod 22 = 3.
- **Sample:** **msse-intel:2jxkn65fuz** (PSS 2022 P2 Q60, water image). Please open `content/msse-intel/img/pss-2022-p2-both-q60.png` and confirm two things:
  1. Both headings and the (1)–(4) labels are whole.
  2. Option (1) is the water image of the question figure.

## Feedback
Rows 37–41 were appended to `reports/content/feedback/msse-fix-touchups-3.jsonl`; no existing line was edited.
- **Row 37:** verdict and rulings, to the operator.
- **Row 38:** the renderer's stroke weights, to the author.
- **Row 39:** Marathi proofread status, to the operator.
- **Row 40:** the q38 question number, to the operator.
- **Row 41:** the printed-option cues, to the author (info, as printed).

No solver row is needed. The solve's findings were correct, and it missed nothing I found within its scope.

## Verdict: PASS

- **Promotable now (22):**
  - msse-intel:tf80f7cqdw, msse-math:vgm9cd45lj, msse-intel:m6m0cazra0, msse-intel:bx7q7zmoki;
  - msse-intel:df3wa44z2m, msse-intel:vyrzqbmm5k, msse-intel:id6m1avzq7, msse-intel:4jhugb2nbl, msse-intel:to1yqk2nlt, msse-intel:vc4u07rjyz, msse-intel:2jxkn65fuz, msse-intel:3zwe407njj, msse-intel:8h8gx56n7o, msse-intel:q953e39x8c, msse-intel:8u7hgqclvr, msse-intel:oppr15yc23, msse-intel:n9n3w6od7b;
  - msse-en:uzv6hzwve3, msse-en:5h876q60cu, msse-en:c2w3gtectq;
  - msse-intel:p760ar7clk, msse-intel:taxxdasqvf.
- **Condition:** promote vyrzqbmm5k and taxxdasqvf together. bx7q7zmoki and m6m0cazra0 stay `key_disputed: true`.
- **Spot-check id:** msse-intel:2jxkn65fuz.
- **Release step:** run `node tools/build-content.js` after promotion. content-dist still holds the old taxxdasqvf text and the old images.
- **Error rate:** 0/22, Wilson 95 % upper bound 14.9 %.
