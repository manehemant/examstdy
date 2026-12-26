# Dev report: figure-crop-check-2, 2026-12-11

- **Branch:** `figure-crop-check-2`, from `origin/scholar-r37` (9da8500a, production).
- **Trigger:** the "tool" feedback line from crop sweep 6 (`reports/content/2026-12-11-msse-fix-crops-batch6-author.md`). `tools/figure-crop-check.js` only read figures wider than 1500 px. Reviewers kept finding narrower booklet crops that still carry printed booklet text, such as the "38." on msse-intel:fo0pa63gtm.
- **Files:** `tools/figure-crop-check.js` and `tests/figure-crop-check-test.js`, plus this report.
- **Not touched:** app code, `content/`, `content-dist/`, `content/_pyq-keys/`, `bank.js`, storage keys and question IDs. Saved progress is not affected.
- **Scratch:** `%TEMP%\fcc2\` (probe scripts, the 13 r36 images, the evaluation run).

## What changed

### `tools/figure-crop-check.js`
- **Every figure is now decoded,** at any width. Each gets two new checks:
  - **`figure-edge` (a note):** a figure at or under `--min` px with ink at an edge. It uses the same test as the wide check (more than 4 ink pixels in the outer 2 px).
    - It is a note, not a warning. Sweep 6 found that only about a third of edge-ink figures are real cuts. The rest are figures drawn to the edge, or scans that end there as printed.
  - **`figure-number` (a warning):** a likely printed question number at the left of the figure, in its top half. The heuristic is below.
- **Backward compatible:**
  - The r28 `WARN figure-crop` lines are unchanged.
  - The first summary line is unchanged: `697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped`.
  - `--strict` is unchanged, and `check().warnings` still holds only the wide crops.
  - A second line is added after the first: `all widths: 80 likely printed question number(s), 113 at or under 1500 px with ink at an edge`.
- **New output lines:**
  - `WARN figure-number <src> (WxH): likely a printed question number at x X, y Y (wxh px) [ids]`
  - `NOTE figure-edge <src> (WxH): ink at the <edges> edge(s); look for a cut figure or booklet text [ids]`
- **New flags:**
  - `--strict-all` exits 1 on any wide-crop warning, figure-number or figure-edge.
  - `--wide-only` runs the r28 check alone: only wide files are decoded, and the output is exactly the old one.
- **Module:**
  - `check()` also returns `edges` and `numbers`. Neither is returned when called with `wideOnly`.
  - New exports: `printedNumber(img[, bg])`, `components(img, bg)` and `NUM`, the heuristic's constants.
- **Dependencies:** none added. It still uses only `fs`, `path` and `zlib`, with the tool's own PNG decoder.
- **Run time:** about 5 s for all 697 files, against 0.7 s with `--wide-only`.

### The printed-number heuristic (`printedNumber`)
Booklet question numbers hang in the left margin, ahead of the stem or figure. Working on the ink mask (the existing `INK` threshold against the image's background), with 8-connected components and specks under 4 px ignored:

1. **Seed.** A component that starts in the left quarter and the top half of the image, 10–90 px tall and no wider than 1.1× its height (a digit). The top half, not just the corner, because some PUP 2018 and PSS 2018 numbers are centred on a one-line figure (for example "63." and "69.").
2. **Digits, then a full stop.** Walk right along the same line, with gaps of at most 0.45× the digit height.
   - Up to 3 digit-like components are allowed: height within 25% of the first, same baseline.
   - Then there must be a **full stop**: at most 0.45× the height in each direction, sitting on the baseline.
   - The stop is the discriminator. It rejects "(1)", "10", "A", the option labels and in-figure numbers.
3. **Isolation.** All of these must be blank:
   - 0.3× height after the stop, so the number is not glued to a word;
   - everything to its left on the line;
   - from the left edge to the number, 2.5× height above it and 2.5× height below it, so the number is not a list item or a paragraph line.

**Known blind spots:**
- a number with no stop ("Q38", "38)");
- a number in the lower half;
- a stop that merges with the digit at low resolution;
- glyphs under 10 px.

**Hits beyond question numbers:** a Devanagari heading "प्र." (pss-2017-p2-mr-q68) is also hit. It is printed booklet text too, so it is a fair flag.

**Tuning record** (scratch `detect.js`, 720 PNGs on disk plus the 13 r36 copies sweep 6 re-cut):

| Step | Change | Known numbers found (41) | Other hits |
|---|---|---|---|
| 1 | Corner only (top third), blank 1.5× above and below the number's own columns | 36 | 51 wide + 0 |
| 2 | Top half; blank zone starts at the left edge, 2.5× height | 41 | 53 wide + 0 |
| 3 | Specks (< 4 px) ignored in the blank zones | 41 | 53 wide + 0 |

- The 41 known positives are the 28 batch-7 "printed question number" files, plus the 13 r36 crops that sweep 6 fixed.
- The miss at step 1 was the centred numbers. At step 2, a gs map label "a." was hit and then rejected by the 2.5× clear zone.
- Step 3 picked up two "56." figures (PSS and PUP 2026), each hidden by a single 1-pixel scanner dot above the "6".

## Counts on r37 (697 live figure files)

| Check | Flagged | Of which > 1500 px | Notes |
|---|---|---|---|
| Wide crop, edge ink (r28) | 0 | 0 | unchanged |
| **figure-number** | **80** | 53 | msse-intel 61, msse-math 9, msse-en 8, msse-mr 2; csat 0, gs 0 |
| figure-edge (≤ 1500 px) | 113 | — | msse-intel 57, msse-math 21, csat 16, msse-en 14, msse-mr 4, gs 1 |

**figure-number: false positives and false negatives**
- **Narrow hits (27):** exactly sweep 6's batch-7 "printed question number" list, all 28 rows less ff9cobk5ho, which is retired (the tool skips retired items, as before).
- **Wide hits (53):** every live figure over 1500 px. These are whole-question booklet crops: number, stem, text options and the figure.
  - The r28 check never warned about them, because they have white margins. Sweep 6 did not sweep them, because it assumed the wide check covered them.
  - I opened 13 of the 53: PSS 2017 q13, q31, q32 and q68; PSS 2023 q38 and q5 (en); PSS 2026 q56 and q64; PUP 2024 q33; PUP 2026 q2 (mr), q47, q56 and q68. Every one has a printed number (or the "प्र." heading) at the reported place.
  - The other 40 sit at the same x, y and size as their opened booklet siblings, for example x 143, y 12, 42×25 for every PUP 2023 hit.
- **False positives: none found.** None of the 80 hits is anything but printed booklet text.
- **Unflagged sample:** 24 unflagged files were drawn with a seeded sample (mulberry32, seed 20261211, `summary.js`). I opened 9 of them, across msse, msse-math and csat:
  - pup-2018-p2-both-q36, pup-2017-p1-both-q52, csat mpsc-2022-p2-q74, pup-2019-p2-both-q29, pss-2025-p2-both-q51, pss-2024-p1-both-q74, pss-2026-p2-both-q71, pup-2026-p2-both-q29, pss-2026-p2-both-q44.
  - None has a printed question number (several have "Question Figure:" headings, which is right).
- **False-negative estimate:** sweep 6 looked at every msse figure at or under 1500 px, and every number it found is hit. The FN rate on that population is 0 of 41. The 50 csat and gs figures were only sampled.
- **The 13 crop-batch-6 re-cuts are not flagged.** The test pins this.

**figure-edge: precision**
- On msse (96 notes), sweep 6's real problems that are hit:
  - 18 of its 19 live "cut-off content" rows (missed: t9e5tahz31's "4 cm", which is not in the outer 2 px);
  - all 5 live "stray booklet ink" rows;
  - 8 of the number rows.
- That is about 31 real problems in 96 notes, the same one-in-three that sweep 6 reported. This is why it is a NOTE line and stays out of `--strict`.

## Flagged files: figure-number (80), by bank and booklet

`(wide)` = over 1500 px: a whole-question crop that the batch-7 list does not include. The rest are already on the batch-7 list.

- **msse-en**
  - pss-2017-p2-mr (3): q2 leq9o1xjse, q13 6huarv8z1y (wide), q21 ukd9rmvcrj (wide)
  - pss-2023-p2-mr (2): q5 cad6sin7lo (wide), q16 mbx60c9dwr (wide)
  - pup-2023-p2-mr (1): q24 8fqto0473k (wide)
  - pup-2025-p2-mr (2): q17 d20gnvh966, q19 b33ltvbqa8
- **msse-intel**
  - pss-2017-p2-mr (10, all wide): q32 puii70605k, q40 d950yeouzm, q43 8gr06dhrqm, q51 6fthxh73hz, q62 y1f76lghd0, q68 ljhv71mwq6 ("प्र." heading), q72 ahdd5b5ob6, q73 p9p3gu4wqa, q74 muaj2on6ty, q75 y7jmwzi3sp
  - pss-2023-p2-both (5, all wide): q38 tl0qaqe70y, q39 sd9zvawss4, q43 9ntu9839dv, q48 xoccvcwln8, q68 6acz624aa8
  - pss-2025-p2-both (1): q58 nk7yu0zyvf
  - pss-2026-p2-both (3, all wide): q28 cl231mnv1s, q46 lypopvnxo7, q56 7s5uyryn6k
  - pup-2018-p2-both (11): q30 l8yy7ljdc0, q31 piqm5jjrdk, q38 5eml1yr506, q39 786cn27t1v, q45 7noxqittp7, q46 3nlytsmsfi, q49 gb6t98c0h0, q50 34qpcqqo5s, q55 ihp22ty2jj, q59 0czb2xaa4q, q60 imnun8qud1
  - pup-2023-p2-both (5, all wide): q28 mxlfcyz4n1, q32 qhnyfbeczg, q45 mgvxbznkal, q57 9dx202nfwk, q74 b9q1mujjot
  - pup-2024-p2-both (9, all wide): q33 cigce8qa35, q44 78itncjfoy, q50 7fei4g1xsm, q51 md3cchnhcs, q55 1hruo90l0e, q56 y0iv15yeud, q64 ljbdbhjx8g, q65 tl79qxvh2l, q73 hfwi98dtsx
  - pup-2024-p2-mr (1): q49 d187r4ez94
  - pup-2025-p2-both (11): q27 g0o6q57gk5, q28 s7ar926nq0, q29 strub25ozv, q30 mm8wysqs29, q32 nekzisjf58, q33 p4i81z69f4, q36 6s110wvu2e, q37 a3t77nuij7, q48 rtb5620njz, q63 e60md0yaqq, q64 x8lgc40upv
  - pup-2026-p2-both (5, all wide): q40 paj9urlwa4, q43 agg600i48c, q53 izzvybw8t2, q56 zv5hr5ufwn, q68 mpc3qg06as
- **msse-math**
  - pss-2017-p1-both (1, wide): q31 rhu9ckfrl9
  - pss-2023-p1-both (3, wide): q48 n6vx9fmfup, q59 gztkalgq9g, q73 jxsebagg8n
  - pss-2026-p1-both (2, wide): q42 u5i2f1q6me, q64 189d3rst4u
  - pup-2023-p1-both (2, wide): q35 9d8rr0e2uc, q46 udo7qf225y
  - pup-2026-p1-both (1, wide): q47 vo44bc10pd
- **msse-mr**
  - pss-2023-p1-mr (1, wide): q24 6v6j7m99bg
  - pup-2026-p2-en (1, wide): q2 fj9srxhwk7

The two q56 files (7s5uyryn6k, zv5hr5ufwn) are the ones the speck fix (step 3) added.

**For the operator:**
- The 27 narrow hits are batch 7 as already listed.
- The 53 wide ones are a separate decision. Each is a whole-question crop, and the row presumably types the same stem and options. They need a figure-only re-cut, or an owner ruling that a whole-question image is acceptable where the figure and the stem are interleaved (for example pss-2017-p1 q31, PUP 2026 q47, q68).

## Flagged files: figure-edge notes (113), by bank and booklet

These notes are where to look. They are not faults: about two in three are figures drawn to the edge, or scans as printed (sweep 6's "seen and not flagged" list, for example msse-en:3q83v8kysp).

- **csat**
  - mpsc-pyq-2018-p2 q73 mvyt0ungzj (top)
  - mpsc-pyq-2019-p2: q54 rnmtl4tmxi (bottom), q55 uw7n0xipz2 (top)
  - mpsc-pyq-2020-p2 q75 0t4cakqm36 (bottom)
  - mpsc-pyq-2021-p2 q66 dqqh7tyiy9 (bottom)
  - mpsc-pyq-2023-p2: q46 ucmp3w813q, q48 29e14yps3y, q49 t6379umlh0 and q51 i4sfhswfeh (top/bottom); q52 6bz0gfchz1 and q57 lodriw25k2 (top); q61 ahygq2h6rc and q71 13nu10byj4 (right); q67 f3lpxzo9ua (bottom/left)
  - pyq-upsc-2018-csat: q67 rm425e0sl9 (top), q70 mnapg6gg23 (top/left)
- **gs**
  - mpsc-pyq-2019-p1 q80 2wgy4n7480 (top)
- **msse-en**
  - pss-2018-p1-en set-en-nts 1ljg4a3xdg (bottom)
  - pss-2018-p2-mr: q1 szy903pop4, q2 lqf3txrvgi (bottom)
  - pup-2017-p1-en q16 i8at434dis (bottom)
  - pup-2017-p2-mr: q9 78trh4b3pq (bottom), q22 z712nrlqxp (right/bottom/left)
  - pup-2018-p2-mr q11 a111l0xvz6 (top)
  - pup-2019-p2-mr q4 ejzy9l4t08 (top/bottom)
  - pup-2020-p2-mr q10 ukn1aelsxu (bottom)
  - pup-2022-p2-mr q14 xv9szgsjw2 (right)
  - pup-2024-p1-en: q21 ey6jxgzq7g (right/bottom/left), q23 il70z9v404 (bottom)
  - pup-2024-p2-mr set-en-ad 3q83v8kysp (top)
  - pup-2025-p2-mr q17 d20gnvh966 (bottom)
- **msse-intel**
  - pse-2026-p2-both: q33 oi7mbv2jbt (right), q50 trux7r9qy3 (bottom)
  - pss-2018-p2-both q57 xobu8wg5u3 (bottom)
  - pss-2019-p2-both: q54 ikgy0o7ijv (top), q71 367uje9sj7, q72 eqx0ymtp1u, q73 1us34owb99 (bottom), q74 cj8uuz4xje (top)
  - pss-2022-p2-both: set-cubes n9n3w6od7b (top), q27 meb2pglgi9 and q52 1n3siof5t4 (bottom)
  - pss-2023-p2-both q58 7npaex9nna (top)
  - pss-2024-p2-both: q26 h0qcq7ev6x (top); q53 ieok4igi50, q67 trcx11cfzr, q71 3s9zdip0u2, q72 zf1vrmav00 and q74 kfi0hutb5k (bottom)
  - pss-2025-p2-both: q46 fm4eskjq4j (right); q50 ym70eb6qup, q53 smbxvqcrj6, q62 ehms5lunh1 and q63 w3dxczrvl4 (top)
  - pup-2017-p2-both: q48 132wf7ptnk and q49 b0hu1jz5dy (top), q53 lqq32az8tq (bottom), q56 fo8y8eao3p (top), q57 8a36xzh9t7 (top/bottom)
  - pup-2018-p2-both: q46 3nlytsmsfi, q50 34qpcqqo5s (bottom)
  - pup-2019-p2-both: q37 cmqf4opv7n, q38 i7uyqq5v1q, q58 3fiqf2pngx, q65 fnirfjokyd (bottom)
  - pup-2020-p2-both: q46 s24fj102u4, q47 rgn11y6xoh (top)
  - pup-2021-p2-both: q34 4qhamgcdhh (top), q40 6n1vqysms6 (right), q51 3619sbjxxl (top), q68 7m2555v1tv (bottom), q73 zhzli130g3 (top/bottom)
  - pup-2022-p2-both: q50 smkicx5ek5 (bottom), q62 qsxi3ivhwc (top)
  - pup-2023-p2-both q40 vcorwvmuc8 (top)
  - pup-2024-p2-both q39 rb60t3hxca (top/left)
  - pup-2024-p2-mr q49 d187r4ez94 (top)
  - pup-2025-p2-both: q28 s7ar926nq0, q32 nekzisjf58 and q37 a3t77nuij7 (bottom), q45 ejbn17fmzd (top), q63 e60md0yaqq (bottom)
  - ups-2026-p2-both: set-venn pinn3hjzjq (top/bottom), q45 d37o85p7qn and q46 ie3q8ex5qh (bottom), q68 bga15vxht4 (top/bottom), q72 pn3cxd7jcr (top), q75 88ztqsrug2 (bottom)
- **msse-math**
  - pse-2026-p1-both: q57 0cam59uov6, q60 m7mq0gzrgy (top)
  - pss-2018-p1-both q69 xwcxugi1jy (bottom)
  - pss-2021-p1-both: q49 8pgjurcgqg, q50 29y8aafygd (top)
  - pss-2022-p1-both set-graph xjnn1zwdhi (bottom)
  - pss-2024-p1-both: set-graph f9gw91eua6 (top), q54 mdzromc36k (bottom), q59 a0y3jwj82v (right), q72 eb8dms2ikj (top)
  - pss-2025-p1-both: q62 6w6dipwdq7 (right), q67 4n7j87n1st (left)
  - pup-2020-p1-both: set-pict 0igy3033fl, q48 lk63mdevoq (top)
  - pup-2021-p1-both: set-pict o6lq963fg2, q46 7hpg6exdum (top)
  - pup-2022-p1-both q61 y6tq32s4kl (bottom)
  - pup-2023-p1-both set-pict 106nx25h1q (top/bottom)
  - pup-2024-p1-both set-pict zcxzi4d51u (top)
  - pup-2025-p1-both q41 mkdj74ldvv (bottom)
  - ups-2026-p1-both q72 6cupnkixk2 (bottom)
- **msse-mr**
  - pup-2019-p1-mr q17 dy136w5szr (top)
  - pup-2024-p1-mr q1 wktot8gq9p (top)
  - pup-2024-p2-en q24 vlmweduzou (top/left)
  - ups-2026-p2-en q1 9hglv2yg8r (bottom)

## Tests

`tests/figure-crop-check-test.js`: **42 passed, 0 failed** (it was 23 checks).

- **New unit checks on `printedNumber`, using synthetic PNGs built from blocks:**
  - **Found:**
    - "38." at the top left, with its box and digit count;
    - "7.";
    - a number past a 1-pixel speck above it;
    - a number on a figure only a little taller than itself.
  - **Not found:**
    - no stop;
    - a raised dot;
    - a stop glued to the next glyph;
    - a text line below;
    - ink to its left;
    - a number in the lower half;
    - glyphs under 10 px.
- **`check()` on a made-up tree:**
  - a 1500 px figure with edge ink becomes a figure-edge note naming the edge and item;
  - a narrow "38." figure becomes a figure-number warning with its place, size and item;
  - `min: 1700` turns all three edge figures into notes;
  - `wideOnly` returns the r28 result alone;
  - the counts are updated (6 files).
- **Real content:**
  - notes and numbers are well formed;
  - none of the 13 crop-batch-6 re-cuts is flagged;
  - info line: "80 likely printed question number(s) (53 on figures wider than 1500 px), 113 figure-edge note(s)".
- **CLI:**
  - one line per number and per note, plus the all-widths line;
  - `--strict-all` exits 1;
  - `--wide-only` prints only the r28 report, with a first summary line identical to the default run's;
  - the r28 summary line, `--strict` and exit 0 still pass.

**Other checks:**
- `node tools/validate-content.js --all`: 0 errors in every bank, and 1 warning, the known msse-intel:pruaz9g6bl `pyq-accept`. This is the same as the r37 reports.
- `node tests/phase4c-unit-test.js`: 276 passed, 0 failed.
- `node --check tools/figure-crop-check.js`: OK.
- `git status`: only the tool, its test and this report.

## Not done, and for the tester
- **No content changed.** Re-cutting the 80 number figures (batch 7, plus the 53 wide ones) is content work.
- **Thresholds are tuned to the MSCE booklet renders** (digits about 22–29 px).
  - A new source at a very different resolution may need `NUM.minH` and `NUM.maxH` changed.
  - Text banks with no figures are unaffected.
- **Tester focus:**
  - run `node tools/figure-crop-check.js` and spot-check a few `figure-number` coordinates against the images;
  - confirm `--wide-only` matches the r37 output byte for byte;
  - time the default run (about 5 s here) if the check is wired into a slower pipeline.
