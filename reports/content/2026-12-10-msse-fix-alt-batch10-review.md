# msse-intel alt-text batch 10: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit, same standard as the batch 7 to 9 reviews)
- **Worktree / branch:** `.claude/worktrees/alt10`, `msse-fix-alt-batch10` @ cfd1dbda (author round and blind solve committed). The batch is the diff against `origin/msse-fix-alt-batch9`.
- **Inputs:** the author report, the blind solve, feedback lines 1 and 2, the ten records in full, the old records at the base, and the ten PNGs.
- **Scope (10 items, all `draft`):** `pup-pyq-2022` mliicpm697 (Q46), qsxi3ivhwc (Q62); `pup-pyq-2023` 9dx202nfwk (Q57); `pup-pyq-2024` cigce8qa35 (Q33), tw06el6jnw (Q37), r8xwad5th4 (Q71); `pup-pyq-2025` strub25ozv (Q29), nekzisjf58 (Q32); `pup-pyq-2026` 89dxa3scom (Q55) for msse-4; `pss-pyq-2026` 7s5uyryn6k (Q56) for msse-7.
- **Not done:** no edit in `content/`, no status change, no commit.
- **Scripts (scratch, `%TEMP%\rev10\`):** `keyless.js` (stem, options and alt with key, explanation, hint, notes, review, revisions, provenance and difficulty stripped at every level), `fd.js` (field diff against the base), `dump.js`, `zoom.js` (nearest-neighbour crops on batch 5's decoder), `cues.js` (lengths, banned words in alts and explanations, per-slot medoid, hint reuse across the bank, provenance), `misc.js` (generator fields, old text).

## Verdict: PASS (10 of 10)

| Item | Key | Alt | Explanation | Level | Verdict |
|---|---|---|---|---|---|
| mliicpm697 (analogy) | (2) agree | true | true (clockwise sentence exact) | hard t4 → mh t3: confirmed | PASS |
| qsxi3ivhwc (mirror) | (3) agree | true | true | mh t3 kept: confirmed | PASS |
| 9dx202nfwk (odd one out) | (2) agree | true | true ("same figure turned" fixed); one loose opening clause, non-blocking | hard t4 → mh t3: confirmed | PASS |
| cigce8qa35 (analogy) | (3) agree | true | true | hard t4 → mh t3: confirmed | PASS |
| tw06el6jnw (exact copy) | (2) agree | true | true | mh t3 → medium t2: confirmed, borderline | PASS |
| r8xwad5th4 (series) | (3) agree | true | true | hard t4 → mh t3: confirmed | PASS |
| strub25ozv (water) | (4) agree | true | true ("बरोबर" gone, (3) added) | hard t4 → medium t2: confirmed | PASS |
| nekzisjf58 (analogy) | (1) agree | true | true | mh t3 kept: confirmed | PASS |
| 89dxa3scom (water) | (1) agree | true | true | mh t3 → medium t2: confirmed | PASS |
| 7s5uyryn6k (odd one out) | (3) agree | true | true (copy claims removed) | mh t3 kept: confirmed | PASS |

## 1. Bookkeeping (field diff against `origin/msse-fix-alt-batch9`, `fd.js`)

- Line counts are unchanged in all six files (54/56/57/61/60/60), and exactly the ten batch lines differ.
- **Fields changed:**
  - `fig.alt`, EN and MR explanation, `rev`, `content.mr.tr.rev` (all ten);
  - EN and MR hint (qsxi3ivhwc, 9dx202nfwk, 7s5uyryn6k);
  - `difficulty.label`/`toughness` and pack level (the seven relabels);
  - `review.status`, plus appended `review.log` and `revisions` entries. The base predates the operator's flag commit 8bf3e933, so two log entries show: approved → flagged (operator) and flagged → draft (author).
- **Unchanged:** stems, options, `key`, `fixedOrder`, `fig.src`, provenance (including `key_note`), `notes`. `generator` is null and `origin` is "pyq" on all ten.
- **Keys against `key_note`:** [1]→2, [2]→3, [1]→2, [2]→3, [1]→2, [2]→3, [3]→4, [0]→1, [0]→1, [2]→3. All match MSCE's final key (Marathi and English medium).
- `tr.rev` equals `rev` on all ten (cigce8qa35, r8xwad5th4 3; the rest 2). `tr.status` is draft, `review.status` is draft, and label, toughness and pack level agree.

## 2. Keys, solved from a keyless copy (alt alone, then the image)

I solved all ten from the alt alone before opening any key, then again from the image. All twenty agree with the stored key, and each item leaves exactly one option.

- **mliicpm697:** M over W → Σ | backward Σ. Three symmetries fit the first pair: the quarter turn either way (M over W is half-turn symmetric) and both diagonal mirrors. On b | d:
  - the anticlockwise turn and the main-diagonal mirror both give top "level line, half-circle below at the right end" and bottom "level line, half-circle above at the right end" = (2);
  - the clockwise turn and the anti-diagonal mirror both give half-circles at the left ends, which no option shows.
  - So (2) is unique whichever reading the pupil takes.
- **qsxi3ivhwc:** mirror gives tall side left, curve top, dot right, tops leaning left, left tick down-left, right tick out-right = (3). (1) keeps the outline, (2) has the hooked tick, and (4) has the curve at the bottom.
- **9dx202nfwk:** I mapped (1) feature by feature (dots, both leaves, the star's quarter and its side of the slant, the square):
  - clockwise quarter turn = (4) exactly;
  - anticlockwise = (3) exactly;
  - (2) = (1) mirrored in the anti-diagonal (dots top/right, pointed leaf lower left, star lower left between slant and level, square lower right).
  - Odd = (2).
- **cigce8qa35:** at ×2 the flower has one petal up in both first-pair figures, and the notched triangles keep their direction. So the relation is a plain row swap with every part keeping its side and orientation. That gives triangle (down) over Ω (down), down arrow top right, up arrow bottom left = (3). (1) is the flipped-middle trap; a half turn or a top-bottom flip of the third figure is not offered.
- **tw06el6jnw:** (2) is the only exact copy.
- **r8xwad5th4:** open side R→T→L→B, arrow →↓←↑, dot BL→BR→TR→TL = (3).
- **strub25ozv:** rows swap and each sign flips top to bottom: circle | Ь over Γ | ▽ = (4).
- **nekzisjf58:** handle L→R with the white rectangle TR→BL. That is a half turn; the left-right mirror would give TL, and no other symmetry keeps the key level. On the lemon: bump right, white quarter between the top and right corners = (1).
- **89dxa3scom:** water: half-circle over left and top, white dot left, black dot top = (1).
- **7s5uyryn6k:** turn each head-up. (1), (2) and (4) then have the curve left, the wavy line right and the triangle at the tail; (3) has curve and wave swapped = odd.
  - At ×1.5 the arrow body is symmetric about its own long axis (hooks paired, dot on the axis). So the arrow itself carries no handedness, and no second candidate for the odd one exists.

## 3. Alt text against the print

Every clause of every alt is true to the print. I read each at ×1 and zoomed: q62 question ×5, answers ×2.5 and (4) ×4; q57 ×1.6; q33 question pair ×2; q37 question ×4 and answers ×2; q56 ×1.5. Each alt alone leaves exactly the stored key.

- **qsxi3ivhwc:** the question's ticks are left stroke out to the left and right stroke down to the right. (1) and (3) have identical insides (left tick down-left, right tick out-right) and differ only in the tall side. (2)'s hook is visible at ×2.5. (4)'s ticks are at the lower ends: left up-left, right out-right.
- **9dx202nfwk:** the outline (knob at the top, points at the right and lower left) is the same and unturned in all four, so the alt's "each the same outline" is exact. Star sides measured against the slant line at the star's height:
  - (1): x 395 against slant x≈430, so between slant and upright;
  - (2): y 203 against slant y≈229, so between slant and level;
  - (3): y 150 against 112 to 182;
  - (4): y 207 against 178 to 238.
  - Every margin is 25 to 40 px.
- **cigce8qa35:** every arrow corner and direction, the triangle direction and the horseshoe opening are true. (1)'s horseshoe opens upward.
- **tw06el6jnw:** the question's top-right hook opens to the upper right. (1)'s opens to the right, and (1) has the thick upright line and no oval. (3)'s right-corner dot is top black and bottom white. (4) has a white ring.
- **strub25ozv:** Γ and L have their bars to the right; P and Ь have their bowls on the right. The (2) oval is wide.
- **nekzisjf58, 89dxa3scom, r8xwad5th4, 7s5uyryn6k, mliicpm697:** every slot is true at ×1 (marks 15 px or larger).
- **Banned and key-cue words** (batch 9 list plus "odd"; `cues.js`): one literal hit, "key" in nekzisjf58's "a key shape". That names the printed object (the old alt said "key-shaped figure"), so it is not a cue. "Mirror line" and "water line" name printed objects. No alt says "correct" or names a transform or relation.
- **Parallel slots:** same labels in the same order for all four answers on all ten.

## 4. Fixed explanations and the transform claims

### 9dx202nfwk

- "The same figure turned by quarter turns" (false: the outline does not turn) is gone in EN and MR.
- **New claims, checked:**
  - **"(4) has (1)'s arrangement turned a quarter turn clockwise and (3) a quarter turn anticlockwise":** exact on every feature (section 2). The claim is about the arrangement only, which is right, since the slant angle is not drawn identically. The solver's 8-symmetry pixel fit does not discriminate here (thin lines dominate), so the proof is the full feature mapping, done by me, the solver (angles) and the author (scripted overlay, ×2).
  - **"Half a turn would put the dots top and right, square upper left, star lower left between slant and upright":** exact under (x,y)→(−x,−y). "(2) has the square lower right and the star between slant and level": true at ×1.6. The argument is complete, because the dots fix the only turn that could match (2), and that turn fails.
- **Minor, non-blocking:** the new opening "only the pattern inside it turns" (MR "फक्त आतली मांडणी फिरते") is loose for (2), whose pattern is mirrored, not turned.
  - Its job is the contrast with the unturned outline, which is true, and it steers no pupil to a wrong option.
  - Suggested wording for the next touch: "only the pattern inside it changes" / "फक्त आतली मांडणी बदलते" (feedback line 4).

### 7s5uyryn6k

- "Same picture turned round" and "a flipped (mirror) copy" are gone (EN and MR).
- The arrangement test (head up: curve left in (1), (2) and (4), right in (3)) is exact.
- "No turn can swap those two sides" is true, with the head direction fixed.
- No copy claim remains, so the ×6 wave-phase issue no longer bears on the text.

### strub25ozv

- The old MR "आकृती (4) बरोबर" is gone. The new MR ends "आकृती (4) हे दाखवते" and gives the three reasons. EN now covers (3).
- Script check for "correct", "बरोबर", "option n", "पर्याय n", "mirror image of", "exact copy" and "same picture" across all ten explanations (EN and MR): 0 hits.

### mliicpm697

The added sentence ("a quarter turn clockwise also turns the first figure into the second, but … both half-circles at the left ends") is exact by coordinates (section 2). The explanation names one valid relation (anticlockwise) without claiming it is the only one.

### Other explanations

- **nekzisjf58:** the half turn is the only symmetry that fits the first pair (checked by the rectangle quarter and the handle side). "(2) upper-left quarter, (3) bump left, (4) unmoved" is true.
- **qsxi3ivhwc, cigce8qa35, tw06el6jnw, r8xwad5th4, 89dxa3scom:** every clause and every distractor reason was checked against the print; all true.

## 5. Levels (owner norm: nothing easy; medium must not play easy, hard must not play medium)

- **mliicpm697 → mh t3: confirmed.** The relation must be found (two turns and two mirrors fit the first pair, two of which lead nowhere). (1) and (4) fall at a glance, and (3) is the trap.
- **9dx202nfwk → mh t3: confirmed.** Three arrangements at quarter turns and one mirrored one, found by a handedness check. This is the fj7ev3iaw4 / 7s5uyryn6k shape. A naive odd-feature scan points at (1) (its star is the only one beside the upright line), so it does not play medium.
- **cigce8qa35 → mh t3: confirmed.** The pupil has to notice that the flower keeps its orientation. (1) (flipped middle, arrows right) and (2) (arrows swapped, middle right) are two traps; (4) falls at a glance. It does not play hard. Medium is not right either, because (1) is a conceptual trap.
- **r8xwad5th4 → mh t3: confirmed.** Three parts each move one step, the arrow against the other two in direction. Each distractor fails on one part. This is the 4qhamgcdhh series shape, simpler than q2g14on5jz (kept hard).
- **tw06el6jnw → medium t2: confirmed, borderline (as the solver says).** Each distractor falls on its own detail, and no one feature separates all four. (4)'s white ring is about 5 px at ×1, and (3)'s half-white dot needs a look. It is not printed-easy.
- **strub25ozv → medium t2 (two notches): confirmed.** (2)'s wide oval falls at a glance; (1) and (3) each need a flip check on a different sign. That is two checks, and no one feature separates all four (TL circle/oval/circle/circle, TR Ь/Ь/P/Ь, BL L/Γ/Γ/Γ). This is the s4x6m2ops0 shape. It is not t1. Hard was wrong: nothing here goes beyond the water rule applied twice.
- **89dxa3scom → medium t2: confirmed.** First the half-circle check ((2) and (3) fall), then the dot check ((4) falls). Two steps make it not easy, and no one feature separates all four.
- **qsxi3ivhwc, nekzisjf58, 7s5uyryn6k, mh t3 kept: confirmed.** qsxi3ivhwc has two traps, one of them fine ((1) the outline, (2) the hook). nekzisjf58 has two traps ((2) the quarter, (3) the bump). 7s5uyryn6k is the batch 7 precedent.
- **Printed-easy check (one feature separates all four):** no hit on any item. None is labelled easy, none goes to t1, no medium item plays easy, and no hard item remains.

## 6. Hints

- **Replaced (EN and MR, `cues.js` bank counts):**
  - qsxi3ivhwc now has the shipped mirror hint (12 items, 11 approved).
  - 9dx202nfwk and 7s5uyryn6k now have the shipped odd-one-out hint (11 items, 9 approved).
  - All three replacements were right: the old hints named the deciding detail (the stroke tips; the star and square) or the deciding test ("is any one flipped?").
- **mliicpm697 (kept, ruled):** "Turn the first drawing in your mind until it matches the second; then give the third drawing the same turn." **Keep.**
  - It names the relation class, which the pupil sees at a glance (M over W becomes a Σ pair). It gives no direction.
  - Taking the clockwise turn, which also fits the first pair, leads to no option, so the hint does not separate (2) from (3). The pupil must still carry the turn through both signs, including which end each half-circle lands on.
  - Hint plus image therefore does not settle the item. The analogy hint ("Compare where each part of the first picture goes in the second.") is an acceptable alternative if the owner prefers uniformity, but no change is required.
- **Others (unchanged):**
  - cigce8qa35, tw06el6jnw, r8xwad5th4 and nekzisjf58 name a method. nekzisjf58's "where the white part goes" leaves (3) (the bump) untouched.
  - strub25ozv and 89dxa3scom state the water procedure, which still has to be applied to each sign.
- **Hint-plus-options test:** the options are "Figure (n)" / "आकृती (n)". Pass on all ten, and no word of any hint overlaps the key option.

## 7. Answer-cue sweep (n = 10; `cues.js`, clause from "(n) " to the next label, trailing separator dropped; one less than the solver's basis, same ranks)

| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest | Medoid pick |
|---|---|---|---|---|---|
| mliicpm697 | 128/117/116/128 | 2 | tie | (3) | 2, 3 |
| qsxi3ivhwc | 209/241/208/216 | 3 | (2) print (hook) | **(3) = key**, by 1 | 3 |
| 9dx202nfwk | 179/174/177/173 | 2 | (1) "upright" vs "level" | (4) | 1, 2 |
| cigce8qa35 | 164/168/168/166 | 3 | tie | (1) | 3 |
| tw06el6jnw | 175/183/215/184 | 2 | (3) print (half-white dot) | (1) | 2 |
| r8xwad5th4 | 57/55/56/58 | 3 | (4) "down" | (2) | 3 |
| strub25ozv | 131/128/131/131 | 4 | tie | (2) | 4 |
| nekzisjf58 | 77/76/76/79 | 1 | (4) corner names | tie | 1 |
| 89dxa3scom | 99/101/107/99 | 1 | (3) "right and bottom" | tie | 1 |
| 7s5uyryn6k | 89/90/90/88 | 3 | tie | (4) | 2, 3 |

| Rule | Hit rate / accuracy | Call |
|---|---|---|
| Longest picks key | 0 of 6 unique | no hit cue |
| "Never the strictly longest" removes key | 0 of 6 here; 0 of 25 pooled (batches 6–10) | standing near-zero "rules an option out" fault. Each unique longest here is a different printed fact (hook, half-white dot, "upright", "down", corner names, "right and bottom"), not one fact at two lengths, so it is not blocking under the batch 8 ruling |
| Key strictly shortest | 1 of 8 unique (12.5%); 6 of 36 pooled (16.7%, chance 25%) | no cue. qsxi3ivhwc: (1) and (3) differ only in the tall side, "right" against "left", which is the print fact the item tests. No neutral wording equalises it ("on the right/left" and "right-hand/left-hand" keep the gap). Print-caused, as author and solver say |
| Same fact at two lengths in one slot | none: "bar at its foot (L)" / "bar at its head (Γ)" 19/19, "bowl at its head (P)" / "bowl at its foot (Ь)" 20/20, "small circle" / "wide oval" 12/9 (different facts: the shape itself changes; this is why strub25ozv (2) is the unique shortest clause, not a key cue. The author report lists this pair as equal-length, which it is not; harmless), "upward" / "downward" consistent within slots | pass |
| Per-slot medoid / per-feature agreement | 8.5 / 10 (+60 points over 25%) | highest yet. Print-inherent: MSCE's one-change distractors sit round the key (strub25ozv, r8xwad5th4 and tw06el6jnw have the key as the majority in every slot), and the same heuristic works on the images. Ruled as in batches 3–9. On the two odd-one-out items the medoid ties and the least-agreeing figure is not the key |
| Near-twin / unique closest pair | key-holding pairs are MSCE's one-change pairs (qsxi3ivhwc (1)–(3) and (2)–(3)) | print-inherent |
| Odd-feature scan (odd-one-out) | 9dx202nfwk: the unique-valued star slot is (1), not the key; 7s5uyryn6k: none | no cue toward the key |
| Stem-readable options, word overlap | options are "Figure (n)" | none |
| Key positions | (1)×2, (2)×3, (3)×4, (4)×1 | fixed by the print (`fixedOrder`) |
| Numeric families (doubles, factor pairs, midpoints, precision, bounds, magnitudes), statement frequency, match lists | not applicable | — |
| Generator 500-seed sweep, out-of-sample range, `--check` | no generator (`generator: null`, PYQ items) | not applicable |

## 8. Marathi (draft `tr`)

- No clear errors in the ten MR explanations or the three MR hints. The hints are shipped wording, byte-identical to the approved ones.
- For the proofreader: "खूण" for the stroke tick (qsxi3ivhwc) and "उंचवटा" for the bump (nekzisjf58) read naturally.
- `tr.status` stays draft.

## 9. Validator

`node tools/validate-content.js msse-intel --strict --sweep` (run in this worktree at cfd1dbda): **0 errors, 1 warning** (the old `pyq-accept` on pruaz9g6bl). 1224 items: 1163 approved, 10 draft, 31 flagged, 20 retired.

## 10. Feedback (appended lines 3 to 5 of `reports/content/feedback/msse-intel-fix-alt-batch10.jsonl`; lines 1 and 2 untouched)

| Line | Item | To | Severity | Content |
|---|---|---|---|---|
| 3 | batch | author | info | Level, hint (mliicpm697 kept) and cue rulings as above; no edit asked. |
| 4 | 9dx202nfwk | author | minor (non-blocking) | "Only the pattern inside it turns" is loose for (2) (mirrored). Suggested EN "changes" / MR "बदलते" at the next touch. |
| 5 | batch | solver | info | Lines 1 and 2 accepted (closed). Checklist: in odd-one-out explanations, test any statement made about all four figures against the odd figure as well (the 9dx202nfwk opening clause passed the solve as "right"). |

## 11. Spot-check (for the owner)

- **Sample:** seed 20261210. 2% of 10 passed items, rounded up to one, plus a second pick as in batches 8 and 9.
- **Pick 1:** sorted passed ids [7s5uyryn6k, 89dxa3scom, 9dx202nfwk, cigce8qa35, mliicpm697, nekzisjf58, qsxi3ivhwc, r8xwad5th4, strub25ozv, tw06el6jnw]; 20261210 mod 10 = 0 → **msse-intel:7s5uyryn6k (2026 PSS Q56)**.
- **Pick 2:** floor(20261210 / 10) = 2026121; 2026121 mod 9 = 5 over the remaining nine → **msse-intel:qsxi3ivhwc (2022 PUP Q62)**.
- **7s5uyryn6k, what to check:** `img/pss-2026-p2-both-q56.png`.
  - Turn each figure so the arrow head points up. In (1), (2) and (4) the curved line should be on the left and the wavy line on the right; (3) should be the other way round.
  - The explanation should make no "turned copy" or "mirror copy" claim.
  - The hint is the generic odd-one-out hint. Level medium-hard (t3), pack msse-7.
- **qsxi3ivhwc, what to check:** `img/pup-2022-p2-both-q62.png`.
  - (3) should have the tall side on the left, the dot at the right end, the strokes leaning left, the left tick going down-left and the right tick going out to the right.
  - (1) has the same inside but the tall side on the right. (2)'s left tick ends in a small downward hook. (4) has the curve at the bottom.
  - The hint is the generic mirror hint. Level medium-hard (t3).

## Result

**PASS.**

- **Promotable now (10):** msse-intel:mliicpm697, msse-intel:qsxi3ivhwc, msse-intel:9dx202nfwk, msse-intel:cigce8qa35, msse-intel:tw06el6jnw, msse-intel:r8xwad5th4, msse-intel:strub25ozv, msse-intel:nekzisjf58, msse-intel:89dxa3scom, msse-intel:7s5uyryn6k.
  - All are `draft`; the coordinator promotes and the owner approves.
  - `tr.status` stays draft until the Marathi proofread (ten changed MR explanations and three MR hints, which are shipped wording).
- **Error rate in scope:** 0 of 10 items with an open blocking fault (95% Clopper-Pearson 0% to 30.8%).
  - Key errors 0/10 and alt errors 0/10.
  - Explanation errors 0/10 open: two false transform claims and three incomplete or loose sets were fixed by the author and confirmed against the print. One non-blocking loose clause on 9dx202nfwk is logged for the next touch.
  - Level errors 0/10 (seven relabels confirmed). Hint giveaways 0/10 (three replaced, mliicpm697 kept by ruling).
  - Item-level cue faults 0/10. The batch-level length and medoid cues are ruled print-inherent.
