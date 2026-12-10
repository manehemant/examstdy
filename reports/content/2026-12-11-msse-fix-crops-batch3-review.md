# msse-fix-crops-batch3: quality review

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Tree:** detached worktree at origin/msse-fix-crops-batch3 = 36d8516e (base d7921f4c = production d3246e3a + the triage report)
- **Scorecards:** `2026-12-11-msse-fix-crops-batch3-review.scorecards.jsonl`
- **Inputs read:** the author report (rounds 1 and 2), the solve report, the feedback file (rows 1-18), the batch 2 review, `content/SCHEMA.md`, `content/PYQ.md`, `content/PIPELINE.md`, `packs/msse-4/pack.json`.
- **Method:**
  - A field diff of all 13 rows against d7921f4c (script). Only rev, `content.mr.tr.rev`, `review`, `revisions`, and the fields the author lists changed (alt on cgqtc2qf2k, sqnl5hd6bl and zoxvjhbz1q; en and mr explanations on cgqtc2qf2k, sqnl5hd6bl and nqgohhjsku; level, difficulty and notes on zoxvjhbz1q and y1gaht7r4n). There were no key, option, stem, hint or provenance changes.
  - Every crop opened at native size, at a 390 px phone width, and old against new. Nearest-neighbour enlargements (2x to 6x) of the masked edges (Q48, Q52, en-Q49) and the deciding details (Q31 arcs and bars, Q38 crest, eye and neck dots, Q64 symbol row).
  - A pixel script found each new crop inside its old image. It reports the rows that differ, the ink whitened, and the old ink left just outside the window.
  - I solved all 13 keys from the stem, options and crop, then compared them with `key.correct` and `content/_pyq-keys/msce-pup-2023-p2.json`, `msce-pup-2024-p2.json` and `msce-pup-2024-p2-english-medium.json`. I checked Q48's rule by arithmetic.

## Result: PASS

- **May be promoted now (13 of 13):**
  - msse-intel:1rwwgpqvxq
  - msse-intel:4tujldtlex
  - msse-intel:cgqtc2qf2k
  - msse-intel:he0n7atf3l
  - msse-intel:nqgohhjsku (with `key_disputed` kept; see the ruling below)
  - msse-intel:pzzvz76u3k
  - msse-intel:r8xwad5th4
  - msse-intel:sqnl5hd6bl
  - msse-intel:tw06el6jnw
  - msse-intel:y1gaht7r4n
  - msse-intel:z6dr8tm66e
  - msse-intel:znnlnrjvh9
  - msse-intel:zoxvjhbz1q
- **Held:** none.
- **Spot-check sample for the owner:** 2% of 13, rounded up, is 1. Seed 20261211 mod 13 = 9. Index 9 of the sorted passed ids is **msse-intel:y1gaht7r4n** (2024 Q52). It has a stem mask and a level change.
- **Error rates (13 items, 95% Wilson):**
  - Key errors: 0 of 13 (0-22.8%).
  - Crop errors (lost ink, label or heading, or foreign ink left): 0 of 13 (0-22.8%).
  - Items held at review: 0 of 13 (0-22.8%).
  - Items the solver sent back after author round 1: 4 of 13 = 30.8% (12.7-57.6%).
    - Level changes: 2 of 13 = 15.4% (4.3-42.2%).
    - The other two: an incomplete alt and an explanation addition.
- **Release step:** run `node tools/build-content.js` after promotion. The images ship under hashed names.
- **Still open (not blocking):** feedback rows 9 and 18, the Marathi proofread of the rewritten `content.mr.explanation` on cgqtc2qf2k, sqnl5hd6bl and nqgohhjsku. `tr.status` stays draft.

## Crops, as a student sees them

All 13 crops are mode L with 12 px of white on every side and no ink in the outer 2 px. `figure-crop-check.js` reports 30 warnings, none on `pup-2023-p2` or `pup-2024-p2`. Each file is used by exactly one row.

| Q | Pixel check against old | What a student sees | Removed, checked gone |
|---|---|---|---|
| 2023 Q31 | equal, 0 px whitened | both headings, question head, (1)-(4) | "31.", side border |
| 2023 Q58 | equal | four shaded shapes with (1)-(4) | "58.", next box's rule |
| 2023 Q63 | equal | both headings, three figures, "?", (1)-(4) | "63.", stem line, rule |
| 2023 Q64 | equal | 20-symbol row, picture options (1)-(4) | "64.", two-line stem, border |
| 2023 Q73 | equal | headings, question box, mirror hatching, (1)-(4) | "73.", stem, border |
| 2023 Q75 | equal (4 white rows added on top) | headings, question box, water line, (1)-(4) | "75.", rule |
| 2024 Q37 | equal (1 row added) | headings, hexagons, (1)-(4) | "37.", rule |
| 2024 Q38 | equal (1 row added) | headings, birds, (1)-(4) | "38.", border |
| 2024 Q48 | rows 0-11 whitened (1444 px, all stem) | four numbered triangles, nothing under them | "48.", stem, border, **option row** |
| 2024 Q52 | rows 0-9 whitened (1521 px, all stem) | series row, picture options (1)-(4) | "52.", stem, rule |
| 2024 Q71 | equal (1 row added) | headings, three figures, "?", (1)-(4) | "71.", rule |
| 2024 Q72 | equal (1 row added) | headings, strip, mirror hatching, (1)-(4) | "72.", border |
| 2024 en-Q49 | row 0 whitened (18 px descender) | the A-G code table | "49.", two-line stem, printed options, border |

The three points the brief asked about:
- **Q48 option row.** The row "(1) 5 (2) 4 (3) 3 (4) 1" lies wholly outside the window: 332 ink px sit in the 8 px band below it. The crop ends 12 px under the bases. No label is left under any triangle, so the triangles no longer read as options.
- **Stem whitening on Q48, Q52 and en-Q49.** The whitened rows hold only stem ink.
  - On the old Q48 image at 6x there is a clear white gap between the stem's baseline and the first apex. All four apexes are pointed at 2x on the new crop.
  - On Q52 the hexagon top edges, the triangle apexes, the heart tips and the "?" are whole. No descender fragment of "given" or "replace" is left.
  - On en-Q49 the table's top rule is a full, even line.
- **Duplicated printed text.** None. Every removed instruction is the start of `content.en.stem` and `content.mr.stem` (or is a heading that is kept).
- **Phone width (390 px, the worst case at DPR 1).** Every crop is narrower than before (818-1242 px against 1558-1636 px), so each figure renders larger than it did.
  - The smallest deciding details still need the tap-to-enlarge view, as the explanations say: Q31's bulb bars, Q37's white ring and Q38's neck dot.
  - At native size all of them are clear.

## Keys (re-solved before comparing)

All 13 agree with `key.correct`, with `_pyq-keys` (2023: 31:2, 58:4, 63:1, 64:4, 73:2, 75:1; 2024: 37:2, 38:4, 48:1, 52:1, 71:3, 72:3; English-medium 49:1), and with the provenance key notes. `fixedOrder` is true on all 13.

- **Q48:** the centre is (corner sum − 9)². The three given triangles: 15 → 36, 19 → 100, 14 → 25. For 49 the corners must sum to 16, so 9 + ? + 2 = 16 and ? = 5. No other option (4, 3, 1) gives a square of 7.
- **Q64:** I checked the symbols at 2x. Every balloon has stalks at the top and the bottom, so only the order matters. The cycle is star, cloud, slashed box, leaf, balloon, giving leaf, star, box, balloon, which is (4) and only (4).
- **Q63:** the handle turns L, U, R, so next D. The cross-bar goes bottom, left, top, so next right. The cloud goes LL, LR, UR, so next UL. The dot goes LR, UL, LR, so next UL. Only (1) has all four; (4) has the cloud UR.
- **en-Q49:** BAD = □ ∆ +. No other word spelt from A-G is an opposite of "good".

### Ruling on nqgohhjsku (2023 Q58): `key_disputed` stays

- The counts on the crop are 4/8, 3/8, 4/8, 5/8, as the alt says.
- The author's round 2 shows two rules that give (4):
  - "more shaded than white";
  - "shaded parts = number of sides" (4, 3, 4, then 5 against 8).
- Converging rules do not settle an odd-one-out item if an equally simple rule singles out a different option. Here one does: "less than half shaded" picks (2) (3/8) by exactly the logic by which "more than half shaded" picks (4).
- The plain "half shaded or not" reading leaves (2) and (4) both odd.
- So a well-prepared student has a defensible route to (2). The item keeps `key_disputed: true`: it is scored by the official key in the full past paper and stays out of practice.
- The explanation is honest ("two defensible answers"). A next-touch wording note goes to the author. The solver gets a checklist note, because its report invited the reviewer to lift the dispute without testing the mirror rule.

## Explanations, alts and hints

- **cgqtc2qf2k (rewritten en and mr, alt per figure).** True at 3x:
  - the question figure has square arc ends and four bars;
  - (1) has three bars and rounded ends;
  - (3) has its arcs bulging inward;
  - (4) has a white circle, and its arc ends are also rounded. The alt says so, and the explanation does not claim otherwise.
  - The Marathi matches the English point for point and no longer lumps figures 1 and 3 together. I read it but did not proofread it.
- **sqnl5hd6bl (rewritten en and mr; per-figure alt, round 2).** True at 4x:
  - the question figure's crest curls both bend left;
  - (2)'s curls bend apart and its eye is white;
  - (1) has one neck dot;
  - (3) has a white base.
  - The alt is in one fixed order for every figure. A screen-reader user can now solve the item. That is the accepted house style for match items (cgqtc2qf2k, tw06el6jnw). The alt names no key and gives no step.
- **nqgohhjsku (explanation, round 2):** true. See the ruling above.
- **zoxvjhbz1q (alt):** the table only, which matches the crop. The stem carries the table as text, so nothing is lost for a screen reader.
- **Unchanged alts and explanations** (he0n7atf3l, 1rwwgpqvxq, z6dr8tm66e, 4tujldtlex, tw06el6jnw, pzzvz76u3k, y1gaht7r4n, r8xwad5th4, znnlnrjvh9): re-read against the new crops, still true.
  - Q64's and Q52's "Options:" sentences describe picture options that are still in the crop.
  - Q48's alt describes only the triangles.
- **Hints (hint-plus-options test):** all 13 are unchanged and method-only.
  - None shares a word with its key: the keys are "Figure (n)", the number 5 or a symbol string, and no hint has a digit, "Figure" or a symbol.
  - None leaves only the key. Q52's hint removes (3) and (4) and leaves (1) against (2). Q58's counting hint leaves the dispute open. en-Q49's hint needs the word and the table.

## Levels (owner rule: nothing easy is served; practice runs medium to hard; MSCE-easy = medium / toughness 1, out of practice)

- **zoxvjhbz1q: medium-hard / 3 → medium / 1, MSCE-easy. Upheld.**
  - One everyday opposite plus three table lookups is "plays easy".
  - `packs.msse-4.level` and `difficulty` are medium / 1. The notes end with the bank's MSCE-easy sentence word for word, as on mqac5o6o9d and 0xjojkdtcy (three rows carry it).
  - msse-4 has `pyq.floor: true`, so the item stays out of topic, daily and past-paper practice and appears only in the printed full paper.
- **y1gaht7r4n: medium-hard / 3 → medium / 2. Upheld.**
  - A fixed shape plus a three-step cycle that has to be found and followed is medium work.
  - It is not toughness 1: the hint leaves (1) against (2), and they differ only in the order of the last two shapes.
- **tw06el6jnw and znnlnrjvh9 kept at medium / 2. Upheld.**
  - Q37's distractors each fail on a small detail that has to be found by scanning.
  - Q72's (2) differs from the key by one small extra mark.
  - Neither is decided by a single obvious marker.
- **Others unchanged and in band:** Q31, Q38 and Q71 are medium-hard / 3; Q58 is medium-hard / 3; Q63 is medium-hard / 3; Q64 and Q48 are hard / 4; Q73 and Q75 are medium / 2.
  - Nothing is labelled easy.
  - Q38 sits one step above its sibling Q37 (medium / 2). Both are within judgment and neither is a mismatch: Q38's (1) needs a dot count on the neck band.

## Records

| id | rev | tr.rev | log tail | key |
|---|---|---|---|---|
| cgqtc2qf2k | 1→2 | 2 | approved→flagged→draft | [1] |
| nqgohhjsku | 2→3 | 3 | same | [3] |
| he0n7atf3l | 2→3 | 3 | same | [0] |
| 1rwwgpqvxq | 1→2 | 2 | same | [3] |
| z6dr8tm66e | 3→4 | 4 | same | [1] |
| 4tujldtlex | 3→4 | 4 | same | [0] |
| tw06el6jnw | 2→3 | 3 | same | [1] |
| sqnl5hd6bl | 1→2 | 2 | same | [3] |
| pzzvz76u3k | 2→3 | 3 | same | [0] |
| y1gaht7r4n | 2→3 | 3 | same | [0] |
| r8xwad5th4 | 3→4 | 4 | same | [2] |
| znnlnrjvh9 | 2→3 | 3 | same | [2] |
| zoxvjhbz1q | 1→2 | (en only, no mr) | same | [0] |

- Each row gains one `revisions` entry; round 2 is folded into the same entry.
- No key, option or stem changed, so no `resetProgress` is needed.
- Status is draft on all 13. I changed no status.

## No-solve cues (printed MSCE items, no generator, so no seed sweep or `--check`)

As in the batch 1 and 2 precedent, cues in MSCE's printed options are recorded and are not faults: the items are reproduced as printed (owner policy 2026-11-21) and cannot be re-optioned.

| Rule | Applies to | Hit rate on the key | Note |
|---|---|---|---|
| Key position (13 single-key) | 13 | pos1 5, pos2 3, pos3 2, pos4 3 | pos1 38.5%, 13.5 points above a guess: under 15, small n, printed order |
| Sorted rank, midpoint, chain (numeric: Q48) | 1 | key 5 is the largest and ends the 3-4-5 run | n = 1 |
| Doubles, factor pairs, lone round number, bounds, absurd magnitude | 1 | 0 | |
| Unique medoid / majority on every feature | 11 figure or code items (Q58 left out, an odd-one-out) | 9 of 11 (Q31, Q64, Q73, Q75, Q37, Q38, Q71, Q72, en-Q49); Q63 is a tie with (4); Q52's medoid is (2), not the key | 82% against 25%: the usual MSCE one-feature-off design; recorded, not a fault, because the items are as printed |
| Near-twin pair holds the key | 11 | Q37, Q38, Q71, Q72, Q73, Q75, en-Q49 (⊗ ∆ +) | same design |
| Longest option, stem-readable option, statement or match-list rules | 0 | none | options are labels or symbol strings |
| Alt or hint leaks the key | 13 | 0 | the per-figure match alts let a screen-reader user find the figure, which is accepted style |

## Validator

- `node tools/validate-content.js msse-intel --strict --sweep --base d7921f4c` at 36d8516e: 1224 items (1161 approved, 13 draft, 30 flagged, 20 retired), 0 errors, and 1 warning, the known `pyq-accept` on pruaz9g6bl.
- `node tools/figure-crop-check.js`: 697 files, 84 wider than 1500 px, 30 warnings, none in this batch.
- No generator, so no `--check` applies.

## Feedback (appended to `reports/content/feedback/msse-fix-crops-batch3.jsonl` after row 18)

- Rows 10-17 (the solver's four rows and the author's round-2 closures): accepted.
- nqgohhjsku to the author, minor, next touch: say in the explanation that "less than half shaded" singles out (2).
- nqgohhjsku to the solver, minor: test the mirror rule for each distractor before suggesting a dispute can be lifted.
- To the solver, minor: report the medoid and majority hit rate across the batch. Its report said "no no-solve cues", but the key is the unique medoid on 9 of 11 items.
- A batch row to the operator: PASS, the 13 promotable ids, the spot-check id, the build step, and proofread rows 9 and 18 still open.
