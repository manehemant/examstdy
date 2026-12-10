# msse-fix-crops-batch2: quality review

- **Reviewer:** xp-quality-reviewer, 2026-12-10
- **Tree:** `.claude/worktrees/crops-b2`, branch `msse-fix-crops-batch2` @ 455b63d8 (base 736adbd6)
- **Scorecards:** `2026-12-10-msse-fix-crops-batch2-review.scorecards.jsonl`
- **Method:** I worked by reading, because Bash was refused in this session. That meant no `git diff --stat` and no validator run of my own.
  - I opened every new crop at its natural size. I compared each one with the previous crop, the hashed copy in the tree's `content-dist/msse-intel/img/` (not rebuilt).
  - I used the author's nearest-neighbour enlargements (`%TEMP%\crops-b2\z48q`, `z48a`, `z50`, `z51a-c`, `z71a/c/d`) to check fine detail. Each one matched the native crop where both could be seen.
  - I solved all 14 keys from the stem, options and figure before comparing them with `key.correct` and `content/_pyq-keys/msce-pss-2026-p2.json`.
  - I read all 14 rows in full.

## Result: PASS

- **May be promoted now (14 of 14):** msse-intel:0xdewj438c, aktapadxdm, dlz59ja4ee, hkfefjv7ln, jh0df7abli, kifa19ltkr, nr1lbxpcrc, ofwfhf5aj1, rkze7t8u3t, tpnww86exi, ux4uvtq53q, vj69ssbq7b, w0bik3bvgf, whqzf97eac.
- **Condition (as in batch 1):** the git-level proof that `_pyq-keys`, the hints and the other 44 rows are untouched is the operator's run of `validate-content.js msse-intel --strict --sweep --base 736adbd6` at 455b63d8 (0 errors, plus the known pruaz9g6bl warning). By reading I confirmed the following:
  - the `_pyq-keys` rows for all 14 questions agree with the stored keys;
  - the batch string appears only on the 14 rows of `pss-pyq-2026.jsonl`;
  - the main checkout's `content/` has no trace of the batch.
- **Spot-check sample for the owner:** 2% of 14, rounded up, is 1. Seed 20261210 mod 14 = 4. Index 4 of the sorted passed ids is **msse-intel:jh0df7abli** (Q47, complete-the-figure; its explanation was rewritten in en and mr).
- **Error rates (14 items, 95% Wilson):**
  - Key errors: 0 of 14 (0–21.5%).
  - Crop errors (lost ink, label or heading, or foreign ink left): 0 of 14 (0–21.5%).
  - Items held at review: 0 of 14 (0–21.5%).
  - Items that needed a level change after the author's round 1: 2 of 14 = 14.3% (4.0–39.9%).
- **Release step:** run `node tools/build-content.js` after promotion. The images ship under hashed names.

## Crops (old against new, both opened)

| Q | New crop holds | Removed, checked gone | Notes |
|---|---|---|---|
| 30 | quadrilateral diagram only | "30.", stem, options 8/6/7/4, next box rule | text options are on screen |
| 31 | number square only | "31.", stem, options, right border | as above |
| 38 | both headings, question oval, mirror, (1)–(4) | "38.", next box rule | added white top row; heading cap tops whole |
| 39 | both headings, question box, mirror, (1)–(4) | "39.", right border | added top row; no loss |
| 42 | two-ring wheel only | "42.", stem, options, rule | text options on screen |
| 44 | four Venn diagrams with (1)–(4) | "44.", stem, left border | added bottom row; lowest ellipse of (4) whole |
| 47 | headings, question square, (1)–(4) | "47.", stem, rule | |
| 48 | headings, question figure, (1)–(4) | "48.", stem, right border | |
| 49 | headings, folded square, (1)–(4) | "49.", stem, top-right border | |
| 50 | both headings, three stages with commas, (1)–(4) | "50.", two-line stem, rule | |
| 51 | headings, question figure, (1)–(4) | "51.", stem, left border | whitened strip: heading ascenders and the circles' tops whole (compared with the old crop) |
| 66 | headings, three circles, commas, "?", (1)–(4) | "66.", left border | |
| 71 | headings, three figures, ":" "::" ":", "?", (1)–(4) | "71.", right border | |
| 75 | 20-shape row with three "?", four labelled sets | "75.", rule | |

- No crop has a question number, stem text, booklet border or rule left in it.
- Every printed heading and every (1)–(4) label is present.
- Q30, Q31 and Q42 are diagram-only, which is correct because their options are text on screen.
- No removed printed instruction is missing from a stem. Q48's "(Choose 2 correct options)" and the group instructions are in `content.en.stem` and `content.mr.stem`.

## Keys (re-solved before looking)

All 14 agree with `key.correct` and with `_pyq-keys` (30:3, 31:1, 38:4, 39:1, 42:4, 44:4, 47:4, 48:2&4, 49:3, 50:1, 51:4, 66:3, 71:2, 75:2). `fixedOrder` is true on all 14, so the stored order is the printed order.

- **Q30:** I enumerated every 4-cycle on the 8 points and 12 segments and checked convexity from pixel coordinates. That gives 7 convex quadrilaterals plus 3 concave ones (TLOR, TLOS, ORBP). Both counts match the explanation, and 10 is not an option.
- **Q42:** the straight inner cells are half the sum of their outer pair, (16 + ?) / 2 = 23. The slanting cells are the difference, ? − 18 = 12. Both give 30.
- **Q48 (mcq-multi, exact set {2, 4}):**
  - Figure 4 is the hexagon's left corner and top edge, the circle arc crossing that edge 50 px (3×) from its left end as in the question figure, and the S-curve above.
  - Figure 1 runs the S-curve into the right end of the hexagon's bottom-edge trace.
  - Figure 3's top edge crosses the S-curve.
- **Q71:** checked letter by letter. N is unchanged, so the bottom row is turned half round, not flipped. Applying the same change to L J / b d gives Γ, a flipped J, p on the right and q at the bottom, which is figure 2.

## Explanations and alts against the pictures

- **Q38 (rewritten):** true. In (2) the bent mark is ┐, still pointing left, while (4) has ┌. (1) has the closed four-sided shape and (3) is upside down.
- **Q47 (rewritten):** true on all four parts. (1) has a black square, (2) has its triangle at the bottom left, and (3) has a steep top-to-bottom line.
- **Q48 (rewritten twice):** true. On the 3× view the S-curve's lowest point is about (355, 350) and the hexagon's top-right corner is about (295, 365).
  - That puts the curve about 60 px (3×), or about 20 native px, to the right of the corner and just above the level of the top edge. Its nearest approach is about 18 native px.
  - So "does not meet the hexagon … clear gap … easiest to see enlarged" is accurate.
  - "The circle" is right: there is one circle, and the upper arc belongs to the blade shape.
- **Q49 (rewritten):** true, including figure 2's diamond and figure 4's four circles.
- **Q50 (rewritten):** true. (1)'s star is symmetric about both fold lines, with its points at the wedge's slant of about 34°. (2)'s star is rotated, (3) has a diamond, and (4) has its ovals top and bottom.
  - Minor, not blocking: "opening the half fold then mirrors everything across the level line" should leave out the dot. The next clause does say the dot stays single.
  - The alt's "dot near the top" is top left.
  - Both are routed to the author as a next-touch fix.
- **Q51 (rewritten):** true at native size. (1) has an extra line from the V into the crescent. (2) has no left tick and a rounded inner bottom. (3)'s crescent is turned, with its taller tip on the right.
- **Q71 (round 2):** the N/И sentence is true and is exactly the detail the blind solver missed.
- **Alts changed:**
  - Q31: the level line is drawn as stated.
  - Q42: all eight inner sectors straddle an outer boundary as stated, and no rule is given.
  - Q44: (2) is a circle inside a bigger circle plus a separate circle.
  - Q47: the oval is upright.
  - All four are true and leak-free. None counts, classifies or names an answer.
- **Unchanged alts and explanations** (Q30, Q39, Q66, Q75 and the rest): re-read against the new crops, still true.
- **Marathi:** the rewritten `content.mr.explanation` texts match the English point for point on Q38, Q47, Q48, Q49, Q50, Q51 and Q71 (read, not proofread). Feedback rows 16 and 31, the proofread queue for the operator, stay open. `tr.status` is draft on all 14.

## Hints (hint-plus-options)

- All 14 hints are unchanged and method-only.
- None shares a word with its key. Every key is "Figure (n)", "Set (n)" or a number, and no hint contains a digit or "Figure"/"Set".
- None settles the key with the options:
  - Q44's "Can one person be all three?" leaves (1) and (4).
  - Q38's side-mirror hint removes only (3).
  - Q47's "copy the top-right square and turn it over" still needs the figure.

## Level rulings

- **hkfefjv7ln (Q44): medium-hard / 3 → MSCE-easy medium / 1, upheld.**
  - The three professions have no subset or exclusion relation to work out. Every distractor needs a plainly false nesting or separation, so the item is decided in one step.
  - That is "plays easy", and the house mechanism for it is medium / 1. `packs/msse-7/pack.json` has `pyq.floor: true` ("questions rated easy, or that play easy (toughness 1), stay out of topic, daily and past-paper practice"), so the item stays only in the printed full paper.
  - `packs.msse-7.level` and `difficulty` are medium / 1. The notes end with the bank's MSCE-easy sentence word for word, matching the PUP 2024/2025/2026 rows.
- **rkze7t8u3t (Q49): hard / 4 → medium-hard / 3, upheld.**
  - It has the same structure as the 2023 sibling c55s8dhgu5, ruled medium-hard / 3 in batch 1: a quarter fold, shape match removes two options, and square against diamond needs one fold thought.
  - It is not medium, because you still have to unfold three cuts and get the centre square's orientation.
  - Correction to the evidence quoted by the solver and the author: the key is not the majority on every feature.
    - On the triangles it is a 2–2 split: top/bottom in (2) and (3), sides in (1) and (4).
    - On the circles it is 3–1 and on the centre 3–1.
    - The key is the unique medoid, with feature distances (3) 4, (1) 5, (2) 6, (4) 7.
  - This does not change the ruling. It is routed to the solver as a checklist note.
- **Other levels (unchanged):**
  - Nothing is labelled easy, and all 14 are within the msse-7 band.
  - Q39 medium / 2 stands on the batch-7 review ruling: order, letter facing and corner all change, with one trap.
  - Q31 hard / 4: the solver called it borderline but did not call it a mismatch. Finding the corner-against-inner rule with no cue in the figure is the work, so it stands.

## Records

| id | Q | rev | tr.rev | revisions entries added | log tail | key |
|---|---|---|---|---|---|---|
| w0bik3bvgf | 30 | 1→2 | 2 | 1 | approved→flagged→draft | [2] |
| 0xdewj438c | 31 | 1→2 | 2 | 1 (round 2 folded in) | same | [0] |
| ofwfhf5aj1 | 38 | 1→2 | 2 | 1 | same | [3] |
| vj69ssbq7b | 39 | 2→3 | 3 | 1 | same | [0] |
| ux4uvtq53q | 42 | 1→2 | 2 | 1 (round 2 folded in) | same | [3] |
| hkfefjv7ln | 44 | 1→2 | 2 | 1 (round 2 folded in) | same | [3] |
| jh0df7abli | 47 | 1→2 | 2 | 1 | same | [3] |
| nr1lbxpcrc | 48 | 1→2 | 2 | 1 (round 2 folded in) | same | [1,3] |
| rkze7t8u3t | 49 | 1→2 | 2 | 1 (round 2 folded in) | same | [2] |
| dlz59ja4ee | 50 | 1→2 | 2 | 1 | same | [0] |
| kifa19ltkr | 51 | 1→2 | 2 | 1 | same | [3] |
| aktapadxdm | 66 | 1→2 | 2 | 1 | same | [2] |
| whqzf97eac | 71 | 1→2 | 2 | 1 (round 2 folded in) | same | [1] |
| tpnww86exi | 75 | 2→3 | 3 | 1 | same | [1] |

- Status is draft on all 14.
- The flag is by examstdy-operator and the draft by xp-content-author, both 2026-12-10 and both citing the author report.
- No new entry sets `resetProgress`. tpnww86exi's rev-2 entry of 2026-12-07 had already set it.
- No key, option or stem text changed. `fig.src` names are unchanged, and each file is used by one row only.

## No-solve cues (printed MSCE items: no generator, so no seed sweep or `--check`)

As in the precedent, cues on MSCE's printed options are recorded for information and are not faults.

| Rule | Applies to | Hits on the key | Note |
|---|---|---|---|
| Key position (13 single-key items) | 13 | idx0 3, idx1 2, idx2 3, idx3 5 | idx3 is 38%, 13 points above a guess: under 15, with small n and printed order |
| Sorted rank (numeric: Q30, Q31, Q42) | 3 | rank 3, 2, 2 of 4 | never the extreme |
| Midpoint / even spacing | 3 | Q30 (7 = midpoint of 6 and 8) | 1 of 3 |
| Unique closest pair holds the key | 3 | Q31 (16/19), Q42 (28/30) | 2 of 3; n=3, printed |
| Doubles, factor pairs, lone round number | 3 | 0 | |
| Bounds / absurd magnitude | 3 | 46 and 47 are far off but not impossible | |
| Majority on every feature | 8 figure items | Q38, Q39, Q47, Q50, Q51 | Q49 2–2 on triangles (unique medoid), Q66 plurality, Q71 tie (near-twins 1/2), Q75 no |
| Near-twin pair holds the key | 8 | Q38, Q47, Q49, Q50, Q71 | usual for MSCE one-feature-off distractors |
| Longest option, stem-readable option, statement or match-list rules | 0 | — | options are labels |
| Alt or hint leaks the key | 14 | 0 | |

## Validator

I did not run it, because Bash was refused. The operator ran `node tools/validate-content.js msse-intel --strict --sweep --base 736adbd6` at 455b63d8: 0 errors, plus the known `pyq-accept` warning on pruaz9g6bl. There is no generator in this batch, so no `--check` applies.

## Feedback (rows for `reports/content/feedback/msse-fix-crops-batch2.jsonl`)

The rows below are to be appended after row 31; they are listed in the reviewer's returned text. This session has whole-file Write only and no append. Rather than rewrite 31 existing rows by hand, which could corrupt an append-only file, I left the file untouched for the operator to append.

- Rows 25–30 (author round 2): accepted and closed.
- dlz59ja4ee: minor wording, open, next touch.
- rkze7t8u3t consensus counts: to the solver.
- Batch 1 row 33: confirmed applied.
- A batch row to the operator.
- Rows 16 and 31 (Marathi proofread) stay open.
