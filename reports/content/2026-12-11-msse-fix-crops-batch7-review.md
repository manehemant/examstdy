# Crop batch 7a: quality review (28 items: 5 msse-en, 23 msse-intel)

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Branch:** `msse-fix-crops-batch7-review`, from `origin/msse-fix-crops-batch7-r2` (47d35bf8)
- **Input:** author report `2026-12-11-msse-fix-crops-batch7-author.md` (round 1 and round 2), solve report `2026-12-11-msse-fix-crops-batch7-solve.md`, feedback `feedback/msse-fix-crops-batch7.jsonl` (lines 1-42), the r36 images and rows (`origin/scholar-r36`), and the 28 rows.
- **Scratch:** `%TEMP%\rv7\`. Python ran with `-I`. Scripts: `dump.js` (rows plus leaf-field diff against r36), `oldimgs.js` (r36 blobs and sizes), `diff.py` (FFT offset search, ink equality, removed-ink images, edge ink), `sheet.py`, `zoom.py` (nearest-neighbour enlargements), `cross.py` (share of a sign's ink on the axes vs the diagonals), `hatch.py` (straight-segment counts by projection), `cards.js`.
- **Not touched:** `content/`, application code, review logs, item statuses.

## Verdict: FAIL (23 of 28 promotable; 5 held for field fixes)

No key is wrong. All 28 crops are pixel-exact and remove only booklet text. Five items need a field change before they can be promoted. Two of the five are the key-dispute fields the author left for this ruling.

**Promotable now (23):** msse-en:leq9o1xjse, msse-en:d20gnvh966, msse-en:b33ltvbqa8, msse-en:elbiu2mali, msse-en:xh6ytugw7a, msse-intel:l8yy7ljdc0, msse-intel:5eml1yr506, msse-intel:786cn27t1v, msse-intel:7noxqittp7, msse-intel:3nlytsmsfi, msse-intel:gb6t98c0h0, msse-intel:0czb2xaa4q, msse-intel:imnun8qud1, msse-intel:g0o6q57gk5, msse-intel:s7ar926nq0, msse-intel:strub25ozv, msse-intel:mm8wysqs29, msse-intel:nekzisjf58, msse-intel:p4i81z69f4, msse-intel:6s110wvu2e, msse-intel:x8lgc40upv, msse-intel:oxdfekkcex, msse-intel:718dvn059b.

Some of these stay out of practice through the app's own rules (`core/pyq.js`), not through this review:
- **toughness 1:** leq9o1xjse, elbiu2mali, b33ltvbqa8, gb6t98c0h0, s7ar926nq0;
- **`key_disputed`:** x8lgc40upv. It appears in the full paper only, as it did before the crop.

**Held (5), each with a FIX for the author:**

| Id | Why held | FIX |
|---|---|---|
| msse-intel:piqm5jjrdk | The key is resolved for (4), but `key_disputed`/`key_dispute` still carry the old 2-2 argument. The review shows that text to students, and it contradicts the explanation. The new alt names only the deciding feature, which gives the answer away to screen-reader users. The row is still flagged. | Delete `provenance.pyq.key_disputed` and `key_dispute`. Rewrite the alt so that it describes every figure in full. rev +1, then the normal unflag path. |
| msse-intel:rtb5620njz | The sides + 2 rule is verified, so only (2) fits. `key_dispute` still says "no property we found separates (2)", which contradicts the explanation. | Delete `key_disputed` and `key_dispute`. rev +1. |
| msse-intel:e60md0yaqq | The alt calls (4) "a four-sided shape". It has five sides. | Alt: "(4) a five-sided shape cut into three triangles by two lines from one corner". |
| msse-intel:nk7yu0zyvf | The explanation says "two signs have changed places". In fact (3) is the whole ring in reverse order. | Rewrite the explanation (en, mr) as a mirror image (anticlockwise order). |
| msse-intel:a3t77nuij7 | The explanation's account of the distractors is false for (2). | Name each distractor's change (en, mr). |

None of these fixes changes a key or an option, so none needs `resetProgress`. After the fixes the five items need a change audit, not a full re-review.

**Spot-check sample:** 2% of the 23 passed items, rounded up to 1. Seed 20261211, `random.Random(seed).sample(sorted(ids), 1)`. The sample is **msse-intel:l8yy7ljdc0**.

**Error rate:**
- **Wrong or indefensible keys:** 0 of 28, Wilson 95% interval 0-12.1%.
- **Items held for a defect:** 5 of 28 (17.9%), Wilson 95% interval 7.9-35.6%. Two of the five are the stale dispute fields the author deliberately left for this ruling. Three are text defects that existed before this batch (nk7yu0zyvf, a3t77nuij7, e60md0yaqq's alt): their text is unchanged from r36.

## 1. Rulings asked for

### piqm5jjrdk (PUP 2018 Q31): the key question is resolved, but the item is held

**Key (4): PASS.** I measured each cross's ink. The tool takes the share of the ink lying within 3 px of the horizontal and vertical lines through the sign's centroid, and the share lying along the diagonals:

| Figure | ink on the diagonals | ink on the axes | reading |
|---|---|---|---|
| (1) | 0.98 | 0.45 | × |
| (2) | 0.92 | 0.44 | × |
| (3) | 0.91 | 0.42 | × |
| (4) | 0.49 | 0.68 | + |

The 6× zoom agrees. I also checked the other signs at 4×: every triangle points right and every dash slants "/".
- This defeats the old dispute. If (2) and (4) were the same figure turned half a turn, their triangles would point opposite ways and their crosses would match. Neither is true.
- The placement split (1)/(3) against (2)/(4) is real but decides nothing. The upright + makes (4) uniquely odd.
- This agrees with MSCE (Marathi and English set A: 4), the author and the blind solver.

**Stale fields: clear them, do not rewrite them.** The item now has one defensible answer, so the conditions in `content/PYQ.md` for `key_disputed` no longer hold. `key_dispute` is shown to students in the review (`core/pyq.js` disputeHtml). As it stands, a student would read "no single figure is the odd one" next to an explanation that names (4). That is inconsistent, so the item cannot be promoted as it is.
- **FIX:** delete `provenance.pyq.key_disputed` and `provenance.pyq.key_dispute`.

**Alt: giveaway, FIX.**
- The new alt describes the four figures only by their common parts, then adds "The cross is drawn as a slanted × in (1), (2) and (3) and as an upright + in (4)".
- With the options, that leaves only the key. A screen-reader user also never meets the 2-2 placement split that sighted students have to see through.
- This is not the batch-6 bslrvka2td case, where the alt gave the full content of every option.
- **FIX:** describe each figure the same way: which arm holds the triangle, circle, dash and cross, which way the arrow points, and how the cross is drawn.

**Other parts: pass.**
- **Explanation (en, mr):** consistent with the key, and the Marathi follows the English.
- **Hint:** "Compare the shape of each small sign, not only where it sits" points to a method. It does not say which figure, so it is not a giveaway.
- **Level:** hard t5 is kept. The deciding detail is small, and the placement trap is strong.

### rtb5620njz (PUP 2025 Q48): the rule is verified, so clear `key_disputed`

I counted independently with `hatch.py`. For each shape it finds the dominant line direction and lists every straight segment along it with its end points. Outline edges parallel to the hatching were identified by their end points and excluded: the triangle's left side, the hexagon's top-left and bottom-right sides, the roof edge of (2), and the octagon's two 45° sides.

| Figure | Sides | Segments found | Of which outline | Hatch lines | sides + 2 |
|---|---|---|---|---|---|
| rectangle | 4 | 6 | 0 | 6 | 6 ✓ |
| triangle | 3 | 6 | 1 | 5 | 5 ✓ |
| hexagon | 6 | 10 | 2 | 8 | 8 ✓ |
| (1) circle | none | 8 near-level | | 8 | n/a |
| (2) pentagon | 5 | 8 | 1 | **7** | 7 ✓ |
| (3) pentagon | 5 | 5 | 0 | 5 | 7 ✗ |
| (4) octagon | 8 | 11 | 2 | 9 | 10 ✗ |

- The rule fits all three given figures and only (2), which is MSCE's key. No other rule I tried gives a different single answer:
  - **flat base:** leaves (2) and (4);
  - **hatch direction:** every polygon is hatched the same way.
- **Ruling:** the item has one defensible answer. The new explanation and alt are correct.
- **FIX:** delete `key_disputed` and `key_dispute`. They still say "no property we found separates (2)", which contradicts the explanation and is shown in the review. Held until done.
- **Level:** hard t4 agreed. It needs a numeric hypothesis tested across seven figures.
- **Hint:** "Compare the sides, the base and the hatching" is a method and settles nothing on its own.

### e60md0yaqq (PUP 2025 Q63): the explanation is accepted, but the alt needs a fix

- **Line counts confirmed:** (1) 2, (2) 3 radii, (3) 2, (4) 2.
- **The explanation's case holds.**
  - Every figure is divided into three parts. The number of cuts follows from the outline and the method: three sectors of a disc need three radii, while a strip or a corner fan needs two.
  - The designed difference is the kind of part. (3) alone mixes two pointed curved ends with a four-sided middle.
  - The explanation now names the competing reading and says why it is incidental. That meets the solver's request.
- **Key:** MSCE's final key accepts only 3, and nothing shows it was contested. I do not add `key_disputed`. The key stands.
- **Alt defect (it was the same at r36).** Traced at 4×, the alt's "(4) a four-sided shape cut into three triangles from one corner" is wrong.
  - (4) has five outer vertices, with two lines from the top-right corner.
  - A four-sided shape cannot be cut into three triangles from one corner.
  - **FIX:** "(4) a five-sided shape cut into three triangles by two lines from one corner". Held.

### 718dvn059b (PSS 2024 Q28): the typed code is acceptable and exact

- **Exact.**
  - The bracketed line "AIR word is written as △□●, RAN word is written as ●△■, TRY word is written as ⊙●☆" is byte-identical to oxdfekkcex's stem.
  - It matches the printed Q27 line in the r36 image glyph for glyph: U+25B3 △, U+25A1 □, U+25CF ●, U+25A0 ■, U+2299 ⊙, U+2606 ☆. I compared it against an enlargement of the r36 image.
- **Acceptable.**
  - It is clearly marked as editorial ("Code given in Q. 27: …"). Without it the item could not be solved on its own.
  - It gives nothing away: the student still has to decode all four options.
- **Key [1, 2]:** ANT and RAY. (3) decodes to YAI, and (4) uses ○, which is not in the code. MSCE prints 1 & 2.
- **Explanation, hint and notes:** consistent. The alt matches the image.

### Level changes

- **gb6t98c0h0 → medium t1: agreed.** It is an exact-match grid, decided by spotting the hatch direction or the dot, so it plays easy. t1 keeps it out of practice, and it is not labelled easy.
- **xh6ytugw7a → medium t2: agreed.**
  - I measured the hands at about 100 px and 98 px, so they are the same length.
  - One points to 3. The other points at about 5.5 o'clock (166° from 12).
  - Taking the second hand as the minute hand would give about 3:28, which is not an option. So the student has to test both readings. That is medium work, not medium-hard.
  - The new alt and explanation read the hands by position and rule out each option correctly.
- **Others, agreed:** leq9o1xjse, elbiu2mali, b33ltvbqa8 and s7ar926nq0 are medium t1 (MSCE-easy, out of practice). d20gnvh966 stays medium t2 (borderline: two decoding steps, with a k/b order trap).

## 2. Crops against r36

**Method:**
- Fetched each r36 image (`git show origin/scholar-r36:<path>`). All 28 "before" sizes and byte counts match the author's table, and so do the "after" sizes.
- Located each new image inside the old one by FFT correlation of the ink masks.
- Compared every new ink pixel (< 200) with the old pixel at that offset.
- Wrote an image of every old dark pixel (< 160) that the new image does not reproduce, and opened all 28 of those images on two contact sheets.

**Results:**
- **0 ink mismatches in all 28.** No new ink falls outside the old frame.
- **Nothing needed was removed.** The removed-ink pictures contain only:
  - the printed question numbers (all 28 except elbiu2mali, oxdfekkcex, 718dvn059b and xh6ytugw7a);
  - the typed stem lines (leq9o1xjse, d20gnvh966, b33ltvbqa8, elbiu2mali, xh6ytugw7a, oxdfekkcex, 718dvn059b);
  - the printed text options kbrc / bkrc / rbck / brkc and triangle / rectangle / square / circle, both typed as the row's options;
  - the booklet box rules (d20gnvh966, s7ar926nq0, nekzisjf58, a3t77nuij7, e60md0yaqq).
- **Edges:** no ink in the outer 2 px of any new image (darkest margin pixel 254).
- **No printed booklet text left.** I opened all 28 new images. The only text left is the layout labels "Question Figure" / "Answer Figures", which batch 6 kept by decision, and the web's box labels (1)-(4) in elbiu2mali, which are part of the figure.
- **Picture options and their (1)-(4) labels are intact everywhere.**
- **Typed stem text matches what was removed:**
  - leq9o1xjse, elbiu2mali and xh6ytugw7a: word for word;
  - d20gnvh966: the grid description matches cell for cell;
  - oxdfekkcex: the codes match glyph for glyph.

## 3. Row changes against r36

I diffed every leaf field, leaving out the review log and the revisions.
- **All rows:** `rev` changed. `review.status` moved approved → draft, except piqm5jjrdk, which stays flagged.
- **Key, options, provenance and `fixedOrder`** are unchanged on every row.
- **Other changes, all as the author reports:**
  - xh6ytugw7a: level, toughness, alt, en explanation;
  - b33ltvbqa8 and oxdfekkcex: alt;
  - 718dvn059b: stem, explanation, hint, notes;
  - piqm5jjrdk: explanation, hint (en, mr), alt;
  - 786cn27t1v and e60md0yaqq: explanation (en, mr);
  - rtb5620njz: explanation (en, mr), alt;
  - mm8wysqs29: en explanation;
  - gb6t98c0h0: toughness, notes;
  - s7ar926nq0: notes;
  - the PUP/PSS-2025 intel rows: `content.mr.tr.rev`.
- No `resetProgress` is needed.

## 4. Per-item verdicts

I solved each item from the new figure and the typed stem before I looked at its key. The passage items were solved from their set stimuli: t15x166jga and gygiuocb4h, both approved.

| Id | My answer | Key | Level | Verdict | Notes |
|---|---|---|---|---|---|
| msse-en:leq9o1xjse | 1, 3 | 1, 3 | medium t1 | pass | Taken from the passage's treatment list. Cue in section 5. |
| msse-en:d20gnvh966 | 2 | 2 | medium t2 | pass | bkrc (rabbit, kangaroo, crocodile; the column reads tiger). |
| msse-en:b33ltvbqa8 | 2 | 2 | medium t1 | pass | The new alt has no rectangle cue. |
| msse-en:elbiu2mali | 3 | 3 | medium t1 | pass | From the passage. Cue in section 5. |
| msse-en:xh6ytugw7a | 2 | 2 | medium t2 | pass | See section 1. |
| msse-intel:nk7yu0zyvf | 3 | 3 | hard t4 | **fail (held)** | Read clockwise from the triangle, (1), (2) and (4) give △ □ ✱ ● ⇧ ☆ 卐 ○, and (3) gives △ ○ 卐 ☆ ⇧ ● ✱ □. That is the ring in reverse order, not "two signs have changed places". Explanation FIX. |
| msse-intel:l8yy7ljdc0 | 3 | 3 | medium-hard t3 | pass | (1), (2) and (4) are a quarter shaded; (3) is a sixth. |
| msse-intel:piqm5jjrdk | 4 | 4 | hard t5 | **fail (held)** | See section 1. |
| msse-intel:5eml1yr506 | 1 | 1 | medium-hard t3 | pass | Water image of 589. |
| msse-intel:786cn27t1v | 3 | 3 | hard t4 | pass | Bow notches checked at 3×: bottom in the question figure and in (1), top in (3) and (4). (4) keeps the ball's dark half at the bottom. The mr text omits the (4)/(2) clause (info). |
| msse-intel:7noxqittp7 | 4 | 4 | medium-hard t3 | pass | 135° clockwise. |
| msse-intel:3nlytsmsfi | 3 | 3 | hard t4 | pass | The layer shift undone gives circle, pentagon, triangle. |
| msse-intel:gb6t98c0h0 | 3 | 3 | medium t1 | pass | See section 1. |
| msse-intel:0czb2xaa4q | 4 | 4 | medium-hard t3 | pass | One closed concave shape. |
| msse-intel:imnun8qud1 | 1 | 1 | hard t4 | pass | The counts rule. Text unchanged since its earlier audit. |
| msse-intel:g0o6q57gk5 | 4 | 4 | medium-hard t3 | pass | Mirror image of 295. |
| msse-intel:s7ar926nq0 | 1 | 1 | medium t1 | pass | Cue in section 5. |
| msse-intel:strub25ozv | 4 | 4 | medium-hard t3 | pass | Water image, four cells. |
| msse-intel:mm8wysqs29 | 3 | 3 | medium-hard t3 | pass | Water image of 671. The sentence split is wording only. |
| msse-intel:nekzisjf58 | 1 | 1 | medium-hard t3 | pass | Half turn. |
| msse-intel:p4i81z69f4 | 3 | 3 | medium-hard t3 | pass | Counted at 2×: hearts 7→6, drops 6→5, circles 5→4, moons 3→2. |
| msse-intel:6s110wvu2e | 4 | 4 | medium-hard t3 | pass | Identical figure. |
| msse-intel:a3t77nuij7 | 4 | 4 | medium-hard t3 | **fail (held)** | (2) leaves out the crossing line in the small drop (checked at 3×). The explanation says the distractors "change the inner wavy shape or add a small mark", which is false for (2). Explanation FIX. |
| msse-intel:rtb5620njz | 2 | 2 | hard t4 | **fail (held)** | See section 1. |
| msse-intel:e60md0yaqq | 3 | 3 | hard t4 | **fail (held)** | See section 1. |
| msse-intel:x8lgc40upv | 1 or 3 | 1 | hard t4 | pass | `key_disputed`, and the dispute text agrees with the explanation. The author's decision not to add the bar counts is accepted: they single out (1) and (3) alike. |
| msse-intel:oxdfekkcex | 3 | 3 | medium-hard t3 | pass | TAN = ⊙△■. The new alt matches the image. |
| msse-intel:718dvn059b | 1, 2 | 1, 2 | medium-hard t3 | pass | See section 1. |

**Hints (hint-plus-options test).**
- No hint leaves only the key or settles a figure. All the keys are figure labels or decoded words, so a hint shares no deciding word with a key.
- **piqm5jjrdk:** the new hint is a method and is acceptable.
- **a3t77nuij7:** "Look closely at the small shape in the centre" points away from (2)'s difference, which is at the top. That is weak but not a giveaway. A wider hint is suggested with its FIX.

**Alts.**
- piqm5jjrdk (a giveaway) and e60md0yaqq (a wrong side count) are held. See section 1.
- The others either describe every option equally (5eml1yr506, g0o6q57gk5, s7ar926nq0, strub25ozv, mm8wysqs29, nekzisjf58, imnun8qud1, rtb5620njz, oxdfekkcex, 718dvn059b, xh6ytugw7a) or stay neutral.

## 5. No-solve cues

All options in this batch are printed past-paper options, so nothing is held on cues alone. That is the standing rule of the 2026-12-07, 12-08 and batch-6 audits. There is no generator, so there is no seed sweep and no `--check`.

| Rule | Fires | Points at key | Items |
|---|---|---|---|
| Key position (26 single-key items) | n/a | (1) 5, (2) 4, (3) 10, (4) 7 | (3) is 38%, 13 points above a guess, at n = 26. Under the 15-point threshold, and not significant. No position is never keyed. |
| Odd one out (picture options) | 1 | 1 | s7ar926nq0: (1) is the only reordered option. |
| Per-part consensus / medoid (identical-figure items) | 3 | 3 | gb6t98c0h0, 6s110wvu2e, a3t77nuij7. Each distractor changes one detail, so the key is always the medoid. This is built into the item type, and gb6t98c0h0 is already t1. |
| Longest text option | 1 of 4 text-option items | 1 | elbiu2mali ("take cover under a desk or table") |
| Shared-word pair / subset | 1 | 1 | leq9o1xjse: "diet changes" and "lifestyle changes" are the only pair sharing a word, and they are the key pair. |
| Per-letter consensus (d20gnvh966) | 1 | 0 | The consensus string "bbrc" is not an option, and the nearest options tie (kbrc, bkrc). |
| Bounds / stem-readable | 1 | 0 (rules out a distractor) | 718dvn059b: (4) contains ○, which is not in the stem's code. That is part of the task, not a cue. |
| Doubles, midpoints, absurd magnitudes, match-list | 0 | | No numeric or match-list options. |

- The firings are recorded for the owner, not held.
- **The solver missed the leq9o1xjse and elbiu2mali cues** (feedback to the solver).

## 6. Checks

- **`node tools/validate-content.js msse-intel --strict --sweep`:** 0 errors, 1 warning. The warning is the known msse-intel:pruaz9g6bl `pyq-accept`. Counts: 1224 items (1121 approved, 53 draft, 30 flagged, 20 retired).
- **`node tools/validate-content.js msse-en --strict --sweep`:** 0 errors, 0 warnings. Counts: 1179 items (1149 approved, 8 draft, 10 flagged, 12 retired).
- **`node tools/figure-crop-check.js`:** "697 figure files, 53 wider than 1500 px, 0 warning(s), 0 skipped".
- **Generator `--check`:** none, because there is no generator.
- **Copyright step:** only our own explanation, alt, hint and notes text changed. The 718dvn059b bracket repeats the booklet's own Q27 line, which is covered by owner policy 2026-11-21.

## 7. Feedback appended

Appended to `reports/content/feedback/msse-fix-crops-batch7.jsonl` (append only, lines 43-54):

| To | Id | Severity | Status | Content |
|---|---|---|---|---|
| author | piqm5jjrdk | major | open | Key resolved for (4). FIX: delete `key_disputed`/`key_dispute`, then unflag. |
| author | piqm5jjrdk | major | open | Alt giveaway. FIX: describe every figure in full. |
| author | rtb5620njz | major | open | Rule verified. FIX: delete `key_disputed`/`key_dispute`. |
| author | e60md0yaqq | minor | open | Explanation accepted. FIX: the alt should say five-sided. |
| author | nk7yu0zyvf | major | open | Explanation wrong (it is a reversed ring, not a swap). FIX given. |
| author | a3t77nuij7 | minor | open | Explanation wrong for (2). FIX given. |
| author | 786cn27t1v | info | open | mr text lacks the (4)/(2) clause. |
| author | batch levels | minor | closed | Level rulings agreed. |
| author | 718dvn059b | minor | closed | Typed code exact and acceptable. |
| solver | nk7yu0zyvf | major | open | Checklist: check the stored explanation against the figure. |
| solver | batch | minor | open | Checklist: check alt and explanation accuracy option by option. |
| solver | batch | minor | open | Checklist: run text-option cues (longest option, shared-word pair). |

## 8. Release

- **Promote:** the 23 ids above, as `reviewed`. The owner then approves.
- **Then:** run `node tools/build-content.js`.
- **The 5 held ids:** they return after the author's field fixes, through a change audit. piqm5jjrdk also needs its flag cleared on that path.
