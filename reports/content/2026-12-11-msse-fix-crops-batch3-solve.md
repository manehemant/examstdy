# Crop batch 3 blind solve (msse-intel PUP Class 5 Paper 2, 2023 and 2024, 13 items)

- **Solver:** independent blind solver, 2026-12-11
- **Branch:** `msse-fix-crops-batch3` at 28369997 (local branch `crops3-solve`)
- **Inputs:** keyless copies `%TEMP%\strip-keys\crops-batch3-2023.jsonl` (6 rows) and `crops-batch3-2024.jsonl` (7 rows), and the 13 re-cropped images in `content/msse-intel/img/`. Small details were checked on 2x to 3x Pillow enlargements (Q31 bars and arcs, Q37 hook, ring and corner dot, Q38 eye, neck dots, base and crest, Q58 shaded counts).
- **Order:** all 13 answers were written to a scratch file before any key, explanation, hint or the author report was opened. Then the keys were compared. `key.correct` is 0-based; the table gives option numbers as printed.

## Per-item table

| Item | Q | Blind answer | Key | Verdict | Working (short) | Crop / alt / level notes |
|---|---|---|---|---|---|---|
| cgqtc2qf2k | 2023 Q31 | (2) | (2) | AGREE | (1): three bulb bars, rounded arc ends, slanting left bar. (3): arcs bulge inward. (4): white circle on top. (2) matches in every part. | Crop complete. Alt is true (the head does face left: nose and lips on the left). Like any per-figure alt for a "match exactly" item, it lets a reader spot the answer, but it gives no solving step. Level medium-hard fits. |
| nqgohhjsku | 2023 Q58 | (4) | (4) | AMBIGUOUS (key defensible; `key_disputed` already set) | Shaded counts 4/8, 3/8, 4/8, 5/8. Rule "shaded parts = number of sides" (4, 3, 4 for rectangle, triangle, square; the octagon has 5 shaded, not 8) singles out (4). So does "more shaded than white". The "fraction" reading leaves both (2) and (4) odd. | Crop complete; alt counts are true. The explanation honestly says there are two defensible answers. It should also give the sides rule, which backs the key (see feedback). |
| he0n7atf3l | 2023 Q63 | (1) | (1) | AGREE | Handle L, U, R, so D next. Cross-bar bottom, left, top, so right. Cloud LL, LR, UR, so UL. Dot LR, UL, LR, so UL. The handle-relative frame gives the same answer. | Alt and explanation (en, mr) true. Level fits. |
| 1rwwgpqvxq | 2023 Q64 | (4) | (4) | AGREE | Groups of five are rotations of star, cloud, box, leaf, balloon, so the gaps are leaf, star, box, balloon. | Picture options kept in the crop. Hard fits. |
| z6dr8tm66e | 2023 Q73 | (2) | (2) | AGREE | Mirror on the right: tick to the right end, long line and down-pointing triangle to the left, upright arrow to the right, slanting arrow bar at top-left with its head down-right. | Explanation true. Medium fits. |
| 4tujldtlex | 2023 Q75 | (1) | (1) | AGREE | Water image: body to the top, tail down to bottom-right, knob lower-left, eye's black half still on the right, 4 dots. (2) eye black-left; (3) 3 dots; (4) not flipped. | Explanation true. Medium fits. |
| tw06el6jnw | 2024 Q37 | (2) | (2) | AGREE | (1) hook opens right, thick upright line, no oval. (3) half-white right corner dot. (4) white ring above the upright line. | Explanation true. Medium fits. |
| sqnl5hd6bl | 2024 Q38 | (4) | (4) | AGREE | (1) one neck dot. (2) white eye (and its crest curls turn outward). (3) white half-circle base. (4) matches. | Rewritten explanation (en, mr) is true. The author's "the crest decides nothing" is slightly off: (2)'s crest differs too, but (2) already falls on the eye. **The alt does not describe the answer figures**, so screen-reader users cannot solve the item; the sibling alts are per-figure (see feedback). |
| pzzvz76u3k | 2024 Q48 | 5 (option 1) | 5 | AGREE | Centre = (corner sum − 9)², which here is the same as (digit sum of corner sum)². 9 + ? + 2 = 16, so ? = 5. No pure two-operation formula fits (brute-forced). | The option row is gone from the crop; triangles no longer read as options. Hard fits. |
| y1gaht7r4n | 2024 Q52 | (1) | (1) | AGREE | Hexagon fixed second; the other three rotate with period 3, so group 4 = group 1. | Level medium-hard is generous: it plays medium (low note, not a mismatch under the owner rule). |
| r8xwad5th4 | 2024 Q71 | (3) | (3) | AGREE | Open side R, T, L, so B. Arrow →, ↓, ←, so ↑. Dot BL, BR, TR, so TL. | Explanation true. Level fits. |
| znnlnrjvh9 | 2024 Q72 | (3) | (3) | AGREE | Mirror: hook and dot top-left opening left, arrow from bottom-left up to the right. (2) has an extra arched mark. | Explanation true (option 1 = half turn, option 4 = top-bottom flip, both checked). Medium fits. |
| zoxvjhbz1q | 2024 en-Q49 | (1) | (1) | AGREE (level-mismatch) | Opposite of GOOD is BAD = □ ∆ +. | One-step lookup that plays easy. Under the owner rule MSCE-easy items are medium / toughness 1; it is labelled medium-hard / 3 (see feedback). |

**Counts:** 12 AGREE (one with a level note), 1 AMBIGUOUS (nqgohhjsku, already `key_disputed`), 0 DISAGREE.

## Checks asked for in the brief

- **Crops:** none lost an instruction, label or option needed to answer. Headings, (1)–(4) labels, mirror hatching and water line are present. The Q48 triangles carry no labels, and en-Q49's table is complete.
- **Explanations (en and mr):** all true against the figures. The cgqtc2qf2k and sqnl5hd6bl rewrites are correct in both languages: the Marathi says the same as the English, the per-figure differences are right, and Marathi figures 1 and 3 are no longer lumped together. The Marathi still needs the human proofread (feedback row 9).
- **Hints (hint-plus-options test):** all 13 are method-only. None, together with the options, leaves only the key. No no-solve cues (no rank, doubles or near-twin giveaways beyond the designed one-detail distractors).
- **Alt leaks:** no alt names a key or a solving step. The per-figure alts on the match items (cgqtc2qf2k, tw06el6jnw) necessarily let a reader find the identical figure. That is accepted house style.

## Author to fix

1. **sqnl5hd6bl** (minor, accessibility): rewrite the alt in the per-figure style. For example: question figure; (1) one black dot on the neck band; (2) white eye, crest curls turned outward; (3) white half-circle at the base; (4) black eye, two neck dots, black half-circle base.
2. **zoxvjhbz1q** (minor, level): MSCE-easy one-step code lookup. Set it to medium / toughness 1 per the owner rule.
3. **nqgohhjsku** (minor, explanation): add the sides rule ("shaded parts = number of sides: 4, 3, 4, but the octagon has 5 of 8"). It supports the official key alongside "more shaded than white". Keep `key_disputed` unless the reviewer rules that two converging rules settle it.
4. **y1gaht7r4n** (note): consider medium / 2. It is a fixed shape plus a 3-cycle that repeats group 1.
