# Whole-question figure crops, batch 4 (2026 PUP Class 5 Paper 2, msse-intel 14): cropped to the figure only

- **Author:** xp-content-author, 2026-12-11
- **Worktree / branch:** `.claude/worktrees/crops4`, `msse-fix-crops-batch4` (base a1e69086 = production d3246e3a + r32 deploy report)
- **Trigger:** the 14 `msse-intel/img/pup-2026-*` warnings of `tools/figure-crop-check.js` (wider than 1500 px with ink at an edge).
- **Not touched:** `pup-pyq-2023.jsonl`, `pup-pyq-2024.jsonl` and their images (batch 3), `content/_pyq-keys/*`, content-dist.
- **Method:** batch 2's, with the batch 1/2 lessons applied:
  - a crop must not cut the only printed instruction;
  - alts describe only what the crop shows and give no answer or solving step;
  - hints stay method-only;
  - levels were re-checked honestly.
- **Scratch:** `%TEMP%\crops-b4\` (`show.py`, `levels.py`, `bands.py`, `crop.py`, `zoom.py`, `dots.py`, `install.py`, `edit.py`, `diffrows.py`, `feedback.py`; new crops in `out\`, old images in `old\`, enlargements `z-*.png`). All Python ran with `-I`, and every write used absolute worktree paths. Crops are taken from the existing renders in the repo; pdftoppm was not used.

## Triage

All 14 really were whole-question booklet crops, 1593 px wide, and all 14 were changed. None was a legitimate column-wide figure.
- **Picture options kept:** where the on-screen options are "Figure (1)"–"Figure (4)", the answer figures stay with their printed (1)–(4) labels, and the printed "Question Figure(s):" / "Answers Figures:" headings stay where they were printed (Q29, Q42, Q51, Q52, Q54, Q55, Q71).
- **Printed text options removed:** Q26 (2, 3, 1, 4) and Q75 (8, 7, 6, 9) printed their text options in the image. Those options are on screen, so the crop is the diagram alone.
- **Printed instructions:** none was lost. Every line removed is already, word for word, at the start of `content.en.stem` or `stimulus`, with the Marathi booklet's wording in `content.mr`:
  - the Venn and code-table group instructions (in the stimulus; the English table stimulus also gives the table as text);
  - the stems of Q26, Q36 and Q71.
  - Q64 and Q65 had no stem in the image; their group instruction ("Find out the odd term.") is in the stem.
  - So no stem or stimulus text changed.
- **Unchanged:** file names, stems, options, keys, hints and provenance. Each file is used by exactly one row (Grep over `content/`: 14 references, one file).

| Item | Image (`msse-intel/img/`) | Before | After | Box in old image (l, t, r, b) | New crop holds | Removed |
|---|---|---|---|---|---|---|
| lff9mekwdy (Q37-38 stimulus) | `pup-2026-p2-both-set-venn.png` | 1593×406 | 844×301 | 357, 88, 1201, 389 | Venn diagram with its three labels, arrows and seven numbers | two-line instruction, border at right |
| hh57or8cwy (Q48-49 stimulus, en) | `pup-2026-p2-en-set-en-table.png` | 1593×268 | 1054×147 | 211, 98, 1265, 245 | the 9-column letter/sign table | heading, instruction line, border at right |
| t9tgxskdoj (Q26) | `pup-2026-p2-both-q26.png` | 1593×305 | 870×161 | 231, 85, 1101, 246 | the four cube views | "26.", two-line stem, text options, border at right |
| hidiwn2k0f (Q29) | `-q29.png` | 1593×648 | 980×614 | 209, 2, 1189, 616 | both headings, pentagon : triangle :: octagon : ?, four answer figures with labels | "29.", next box's top rule |
| 1jyqc0zoft (Q36) | `-q36.png` | 1593×438 | 1121×318 | 212, 83, 1333, 401 | four Venn diagrams with labels | "36.", two-line stem, next box's top rule |
| 8hx768b2iz (Q42) | `-q42.png` | 1593×354 | 1241×332 | 210, 2, 1451, 334 | both headings, question figure, four answer figures with labels | "42.", border at left |
| uebp1qiikk (Q51) | `-q51.png` | 1593×581 | 852×546 | 209, −1, 1061, 545 | both headings, three figures and "?", four answer figures with labels | "51.", next box's top rule |
| npq13lzpzc (Q52) | `-q52.png` | 1593×618 | 907×575 | 209, −1, 1116, 574 | both headings, EE XX HH ?, four answer figures with labels | "52.", border at left |
| s4g6fm2hs8 (Q54) | `-q54.png` | 1593×408 | 1240×314 | 209, −1, 1449, 313 | both headings, 75 with its mirror, four answer figures with labels | "54.", next box's top rule |
| 89dxa3scom (Q55) | `-q55.png` | 1593×323 | 1240×317 | 210, 1, 1450, 318 | both headings, question figure with water line, four answer figures with labels | "55.", border at right |
| almexxv59s (Q64) | `-q64.png` | 1593×252 | 876×252 | 211, 2, 1087, 254 | four shaded shapes with labels | "64.", border at left |
| t4cgpki4ps (Q65) | `-q65.png` | 1593×267 | 875×252 | 211, 2, 1086, 254 | four hexagons with labels | "65.", border corner at top left |
| 9u47xuv61a (Q71) | `-q71.png` | 1593×720 | 1039×598 | 209, 93, 1248, 691 | both headings, four question figures and "?", four answer figures with labels | "71.", two-line stem, border at right |
| ico8c4fef8 (Q75) | `-q75.png` | 1593×316 | 390×200 | 256, 3, 646, 203 | the parallelogram diagram | "75.", stem, text options (1)–(4), next box's top rule |

**Margins:** every crop has exactly 12 px of white around its ink on all four sides, at grey < 230 and at grey < 245. Four crops needed added white rows (pure 255):
- **Q51, Q52, Q54:** one row on top, because their heading starts on old row 11.
- **Q64:** two rows at the bottom, because its labels end 10 px above the old edge.

No mask was needed.

**File sizes:** 11–40 kB before, 4–29 kB after.

## Alt texts, explanations, levels (checked against the new crops, enlarged where small)

The enlargements are in `%TEMP%\crops-b4\`: `z-q42a`, `z-q42b`, `z-q51q`, `z-q51a`, `z-q54d` and `z-q64`.

| Item (key) | Alt | Explanation | Level (msse-4) |
|---|---|---|---|
| lff9mekwdy (stimulus) | unchanged; all 7 region numbers and 3 labels checked | n/a | n/a |
| hh57or8cwy (stimulus) | unchanged; 9 letters and signs checked | n/a | n/a |
| t9tgxskdoj (2) | unchanged; the four views (top, front, right) as drawn | unchanged; 3–4, 5–1, so 2–6 | hard / 4 kept |
| hidiwn2k0f (Figure 3) | unchanged | unchanged | **medium-hard / 3 → medium / 2** |
| 1jyqc0zoft (Figure 4) | unchanged | unchanged | medium-hard / 3 kept |
| 8hx768b2iz (Figure 2) | unchanged; generic and true | **rewritten** | medium-hard / 3 kept |
| uebp1qiikk (Figure 3) | unchanged | **rewritten** | **hard / 4 → medium-hard / 3** |
| npq13lzpzc (Figure 2) | unchanged | **corrected** | medium-hard / 3 kept |
| s4g6fm2hs8 (Figure 2) | **corrected** | **extended** | medium-hard / 3 kept |
| 89dxa3scom (Figure 1) | unchanged (batch 10's, re-checked) | unchanged (batch 10's) | medium / 2 kept |
| almexxv59s (Figure 1) | unchanged | **corrected** (a count was wrong) | medium-hard / 3 kept |
| t4cgpki4ps (Figure 3) | unchanged | unchanged | **medium-hard / 3 → medium / 1, MSCE-easy** |
| 9u47xuv61a (Figure 2) | **rewritten** (it leaked the rule) | **rewritten** | hard / 4 kept |
| ico8c4fef8 (8) | **rewritten** (it did the counting) | **reworded** | **hard / 4 → medium-hard / 3** |

**Hints:** none changed. Every hint is method-only, and no hint shares a word with its key: the keys are "Figure (n)" or a number, and no hint contains a digit or "Figure". None settles an option without the figure.

### What was wrong, item by item
- **almexxv59s (Q64), explanation (en, mr).** "In figure 1 only 3 of the 8 parts are shaded" is false. On `z-q64`, figure 1 has **2** of its 8 triangles shaded: the upper triangle of the bottom-left quarter and the lower triangle of the bottom-right quarter. The new text: "Figure 1 has 8 parts but only 2 of them are shaded, which is a quarter, not half." The key is unchanged, since 2/8 is still not a half. Figures 2, 3 and 4 are 4/8, 2/4 and 3/6 as stated.
- **s4g6fm2hs8 (Q54), alt.** It called answer figure 4 "57 upside down". On `z-q54d`, figure 4 is a **reversed 7 followed by a reversed 5**, both upright with their bars at the top: each digit is flipped, but the order is kept.
  - New alt: "(1) a 5, then a reversed 7; (2) a reversed 5, then a reversed 7; (3) 75 turned half round, with the bars of both digits at the bottom; (4) a reversed 7, then a reversed 5."
  - Explanation (en, mr) now says why 1, 3 and 4 fail: 1 has the order reversed but the 5 not flipped; 3 is a half turn; 4 is flipped without reordering.
- **npq13lzpzc (Q52), explanation (en, mr).** "look the same when turned upside down in water" mixed two properties. Turned upside down (a half turn), N looks the same, so that wording would also fit the distractor NN. The property is a match of the top and bottom halves about a level line (the water image), which E, X, H and I have and M, N and P lack. The new text says so and explains N.
- **8hx768b2iz (Q42), explanation (en, mr).** "each of the others changes one small detail" is false. Checked on `z-q42a` and `z-q42b`:
  - Figure 1 has no small circle at the centre of the bow, and its strip is shorter and almost straight.
  - Figure 3's black spot is a rounded drop with a point at the top.
  - Figure 4's bow is upside down (pointed ends at the top), and its strip has a black tip at the lower end.
  - The new text names each difference.
- **uebp1qiikk (Q51), explanation (en, mr).** It is now precise about the three turns in the question figures: the V, a half turn, then a quarter turn clockwise.
  - It says why figure 4 is a flip and not a turn: with the bend on the left, a turn can only put the black end at the top.
  - It calls figure 1's end mark a circle with a dot inside.
  - Dot sizes vary within the printed question figures (black 22–25 px, `dots.py`). Figure 4's black dot (29 px) is a little larger, but the text does not rely on size.
- **9u47xuv61a (Q71), alt and explanation (en, mr).**
  - **Old alt:** "losing one line at each step" is the solving step, and "different remaining line sets" said nothing about the answers. The new alt lists the lines in every question and answer figure, alike, using "rising diagonal" (bottom left to top right) and "falling diagonal" (top left to bottom right).
  - **Explanation:** it now names the pieces that go, in order: the top line, then the upper-left half of the falling diagonal, then the left half of the middle line. That is anticlockwise round the centre, so the lower-left half of the rising diagonal goes next, which gives figure 2.
  - **Why the others fail:** figure 1 drops the bottom line instead, figure 4 drops the lower-right half of the falling diagonal, and figure 3 has the full middle line back.
- **ico8c4fef8 (Q75), alt and explanation (en, mr).**
  - **Old alt:** it said the left triangle "is split into 4 small triangles" and the right part "into 2 triangles", which is the counting. The new alt describes only the lines: one diagonal, the midpoints of the left half's sides joined, and a line from the top-right corner to the middle of the diagonal.
  - **Explanation:** it now names that last line and says no other triangle closes.
  - **Count:** re-done on the crop from the pixel coordinates of the corners and midpoints (M1 (328, 102), M2 (452, 102), M3 (395, 188), all within 1 px of the true midpoints): 4 + 1 + 2 + 1 = 8.

### Level decisions
- **t4cgpki4ps (Q65): medium-hard / 3 → medium / 1, MSCE-easy.**
  - The odd figure is the only one with a × in place of the +, which is seen at a glance. The turning order need not be checked, and the three distractors share their signs exactly.
  - The bank's MSCE-easy sentence is appended to `notes` word for word.
  - Toughness 1 keeps it out of practice; it stays in the full paper.
- **hidiwn2k0f (Q29): medium-hard / 3 → medium / 2.**
  - It takes one side count and one subtraction (5 → 3, so 8 → 6).
  - The circle and the square fall at a glance; the pentagon (a copy of the first term) is the one trap.
  - That is exam-medium, not easy.
- **uebp1qiikk (Q51): hard / 4 → medium-hard / 3.**
  - Figures 1 and 2 fall on their end marks at a glance.
  - The one decision is turn against flip between figures 3 and 4, a single mirror trap.
  - It is still above medium, because the quarter turn has to be done in the head.
  - This is the same shape as batch 2's rkze7t8u3t ruling.
- **ico8c4fef8 (Q75): hard / 4 → medium-hard / 3.** There are eight triangles, and only two of them are made of more than one piece (the two big halves). It needs a careful count, not multi-step reasoning.
- **Kept, but borderline (for the reviewer):**
  - **1jyqc0zoft (Q36), medium-hard / 3:** it turns on one fact, that 2 is both even and prime. Medium / 2 is defensible.
  - **9u47xuv61a (Q71), hard / 4:** finding the anticlockwise order of half-lines, with two plausible wrong pieces, is the work.
  - **t9tgxskdoj (Q26), hard / 4:** three opposite pairs, found by elimination over four views.

## Key re-solves (from stem, options and figure only)

Q26 2 (option 1), Q29 3, Q36 4, Q42 2, Q51 3, Q52 2, Q54 2, Q55 1, Q64 1, Q65 3, Q71 2, Q75 8 (option 1).
- All 12 agree with the stored `key.correct` and with the official key quoted in each row's provenance.
- The two stimulus rows carry no key.
- No key changed, and `resetProgress` is not set.

## Checks
1. **Pixel equality** (`install.py`, run before copying):
   - Inside its box, every new PNG equals the old image pixel for pixel.
   - The added rows are pure white.
   - There is no ink (grey < 245) in the outer 2 px.
   - The margin is (12, 12, 12, 12) at both thresholds.
   - All images are mode L before and after.
2. **No foreign ink** (`crop.py`): in every padded box, 0 px of ink lies outside the figure's own ink box. So no number, stem, option text, border or rule remains.
3. **Visual check:** I opened all 14 crops before and after. Every (1)–(4) label, heading, colon, "?" and mirror or water line is whole.
4. **Rows** (`edit.py` guards, then `diffrows.py`):
   - **Guards:** `edit.py` asserted that each row was flagged by this batch and that `fig.src` matched. It also asserted that every replaced alt, explanation (en and mr), level and toughness equalled the expected old value. Each edited row round-trips in the file's compact JSON form. The other 45 rows pass through byte for byte.
   - **Fields changed:** `rev`, `review.status`, `review.log` (one flagged → draft entry) and `revisions` (one entry each) on all 14, plus `content.mr.tr.rev` on the 13 rows that have Marathi.
   - **Plus, where listed above:** `fig.alt`, `content.en/mr.explanation`, `packs.msse-4.level`, `difficulty.label/toughness`, and `notes` (t4cgpki4ps only).
   - **Rev:** 12 rows 1 → 2; 89dxa3scom and almexxv59s 2 → 3. `content.mr.tr.rev` = rev on every row that has `content.mr`. hh57or8cwy (the English table stimulus) has no `content.mr`.
5. **Validator:** `node <tree>/tools/validate-content.js msse-intel --strict --sweep --base a1e69086` gives 0 errors and 1 warning (the known `pyq-accept` on msse-intel:pruaz9g6bl). msse-intel shows 14 draft.
   - It also shows 30 flagged. Those are other rows, already flagged at the base; none is in `pup-pyq-2026.jsonl`.
6. **Crop check:** `node <tree>/tools/figure-crop-check.js` gives "697 figure files, 83 wider than 1500 px, 29 warning(s), 0 skipped" (was 97 and 43). No `msse-intel/img/pup-2026` file is listed.

## Item records
- **Flag:** `node <tree>/tools/review.js flag <14 ids> --root <tree> --by examstdy-operator --note "msse-fix-crops-batch4: figure is a whole-question booklet crop (...); re-crop to the figure only. Run by xp-content-author on the operator's brief; <this report>"`. A `--dry-run` was run first. All 14 moved approved → flagged.
- **Then, for each item:** rev +1, one `revisions` entry (before/after size, what was removed, any added rows, and the alt, explanation and level outcome with reasons), and a flagged → draft log entry by xp-content-author.
- **Lines:** `content/msse-intel/pup-pyq-2026.jsonl` lines 1, 2, 4, 9, 16, 22, 33, 34, 36, 37, 48, 49, 55, 59.
- **Feedback:** `reports/content/feedback/msse-fix-crops-batch4.jsonl` (new) holds:
  - the batch row (fixed, to the reviewer);
  - `batch:msse-fix-crops-batch4:proofread` (open, to the operator) for the seven rewritten Marathi explanations.
  - No open feedback line addressed to the author or generator concerned these 14 items. I checked by grep over `reports/content/feedback/`. The only hits are closed or fixed, or addressed to the solver or reviewer.

## For the Marathi proofread
`content.mr.explanation` was rewritten, with the same content as the English, on these rows:
- 8hx768b2iz (line 22)
- uebp1qiikk (33)
- npq13lzpzc (34)
- s4g6fm2hs8 (36)
- almexxv59s (48)
- 9u47xuv61a (55)
- ico8c4fef8 (59)

`tr.status` stays draft on all of them. On the other rows only `tr.rev` moved.

## Notes for the blind solver and reviewer
- **Q42 (8hx768b2iz):** the deciding details are small (the ring at the bow's centre, the strip's shape, the spot's notch). Use the tap-to-enlarge view, as in batch 1's 08cpmyb19f.
- **Q55 (89dxa3scom):** in answer figure 1 the white dot sits close to the diagonal, in the left triangle. Batch 10 checked it at ×4, and I did not re-measure it.
- **Q52 (npq13lzpzc):** NN is the trap for a "half turn" reading. The water-image reading gives II alone.
- **The set-venn image is shared by en and mr** (file "both"). Its labels ("Labour work", "In Service", "Farming") are in English, as in the old crop. This is not changed here; a Marathi-labelled figure would need the Marathi booklet's render.
- **Out of scope, noticed in passing:** the Marathi table stimulus df3wa44z2m keeps its Marathi text under `content.en.stimulus`. That is not part of this batch, and its image was not flagged.
- **Items I would hold:** none. The level changes on hidiwn2k0f, uebp1qiikk, ico8c4fef8 and t4cgpki4ps are for the reviewer to rule on.
- **Release step:** content-dist is not rebuilt. The images ship under content-hashed names, so `node tools/build-content.js` must run in the release step.

## Changed files
- `content/msse-intel/img/pup-2026-p2-both-set-venn.png`, `pup-2026-p2-en-set-en-table.png`, `pup-2026-p2-both-q26`, `-q29`, `-q36`, `-q42`, `-q51`, `-q52`, `-q54`, `-q55`, `-q64`, `-q65`, `-q71`, `-q75` (.png)
- `content/msse-intel/pup-pyq-2026.jsonl`
- `reports/content/feedback/msse-fix-crops-batch4.jsonl` (new)
- `reports/content/2026-12-11-msse-fix-crops-batch4-author.md` (this file)

## Round 2 (after the blind solve, base 96b5c3a8)

I worked through the seven solver lines (rows 4-9 of the feedback file, plus the batch line). All 12 keys agreed, so no key, option, stem or explanation changed.

**How the rows were recorded:**
- Each change is appended to the row's existing batch-4 `revisions` entry ("Round 2 (blind-solve feedback): ..."), so `rev` is not bumped a second time.
- `content.mr.tr.rev` still equals `rev`, and `tr.status` stays draft.
- `review.status` stays draft.
- No other row changed.

| Item | Change | Marathi |
|---|---|---|
| almexxv59s (Q64) | **Alt** now gives the part and shaded counts for each figure, checked on the crop: (1) square, 8 triangles, 2 shaded; (2) octagon, 8 sectors, 4 shaded; (3) triangle, 4 small triangles, 2 shaded; (4) hexagon, 6 sectors, 3 shaded. All four are worded alike, the odd one is not named, and the student still has to compare the fractions. | `fig.alt` has no Marathi copy |
| npq13lzpzc (Q52) | **Hint** changed from "Fold each letter along a horizontal line: do the halves match?" to "Ask what kind of symmetry E, X and H all share, then look for the option whose letters share it too." The options show three other kinds of symmetry (the P pair is a mirror pair, M has an upright axis, N looks the same after a half turn), so the hint with the figure no longer settles the key. | hint mirrored; to the proofread |
| uebp1qiikk (Q51) | **Hint** changed from "Turn the first figure in your mind without flipping it." to "Work out how the drawings before the ? in the top row are related to one another, then test each option against that relation." It names neither the turn nor the flip, so the rule and the mirror trap are left to the student. | hint mirrored; to the proofread |
| t4cgpki4ps (Q65) | **No change (disputed).** The × in place of the + is the only difference between the figures. An alt a screen-reader user can solve from has to tell the two signs apart, which is the standard the solver applied to almexxv59s. Writing "a sign" for all four would make the alt untrue. All four figures are already described in the same form. The item is MSCE-easy medium/1 and out of practice. | n/a |
| t9tgxskdoj (Q26) | **Level hard/4 → medium-hard/3** (accepted). 6 shows beside 4, 5 and 3, so the distractors 3 and 4 fall at a glance. One step settles 1 against 2: 5's neighbours are 3, 2, 4 and 6, so 5 is opposite 1. That is one deduction, the same shape as the uebp1qiikk ruling. It stays above medium because cube adjacency is outside the Class 4 syllabus. | n/a |
| s4g6fm2hs8 (Q54) | **Level kept at medium-hard/3 (disputed).** Only figure 3 (the half turn) falls at a glance. Figures 1 and 4 each pass one of the two mirror checks: figure 1 reverses the order but leaves the 5 unflipped, and figure 4 flips each digit but keeps the order. So both the order and the direction of each digit have to be checked. hidiwn2k0f dropped to medium for a single count with one trap, which is less work. The five msse-4 mirror-number siblings (PUP 2022-2025) are all medium-hard. | n/a |

**Hints:** both new hints pass the hint-plus-options test. The options are only "Figure (n)", and the hints contain no digit, no number word and no "Figure"/"आकृती".

**Consistency note for the reviewer:** the 2022 PUP cube-opposite sibling msse-intel:x4hbhbdl8q (pup-pyq-2022 line 17) is still hard. Its shape is like Q26's, so the reviewer may want to align the two. It is outside this batch, and I did not touch it.

**Feedback:** I appended seven lines to `reports/content/feedback/msse-fix-crops-batch4.jsonl`; no earlier line was edited.
- **fixed:** almexxv59s, npq13lzpzc, uebp1qiikk, t9tgxskdoj
- **disputed:** t4cgpki4ps, s4g6fm2hs8
- **open, to the operator:** `batch:msse-fix-crops-batch4:proofread-r2`, for the two new Marathi hints (npq13lzpzc line 34, uebp1qiikk line 33)

**Checks:** `node tools/validate-content.js msse-intel --strict --sweep --base a1e69086` gives 0 errors and 1 warning (the known pruaz9g6bl `pyq-accept`). msse-intel shows 14 draft and 30 flagged, as in round 1. All 16 feedback lines parse as JSON.


## Round 3 (after the review, base e8b6936a)

The review held four rows, each for one field, and asked for a small hint change on t9tgxskdoj. Keys, stems, options, crops and provenance are unchanged. Each change is folded into that row's existing batch-4 revisions entry: no rev bump, `tr.rev` = rev, `tr.status` stays draft, `resetProgress` not set, and `content/_pyq-keys/*` was not touched.

| id (Q) | Field | Change | Marathi |
|---|---|---|---|
| 1jyqc0zoft (Q36) | **hint** | "Is there a number that is both even and prime?" → "For each pair of groups, ask whether one lies inside the other, whether they share only some members, or whether they share none." This is method only, with no number and no even/prime pairing. Every option draws one of those three relations, so hint plus figure settles nothing. Level medium-hard/3 kept, as the reviewer ruled. | hint mirrored; to the proofread |
| 8hx768b2iz (Q42) | **alt** | It no longer says "four nearly identical answer figures that differ in small details". The parts are named once (flower shape, bow, strip, black spot). Then the question figure and each answer figure are described in the same order and words: bow tail ends up or down, ring at the bow's centre or not, strip long and wavy or short and almost straight, strip tip plain or black, black spot notched on the right or drop-shaped. I checked every detail on the crop enlarged to 2x. The alt does not say which answer figure matches. | `fig.alt` has no Marathi copy |
| uebp1qiikk (Q51) | **alt** | "shown in three turned positions" is gone. Each of the three question figures and each of the four answer figures is now described alike: the shape (V, Λ, <, >), where the bend is, and which end has the black dot and which the white dot (or, in answer 1, a circle with a dot inside). There is no word for turning or flipping. A screen-reader user can now tell answer 3 (> with white at the upper left) from answer 4 (< with white at the upper right). I checked this on the crop. | `fig.alt` has no Marathi copy |
| almexxv59s (Q64) | **level** | **medium-hard/3 → medium/1, MSCE-easy** (`packs.msse-4.level`, `difficulty.label`, `difficulty.toughness`). The bank's MSCE-easy sentence is added to `notes` word for word, as on t4cgpki4ps. I agree with the reviewer and am not arguing for medium/2. Figure 1 is the only mostly white figure (2 of 8 parts shaded), and the other three are visibly half dark, so one glance decides it without counting. Medium/2 would need a second check that the student must make, and there is none: the three distractors agree on the one feature that matters. `msse-4` has `pyq.floor: true`, so toughness 1 keeps the item out of practice, and it stays in the full paper. Text and alt unchanged. | n/a |
| t9tgxskdoj (Q26) | **hint** (passed row, small change) | en "Find the faces that touch 6 (or 3) in the pictures; opposite faces never show together." → "Opposite faces never show together in one view, so list the faces seen beside a face and find the one never seen with it." The mr hint now says the same thing: before, it held only the second clause, and it now has both. Neither hint has a digit, and neither names a face. Applied to the face asked about (6), the hint still leaves two candidates (1 and 2), so it does not settle the key. | hint aligned; to the proofread |

**Correction to round 1 (not rewritten above).** The round-1 section "Alt texts, explanations, levels" says that "no hint contains a digit or 'Figure'". That was wrong. At the time, the English hint of t9tgxskdoj read "Find the faces that touch 6 (or 3) in the pictures; …", and 3 is the text of one of its options. Round 3 replaced that hint. A script check of the 14 batch rows (en and mr hints) now finds no digit in any hint. One hint has a number word: 8hx768b2iz's "Check one small part across all four options …", where "four" counts the options and is not an option's text. Round 2's statement about its two new hints still stands.

**Hint-plus-options test (round 3 hints).** The options of 1jyqc0zoft are "Figure (n)". Those of t9tgxskdoj are 2, 3, 1 and 4. Neither new hint shares a word with its key, and neither settles an option.

**Feedback.** I appended closure rows to `reports/content/feedback/msse-fix-crops-batch4.jsonl` and edited no earlier line:
- **fixed:** 1jyqc0zoft (row 18), 8hx768b2iz (row 19), uebp1qiikk (row 20), almexxv59s (row 21);
- **done:** the t9tgxskdoj hint note (row 24) and the report correction (row 27), recorded as notes;
- **open, to the operator:** a new proofread row for the two Marathi hints (1jyqc0zoft line 16, t9tgxskdoj line 4).

Proofread rows 2 and 16 stay open.

**Checks.** `node tools/validate-content.js msse-intel --strict --sweep --base a1e69086` gives 0 errors and 1 warning (the known pruaz9g6bl `pyq-accept`). msse-intel shows 14 draft and 30 flagged, as before. `git diff` against e8b6936a touches only lines 4, 16, 22, 33 and 48 of `content/msse-intel/pup-pyq-2026.jsonl`, plus this report and the feedback file.

**For the re-check (four held rows only).** One thing to look at on 8hx768b2iz: the alt describes answer 2 in the same words as the question figure. That is unavoidable in a "find the identical figure" item if the alt is to be solvable, and it is the same standard as almexxv59s. Even so, a listener gets the answer by matching words, not by looking.
