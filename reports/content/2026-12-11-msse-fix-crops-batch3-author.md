# Whole-question figure crops, batch 3 (msse-intel PUP Class 5 Paper 2, 2023 and 2024, 13 items): cropped to the figure only

- **Author:** xp-content-author, 2026-12-11
- **Worktree / branch:** `.claude/worktrees/crops3`, `msse-fix-crops-batch3` (base d7921f4c = production d3246e3a + the triage report `2026-12-10-msse-fix-crops-batch3-author.md`)
- **Method:** batches 1 and 2 (`2026-12-10-msse-fix-crops-batch{1,2}-{author,review}.md`) and this batch's triage.
- **Scratch:** `%TEMP%\crops-b3\` (`bands.py`, `bands2.py`, `q49.py`, `zoom.py`, `side.py`, `arcs.py`, `crop.py`, `edit.py`, `diffrows.py`, `diffbase.py`; old images in `old\`, new crops in `out\`, enlargements `z31a`, `z31b`, `z31arcs`, `z38`). All Python ran with `-I`; every write used absolute worktree paths. The main checkout was not touched (its `content/` has no batch-3 string).

## Status

- **Done:** 13 crops installed; `review.js flag` (dry run, then real); row edits; validator; crop check; feedback rows.
- **NOT done: commit, push and worktree removal.** `git worktree add` worked, but every git call inside the worktree (`git -C <tree> ...` or `cd <tree> && git ...`) was refused in this session (don't-ask mode). A plain `git` would run in the main checkout, so I did not use it. **The operator needs to commit and push the worktree** (files below), then remove it.

## Result per item

Every crop has exactly 12 px of white around its ink (grey < 230) on all four sides. No ink in the outer 2 px, even at the fainter grey < 245 threshold. 0 px of ink sits outside the figure's own ink box: no number, stem, option text, border or rule is left. Inside the box, each new PNG is pixel-for-pixel equal to the old image, except the masked rows and any added white rows. All images are mode L.

| Item | Q | File (`content/msse-intel/`) | Image | Before | After | Box in old image (l, t, r, b) | Removed | Extra step | Row changes |
|---|---|---|---|---|---|---|---|---|---|
| cgqtc2qf2k | 2023 Q31 | `pup-pyq-2023.jsonl` l.7 | `img/pup-2023-p2-both-q31.png` | 1636×381 | 1242×370 | 231, 0, 1473, 370 | "31.", side border | none | **alt + explanation (en, mr)**, rev 1→2 |
| nqgohhjsku | 2023 Q58 | `pup-pyq-2023.jsonl` l.38 | `-q58.png` | 1636×364 | 1225×332 | 231, 3, 1456, 335 | "58.", next box's rule | none | rev 2→3 |
| he0n7atf3l | 2023 Q63 | `pup-pyq-2023.jsonl` l.43 | `-q63.png` | 1636×806 | 1224×718 | 230, 47, 1454, 765 | "63.", stem line, next box's rule | none (stem ends 18 px above the heading) | rev 2→3 |
| 1rwwgpqvxq | 2023 Q64 | `pup-pyq-2023.jsonl` l.44 | `-q64.png` | 1636×511 | 1235×394 | 232, 95, 1467, 489 | "64.", two-line stem, side border | none | rev 1→2 |
| z6dr8tm66e | 2023 Q73 | `pup-pyq-2023.jsonl` l.53 | `-q73.png` | 1636×410 | 1239×350 | 231, 59, 1470, 409 | "73.", stem line, side border | none (gap 28 px; the triage feared a mask) | rev 3→4 |
| 4tujldtlex | 2023 Q75 | `pup-pyq-2023.jsonl` l.55 | `-q75.png` | 1636×394 | 1240×351 | 231, −4, 1471, 347 | "75.", next box's rule | 4 white rows added on top | rev 3→4 |
| tw06el6jnw | 2024 Q37 | `pup-pyq-2024.jsonl` l.10 | `img/pup-2024-p2-both-q37.png` | 1558×331 | 1237×300 | 174, −1, 1411, 299 | "37.", next box's rule | 1 white row on top | rev 2→3; level kept |
| sqnl5hd6bl | 2024 Q38 | `pup-pyq-2024.jsonl` l.11 | `-q38.png` | 1558×338 | 1239×327 | 174, −1, 1413, 326 | "38.", side border | 1 white row on top | **explanation (en, mr)**, rev 1→2 |
| pzzvz76u3k | 2024 Q48 | `pup-pyq-2024.jsonl` l.20 | `-q48.png` | 1558×331 | 1058×245 | 176, 35, 1234, 280 | "48.", stem, side border, **printed option row "(1) 5 (2) 4 (3) 3 (4) 1"** | option row starts 15 px under the bases, so it is cut off below; **stem mask** at old rows 35–46 (1444 ink px), because the apexes start 2 px under the stem | rev 2→3 |
| y1gaht7r4n | 2024 Q52 | `pup-pyq-2024.jsonl` l.23 | `-q52.png` | 1558×320 | 1209×254 | 175, 35, 1384, 289 | "52.", stem, next box's rule | **stem mask** at old rows 35–46 (1521 ink px); the series row starts 2 px under the stem | rev 2→3 |
| r8xwad5th4 | 2024 Q71 | `pup-pyq-2024.jsonl` l.40 | `-q71.png` | 1558×567 | 818×530 | 174, −1, 992, 529 | "71.", next box's rule | 1 white row on top | rev 3→4 |
| znnlnrjvh9 | 2024 Q72 | `pup-pyq-2024.jsonl` l.41 | `-q72.png` | 1558×357 | 1216×331 | 175, −1, 1391, 330 | "72.", side border | 1 white row on top | rev 2→3; level kept |
| zoxvjhbz1q | 2024 en-Q49 | `pup-pyq-2024.jsonl` l.51 | `img/pup-2024-p2-en-q49.png` | 1558×224 | 742×127 | 174, 87, 916, 214 | "49.", two-line stem, printed options (1)–(4), side border | **stem mask** at old row 87 (18 px of the "pp" descender in "opposite"); the table's top rule is 11 px under the stem | **alt**, rev 1→2 |

**What is kept:**
- every "Question Figure(s):" / "Answer Figures:" heading;
- every printed (1)–(4) label;
- the picture options of Q64 and Q52 (labelled symbol and shape groups);
- the mirror hatching of Q73 and Q72, and the water line of Q75.

Q48's and en-Q49's options are text and stay on screen only.

**Stem masks:** each mask whitens only rows above the figure's first ink row. That row is the triangle apexes, the series row or the table's top rule, and none of it is touched. I checked visually that the apexes, the hexagon tops and the table rule are whole.

**Printed instructions:** none was lost. Each removed stem line is already, word for word, the start of `content.en.stem`, with the Marathi in `content.mr.stem`: Q63, Q64, Q73, Q48, Q52 and en-Q49. The group directions are in the stems too.

**File sizes:** 3–33 kB after, down from 12–49 kB.

## Row edits

On all 13 rows:
- rev +1;
- `content.mr.tr.rev` = rev on the 12 "both" rows (tr.status stays draft);
- one `revisions` entry (crop size, what was removed, any mask or added rows, outcome for alt, explanation and level);
- log tail: approved → flagged (examstdy-operator, via `review.js flag --root <tree>` after `--dry-run`) → draft (xp-content-author).

**Unchanged on all 13:** stem, options, key, hint and provenance. `_pyq-keys` was not touched. A field diff against the pre-edit rows confirms that only the fields listed in the table changed, that the old log and revisions are byte-identical prefixes, and that the keys are equal. The other 48 + 46 lines of the two files are untouched.

### msse-intel:cgqtc2qf2k (Q31): explanation (en, mr) and alt
- **Checked on** `z31a`/`z31b` (2×) and `z31arcs` (3×, the question figure and figures 1, 2 and 4 side by side), with stroke widths measured (`arcs.py`).
- **Finding:** the question figure and figure 2 both have:
  - thick arcs with square ends, bulging outward, with level bars pointing in;
  - four bars in the bulb (short, long, medium, short).
- **Figure 1** has three bars (short, long, short). Its arcs have rounded ends, and the left arc's bar slants. Stroke width is the same (8–14 px everywhere), so "thinner" would be wrong.
- **Figure 3**'s arcs bulge towards the centre. **Figure 4** has a white circle on top, and its arcs also have rounded ends.
- So the old "figure 1 changes the arcs" was not false, but it gave no place to look. The Marathi "आकृती 1 व 3 मध्ये कमानी बदलल्या" lumped 1 and 3 together.
- **New (en):** "Compare one part at a time. Figure 2 matches the question figure in every part: the head outline, the black dot on top of the cross-shaped piece, the two thick arcs with square ends that bulge outward with their short bars pointing in, and the four bars in the bulb (short, long, medium, short). Figure 1 has only three bars in the bulb (short, long, short), and its arcs have rounded ends; figure 3 has the arcs turned round, bulging towards the centre; figure 4 has a white circle on top instead of the black dot."
- **Marathi:** rewritten to say the same.
- **Alt:** now describes the headings, the question figure and each answer figure (top mark; arcs; bars in the bulb). It gives no solving step and names no key. This is the batch 4/10/11 per-figure style.

### msse-intel:sqnl5hd6bl (Q38): explanation (en, mr)
- **Old:** "Compare the bird's crest, the pattern on its neck and the marks at the base. Only option 4 matches the question figure exactly."
- **Why it changed:** the old text named the crest but left out the eye, which is the first difference to find in (2). (Corrected in round 2: this line first said "the crest decides nothing", which is wrong; (2)'s crest curls also bend away from each other.) This is the 08cpmyb19f lesson: when the deciding detail is small, the explanation says where to look.
- **New (en):** "Compare one small part at a time. Figure (4) matches the question figure in every detail. Figure (1) has only one black dot on the neck band instead of two; figure (2) has a white eye instead of a black one; figure (3) has a white half-circle at the base instead of a black one." Checked at 3× (`z38`).
- **Marathi:** the same content.
- **Alt:** unchanged in round 1. It was true, but it did not let a screen-reader user solve the item; rewritten in round 2.

### msse-intel:zoxvjhbz1q (en Q49): alt
The "Options: (1) ...; (4) ..." sentence is dropped, so the alt is now "Code table: A triangle, B square, C circle with a cross, D plus, E black dot, F double bar, G backslash." The stem already carries the table as text.

### Not changed, re-checked on the crops
- **nqgohhjsku (Q58):** the alt's part counts are as drawn (4/8, 3/8, 4/8, 5/8). `key_disputed` stays.
- **he0n7atf3l (Q63):** alt and explanation true (the batch-11 text).
- **1rwwgpqvxq (Q64):** the 20-symbol row and the four groups are as in the alt. The alt's "Options:" sentence describes the picture options, which stay in the crop, so it stays true.
- **z6dr8tm66e (Q73):** alt and explanation true.
- **4tujldtlex (Q75):** alt and explanation true.
- **tw06el6jnw (Q37):** alt and explanation true.
- **pzzvz76u3k (Q48):** the alt is true for a triangles-only crop. The explanation is true. The rule was re-checked by script: (corner sum − 9)² gives 36, 100 and 25, and 49 only for ? = 5 (digits 0–9).
- **y1gaht7r4n (Q52):** the groups and options are as in the alt. The alt's "Options:" sentence describes picture options kept in the crop.
- **r8xwad5th4 (Q71):** every figure's open side, arrow and dot is as in the alt. The explanation is true.
- **znnlnrjvh9 (Q72):** the alt and explanation are true, including (2)'s small arched mark near the bottom.

**Hints:** none changed. All are method-only, and none shares a word with its key (the keys are "Figure (n)", the number 5 or a symbol string).

## Levels (Q37, Q72): kept at medium / 2, not MSCE-easy

- **tw06el6jnw (Q37):** each distractor fails on a single small detail:
  - (1): the hook direction plus the thick upright line and the missing oval;
  - (3): the half-white corner dot;
  - (4): a tiny white ring in place of the dot.
  - These have to be found by scanning; nothing removes an option at a glance. That is exam-medium work, not easy.
- **znnlnrjvh9 (Q72):** (1) and (4) fall at a glance, because the hook is at the bottom. But (2) differs from the key only by a small extra mark, a real trap.
  - The alt-batch-5 review set it at medium / 2 (vc4u07rjyz shape).
- **Precedent:** none of the PUP 2023/2024/2025 rows marked MSCE-easy is a figure match or mirror item. They are all word analogies, emotional-social items and similar.
- **Effect:** no level field changed on any of the 13. The reviewer may rule otherwise.

## Key re-solves (blind, from stem, options and the new crop)

All 13 agree with `key.correct` and the official key in the provenance:
- Q31: 2
- Q58: 4 (official; disputed)
- Q63: 1
- Q64: 4
- Q73: 2
- Q75: 1
- Q37: 2
- Q38: 4
- Q48: 5
- Q52: 1
- Q71: 3
- Q72: 3
- en-Q49: □ ∆ +

## Checks

1. `python -I crop.py` asserts on every crop: margins (12, 12, 12, 12), foreign ink 0, edge ink 0, pixel equality outside the masked and added rows. After install it read each PNG back from the worktree and asserted it equals the array that was written.
2. `node <tree>/tools/validate-content.js --all`: 0 errors and 1 warning, the known `pyq-accept` on msse-intel:pruaz9g6bl. msse-intel shows 1224 items: 1161 approved, **13 draft**, 30 flagged, 20 retired.
3. `node <tree>/tools/validate-content.js msse-intel --strict --sweep --base d7921f4c`: 0 errors, and the same 1 known warning.
4. `node <tree>/tools/figure-crop-check.js`: 697 figure files, 84 wider than 1500 px (was 97), **30 warnings (was 43)**. None is on `pup-2023-p2` or `pup-2024-p2`.
5. `edit.py` guards:
   - each row was flagged and its `fig.src` matched;
   - each replaced alt and explanation equalled the expected old text (en and mr);
   - rows are written back compact (`ensure_ascii=False`, `,`/`:` separators) with a parse round-trip check;
   - untouched lines are copied verbatim.
   - One untouched line (msse-intel:yixtb5vu3j) does not round-trip through Python's serializer, which is why lines are copied rather than re-serialised.

## For the blind solver and reviewer

- **Q31:** figure 1's three bars are clear at native size in the tap-to-enlarge view. At the inline phone width (1242 px wide figure) they are small, so solve on the enlarged view.
- **Q38:** figure 1's single neck dot and figure 2's white eye are small. Use the enlarged view.
- **Q37:** the white ring in (4) is very small. The explanation names it.
- **Q48:** check that the four triangles no longer read as options. There are no labels in the image now.
- **Marathi:** the rewritten `content.mr.explanation` on cgqtc2qf2k and sqnl5hd6bl needs the human proofread. It is queued as feedback row `batch:msse-fix-crops-batch3:proofread` (open, to the operator).
- **Release step:** content-dist is not rebuilt. `node tools/build-content.js` must run in the release step, because the images ship under hashed names.

## Feedback

In `reports/content/feedback/msse-fix-crops-batch3.jsonl` (append-only):
- Rows 1–4 (the triage) are answered by appended rows 5–8, all `fixed`: the batch row; zoxvjhbz1q alt; cgqtc2qf2k explanation and alt; pzzvz76u3k option row.
- Row 9 is the Marathi proofread queue (open).
- Nothing was disputed.
- No other open feedback row addressed to the author or generator concerns these 13 items (per the triage's grep).

## Changed files (uncommitted, in `.claude/worktrees/crops3`)

- `content/msse-intel/img/pup-2023-p2-both-q31.png`, `-q58`, `-q63`, `-q64`, `-q73`, `-q75` (.png)
- `content/msse-intel/img/pup-2024-p2-both-q37.png`, `-q38`, `-q48`, `-q52`, `-q71`, `-q72` (.png), `content/msse-intel/img/pup-2024-p2-en-q49.png`
- `content/msse-intel/pup-pyq-2023.jsonl` (lines 7, 38, 43, 44, 53, 55)
- `content/msse-intel/pup-pyq-2024.jsonl` (lines 10, 11, 20, 23, 40, 41, 51)
- `reports/content/feedback/msse-fix-crops-batch3.jsonl` (5 rows appended)
- `reports/content/2026-12-11-msse-fix-crops-batch3-author.md` (this file)

## Round 2 (after the blind solve)

- **Author:** xp-content-author, 2026-12-11, detached worktree at origin/msse-fix-crops-batch3 (7dfc11ae).
- **Inputs:** `2026-12-11-msse-fix-crops-batch3-solve.md` (12 AGREE, 1 AMBIGUOUS already `key_disputed`, 0 DISAGREE) and its four open author rows in the feedback file.
- **Scratch:** `%TEMP%\crops-b3-r2\` (`zoom.py`, `zoom2.py` for 2x and 5x crest views of Q38; `edit.js`; `fielddiff.js`; `fb.js`).
- **Rev:** not bumped on any row. Each row's existing crop-batch-3 `revisions` entry gets a "Round 2 (solver, ...)" sentence. Keys, stems, options, hints, provenance, `key_disputed` and `_pyq-keys` are unchanged. A field diff against 7dfc11ae shows only the fields listed below changed.

| Item | Fields changed | Change |
|---|---|---|
| sqnl5hd6bl (2024 Q38) | `fig.alt`, en + mr explanation, revision note | **Alt** is now per figure, in one fixed order (crest, eye, neck band, base). Each figure is described in full, so none stands out and the answer is not named: question figure with two crest curls both bent left, black eye, two black dots on the neck band, wavy double line, black half-circle at the base; then (1) one dot; (2) curls bent away from each other and a white eye; (3) white half-circle; (4) everything as in the question figure. **Explanation (en, mr):** figure (2) now also says its crest curls bend away from each other instead of both to the left. I checked this at 5x: the question figure and (1), (3) and (4) all have both curls bent left. **Correction:** round 1's "the crest decides nothing" was wrong. It is fixed above and in the row's revision note. (2)'s eye already rules (2) out, so the crest is a second difference, not the deciding one. |
| zoxvjhbz1q (2024 en-Q49) | `packs.msse-4.level`, `difficulty.label`, `difficulty.toughness`, `notes`, revision note | **medium-hard / 3 → medium / 1**, with the standard MSCE-easy note. **Ruling: agree with the solver.** The item takes one everyday opposite (good/bad), then three table lookups. The one near miss (⊗ ∆ +, the sign for C in B's place) falls on a single correct lookup of B, and no option reverses the order. Under the owner's no-easy rule it goes at the lowest served level, like mqac5o6o9d and 0xjojkdtcy in the same paper. `practice.pyq.floor` keeps it out of practice. The Marathi-medium Q49 (d187r4ez94) is a different question and is not re-rated. |
| nqgohhjsku (2023 Q58) | en + mr explanation, revision note | Both explanations now say that two rules give the key: (a) more shaded than white; (b) shaded parts = number of sides (rectangle 4, triangle 3, square 4, but the octagon has 5, not 8). The closing sentence on the fraction reading ("two defensible answers") stays. `key_disputed` and `key_dispute` are unchanged; the reviewer decides. |
| y1gaht7r4n (2024 Q52) | `packs.msse-4.level`, `difficulty.label`, `difficulty.toughness`, revision note | **medium-hard / 3 → medium / 2.** **Ruling: agree with the solver.** One shape stays fixed and the other three cycle in three steps, so the missing group repeats group 1. (3) and (4) fall at a glance on the hexagon's place, and (2) falls on the order of the last two shapes. It is not toughness 1, because the cycle still has to be found and followed over three groups. That is exam-medium work, at the level of the bank's other medium / 2 items. |

**Marathi:** the changed `content.mr.explanation` text on sqnl5hd6bl (round 2 clause) and nqgohhjsku (sides rule) needs the human proofread. `tr.status` stays draft. Both are queued by a new open row to the operator that extends row 9's queue (cgqtc2qf2k's round 1 text is still in it). The alt has no Marathi field.

**Checks**
- `node tools/validate-content.js msse-intel --strict --sweep --base d7921f4c`: 0 errors, 1 warning (the known `pyq-accept` on pruaz9g6bl). 1224 items: 1161 approved, 13 draft, 30 flagged, 20 retired.
- `fielddiff.js`: the 4 rows above are the only lines changed in the two files, and each changed only its listed fields.
- `edit.js` guards: each row was draft; each old text matched exactly before replacement; key and rev were unchanged; the last revision entry was the batch-3 entry at the current rev; JSON round-trip passed.

**Feedback:** 4 closure rows appended (sqnl5hd6bl, zoxvjhbz1q, nqgohhjsku, y1gaht7r4n, all `fixed`, `fixedIn` "msse-fix-crops-batch3 (author round 2)"), plus 1 open proofread row to the operator. Nothing was disputed.

**For the reviewer:** (1) Rule on nqgohhjsku's `key_disputed` now that two rules converge on (4). The fraction reading still leaves (2) and (4) both odd. (2) The sqnl5hd6bl alt lets a screen-reader user find the identical figure. That is the accepted house style for match items (as on cgqtc2qf2k and tw06el6jnw).
