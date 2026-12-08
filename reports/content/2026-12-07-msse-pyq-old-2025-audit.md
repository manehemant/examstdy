# MSSE old-format 2025 PYQ (PUP Class 5, PSS Class 8, Papers 1-2): final quality audit

Date: 2026-12-07. Reviewer: xp-quality-reviewer. Branch reviewed: `msse-pyq-old-2025` at 9b21104a (author fix round 29d6dd7a).
Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2025.jsonl`, 411 items (3 retired by MSCE cancellation: r505ncpm4i, rvtrfq9a93, j1b0cxhyk6; 408 live).
Inputs read: content/PIPELINE.md, content/SCHEMA.md, packs/msse/facts.md, the solver report (reports/content/solver/msse-pyq-old-2025-2026-12-07.md), the 122 feedback lines and their fixes, and the Feb 2026 audit (origin/msse-pyq-old-review) for method.

## Verdict: FAIL for the batch as a whole

The keys are sound: 0 wrong official keys in 408 live items. But 45 items are held:
- 33 with hint giveaways at toughness 2 or above (one of them, hjauu5i9ja, also an alt-text leak);
- 8 level mismatches (7 medium t2 items that play easy, 1 hard t4 that plays medium; y2qtj4z1qf is also hard-plays-medium but is held for its hint);
- 1 with two defensible answers and no key_disputed (n08vbk2y99);
- 3 unverified facts (tjzgzj5wc2, w656hvjzj0, u1g2796mtk).

363 items may be promoted now: all non-retired items except the 45 below. Nine of them are status flagged and need the coordinator to clear the flag (section 7).

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key | 0 / 408 | 0.0% | 0.0-0.9% |
| Fail (blocking defect) | 37 / 408 | 9.1% | 6.7-12.3% |
| Held (fail or blocking flag) | 45 / 408 | 11.0% | 8.3-14.4% |

Scorecard verdicts over 411 lines: 363 pass, 8 flag, 37 fail, 3 retired. Per paper: PUP P1 96/1/3, PUP P2 93/0/10, PSS P1 82/6/10, PSS P2 92/1/14 (pass/flag/fail).

Platform: the Feb 2026 per-exam pin defect does not touch 2025 (PSS 2025 gives inPractice=true), so the floor (toughness 1) and key_disputed gates apply to these items as intended.

## 1. Keys (blind, from a keyless copy)

Method: I stripped key, explanation, why, hint, answer, correct, solution, note(s), key_note, key_dispute, key_disputed, optionMarks, factCheck, review and revisions at every level (content.en and content.mr), then solved all 408 live items: figure items from the images, numerics by script, the triangle and line counts with a line-triple counter.

Result: 394 blind answers, all matching the official key or an MSCE-accepted alternate (zw40koudbo, 5o0e1x8tiu, u6nidhf33z, xrisr41gi6, 204ij9dgq6, flz8gvurbe, 2hpwsu8z11). Three differences were my own slips and the key stands on re-solve: g0o6q57gk5 (mirror = option 4), ehms5lunh1 (mirror = option 1), p4i81z69f4 (6 drops, 7 hearts, 3 moons, 5 circles, each group less 1 = option 3). Items I could not solve blind were checked against the explanation and figure: bev3ll2ll5, lrrocognrn, w656hvjzj0, 8p9cqd99yj (two-rule multi-key, matches the stated set), 6zlst9d1dd and fm4eskjq4j (key_disputed), ei8333fmpu (figure consistent with (3)).

All 25 mcq-multi sets match exactly. optionMarks on the accepted-alternate items match MSCE's final key; on 204ij9dgq6, zw40koudbo and 5o0e1x8tiu the weaker accepted answer stays in key.correct, which is not a blocker (the full paper scores by optionMarks).

## 2. Level and toughness-1 marking

No item is labelled easy. Live toughness: PUP P1 t1 40, t2 13, t3 39, t4 8; PUP P2 38/12/29/24; PSS P1 24/12/40/22; PSS P2 28/8/34/37. The 77 toughness-1 changes in 29d6dd7a are right, but the marking is still **incomplete**: seven medium t2 items play easy (one step, one word): `msse-math:yilox22vam` (36% of 450), `msse-math:y7zawxa8tq` (sum of hours), `msse-math:o3lla7bvej` (midpoint square = half), `msse-math:6t6n2kl4fv` (one division), `msse-en:cyby917gqp` (opposites of light), `msse-mr:heaj12zua9` (one-word vocabulary), `msse-en:9bm2idp44f` (11 a.m. + 1 h 40). `msse-math:v50rbznleu` is labelled hard t4 but plays medium. `msse-en:y2qtj4z1qf` (passive voice, hard t4) plays medium too.

## 3. Explanations (EN and MR) and text

Every numeric explanation contains its key (qygsntewoq writes 38.5 for 38.50, fine), and the language explanations agree with the keys in both languages. Minor, non-blocking notes:
- z55htd4unk: 'AD' from 48 is arguably a word; say it is an abbreviation;
- fjpmvorntd: the '?' is printed in the booklet; accepted;
- u1g2796mtk and w656hvjzj0: explanations are circular (they only cite MSCE's key); held under facts.

## 4. Figures and the 8 cropped images

The eight crops in 29d6dd7a (pup-2025-p2-mr-q2, pup-2025-p2-both-q26/41/43/44/45/74/75) were checked against their items: none loses a part needed to solve. Remaining note: w7fqu052a3 (q67, not one of the crops) still carries the printed English question line '67. ...' (minor). Alt texts: hjauu5i9ja lists the ray angles, which does the work (held, as in the Feb 2026 standard); n08vbk2y99 calls the outer frame 'a large square outline' while the drawing is stretched (held, section 6).

## 5. Hints (hint-plus-options test, with word overlap)

**33 hints at toughness 2 or above are giveaways.** The line used: a hint fails if, with the options, it leaves only the key or settles a row; if it names the rule of a rule-discovery item (series, analogy, code, figure-number patterns); if it removes the item's only trap; or if, on a computation item, only one trivial step remains. Method hints that leave real work (formulas, 'find the cost price first') pass.

`msse-en:sq33zzp0nk`, `msse-math:b0obrtpogm`, `msse-math:yme2e283ej`, `msse-math:fybmympt0x`, `msse-math:hhp0cvfyxa`, `msse-mr:md3i0xvrho`, `msse-mr:v8rgtq8av7`, `msse-mr:dkd01yar8t`, `msse-mr:204ij9dgq6`, `msse-mr:4kabnabzll`, `msse-en:f92qea9gnm`, `msse-en:y2qtj4z1qf`, `msse-en:m1akpd5xv1`, `msse-intel:8p9cqd99yj`, `msse-intel:2hpwsu8z11`, `msse-intel:rhsgpaf0ow`, `msse-intel:pjsjmri33t`, `msse-intel:v9m0edsxvo`, `msse-intel:ymed6pa07b`, `msse-intel:unlkijm9va`, `msse-mr:un4fxdrmi3`, `msse-mr:cn2w1aexy1`, `msse-mr:stk0190f10`, `msse-math:16rspwnnde`, `msse-math:vbupl5c4h9`, `msse-math:hjauu5i9ja`, `msse-en:020mrajfee`, `msse-intel:kmwjw674yf`, `msse-intel:876jzs16du`, `msse-intel:wlsbsnp5q0`, `msse-intel:5167fpcskh`, `msse-intel:5nlbiera9o`, `msse-intel:2whfo98l4g`

Examples: 4kabnabzll 'is the second word a noun?' leaves only मुग्ध-निरागस; f92qea9gnm 'try the first column and the diagonals' points to INDIGO and WHITE; cn2w1aexy1 'which verb is it formed from' shares its sense with धातुसाधित; rhsgpaf0ow 'combine the product and the sum of the digits' is the whole rule; vbupl5c4h9 'draw a rope with 3 pieces' removes the cuts = pieces - 1 trap.

Minor hint notes (not blocking): qwc4dnsjwx (misleading), rpehi8kgcx and omh12vskhg (close to the rule), b0waqkxwq6 (names the trap, but two counts remain), 8vm0v75yb5 (defines a noun).

## 6. Flag rulings

- **so8vvijj8x: may leave flagged.** The explanation now states the rule (blocks of six signs, each the previous block moved two places right); I verified it: gaps □ ∆ □ = (1). The hint names only the method.
- **e60md0yaqq: may leave flagged.** The rule 'all three parts the same kind of shape' is stated and I reached (3) independently.
- **n08vbk2y99: hold.** The outer frame is 263x285 px and reads as a square while the 4x4 block is 263x228 px; with the alt's 'a large square outline' and the hint's 'count up to the whole figure', 14 is defensible beside 13. It needs key_disputed plus alt and hint fixes.
- tjzgzj5wc2 and w656hvjzj0 stay flagged (fact-checker lines open). u1g2796mtk is also still flagged, and no fact-checker line exists for it; one is now sent.
- Import flags carried by key_disputed (rvc4npze0y, k61wm0pofe, aniorm5qcm, rtb5620njz, x8lgc40upv, 6zlst9d1dd, o131chqbfl): the coordinator may clear them; full paper only.

## 7. Releasable

All non-retired items except the 45 held. Of the 363:
- 11 are key_disputed (full paper only): xrisr41gi6, 3pvfnz69ur, 6zlst9d1dd, fm4eskjq4j, o131chqbfl, rvc4npze0y, k61wm0pofe, aniorm5qcm, rtb5620njz, x8lgc40upv, wacv11dhe9;
- 129 more are toughness 1 (full paper only);
- 223 are practice-eligible (toughness 2 or more and not disputed);
- 9 are status flagged and need the coordinator to clear the flag first: so8vvijj8x, e60md0yaqq, 6zlst9d1dd, o131chqbfl, rvc4npze0y, k61wm0pofe, aniorm5qcm, rtb5620njz, x8lgc40upv.

## 8. No-solve cues (383 single-key items; 25 mcq-multi scored apart)

Official options, so cues are warnings only and the options cannot be edited.

| Rule | Fires | Accuracy | Guess | Lift |
|---|---|---|---|---|
| Longest option | 191 | 30.4% | 27.0% | +3.4 |
| Shortest option | 168 | 25.6% | 26.9% | -1.3 |
| String medoid (word consensus) | 249 | 32.5% | 26.7% | +5.8 |
| Per-part consensus | 6 | 33.3% | 25.0% | +8.3 |
| Numeric rank 1 / 2 / 3 / 4 | 134 | 20.9 / 27.6 / 34.3 / 23.1% | 26.5% | -5.6 / +1.1 / +7.8 / -3.4 |
| Factor hub (x2, x3, x4, x5, x10) | 32 | 15.6% | 25.0% | -9.4 |
| Midpoint | 72 | 22.2% | 25.3% | -3.1 |
| Lone multiple of 10 | 27 | 25.9% | 25.0% | +0.9 |
| Lone whole number | 1 | 0% | 25.0% | n=1 |
| Near-twin (key in unique closest pair) | 71 | 64.8% | 53.8% | +11.0 |

Key positions (single): A 88, B 98, C 97, D 100. mcq-multi pairs: BC 7, AD 5, BD 5, CD 3, AC 3, AB 2. Every numeric rank takes the key. No rule is 15 points over guess, and none rules an option out at near zero (factor hub 5/32 is under guess but not near zero). No generator applies: every item is origin pyq.

## 9. Validator

`node tools/validate-content.js <bank> --strict --sweep`: 0 errors for msse-mr, msse-en, msse-math and msse-intel; the only warnings (2 per bank) are that packs/msse-4 and msse-7 pack.json are not on this branch. No generator `--check` applies.

## 10. Held IDs (45), with reasons

- `msse-en:cyby917gqp` (PSS Class 8 Paper 1 Q4, t2, flag): level-mismatch
- `msse-en:sq33zzp0nk` (PSS Class 8 Paper 1 Q9, t3, fail): hint-giveaway
- `msse-math:6t6n2kl4fv` (PSS Class 8 Paper 1 Q32, t2, flag): level-mismatch
- `msse-math:b0obrtpogm` (PSS Class 8 Paper 1 Q35, t3, fail): hint-giveaway
- `msse-math:y7zawxa8tq` (PSS Class 8 Paper 1 Q45, t2, flag): level-mismatch
- `msse-math:yme2e283ej` (PSS Class 8 Paper 1 Q49, t3, fail): hint-giveaway
- `msse-math:v50rbznleu` (PSS Class 8 Paper 1 Q54, t4, flag): level-mismatch
- `msse-math:fybmympt0x` (PSS Class 8 Paper 1 Q60, t4, fail): hint-giveaway
- `msse-math:hhp0cvfyxa` (PSS Class 8 Paper 1 Q66, t3, fail): hint-giveaway
- `msse-math:o3lla7bvej` (PSS Class 8 Paper 1 Q71, t2, flag): level-mismatch, fact-unverified
- `msse-mr:md3i0xvrho` (PSS Class 8 Paper 1 Q4, t3, fail): hint-giveaway
- `msse-mr:v8rgtq8av7` (PSS Class 8 Paper 1 Q8, t3, fail): hint-giveaway
- `msse-mr:dkd01yar8t` (PSS Class 8 Paper 1 Q10, t3, fail): hint-giveaway
- `msse-mr:204ij9dgq6` (PSS Class 8 Paper 1 Q11, t4, fail): hint-giveaway
- `msse-mr:4kabnabzll` (PSS Class 8 Paper 1 Q16, t4, fail): hint-giveaway
- `msse-mr:heaj12zua9` (PSS Class 8 Paper 1 Q23, t2, flag): level-mismatch
- `msse-en:f92qea9gnm` (PSS Class 8 Paper 2 Q2, t3, fail): hint-giveaway
- `msse-en:y2qtj4z1qf` (PSS Class 8 Paper 2 Q12, t4, fail): hint-giveaway, level-mismatch
- `msse-en:9bm2idp44f` (PSS Class 8 Paper 2 Q13, t2, flag): level-mismatch
- `msse-en:m1akpd5xv1` (PSS Class 8 Paper 2 Q20, t2, fail): hint-giveaway
- `msse-intel:8p9cqd99yj` (PSS Class 8 Paper 2 Q33, t4, fail): hint-giveaway
- `msse-intel:2hpwsu8z11` (PSS Class 8 Paper 2 Q35, t4, fail): hint-giveaway
- `msse-intel:rhsgpaf0ow` (PSS Class 8 Paper 2 Q41, t4, fail): hint-giveaway
- `msse-intel:pjsjmri33t` (PSS Class 8 Paper 2 Q57, t3, fail): hint-giveaway
- `msse-intel:v9m0edsxvo` (PSS Class 8 Paper 2 Q72, t4, fail): hint-giveaway
- `msse-intel:ymed6pa07b` (PSS Class 8 Paper 2 Q73, t4, fail): hint-giveaway
- `msse-intel:unlkijm9va` (PSS Class 8 Paper 2 Q74, t3, fail): hint-giveaway
- `msse-intel:w656hvjzj0` (PSS Class 8 Paper 2 Q30, t4, fail): fact-unverified
- `msse-mr:un4fxdrmi3` (PSS Class 8 Paper 2 Q2, t3, fail): hint-giveaway
- `msse-mr:cn2w1aexy1` (PSS Class 8 Paper 2 Q5, t3, fail): hint-giveaway
- `msse-mr:stk0190f10` (PSS Class 8 Paper 2 Q9, t3, fail): hint-giveaway
- `msse-math:16rspwnnde` (PUP Class 5 Paper 1 Q48, t3, fail): hint-giveaway
- `msse-math:yilox22vam` (PUP Class 5 Paper 1 Q55, t2, flag): level-mismatch
- `msse-math:vbupl5c4h9` (PUP Class 5 Paper 1 Q60, t3, fail): hint-giveaway
- `msse-math:hjauu5i9ja` (PUP Class 5 Paper 1 Q62, t4, fail): hint-giveaway, alt-text-leak
- `msse-en:020mrajfee` (PUP Class 5 Paper 2 Q14, t3, fail): hint-giveaway
- `msse-intel:tjzgzj5wc2` (PUP Class 5 Paper 2 Q31, t4, fail): fact-unverified
- `msse-intel:kmwjw674yf` (PUP Class 5 Paper 2 Q34, t3, fail): hint-giveaway
- `msse-intel:876jzs16du` (PUP Class 5 Paper 2 Q39, t3, fail): hint-giveaway
- `msse-intel:wlsbsnp5q0` (PUP Class 5 Paper 2 Q50, t4, fail): hint-giveaway
- `msse-intel:5167fpcskh` (PUP Class 5 Paper 2 Q51, t4, fail): hint-giveaway
- `msse-intel:5nlbiera9o` (PUP Class 5 Paper 2 Q65, t4, fail): hint-giveaway
- `msse-intel:n08vbk2y99` (PUP Class 5 Paper 2 Q75, t4, fail): ambiguous (needs key_disputed)
- `msse-intel:2whfo98l4g` (PUP Class 5 Paper 2 Q61, t3, fail): hint-giveaway
- `msse-mr:u1g2796mtk` (PUP Class 5 Paper 2 Q13, t3, fail): fact-unverified

## 11. 2% human spot-check (owner)

Seed 20261207, drawn from the 352 passed items that are not key_disputed (ceil 2% = 8): `msse-en:uvzjgzpzut`, `msse-en:ihsplctcr8`, `msse-en:sf2escgaqp`, `msse-en:sd4x6cf78l`, `msse-mr:qwc4dnsjwx`, `msse-intel:w7fqu052a3`, `msse-intel:so8vvijj8x`, `msse-intel:rpehi8kgcx`.

## 12. Feedback written

53 open lines appended to reports/content/feedback/msse-pyq-old-2025.jsonl: 46 to author (32 hint rewrites, hjauu5i9ja alt and hint, 8 toughness, n08vbk2y99 key_disputed with alt and hint, plus 4 minor image, hint and explanation notes), 5 to fact-checker (tjzgzj5wc2, w656hvjzj0, u1g2796mtk, and minor lrrocognrn, bev3ll2ll5), 1 to solver (the missed giveaways, the alt leak and ambiguity, and t2 items that play easy) and 1 to coordinator (flag clears). Per-item verdicts are in 2026-12-07-msse-pyq-old-2025-audit.scorecards.jsonl.

---

# Round 2 re-review (2026-12-07), msse-pyq-old-2025 at 67d9bfe3 (content fixes 0da08ffd)

Scope: the 45 held items plus every item changed since 9b21104a, 58 items in all (55 changed, and the 3 fact-held items, which are unchanged). Each change was diffed field by field against 9b21104a; options and keys are unchanged, so the round-1 blind keys and cue tables still apply. Round-2 lines are appended to the scorecards with `"round": 2`.

## Verdict: FAIL (4 items still held); 404 of 408 live items releasable

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key | 0 / 408 | 0.0% | 0.0-0.9% |
| Held after round 2 | 4 / 408 | 1.0% | 0.4-2.5% |
| Regressions introduced by 0da08ffd | 0 / 55 | 0.0% | 0.0-6.5% |

## What was checked

- **Hints (33 rewritten, en and mr):** every new hint passes the hint-plus-options test. Each one names the kind of work ("try operations on the digits until all three examples fit", "recall the definition and test each line") without the rule, the deciding property or the trap, and none shares words with its key. yme2e283ej ("factorise the numerator") passes narrowly. rpehi8kgcx and qwc4dnsjwx (minor notes) are also fixed.
- **Levels:** yilox22vam, y7zawxa8tq, o3lla7bvej, 6t6n2kl4fv, cyby917gqp, heaj12zua9 and 9bm2idp44f are now toughness 1. v50rbznleu and y2qtj4z1qf are now medium-hard t3, which matches the work.
- **n08vbk2y99:** now key_disputed, with a key_dispute naming 13 vs 14. The alt describes the outline as taller than it is wide, and the hint no longer says "up to the whole figure". The explanation gives both counts. It passes as full paper only, but its `review.status` is still `flagged`, so the coordinator has to clear it on promotion.
- **hjauu5i9ja:** the alt text no longer lists the angles, and the hint no longer gives the count formula. It passes.
- **Image and text:** the q67 image (w7fqu052a3) is recropped and the figure is complete. The z55htd4unk explanation now says that AD is an abbreviation; it has a small redundancy, which does not block.
- **Flags cleared:** so8vvijj8x, e60md0yaqq, 6zlst9d1dd, o131chqbfl, rvc4npze0y, k61wm0pofe, aniorm5qcm, rtb5620njz and x8lgc40upv are now draft, as I ruled. Their content is unchanged.
- **Validator:** `--strict --sweep` gives 0 errors on msse-mr, msse-en, msse-math and msse-intel. The same 2 pack.json warnings per bank remain.

## Still held (4)

- `msse-intel:tjzgzj5wc2`: unverified fact. It is unchanged and still flagged, and its fact-checker lines are open.
- `msse-intel:w656hvjzj0`: unverified fact. It is unchanged and still flagged, and its fact-checker lines are open.
- `msse-mr:u1g2796mtk`: unverified fact. It is unchanged and still flagged, and its fact-checker line is open.
- `msse-en:m1akpd5xv1`: level mismatch (flag). The new hint is clean. But the item is medium t2 and is still decided by one obvious marker: the one "!" sentence among three imperatives. Round 1 already noted this. Set it to toughness 1.

## Releasable

All non-retired items except the 4 above: 404 items.
- 12 are key_disputed and go in the full paper only: xrisr41gi6, 3pvfnz69ur, 6zlst9d1dd, fm4eskjq4j, o131chqbfl, rvc4npze0y, k61wm0pofe, aniorm5qcm, rtb5620njz, x8lgc40upv, wacv11dhe9 and n08vbk2y99.
- 136 are toughness 1 and also go in the full paper only.
- 256 are practice-eligible.
- One item, n08vbk2y99, still needs its flag cleared.

## Spot-check

Round-1 sample unchanged. Round-2 addition (seed 20261207, 2% of the 46 round-2 passes that are not key_disputed): `msse-intel:5nlbiera9o`.

## Feedback written

2 open lines:
- to author: m1akpd5xv1 toughness;
- to coordinator: clear the n08vbk2y99 flag on promotion.

The 3 fact-checker lines from round 1 stay open.
