# Crop sweep 8a: whole-question booklet crops cut to the figure (PSS 2017 P2, PSS 2026 P2, PUP 2026 P2)

- **Author:** xp-content-author, 2026-12-11
- **Branch:** `msse-fix-crops-batch8a` (base `origin/scholar-r38` c3e84105)
- **Input:** the msse-intel "figure-number (wide)" hits in `reports/dev/2026-12-11-figure-crop-check-2.md` (branch `origin/figure-crop-check-2`) for three files only, so as not to clash with batch 7b: `content/msse-intel/pss-pyq-2017.jsonl` (10), `pss-pyq-2026.jsonl` (3) and `pup-pyq-2026.jsonl` (5). 18 in all.
- **Not touched:** `content/_pyq-keys/*`, earlier review-log entries (only `tools/review.js flag` wrote the flag entries), content-dist, any other content file. No key, option or level changed. `resetProgress` is not set.
- **Scratch:** `%TEMP%\crops8a\` (`dump.js`, `bands.py`, `crop.py`, `edit.js`, `edit_py.py`, `expl.js`, `verify.js`, `runfcc.js`, `fb.js`; old images in `old\`, new in `out\`, measurements in `out\crop-result.json`). Python ran with `-I`.

## Outcome

| Listed | Fixed | Skipped (retired) | Not fixed |
|---|---|---|---|
| 18 | 18 | 0 | 0 |

- None of the 18 is retired.
- 17 rows were approved and were flagged first.
- **msse-intel:y1f76lghd0** was already flagged at import because of its key (our count is 19 triangles, which is not offered; MSCE keys 17). It was not re-flagged and it stays flagged, as batch 7a did with piqm5jjrdk. It got rev +1 and a revisions entry, but no log entry.
- No re-render was needed. In every one of the 18 the figure was whole in the existing approved image: no ink in the outer rows or columns of the old image inside the keep box. On pss-2017 q51 the series' T-bars start at row 3, below 3 white rows, so they are whole.

## Method

This is the batch 6 and 7a method. Every image is cut from the existing approved image.

- **Measuring.** `bands.py` lists the ink row bands, and the column runs inside each band. In these booklets the printed number is always the first run, at x 116–166 (PSS 2017) or x 122–160 (2026). The figures start at x ≥ 216. Stem lines and text options are separate row bands, or (PUP 2026 q40 and q68) separate columns to the left of the figure.
- **Cropping.** `crop.py` keeps the pixels inside a stated keep box and paints everything outside it white. It then cuts to the ink box (grey < 230) plus a 12 px white margin.
- **Checks in `crop.py`, all asserted or logged:**
  - **Pixel equality.** Every new pixel inside the keep box equals the old pixel.
  - **Edges.** No ink (grey < 230) in the outer 2 px of any new image. The darkest margin pixel is grey 251 (pss-2017 q32, a scan blotch); the others are 255.
  - **Growth test.** Growing the keep box by 6 px on every side that lies inside the image leaves the ink box unchanged. There is one expected exception, pss-2026 q28 (top side): the growth only picks up the stem line that was left out. That stem's lowest ink is at row 86 and the cubes start at row 105.
- **Install.** Before overwriting, the script confirmed that each saved old copy was byte-identical to the repo file.
- **Visual check.** I opened every new image. Every figure, label, "?", mirror or water line, and (1)–(4) label is whole.
  - Picture options and their labels are kept everywhere.
  - The printed labels प्रश्नाकृती / उत्तराकृत्या and "Question Figure :" / "Answer(s) Figures :" are kept, as in batches 6 and 7a.
- **Modes.** All images were L before and are L after.

### Interleaved stem and figure
The tool report names PUP 2026 q47 and q68 as possibly interleaved.
- **q47** is msse-math (`pup-2026-p1-both-q47`, vo44bc10pd) and outside this batch's scope. It is not touched.
- **q68 (mpc3qg06as)** is not interleaved. The stem and the text options fill x 122–1061. The rectangle stands alone at x 1145–1350, with an 84 px white gap between them. So the figure-only cut loses nothing, and no stem text had to be kept.
- **PUP 2026 q40 (paj9urlwa4)** has the same layout: the stem and options fill x 122–1057, and the wheel is at x 1121–1374.

## Row records

- **Flag.** I ran `node tools/review.js flag <17 ids> --by xp-content-author --note "msse-fix-crops-batch8a: …"`, after a `--dry-run`. All 17 moved approved → flagged.
- **Edit.** `edit.js` handled 17 rows. `edit_py.py` handled y1f76lghd0, whose row is stored in Python `json.dumps(ensure_ascii=False)` style and stays in that style. Each edited row got:
  - rev +1;
  - `content.mr.tr.rev` = rev where the row has a `tr` (the 8 PSS/PUP 2026 rows). `tr.status` is unchanged;
  - one `revisions` entry giving the old and new size, what was removed, and what was kept;
  - one flagged → draft log entry by xp-content-author (not for y1f76lghd0).
- **Guards** (`verify.js`, run against c3e84105):
  - every edited row round-tripped byte for byte before the edit;
  - only `rev`, `revisions`, `review` and `tr.rev` changed, except muaj2on6ty's explanation (below);
  - the old log entries are an unchanged prefix of the new log;
  - each image is referenced by exactly one row.
- **Alts.** I re-read all 18 against the new images. Every alt describes only the figure, and none mentions the removed number, stem or text options, so **no alt was changed.**
- **One explanation edit (muaj2on6ty).** An open reviewer line asked for this fix "next time this item is opened" (`reports/content/feedback/msse-intel-fix-alt-2017.jsonl` line 14). The item is open now.
  - The Marathi explanation now says that every cut lies on a fold, so each one opens into a single shape twice as large: two half circles, two diamonds, two side triangles and one centre square.
  - It also says why figures 1–3 fail: figures 1 and 2 have a circle at the centre, and figure 3's lower half is empty.
  - Key [3] (figure 4) is unchanged. I re-derived it from the image.
  - The note is in the same revisions entry. The original feedback line is set to `fixed` with `fixedIn` and a `note`, as `content/PIPELINE.md` asks. Its other fields are unchanged.

## Fixed items

Sizes are W×H in px, then the file size in bytes. "Removed" is printed booklet text that the row already types; everything else was kept.

| Id | Paper / Q | Row | Before | After | Removed | rev |
|---|---|---|---|---|---|---|
| puii70605k | PSS 2017 P2 (mr) q32 | `pss-pyq-2017.jsonl` L8 | 1564×354, 61762 | 1200×311, 59617 | "32." | 2→3 |
| d950yeouzm | PSS 2017 P2 q40 | L16 | 1564×702, 106092 | 1209×668, 103700 | "40." | 2→3 |
| 8gr06dhrqm | PSS 2017 P2 q43 | L19 | 1564×660, 86805 | 1210×643, 84595 | "43." | 3→4 |
| 6fthxh73hz | PSS 2017 P2 q51 | L27 | 1564×353, 13453 | 961×323, 11844 | "51." The printed symbol series and the picture options are kept (the row does not type them) | 2→3 |
| y1f76lghd0 | PSS 2017 P2 q62 | L38 | 1564×784, 33050 | 700×561, 11268 | "62.", the stem line, and the text options 14 / 13 / 15 / 17. Only the star is kept. The row stays flagged | 2→3 |
| ljhv71mwq6 | PSS 2017 P2 q68 | L44 | 1564×719, 49596 | 1220×322, 17270 | the "प्र. 68 व 69 साठी सूचना" instruction block (the "प्र." hit), "68." and the item line "विरामचिन्हे, अपसारणचिन्ह, अर्धविराम" (all in the stem). The Venn figures and their labels are kept | 2→3 |
| ahdd5b5ob6 | PSS 2017 P2 q72 | L48 | 1564×435, 38057 | 1206×411, 36347 | "72." | 4→5 |
| p9p3gu4wqa | PSS 2017 P2 q73 | L49 | 1564×926, 81944 | 1208×812, 69495 | "73." and the stem line | 3→4 |
| muaj2on6ty | PSS 2017 P2 q74 | L50 | 1564×917, 71417 | 1209×734, 50454 | "74." and the two stem lines (plus the explanation edit above) | 2→3 |
| y7jmwzi3sp | PSS 2017 P2 q75 | L51 | 1564×444, 54335 | 1210×364, 42963 | "75." and the stem line | 2→3 |
| cl231mnv1s | PSS 2026 P2 q28 | `pss-pyq-2026.jsonl` L7 | 1593×328, 27557 | 715×170, 7852 | "28.", the two stem lines, and the text options F and D / C and E / B and D / A and B. Only the three cube views are kept | 1→2 |
| lypopvnxo7 | PSS 2026 P2 q46 | L27 | 1593×364, 36469 | 1165×297, 27468 | "46." and the stem line. The labels and the water line are kept | 1→2 |
| 7s5uyryn6k | PSS 2026 P2 q56 | L38 | 1593×339, 22519 | 1123×315, 20925 | "56." | 2→3 |
| paj9urlwa4 | PUP 2026 P2 q40 | `pup-pyq-2026.jsonl` L20 | 1593×307, 20513 | 278×279, 6722 | "40.", the two stem lines, and the text options 36 / 32 / 35 / 40. Only the wheel is kept | 1→2 |
| agg600i48c | PUP 2026 P2 q43 | L23 | 1593×356, 22191 | 1239×330, 20839 | "43." | 1→2 |
| izzvybw8t2 | PUP 2026 P2 q53 | L35 | 1593×348, 20689 | 1242×304, 19514 | "53." The mirror and the labels are kept | 1→2 |
| zv5hr5ufwn | PUP 2026 P2 q56 | L38 | 1593×328, 11719 | 1240×317, 10869 | "56." The water line and the labels are kept | 1→2 |
| mpc3qg06as | PUP 2026 P2 q68 | L52 | 1593×234, 20189 | 230×207, 1304 | "68.", the two stem lines, and the text options more by 5 / less by 5 / less by 4 / more by 4. Only the rectangle is kept | 1→2 |

All 18 were cut from the existing image, and every alt is unchanged.

## Checks

- **`node tools/validate-content.js --all`:** 0 errors in every bank. There is 1 warning, the allowed msse-intel:pruaz9g6bl `pyq-accept`.
- **`node tools/figure-crop-check.js`** (r38 tool, old summary line): "697 figure files, 35 wider than 1500 px, 0 warning(s), 0 skipped". This was 53 wide on r37, and the 18 re-cuts are all under 1500 px now.
- **The `origin/figure-crop-check-2` tool, run on this tree** (`runfcc.js` loads it from git and calls `check({root})`, because its CLI has no root argument):
  - "697 figure files, 35 wider than 1500 px, 0 warning(s), 0 skipped"
  - "all widths: 38 likely printed question number(s), 107 at or under 1500 px with ink at an edge"
  - None of the 38 number hits and none of the 107 edge notes is in the three files covered here.
  - By bank, the number hits are msse-intel 22, msse-math 9, msse-en 5 and msse-mr 2. These are the other booklets: PSS 2023 P2, PUP 2023 P2, PUP 2024 P2, the batch 7b holds, and msse-math/en/mr.
- **`git diff --stat`:** 18 images, the 18 edited rows in 3 jsonl files, one line of `msse-intel-fix-alt-2017.jsonl`, the new feedback file, and this report.

## Feedback

New file `reports/content/feedback/msse-fix-crops-batch8a.jsonl`:
- 18 `fixed` rows, author → reviewer, one per id;
- 1 `fixed` row on muaj2on6ty that answers `msse-intel-fix-alt-2017.jsonl` line 14 (cited in `re`; that line is also set to `fixed`);
- 1 `open` row to the operator on y1f76lghd0's key (below).

**Other open lines on these ids:** `msse-intel-fix-alt-2017.jsonl` line 15 (p9p3gu4wqa) is a batch note on the alt-template work ("no change to this item"). The crop does not touch it, so it is left open.

## Notes for the solver and reviewer

- **Re-review is image-only for 17 of the 18.** The only text edit is muaj2on6ty's explanation. Nothing a key depends on was removed: every removed stem line and text option is typed in the row word for word (en, plus mr for the 2026 rows).
- **ljhv71mwq6.** The crop removed the instruction block and the item line. The row's stem types both ("प्र. 68 व 69 साठी सूचना : … निवडा :" and "विरामचिन्हे, अपसारणचिन्ह, अर्धविराम").
- **y1f76lghd0** stays flagged for its key. The new image is just the star, which should make a recount easier. Promotion needs a ruling on the count (19 by import, MSCE 17, options 14/13/15/17), not only on the crop.
- **Suspected level or key issues:** none found in the images I looked at. I did not re-solve the other 17.
- **Release step.** content-dist is not rebuilt. Run `node tools/build-content.js` after promotion.
