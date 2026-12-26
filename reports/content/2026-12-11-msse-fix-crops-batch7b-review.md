# Crop batch 7b: quality review (26 items: 13 msse-intel, 8 msse-math, 4 msse-mr, 1 msse-en)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Branch:** `msse-fix-crops-batch7b-review`, from `origin/msse-fix-crops-batch7b-r2` (402f2a8d; round 1 e0c2f710 on `origin/msse-fix-crops-batch7a-held` 681d133c)
- **Input:** author reports `2026-12-11-msse-fix-crops-batch7b-author.md` and `…-batch7b-r2-author.md`, blind solve `…-batch7b-solve.md`, feedback `feedback/msse-fix-crops-batch7b.jsonl` (lines 1-40), `content/SCHEMA.md`, `content/PYQ.md`, the batch 6/7a reviews for conventions, and the 26 rows.
- **Scratch:** `%TEMP%\rv7b\` (Python run with `-I`): `dump.js` (leaf diff of every row against 681d133c, append-only check of `review.log` and `revisions`), `imgs.js` (old blobs from 681d133c), `an.py` (margins, outer-edge ink, old|new sheets), `bg.py`/`bg2.py`/`stretch.py` (faint-background check), `mouths.py`/`mouths2.py` (3619sbjxxl teeth at 5x and 10x), `show.js`, `spot.py`. The author's `%TEMP%\crops7b\` was not reachable from this session, so every old image came from git.
- **Not touched:** `content/`, application code, review logs, item statuses.

## Verdict: FAIL (24 of 26 promotable; 2 held for field fixes)

No key is wrong, and no crop loses or cuts anything. Two items need a field change before promotion: one stale key dispute that this batch's own blind solve resolved, and one level ruling.

**Promotable now (24):** msse-intel:cj8uuz4xje, msse-intel:1n3siof5t4, msse-intel:7npaex9nna, msse-intel:7m2555v1tv, msse-intel:zhzli130g3, msse-intel:rb60t3hxca, msse-intel:ejbn17fmzd, msse-intel:pinn3hjzjq, msse-intel:trux7r9qy3, msse-intel:34qpcqqo5s, msse-intel:d187r4ez94, msse-intel:3619sbjxxl, msse-math:mdzromc36k, msse-math:a0y3jwj82v, msse-math:eb8dms2ikj, msse-math:7hpg6exdum, msse-math:106nx25h1q, msse-math:t9e5tahz31, msse-math:6cupnkixk2, msse-mr:9hglv2yg8r, msse-mr:wktot8gq9p, msse-mr:vlmweduzou, msse-mr:dy136w5szr, msse-en:ejzy9l4t08.

Two of these are set stimuli (pinn3hjzjq, 106nx25h1q). Toughness 1 keeps ejzy9l4t08, 7hpg6exdum, 7m2555v1tv and rb60t3hxca out of practice through `core/pyq.js`, not through this review.

**Held (2), each with a FIX for the author:**

| Id | Why held | FIX |
|---|---|---|
| msse-intel:vcorwvmuc8 | `key_disputed` is set, and the explanation, hint (en, mr), `key_dispute` and notes all say that no rule gives MSCE's 11. The blind solve for this batch found one: middle = √(top × bottom + left × right). I checked it on all three complete circles: √(64+36) = 10, √(72+72) = 12, √(24+40) = 8. The fourth circle gives √(40+81) = √121 = 11, which is option (1) and MSCE's key; 13, 7 and 14 do not fit. As written, the item tells students that the answer cannot be derived, and it is wrongly kept out of practice. This is the piqm5jjrdk/rtb5620njz case from batch 7a. | Delete `provenance.pyq.key_disputed` and `key_dispute`. Rewrite the explanation (en, mr) with the rule and its three checks. Make the hint a method only, e.g. "Multiply opposite outer numbers and look for a perfect square." Update the notes line ("Explanation doubt: rule not established …"). rev +1, no `resetProgress` (the key is unchanged). Hard t4 stays: two products, a sum and a square root, tested on three circles. |
| msse-math:4n7j87n1st | The label is hard t4. The work is two linear pairs (50°, 40°), the angle sum (∠P = 90°) and Pythagoras on a 3-4-5 multiple: three standard facts in a row. That is the same chain length as eb8dms2ikj (medium-hard t3) in this batch. My ruling is medium-hard t3. The author leaned the same way. | Set `difficulty.label` to medium-hard and `toughness` to 3. Add a notes or revisions line giving the reason. rev +1. |

None of these fixes changes a key or an option. After the fixes, both items need a change audit, not a full re-review.

**Spot-check sample:** 2% of the 24 passed items, rounded up to 1. Seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`. The sample is **msse-math:7hpg6exdum**.

**Error rate:**
- **Wrong or indefensible keys:** 0 of 26, Wilson 95% interval 0-12.9%.
- **Items held for a defect:** 2 of 26 (7.7%), Wilson 95% interval 2.1-24.1%. Neither defect comes from the crops. vcorwvmuc8's text dates from 2026-12-07, and 4n7j87n1st's label was set before this batch.

## 1. Rulings asked for

### pinn3hjzjq (UPS 2026 Venn, set stimulus): the new figure matches, region by region

The old crop was cut through the rectangle's top-right corner and its proportions differ, so I compared regions by geometry rather than by pixels. I took each number's position against the rectangle's lower and upper edges (line equations from the corners), the triangle's sides and the circle (centre and radius), in both images:

| Number | Old crop | New image | Alt |
|---|---|---|---|
| 6 | circle only | circle only | circle only ✓ |
| 9 | circle; below the rectangle's lower edge; right of the triangle | same | circle only ✓ |
| 4 | circle + rectangle | same | ✓ |
| 3 | circle + rectangle + triangle | same | all three ✓ |
| 7 | rectangle + triangle, outside the circle (195 px from the centre, r ≈ 167) | same (233 px, r ≈ 197) | ✓ |
| 5, 8 | rectangle only | same | ✓ |
| 1, 2 | triangle only | same | ✓ |

The circle-and-triangle-only sliver is empty in both, as the alt says. The new image is whole: rectangle corner, circle top and triangle corner, each with a 12 px margin. The "students"/"boys" wording is printed so, and kept under owner policy.

### 34qpcqqo5s (PUP 2018 Q50): the changed explanation sentence is correct

Checked by eye at 3x on the new image. These are the booklet's scan pixels, so the thick and thin strokes match the old crop.
- **Question figure:** flat top and bottom; a long line from the top-left corner to the bottom-right corner; a second line from the upper-right side to the lower-left side; a short line from the centre up to the top side, leaning right; the dot near the right corner; the zigzag at the lower-left end of the second line.
- **(3):** the long line runs from the top-right corner to the bottom-left corner. The second line runs from the upper-left side to the lower-right side. The short line leans left, and the zigzag is at the lower-right end, opening left. That is a left-right mirror of every line. A true mirror would also put the dot near the left corner, but here **the dot stays near the right corner**. The new sentence, "(3) is mirrored left to right (only the dot stays on the right)", is therefore correct, and the old "turned or mirrored, so the dot … moves" was wrong for (3).
- **(2):** turned a little anticlockwise (a corner points up), as stated.
- **(4):** a half turn (the short line goes down, the dot is at the left, the zigzag is at the upper right), as stated.
- **(1)** matches the question figure, so key (1) stands.
- **Alt:** all five figures get the same six facts in the same order, and each fact checks against the image. Because the key reads the same as the question figure, a screen-reader user can match them. That is inherent to exact-match items and was accepted in batch 6 (bslrvka2td). No option gets a wording cue the others lack. Pass.

### 3619sbjxxl (PUP 2021 Q51): key (3) confirmed at zoom

I enlarged all five mouths at 10x (`zoom/mouths.png`). The outline, eyes, nose, dot and tail are the same in all five; only the tooth lines differ.
- **Question figure:** a slanting line at the far left, a slanting line left of the middle, and an upright line right of the middle.
- **(3):** the same three lines.
- **(1):** two slanting lines close together left of the middle, and nothing on the right.
- **(2):** no far-left line, a slanting line left of the middle, and an upright line right of the middle.
- **(4):** no far-left line, a nearly upright line left of the middle, and an upright line right of the middle.

Only (3) has the far-left line, so the item has one defensible answer, and MSCE's key is right. The new alt states exactly these facts, in the same order for every figure. Pass.

### cj8uuz4xje (PSS 2019 Q74): the alt fix is correct

The solid quarter carrying the cuts is the top-left (half-disc on the top edge and half-disc on the left edge). Unfolding gives half-discs at all four edge points, rectangles above and below the centre, and a diamond at the centre, which is (1). (3) lacks the lower rectangle, (2) has an upward triangle and (4) has a left-pointing triangle. The new alt matches each of these. The "Question figure" heading, which the old crop had sliced, is now whole.

**Minor (not held):** the new image keeps the scan strips' faint off-white backgrounds, at grey 250-254. They cover 32.5% of the image, against 0.6% in the old crop. Each strip shows as a barely visible rectangle behind the question figure and behind the answer row. No CSS inverts images, so this is cosmetic. Flatten ≥ 245 to 255 the next time this image is touched (feedback, info).

### d187r4ez94 (PUP 2024 Q49): the shorter alt is right

The image is now only the 2 × 11 symbol table. The "49.", the stem lines and the printed options are gone, and all of them are typed in the row. The alt describes the table cell for cell (म +, ए −, ढ ●, क △, ब ○, ड ▼, र ▭, काना ÷, मात्रा ≠, अनुस्वार @, वेलांटी ×), and dropping "पर्याय: …" is correct because the options are text. Key: मेंढी = म (+), मात्रा (≠), अनुस्वार (@), ढ (●), वेलांटी (×), which is option 1. The table's top rule is now whole.

### Levels

- **ejzy9l4t08, 7hpg6exdum, 7m2555v1tv** (and rb60t3hxca): already medium t1 with the MSCE-easy note. Agreed. They are not labelled easy, and t1 keeps them out of practice.
- **eb8dms2ikj, medium-hard t3: kept.** The student has to supply EH ⊥ FG (from the isosceles median, which the figure does not mark) and then solve a 45-45-90 triangle with a surd side.
- **6cupnkixk2, medium-hard t3: kept.** It is not one step without the midpoint-square fact, which is not in the Class 7 text.
- **4n7j87n1st → medium-hard t3: held** (see above).

## 2. Crops against the base images

**Method:**
- Took every old image from `681d133c` (`git show`). All 26 old and new sizes match the author's table. Round 2 changed no image: `git diff e0c2f710 HEAD` lists only jsonl files and reports.
- Measured each new image's ink box (< 200) and the darkest pixel in its outer 4 px.
- Built old|new sheets at 1-2x for all 26 and read every one, zooming where a detail matters (34qpcqqo5s, 3619sbjxxl, cj8uuz4xje).

**Results:**
- **Margins:** the ink box is 12 px from every edge in all 26. A few edges read 13 px, where a faint antialiased pixel lies just under the 200 threshold. The darkest outer-4-px pixel is 255 in every image.
- **Restored parts are present and whole:**
  - cj8uuz4xje: heading;
  - 1n3siof5t4: (1)-(4) labels;
  - 7npaex9nna: three apexes;
  - 7m2555v1tv: circle bottom, triangle apex;
  - zhzli130g3: circle tops and bottoms;
  - rb60t3hxca: Dance circle top;
  - ejbn17fmzd: circle top;
  - pinn3hjzjq: rectangle corner;
  - 34qpcqqo5s: option (4)'s bottom side;
  - d187r4ez94: table top rule;
  - mdzromc36k: the "8" of −3/8;
  - a0y3jwj82v: arrowheads at B and D;
  - 4n7j87n1st: A and the left arrowhead;
  - 7hpg6exdum: (2)'s circle top;
  - 106nx25h1q: table top rule and the scale line;
  - 6cupnkixk2: C;
  - 9hglv2yg8r: star's bottom tip;
  - wktot8gq9p: top petal;
  - vlmweduzou: circle top;
  - ejzy9l4t08: box bottom rule.
- **Removed, and only booklet text:**
  - question numbers (34qpcqqo5s "50.", d187r4ez94 "49.");
  - stem fragments (rb60t3hxca's left-edge letters, vlmweduzou's "…वाराचा", the descender rows of 3619sbjxxl, vcorwvmuc8, eb8dms2ikj and dy136w5szr, and the "12/60" fragment above 7hpg6exdum);
  - d187r4ez94's printed text options;
  - ejzy9l4t08's top-right fragment.
- **Nothing else changed:** every label, tick, number and option figure on the old sheets is on the new ones.
- **Line weight:**
  - The 17 vector re-renders at 200 dpi draw strokes of the same relative weight as the old crops: bold triangle in 4n7j87n1st, heavy arrowheads in a0y3jwj82v, thin hatching in 7hpg6exdum, thick box rules in ejzy9l4t08.
  - The two scan figures (cj8uuz4xje, 34qpcqqo5s) are rescaled scan pixels.
  - No figure reads differently. In 34qpcqqo5s the scan's uneven stroke weights (e.g. the heavier lower-left line in the question figure) are the same in the old crop, so they are not new cues.
- **Stray ink:** none in any new image. One scan speck lies inside cj8uuz4xje's answer strip, right of (2)'s top rectangle. It was in the old crop too and is not near anything that decides the answer.
- **`node tools/figure-crop-check.js`:** "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".

## 3. Row changes against the base (681d133c)

I diffed every leaf field of the 26 rows, treating `review.log` and `revisions` as lists.
- **All 26:** `rev` +1. `review.status` moved approved → draft. `review.log` gained 2 entries (flag, then flagged → draft), and `revisions` gained 1. Both lists are **append-only**: every earlier entry is byte-identical.
- **`content.mr.tr.rev`** moved with rev on the 20 rows that have a `tr`.
- **Other changes, exactly as reported:**
  - cj8uuz4xje: `fig.alt`, `notes`;
  - 34qpcqqo5s: `fig.alt`, `content.en.explanation`, `content.mr.explanation`;
  - 3619sbjxxl: `fig.alt`;
  - d187r4ez94: `fig.alt`;
  - dy136w5szr: `fig.alt`, `notes`.
- **Unchanged:** key, options, stem, stimulus, hint, difficulty, provenance, packs and `fixedOrder` on every row. No row outside the 26 changed in these banks.
- **No `resetProgress`** is needed.

## 4. Per-item verdicts

I solved each item from the new figure and the typed stem, with the key fields set aside, and checked the stored key afterwards.

| Id | My answer | Key | Level | Verdict | Notes |
|---|---|---|---|---|---|
| msse-intel:cj8uuz4xje | (1) | (1) | hard t4 | pass | See section 1. Faint strip tint: info. |
| msse-intel:1n3siof5t4 | (3) | (3) | medium-hard t3 | pass | Left-right mirror; band stays on the tall arm. |
| msse-intel:7npaex9nna | 2 | 2 | hard t4 | pass | 6² − 2² = 32. |
| msse-intel:7m2555v1tv | 3 | 3 | medium t1 | pass | Alt is thin ("numbers 1 to 7"), but it was approved before this batch: info. |
| msse-intel:zhzli130g3 | 112 | 112 | hard t5 | pass | (a³+b³)/2 checked on all three circles. |
| msse-intel:rb60t3hxca | 59 | 59 | medium t1 | pass | 12+13+8+26. |
| msse-intel:ejbn17fmzd | 29 | 29 | medium-hard t3 | pass | Alternating +3 and +2. |
| msse-intel:pinn3hjzjq | set | n/a | n/a | pass | See section 1. |
| msse-intel:trux7r9qy3 | 31 | 31 | hard t4 | pass | Opposite = 5n+1. The alt's clockwise order is correct. |
| msse-intel:34qpcqqo5s | (1) | (1) | medium-hard t3 | pass | See section 1. |
| msse-intel:d187r4ez94 | 1 | 1 | hard t4 | pass | See section 1. |
| msse-intel:3619sbjxxl | (3) | (3) | medium-hard t3 | pass | See section 1. |
| msse-intel:vcorwvmuc8 | 11 | 11 | hard t4 | **fail (held)** | The rule exists; the dispute fields, explanation and hint are stale. FIX above. |
| msse-math:mdzromc36k | l(RS) | l(RS) | medium-hard t3 | pass | Step 1/8; P=0, Q=3, R=4, S=6, T=10, U=13. |
| msse-math:a0y3jwj82v | 80° | 80° | hard t4 | pass | 130° − 50°. |
| msse-math:eb8dms2ikj | 10 | 10 | medium-hard t3 | pass | Level kept. |
| msse-math:4n7j87n1st | 20 cm | 20 cm | hard t4 | **flag (held)** | Level mismatch: rule medium-hard t3. |
| msse-math:7hpg6exdum | (2) | (2) | medium t1 | pass | 12/60 = 1/5. Spot-check sample. |
| msse-math:106nx25h1q | set | n/a | n/a | pass | 6/3/2/5 faces, 1 = 10. The alt matches. |
| msse-math:t9e5tahz31 | 36 cm | 36 cm | medium-hard t3 | pass | I traced the outline: 18 sides of 2 cm. |
| msse-math:6cupnkixk2 | 450 | 450 | medium-hard t3 | pass | Level kept. |
| msse-mr:9hglv2yg8r | मा | मा | hard t4 | pass | पुढच्यास ठेच मागचा शहाणा, sixth letter from the right. |
| msse-mr:wktot8gq9p | मु | मु | hard t4 | pass | बावळी मुद्रा देवळी निद्रा. |
| msse-mr:vlmweduzou | 1 | 1 | hard t4 | pass | कानाला खडा लावणे (8 letters, all used). |
| msse-mr:dy136w5szr | ब | ब | medium-hard t3 | pass | अचानक/इतक्यात redundancy. The new alt says "vertical lines", which matches. |
| msse-en:ejzy9l4t08 | ; | ; | medium t1 | pass | — |

**Hints (hint-plus-options test).** No hint leaves only the key or settles an option.
- ejbn17fmzd ("every second number") and 9hglv2yg8r ("starts with पु") give the method, but the student still has to do the work.
- vcorwvmuc8's hint is stale and is part of its FIX.

**Alts.**
- The five changed alts are accurate, and each describes every option equally.
- d187r4ez94's alt has no option content.
- Thin but neutral, and approved before this batch (info): 7m2555v1tv, 7hpg6exdum ("some parts shaded").

## 5. No-solve cues

All options are printed past-paper options, so nothing is held on cues alone. That is the standing rule of the 12-07, 12-08, batch-6 and batch-7a audits. There is no generator, so there is no seed sweep and no `--check`.

| Rule | Fires | Points at key | Notes |
|---|---|---|---|
| Key position (24 single-key items) | n/a | (1) 8, (2) 5, (3) 4, (4) 7 | (1) is 33%, 8 points above a guess. No position is never keyed. |
| Sorted rank (12 numeric items) | 12 | rank 2: 6, ranks 1/3/4: 2 each | Rank 2 is 50%, 25 points above a guess, but at n = 12 (P ≈ 0.05). It is the usual middle-value bias of printed papers. Recorded, not held. |
| Doubles / factor pairs | 6 | 3 (6cupnkixk2 450↔900, zhzli130g3 112↔224, t9e5tahz31 18↔36) | Missed on a0y3jwj82v (50↔100). Ambiguous on eb8dms2ikj (two ×2 pairs) and 7npaex9nna (1-2-4 chain). Each is the designed slip (half/double, units vs cm). |
| Unique closest pair | 7 | 4 (ejbn17fmzd 29/30, trux7r9qy3 29/31, 6cupnkixk2 400/450, a0y3jwj82v 80/100) | Missed on 4n7j87n1st, vcorwvmuc8 and t9e5tahz31. 57% against a 50% base rate. No signal. |
| Stem-readable / bounds | 3 | 0 (each rules a distractor out) | 6cupnkixk2 900 (the stem's area), a0y3jwj82v 50° (the given angle), eb8dms2ikj 10√2 (the given side). |
| Lone whole numbers | 1 | 1 | eb8dms2ikj: the key 10 is one of two whole options (10, 20). Weak. |
| Longest text option | 2 of 3 text-option items | 2 | vlmweduzou (the key meaning is the longest); d187r4ez94 (the key has 5 symbols, the others 4, because मेंढी has 5 parts). |
| Per-part consensus / medoid (exact-match figures) | 3 | 3 | 34qpcqqo5s, 3619sbjxxl, cj8uuz4xje: each distractor changes one detail, so the key is the medoid. This is built into the item type. |
| Match-list, statement-frequency, absurd magnitudes | 0 | | No such options. |

The firings are recorded for the owner, not held. **The solver's report missed two things:**
- the d187r4ez94 and vlmweduzou length cue;
- on vcorwvmuc8, it wrote the deriving rule into its working and marked the item "OK", without flagging that the stored explanation, hint and `key_disputed` say no rule exists.

## 6. Checks

- **`node tools/validate-content.js --all --strict --sweep --base origin/msse-fix-crops-batch7a-held`:**
  - **msse-en:** 0 errors, 0 warnings (1179 items).
  - **msse-intel:** 0 errors, 1 warning, the known msse-intel:pruaz9g6bl `pyq-accept` (1224 items: 1126 approved, 49 draft, 29 flagged, 20 retired).
  - **msse-math:** 0 errors, 0 warnings (1092 items).
  - **msse-mr:** 0 errors, 0 warnings (1117 items).
  - **csat** (19 cue-rank/cue-structure errors) and **gre-q** (2): these are generator sweeps in banks this batch does not touch (`git diff --stat` lists only msse files and reports). They are pre-existing and outside this review.
- **`node tools/figure-crop-check.js`:** 0 warnings.
- **Generator `--check`:** none, because there is no generator.
- **Copyright step:** only our own alt, explanation and notes text changed.

## 7. Feedback appended

Appended to `reports/content/feedback/msse-fix-crops-batch7b.jsonl` (append only, lines 41-48):

| To | Id | Severity | Status | Content |
|---|---|---|---|---|
| author | vcorwvmuc8 | major | open | The rule √(top·bottom + left·right) gives 11. FIX: delete `key_disputed`/`key_dispute`, rewrite the explanation and hint (en, mr) and the notes. |
| author | 4n7j87n1st | minor | open | Level ruling: medium-hard t3. |
| author | batch levels | info | closed | ejzy9l4t08, 7hpg6exdum, 7m2555v1tv t1 agreed; eb8dms2ikj and 6cupnkixk2 kept. |
| author | cj8uuz4xje | info | open | Faint 250-254 strip tint over 32.5% of the image; flatten on next touch. |
| author | 7m2555v1tv, 7hpg6exdum | info | open | Thin alts, so the items cannot be solved non-visually; consider fuller alts in an alt sweep. |
| author | pinn3hjzjq, 34qpcqqo5s, 3619sbjxxl, d187r4ez94 | info | closed | Rulings: region match, explanation verified, key (3) confirmed, short alt correct. |
| solver | vcorwvmuc8 | major | open | Checklist: when your working derives a key, check the stored explanation, hint and dispute fields against it. |
| solver | batch | minor | open | Checklist: run the text-option length cue (d187r4ez94, vlmweduzou). |

## 8. Release

- **Promote:** the 24 ids above, as `reviewed`. The owner then approves.
- **Then:** run `node tools/build-content.js`.
- **The 2 held ids:** they return after the author's field fixes, through a change audit.
