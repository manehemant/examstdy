# msse-intel alt-text batch 9: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit, same standard as the batch 7 and 8 reviews)
- **Worktree / branch:** `.claude/worktrees/alt9`, `msse-fix-alt-batch9` @ 2bf81b82 (author round 2). The batch is the diff against `origin/msse-fix-alt-batch8`.
- **Inputs:** the author report (rounds 1 and 2), the blind solve, feedback lines 1 to 4, the ten records in full, the old records at the base, and the ten PNGs.
- **Scope (10 items, all `draft`):** `pup-pyq-2020` s24fj102u4 (Q46), rgn11y6xoh (Q47), s4x6m2ops0 (Q48), u1arlx9buy (Q49), 84bzjww8il (Q57); `pup-pyq-2021` 4qhamgcdhh (Q34), nbna2sy7h9 (Q36), 69qe132lya (Q45); `pup-pyq-2022` 903xabc686 (Q30), q2g14on5jz (Q37).
- **Not done:** no edit in `content/`, no status change, no commit.
- **Scripts (scratch, `%TEMP%\rev9\`):** `fd.js` (field diff against the base), `dump.js`, `zoom.js` (nearest-neighbour crops on batch 5's decoder), `d8.js`/`d8x.js` (8-symmetry fit of the q57 question figure against each answer), `cues.js` (lengths, banned words, per-slot medoid), `hint.js`.

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation | Level | Verdict |
|---|---|---|---|---|---|
| s24fj102u4 (mirror) | (1) agree | true | true | medium t2 kept: confirmed | PASS |
| rgn11y6xoh (mirror) | (2) agree | true | true | mh t3 → medium t2: confirmed | PASS |
| s4x6m2ops0 (water) | (4) agree | true | true | mh t3 → medium t2: confirmed | PASS |
| u1arlx9buy (water) | (3) agree | true | true ("feet" error fixed) | mh t3 kept: confirmed | PASS |
| 84bzjww8il (exact copy) | (2) agree | true | true; "flipped copies" exact | mh t3 kept: confirmed | PASS |
| 4qhamgcdhh (series) | (3) agree | true | true | mh t3 kept: confirmed | PASS |
| nbna2sy7h9 (mirror) | (2) agree | true | true | medium t2 kept: confirmed | PASS |
| 69qe132lya (analogy) | (1) agree | true | unchanged, true | hard t4 → mh t3: confirmed | PASS |
| 903xabc686 (odd one out) | (3) agree | true | true ("one hexagon turned" removed) | mh t3 kept: confirmed | PASS |
| q2g14on5jz (series) | (4) agree | true | true | hard t4 kept: confirmed, borderline | PASS |

## 1. Bookkeeping (field diff against `origin/msse-fix-alt-batch8`, `fd.js`)

- Line counts are unchanged (64/55/54), and exactly the ten batch lines differ.
- **Fields changed:** `fig.alt` (10), `rev` (10), `content.mr.tr.rev` (10), EN and MR explanation (9: all but 69qe132lya; 84bzjww8il only in round 2), EN and MR hint (903xabc686 only), `difficulty.label`/`toughness` and `packs.msse-4.level` (rgn11y6xoh, s4x6m2ops0, 69qe132lya), `review.status`, appended `review.log` and `revisions` entries. The base predates the operator's flag commit, so two log entries show: approved → flagged (operator) and flagged → draft (author).
- **Unchanged:** stems, options, `key`, `fixedOrder`, `fig.src`, provenance (including `key_note`), `notes`. Keys against `key_note`: [0]→1, [1]→2, [3]→4, [2]→3, [1]→2, [2]→3, [1]→2, [0]→1, [2]→3, [3]→4. All match MSCE's final key.
- `tr.rev` equals `rev` on all ten (q2g14on5jz 2, the rest 3); `tr.status` draft; `review.status` draft. Label, toughness and pack level agree on all ten.
- 84bzjww8il round 2 extends the rev 3 revisions note with no rev bump (batch 7/8 practice).

## 2. Keys, solved from the image

All ten agree; exactly one option survives each.

- **s24fj102u4:** Я Ƨ = (1). (2) S forward, (3) R forward, (4) old order.
- **rgn11y6xoh** (×3): Ɔ U / backward 5, backward P = (2). (1) flipped in place, (3) ∩ top right, (4) C forward.
- **s4x6m2ops0:** ∀ top, M right, b bottom, W left = (4).
- **u1arlx9buy** (×3 to ×4): top-bottom flip only: head with eye lower left, moon lower right, body line high and sagging, mark at the top point = (3). (2) is the half turn (head right, no eye), (4) has a triangle at the top and the line arching up.
- **84bzjww8il:** a clockwise quarter turn gives (2); see section 4.
- **4qhamgcdhh:** each sign one point anticlockwise per step: square, star, triangle, circle = (3).
- **nbna2sy7h9:** ᗺ И = (2).
- **69qe132lya:** copy 1 mark down / top split, copy 2 mark up / bottom split; with two circles = (1). (3) reverses the copies; (2), (4) one circle.
- **903xabc686:** rings APBRCQ in (1), (2), (4); (3) APCRBQ = odd.
- **q2g14on5jz** (×3): parts 1–8 clockwise from "top, right of the upright line". Dot 8→6→4→2, triangle 3→5→7→1, plus 5→7→1→3; the fifth is the first = (4). I checked each borderline placement against the slanting line's position at that height (Q1 plus x 88 against slant x≈71 → part 5; Q2 dot 287 against 314 → part 6; Q2 triangle 312 against 292 → part 5; Q4 dot 868 against 838 → part 2; answer (2) dot left of the upright at ×3).

## 3. Alt text against the print

Every clause of every alt is true to the print, read at ×1 and zoomed (q47 and q49 answers ×3, q49 question ×4, q57 ×3 and question ×6, q37 answers ×3). Each alt alone leaves exactly the stored key.

- **u1arlx9buy:** "small diamond" for the question's bottom mark and (3)'s top mark is fair (two crossing strokes closing the point; (3) has the same mark at the top). (2)'s moon "at the lower middle" and "with no eye" are true; (4)'s triangle and upward-arching line are clear at ×3.
- **84bzjww8il:** every dot side, line end and line start in all five figures checked at ×3 to ×6. The question's dot sits a little left of centre, which the alt rightly ignores.
- **q2g14on5jz:** the eight-part naming matches the drawing; all 21 placements and the triangle directions are true.
- **Banned and key-cue words** (batch 7 list plus "as in the question", "answer is", "key"): 0 hits by script. "Mirror line" and "water line" name printed objects. No alt says "correct" or calls an answer a transform or "mirror image of".
- **Parallel slots:** same labels in the same order for all four answers on all ten.

## 4. 84bzjww8il: "These three are flipped copies, not turned ones"

Verified exact; the sentence stays.

- **Hand check** on [-1,1]², y up. Question: dot (0,1), line to (1,−1); other line (0,−1)→(1,1).
  - Mirror in the top-left to bottom-right diagonal, (x,y)→(−y,−x): dot (−1,0), line to (1,−1), other (1,0)→(−1,−1). That is (1) exactly.
  - Top-bottom flip, (x,y)→(x,−y): dot (0,−1), line to (1,1), other (0,1)→(1,−1). That is (3) exactly.
  - Mirror in the other diagonal, (x,y)→(y,x): dot (1,0), line to (−1,1), other (−1,0)→(1,1). That is (4) exactly.
- **Scripted fit** (`d8x.js`: the five boxes found by projection, normalised to 120×120, the two diagonals masked out, the question put through all eight symmetries, scored by symmetric 1-pixel coverage):

  | Symmetry | (1) | (2) | (3) | (4) |
  |---|---|---|---|---|
  | identity | 0.080 | 0.078 | 0.936 | 0.068 |
  | quarter turn clockwise | 0.920 | **0.971** | 0.060 | 0.082 |
  | half turn | 0.069 | 0.058 | 0.085 | 0.076 |
  | quarter turn anticlockwise | 0.085 | 0.061 | 0.075 | 0.920 |
  | left-right mirror | 0.073 | 0.063 | 0.060 | 0.076 |
  | top-bottom flip | 0.075 | 0.065 | **0.915** | 0.074 |
  | main-diagonal mirror | **0.966** | 0.898 | 0.063 | 0.055 |
  | anti-diagonal mirror | 0.063 | 0.084 | 0.072 | **0.947** |

  The question's two extra lines are symmetric under the top-bottom flip, so symmetries pair up on lines and only the dot separates them. That is why identity fits (3) and the clockwise turn fits (1) on lines alone. The dot decides: in (1) it is on the left (the main-diagonal mirror; the clockwise turn puts it on the right), in (3) at the bottom (the flip; identity keeps it at the top), and in (4) on the right (the anti-diagonal mirror; the anticlockwise turn puts it on the left). At ×6 the dot positions, including their small off-centre offsets, carry over as each mirror predicts.
- **The three reasons** are true: an anticlockwise quarter turn sends the dot's line to the top-right corner ((1) has bottom-right), a half turn sends it to the top-left ((3) has top-right), and (4)'s lines end at the top corners. The MR sentence "या तीन आकृत्या फिरवलेल्या नाहीत, तर उलटवलेल्या आहेत" matches.

## 5. Explanations (EN and MR)

All ten pass: no clause the print contradicts, and no stated rule that leads to a wrong option.

- **u1arlx9buy:** "the feet are at the top" (false) and "exactly this" are gone; the (2) and (4) reasons are exact.
- **903xabc686:** "so they are one hexagon turned" (false; the letters stand upright) is gone in both languages.
- **4qhamgcdhh, q2g14on5jz, s24fj102u4, rgn11y6xoh, s4x6m2ops0, nbna2sy7h9:** each distractor's reason checked against the print; all true. q2g14on5jz now names both faults of (1) and (3).
- **No "correct"** and no "mirror image of" about an answer in any explanation. ("Correct" and "mirror image" appear only in MSCE's stems.)
- **Marathi (draft `tr`):** no clear errors. Minor, for the proofreader: "टिंब" (84bzjww8il) and "ठिपका" (q2g14on5jz) both render "dot"; either is fine.

## 6. Levels

- **rgn11y6xoh → medium t2: confirmed.** (3) (∩) falls at a glance, and (1) falls on the first mirror fact (sides swap). (4) (C forward) is the one trap. No single feature separates all four. kkzkmd02r9 shape.
- **s4x6m2ops0 → medium t2: confirmed.** (2) and (3) fall at a glance, and (1) (flipped in place) is the one trap. Same shape.
- **69qe132lya → mh t3: confirmed.** The relation must be found. (2) and (4) fall on the count, and (3) (copies reversed) is the one trap. This is relation plus one trap.
- **u1arlx9buy, mh t3 kept: confirmed.** I side with the author over the solver's lean to t2. (2) is the half turn, the classic water trap, and it falls only if the pupil knows water does not swap sides. (4) needs two fine details. That makes two traps, one of them fine (tl0qaqe70y shape).
- **q2g14on5jz, hard t4 kept: confirmed, borderline.** It has the relation-plus-one-trap shape, but the relation is three signs in two directions over eight unequal parts, which is the btsjxm7wq9/aktapadxdm series precedent kept hard in batch 7. The period-4 / medoid shortcut exists for the image too. It does not play medium, so I do not relabel. If the owner wants the norm applied literally, mh t3 is the only alternative.
- **84bzjww8il, 4qhamgcdhh, 903xabc686 (mh t3) and s24fj102u4, nbna2sy7h9 (medium t2): confirmed.** 903xabc686 plays at least medium-hard now that the method hint is gone.
- **None labelled easy. No medium item plays easy, and no hard item plays medium.**

## 7. Hints

- **903xabc686:** the new hint is byte-identical to fj7ev3iaw4 (approved, mh) in EN and MR (`hint.js`). It is the shipped odd-one-out hint used on 9 EN / 10 MR items in the bank. It is method-only. The old hint gave the deciding method (clockwise ring started elsewhere), so the replacement was right.
- **The other nine:** unchanged and method-only. q2g14on5jz's "count how many parts it moves" gives no count or direction.
- **Hint-plus-options test:** options are "Figure (n)" / "आकृती (n)". Pass on all ten.

## 8. Answer-cue sweep (n = 10; `cues.js`, clause from "(n) " to the next label, trailing separator dropped; one less than the solver's basis, same ranks)

| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest | Medoid pick |
|---|---|---|---|---|---|
| s24fj102u4 | 51/51/51/51 | 1 | tie | tie | 1 |
| rgn11y6xoh | 99/99/116/99 | 2 | (3) print (∩) | tie | 2 |
| s4x6m2ops0 | 57/57/52/57 | 4 | tie | (3) | 4 |
| u1arlx9buy | 153/153/151/150 | 3 | tie | (4) | 3 |
| 84bzjww8il | 145/145/143/139 | 2 | tie | (4) | 2, 4 |
| 4qhamgcdhh | 59/60/60/60 | 3 | tie | (1) | 3 |
| nbna2sy7h9 | 51/51/51/51 | 2 | tie | tie | 2 |
| 69qe132lya | 177/175/177/175 | 1 | tie | tie | all tie |
| 903xabc686 | 20/20/20/20 | 3 | tie | tie | 3 |
| q2g14on5jz | 102/122/101/122 | 4 | tie | (3) | 2, 4 |

| Rule | Result | Call |
|---|---|---|
| Longest picks key | 0 of 1 unique | no hit cue |
| "Never the strictly longest" removes key | 0 of 1 here; 0 of 19 pooled (batches 6–9) | standing fault, print-caused here (∩ is a different glyph, not one fact at two lengths): not blocking under the batch 8 ruling |
| Key strictly shortest | 0 of 5 unique; 5 of 28 pooled (17.9%, chance 25%) | no cue; each unique-shortest clause is a print fact ("A on its base", "triangle", "top-…", "nothing", "right of") |
| Same fact at two lengths in one slot | none ("a backward R (Я)" / "R facing forward" 16/16; ᗺ/B likewise; "+ sign" / "× sign") | pass |
| Per-slot medoid | 8.25 / 10 (+57.5 points) | highest yet; print-inherent (one-change distractors round the key; in 903xabc686 the odd ring shares the most literal positions with (1)); the same heuristic works on the images. Ruled as in batches 3–8 |
| Near-twin / unique closest pair | key-holding pairs are MSCE's one-change pairs | print-inherent |
| Stem-readable options, word overlap | options are "Figure (n)" | none |
| Key positions | (1)×2, (2)×3, (3)×3, (4)×2 | fixed by the print (`fixedOrder`) |
| Numeric families (doubles, factor pairs, midpoints, precision, bounds, magnitudes), statement frequency, match lists | not applicable | — |
| Generator 500-seed sweep, out-of-sample range, `--check` | no generator (PYQ items) | not applicable |

## 9. Validator

`node tools/validate-content.js msse-intel --strict --sweep` (run in this worktree at 2bf81b82): **0 errors, 1 warning** (the old `pyq-accept` on pruaz9g6bl). 1224 items: 1163 approved, 10 draft, 31 flagged, 20 retired.

## 10. Feedback (appended lines 5 to 8 of `reports/content/feedback/msse-intel-fix-alt-batch9.jsonl`; lines 1 to 4 untouched)

| Line | Item | To | Severity | Content |
|---|---|---|---|---|
| 5 | 84bzjww8il | author | info | "Flipped copies, not turned ones" verified exact ((1) main-diagonal mirror, (3) top-bottom flip, (4) anti-diagonal mirror); line 4 closure accepted. |
| 6 | batch | author | info | Levels, hint and cue rulings as above; no edit asked. |
| 7 | 84bzjww8il | solver | minor | The suggested fix introduced a transform claim without a recorded check. Checklist: prove any transform named in a suggested fix (which flip/turn, ×6 or scripted overlay) or word the fix without it. |
| 8 | batch | solver | — | Lines 2 and 3 accepted (closed). |

## 11. Spot-check (for the owner)

- **Sample:** seed 20261210. 2% of 10 passed items, rounded up to one, plus a second pick as in batch 8.
- **Pick 1:** sorted passed ids [4qhamgcdhh, 69qe132lya, 84bzjww8il, 903xabc686, nbna2sy7h9, q2g14on5jz, rgn11y6xoh, s24fj102u4, s4x6m2ops0, u1arlx9buy]; 20261210 mod 10 = 0 → **msse-intel:4qhamgcdhh (2021 PUP Q34)**.
- **Pick 2:** floor(20261210 / 10) = 2026121; 2026121 mod 9 = 5 over the remaining nine → **msse-intel:rgn11y6xoh (2020 PUP Q47)**.
- **4qhamgcdhh, what to check:** `img/pup-2021-p2-both-q34.png`. Reading top, right, bottom, left, the figures go star/triangle/circle/square, triangle/circle/square/star, circle/square/star/triangle. (3) should read square/star/triangle/circle; (1) has no triangle. Level medium-hard (t3).
- **rgn11y6xoh, what to check:** `img/pup-2020-p2-both-q47.png`. (2) should be backward C, U over backward 5, backward P; (3) has the U opening downward; (4) a forward C; (1) the backward signs in their old quarters. Level medium (t2).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:s24fj102u4, msse-intel:rgn11y6xoh, msse-intel:s4x6m2ops0, msse-intel:u1arlx9buy, msse-intel:84bzjww8il, msse-intel:4qhamgcdhh, msse-intel:nbna2sy7h9, msse-intel:69qe132lya, msse-intel:903xabc686, msse-intel:q2g14on5jz. All are `draft`; the coordinator promotes and the owner approves. `tr.status` stays draft until the Marathi proofread (nine changed MR explanations and one MR hint, which is shipped wording).
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%). Key errors 0/10; alt errors 0/10; explanation errors 0/10 open (three false clauses were found and fixed by the author in round 1, and one incomplete reason set in round 2; all confirmed against the print); level errors 0/10; hint giveaways 0/10 (one method hint replaced in round 1); item-level cue faults 0/10. Batch-level length and medoid cues ruled print-inherent.
