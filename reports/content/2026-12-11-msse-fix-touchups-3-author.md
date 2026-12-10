# msse-fix-touchups-3 (round 3): author report

- **Author:** xp-content-author, 2026-12-11.
- **Branch:** `msse-fix-touchups-3` from `origin/scholar-r34` (3a00a815).
- **Scope:** four approved past-paper items from the operator's brief:
  - `msse-intel:tf80f7cqdw` and `msse-math:vgm9cd45lj`: figure crops cut at the top edge;
  - `msse-intel:m6m0cazra0`: unsourced "usual reading" claim (`reports/content/feedback/msse-intel-fix-touchups-1.jsonl` line 6);
  - `msse-intel:bx7q7zmoki`: Marathi quoting (same file, line 10).
- **Flag:** `node tools/review.js flag <4 ids> --by xp-content-author --note "Touch-ups round 3 …"`, run with the worktree's script path. Dry run first (4 would move), then the real run: 4 moved approved → flagged, 0 refused. `git status` in the main checkout was clean afterwards.
- **Fields changed on each item:** the text or image named below; `rev` +1; `content.mr.tr.rev` = rev where a `tr` block exists; one appended `revisions` entry; `review.status` flagged → draft with one appended log entry after the flag entry.
- **Not changed:** keys, options, `optionMarks`, `fixedOrder`, stems, hints, levels, toughness, provenance (including `key_disputed` / `key_dispute`), `tr.status`, `content/_pyq-keys/*`, content-dist. No `resetProgress` (no key, option or order change).
- **Method:** `%TEMP%\touchups3\edit.js` (Node, dry run then `--write`). Each row had to round-trip through `JSON.stringify` byte for byte and be flagged by this round. Every replaced text had to occur exactly once. The script stopped if key, packs, difficulty, syllabus, provenance, fig, stem, options, hint or `tr.status` changed. Four lines in four files changed.

## 1. PSS 2022 P2 Q66 `msse-intel:tf80f7cqdw` (paper folding, key (4)), rev 1 → 2

- **File:** `content/msse-intel/pss-pyq-2022.jsonl` line 52.
- **Image:** `content/msse-intel/img/pss-2022-p2-both-q66.png`.

| | Before | After |
|---|---|---|
| Size | 1244×274, mode L, 13,002 bytes | 1240×314, mode L, 31,852 bytes |
| Top | starts part-way through "Question Figure:" / "Answer Figures:" (ink rows 0–24 are the lower part of the headings) | both headings whole |
| Bottom | ends part-way through the (1)–(4) labels: the bottoms of the parentheses are cut | labels whole |
| Margin | 11–16 px at the sides, none at top or bottom | 12 px white on every side |

- **What it shows:** both headings, the question figure (dashed quarters, the solid folded quarter with the half-circle, square, half-triangle and the line with a dot) and answer figures (1)–(4) with their labels. There is no question number, stem or rule. The stem's last line (baseline 505.98 pt) lies outside the crop, so nothing was painted white.
- **Booklet:** `0522_VIII_English_II_A.pdf` (the English-medium URL in provenance), HTTP 200, 701,386 bytes, SHA-256 `1560aa28a4ca0548e014420eb37b1770469bf9c2231de68cd761914022936d8b`, page 13 of 16. The booklet is **not** cut. The headings sit at baseline 486.17 pt and the labels at 393.17 pt. Both are outside the import's crop.
- **Alt text:** unchanged; it still matches. It describes the question figure (quarters, dashed fold lines, the four black marks in the bottom-left quarter) and says there are four answer figures. The headings are not mentioned in it, and the stem already says "Question Figure and Answer Figures (shown in the figure)".

## 2. UPS 2026 P1 Q56 `msse-math:vgm9cd45lj` (number line, key 7/3), rev 1 → 2

- **File:** `content/msse-math/ups-pyq-2026.jsonl` line 33.
- **Image:** `content/msse-math/img/ups-2026-p1-both-q56.png`.

| | Before | After |
|---|---|---|
| Size | 1131×129, mode L, 3,891 bytes | 1128×160, mode L, 8,168 bytes |
| Top | O and P cut through the middle (only their lower halves show) | O and P whole |
| Bottom | the denominators' lower edges touch the last row | whole, with margin |
| Margin | 12 px at the sides, none at top or bottom | 12 px white on every side |

- **What it shows:** the whole number line with both arrowheads, all 18 ticks, O, P, the integer labels −2, −1, 0, 1, 2, 3 and the four fraction labels. There is no question number, stem or options.
- **Painted white:** 9 px of the stem's descenders ("…point P on the number line?", baseline 621.97 pt) fall inside the 12 px top margin, in the crop's top row, and were painted white. This is the same masking batch 5 used. Every other pixel is the render's own.
- **Booklet:** `CCC_0111_7th_MarathiI-P-1_26_A.pdf` (the provenance `source_url`), HTTP 200, 1,384,918 bytes, SHA-256 `b79efb176132f1c158a63299637fd6b8f2792417b4fdee1b5187b388cc9f8db1`. I used page 22 of 32, the English facing page of the Marathi-medium booklet, which is the same figure. The booklet is **not** cut. The figure frame is 87.02–487.27 × 565.41–615.94 pt. O and P are drawn at baseline 606.12 pt and reach about 614.9 pt, inside the frame.
- **Alt text:** unchanged; it still matches. "A number line marked in thirds from −2 to 3. O is at 0; −2/3, −1/3, 1/3 and 2/3 are labelled. P is one third of a unit to the right of 2." I checked it against the PDF coordinates: ticks every 21.41 pt from 105.15 pt, so 0 is tick 7 under O. 2 is tick 13, and P (x 402.5 pt) is over tick 14, which is 7/3. It also passes the leak test: it gives the position the student must read off as a position, not as the answer value. That wording was approved before and is not changed here.

## How the two figures were re-rendered

- **No renderer was available.** pdftoppm is refused by the allow-list (as in the earlier crop batches), and I did not route around it. PyMuPDF is not installed. The earlier `%TEMP%\crops\render2.py` cannot open these booklets (they use object streams) and does not draw text. Here the headings, labels, O, P and numerals are all embedded-font text.
- **So I wrote a renderer:** `%TEMP%\touchups3\render3.py` with `pdfobj.py` and `fonts.py`, using only the standard library, numpy and Pillow, with all Python run with `-I`. It handles:
  - object streams;
  - paths with the PDF fill rules;
  - strokes with dash patterns;
  - **clipping**, which matters because the q66 figures are placed PDFs clipped out of a larger drawing;
  - text through the embedded fonts: CID-keyed CFF (`FontFile3`) for UPS 2026 and TrueType (`FontFile2`, WinAnsi) for PSS 2022.
- **Scale and colour:** it renders at 3× and downsamples to 200 dpi, the import's scale. Process black (`0 0 0 1 k`) is drawn as grey 32, the value in every import render (sRGB 35,31,32), so the new crops look the same as the bank's other figures.
- **Unsupported fonts:** in the rendered regions, no text was left undrawn. The only unsupported fonts on UPS page 22 are Type1C fraction fonts, which are used by the options at y ≤ 545 pt, outside the region.
- **Fidelity check (`align2.py`, `diffviz.py`):** I searched for each old crop inside the fresh render over all integer offsets and all nine 1/3-px sub-offsets.

| Image | Best offset | Mean grey difference | Pixels differing by more than 64 |
|---|---|---|---|
| q66 | (28, 54) | 3.1 / 255 | 1.8 % |
| q56 | (10, 34) | 2.2 / 255 | 0.8 % |

- **What the differences are:** the difference images show only antialiased edges, a sub-pixel registration difference between the two renderers. No mark is missing or added, and every dash, tick, label and shape lines up.
- **Crop (`crop.py`):** the figure's ink box (grey < 230) was found inside a search box in PDF coordinates, with zero ink on the search window's edges. The box was grown by 12 px. Ink in the margin from outside the figure (only q56's descenders) was painted white.
- **Checks on the crops:** I opened both and checked them visually. Each image is used by exactly one row (grep over `content/`).

## 3. UPS 2026 P2 Q48 `msse-intel:m6m0cazra0` (figure analogy, key (4), key disputed), rev 3 → 4

- **File:** `content/msse-intel/ups-pyq-2026.jsonl` line 27.

| Field | Before | After |
|---|---|---|
| EN explanation, last sentence | "MSCE's key follows place, the usual reading in these papers; because the black shapes are in the right-hand column in the first figure but in the left-hand column in the third, moving each shape by its place puts the white shapes on top." | "MSCE's key follows place. The two readings give different answers because the black shapes are in the right-hand column in the first figure but in the left-hand column in the third, so moving each shape by its place puts the white shapes on top." |
| MR explanation, last sentence | "MSCE ची उत्तरसूची जागेनुसार आहे, आणि या प्रश्नपत्रिकांत आकार सहसा जागेनुसारच पाहिले जातात; पहिल्या आकृतीत दोन्ही काळे आकार उजव्या स्तंभात आहेत, तर तिसऱ्या आकृतीत ते डाव्या स्तंभात आहेत, म्हणून प्रत्येक आकार त्याच्या जागेनुसार हलवल्यास पांढरे आकार वर येतात." | "MSCE ची उत्तरसूची जागेनुसार आहे. दोन्ही पद्धतींनी वेगवेगळी उत्तरे येतात, कारण पहिल्या आकृतीत दोन्ही काळे आकार उजव्या स्तंभात आहेत, तर तिसऱ्या आकृतीत ते डाव्या स्तंभात आहेत; त्यामुळे प्रत्येक आकार त्याच्या जागेनुसार हलवल्यास पांढरे आकार वर येतात." |

- **What the new sentence does:** it states MSCE's choice without claiming a convention, and says why the place and colour readings part.
- **Checked against the alt:** in the first figure the black rectangle and black triangle are top right and bottom right, so they are in the right column. In the third figure the black circle and black bar are top left and bottom left, so they are in the left column.
- **Unchanged:** `key_disputed`, `key_dispute` (it makes no convention claim), alt, hint, level hard / toughness 4. `tr.status` is left at reviewed; the changed Marathi sentence is queued for the proofread.

## 4. PUP 2022 P2 Q56 `msse-intel:bx7q7zmoki` (like terms, Marathi only, key option 2, key disputed), rev 3 → 4

- **File:** `content/msse-intel/pup-pyq-2022.jsonl` line 34. `content.en` holds the Marathi text.

| Field | Before | After |
|---|---|---|
| Explanation, word list | "…पण तो व्याकरणाचा नसून लेखनाचा आहे: बोलभांड, लग्नकार्य, शेतीवाडी आणि बेलभांडार यांत दुसरा शब्द…" | "…पण तो व्याकरणाचा नसून लेखनाचा आहे: ‘बोलभांड’, ‘लग्नकार्य’, ‘शेतीवाडी’ आणि ‘बेलभांडार’ यांत दुसरा शब्द…" |
| Explanation, postposition | "…तर कामचुकार मध्ये तो ‘चु’ ने सुरू होतो." | "…तर ‘कामचुकार’ मध्ये तो ‘चु’ ने सुरू होतो." |

- **The fix:** this is the reviewer's line 10 fix, a quoted word plus a spaced postposition, matching the item's own ‘पुर्नभरण’ मध्ये. I also applied the optional part, quoting the list, so the sentence matches the previous one's ‘बेलभांडार’ and ‘कामचुकार’.
- **Left as they were:** the first sentence's split forms (बोल + भांड, …) stay unquoted. The English `key_dispute` is not touched.
- There is no `tr` block.

## Checks

- **`node tools/validate-content.js --all`:** 0 errors in every bank, 1 warning: the known `msse-intel:pruaz9g6bl` `pyq-accept`.
- **`node tools/validate-content.js msse-intel msse-math --strict --base origin/scholar-r34`:** 0 errors, the same 1 warning. msse-intel has 3 draft (this round's three) and msse-math has 1 draft (vgm9cd45lj).
- **`node tools/figure-crop-check.js`:** 697 figure files, 54 wider than 1500 px, 0 warnings, 0 skipped. Both new images are under 1500 px, as the old ones were.
- **Keys re-solved, all agreeing with `key.correct` and MSCE's key:**
  - tf80f7cqdw (4): quarter-fold unfolding, full triangles top and bottom, X with dots; (3) has a half-triangle at the top.
  - vgm9cd45lj 7/3: P is one third right of 2.
  - m6m0cazra0 (4), by place, with (3) defensible by colour as recorded.
  - bx7q7zmoki option 2, disputed as recorded.
- **Banned words in the changed text:** none of "correct", "बरोबर", "option n" or "पर्याय n".

## Feedback

- **New file:** `reports/content/feedback/msse-fix-touchups-3.jsonl`.
  - Rows 1–4: `fixed`, one per item. Rows 3 and 4 close `msse-intel-fix-touchups-1.jsonl` lines 6 and 10 by reference. Those rows were not edited, because the file is append-only.
  - Row 5: `open`, to the operator, the Marathi proofread queue: the m6m0cazra0 sentence and the bx7q7zmoki quotation marks.
  - Row 6: `open`, to the operator. It notes that sibling PSS 2022 crops share q66's cut heading; `pss-2022-p2-both-q67.png` is confirmed. That is out of scope here, and figure-crop-check cannot see it because those images are under 1500 px.
- **Other feedback rows for these ids:** I grepped `reports/content/feedback/` for the four ids.
  - tf80f7cqdw and vgm9cd45lj have no earlier rows.
  - The other `open` rows for m6m0cazra0 and bx7q7zmoki were already answered by later rows, following the append-only convention:
    - alt batch 11 lines 1, 2 and 6 were addressed to the reviewer and ruled in that file's lines 11 and 14;
    - batch 11 line 12 was fixed by touchups-1 line 3;
    - touchups-1 line 5 was fixed by its line 8 and closed by its line 9.
  - Lines 6 and 10 were the only ones still unaddressed. This round answers them.

## For the reviewer

1. **Images:** please open both new PNGs.
   - q66: both headings and the (1)–(4) labels should be whole.
   - q56: O and P should be whole, with the stem's descenders gone from the top margin.
2. **Marathi proofread:** the m6m0cazra0 sentence "दोन्ही पद्धतींनी वेगवेगळी उत्तरे येतात, कारण …".
3. **Renderer:** this is the first crop made with a home-built text-capable renderer. The fidelity numbers above are against the import's own render. If you would rather not rely on it, the operator can allow pdftoppm and re-cut the same boxes; the coordinates are given above.
4. **Release step:** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion; the images ship under hashed names.
