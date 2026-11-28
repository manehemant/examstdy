# Content audit: math-in batch 1 (JEE Main, JEE Advanced), after fix round 1

Auditor: content reviewer (independent of the author and the solver). Run 2026-11-13 to 2026-11-15, on the working tree at HEAD 927098f. `content/math-in/` has no uncommitted changes.

## Verdict: FAIL

No critical faults: all 76 keys are correct and complete, and no item has two defensible answers. The batch still fails on answer cues. Four generator templates (12 live items) let a student find the key with no maths, and the strict sweep (`node tools/validate-content.js math-in --strict --sweep 300`) reports 3 errors, so `tools/review.js promote` cannot accept them yet. One match-list item collapses to a single limit through a one-to-one elimination cue, and one item is two levels too high. The major-fault rate is 14/76 = 18.4%, well above the 1% bar. Do not move any item to `reviewed` until the fix list below is done. The 57 items that passed may be promoted on their own if the developer wants a partial promotion. Their ids are in the scorecards (`verdict: pass`).

## Scope

- Files: `content/math-in/quadratic-equations.jsonl` (38 live items) and `content/math-in/limits-continuity.jsonl` (38 keyed items, 1 set stimulus `pre3djln1g`, 1 retired `hhp0cqz2aj`). That makes 77 live items and 1 retired. 76 items are keyed and scored; the set stimulus was checked as part of its two children.
- Method: every live item (a census, not a sample). I judged them as shipped, from `node tools/build-content.js --include-drafts` → `content-preview/`, dumped with `tests/platform-audit-dump.js` (keyless for the blind solve, then with keys). The build changed no tracked file.
- Read first: `content/SCHEMA.md` (option order, cue table), `content/_templates/REVIEW.md`, `packs/jee-main/{pack.json,facts.md}`, `packs/jee-adv/{pack.json,facts.md}`, both solver reports, and the generator code (`content/math-in/generators/*.js`).
- Counts:

| chapter | mcq-single | mcq-multi | match-list | numeric | total |
|---|---|---|---|---|---|
| quadratic-equations | 23 | 2 | 1 | 12 | 38 |
| limits-continuity | 22 | 2 | 1 | 13 | 38 |

| pack (stored level) | easy | medium | medium-hard | hard | items |
|---|---|---|---|---|---|
| jee-main | 21 | 30 | 7 | 5 | 63 |
| jee-adv | 0 | 0 | 9 | 6 | 15 |

Two items (`14hlp6mgjk`, `posxe359oh`) name both packs. Generated items: 22, from 9 families. Pack counts are keyed live items (the set stimulus and the retired item are excluded).

## Method per item

1. **Blind solve 1.** I solved every item by hand from the keyless shipped dump and recorded my answers before I opened any key. Result: 76/76 matched the stored key. For mcq-multi I compared the full set.
2. **Blind solve 2.** An independent sympy script (my own, not `verify.py`) recomputed every key: limits, one-sided derivative jumps (orders 0 to 4 for `rfbuo8ipi5`), series coefficients, root sets, inequality solution sets, and a numeric k-scan for `3l6ugviatc`. For `su7t3mjkyh` it ran a 200,000-draw random search for counterexamples (37,562 valid draws: `b < 0` failed 18,768 times; `c > 0` was never true; `a < 0` and `9a+3b+c < 0` always held). For `wznmbwraf1` the symbolic kink count misfired, so I rechecked it with numeric one-sided slopes (3 kinks). Result: 76/76 agree.
3. **Numerical-answer rules.** All 23 jee-main numeric items have `integer: true` and integer keys, as JEE Main Section B requires. The 6 jee-adv numeric items use `decimals: 2`. Where truncation and rounding differ, both are listed: `g15jmlc645` (9√3 = 15.588, so 15.58 and 15.59) and `8vp55ttomt` (8/3, so 2.66 and 2.67). In the others the two agree: 1/3 → 0.33, 7/12 → 0.58, 1.0545 → 1.05, 1.5.
4. **mcq-multi key sets and counts.** The four sets are `rfbuo8ipi5` {twice differentiable at π, differentiable everywhere}, `419oduo1hd` {f(c)=c, f(c)=c²}, `51o430d2vb` {3 statements} and `su7t3mjkyh` {a<0, 9a+3b+c<0}. Each is complete and exact. The key counts are 2, 2, 3, 2, so the cue-count rule does not fire with 4 items. Future batches should include 1-key and 4-key items.
5. **Match-list consensus.** For both items I counted, per row, how the options split, and checked one-to-one validity (see fault F2).
6. **Statement-subset majority.** Not applicable: the batch has no statement-combination items.
7. **Generator key-rank sweep.** `run.js` has no sample mode (`--dump` only prints the 22 spec seeds), so I drew every family's `make(seed)` directly for seeds 1 to 300. The auditor scripts (`mathin_sweep.js`, `verify_keys.py`) stayed in the session scratchpad, since this run writes only under reports/content/. To reproduce the sweep, call `FAMILIES[name].make(seed)` from `quadratic.js` and `limits.js` for seeds 1 to 300 and rank `check.optionValues` (or `optionCoeffs`). I recorded the key's rank among the sorted option values, and for each family I tested a no-math heuristic. I also ran the validator's own sweep (`--strict --sweep 300`).
8. **Levels.** I rated each item 1 to 5 against the pack bands in `pack.json`: jee-main default [1, 4]; jee-adv default [3, 5], ladder easy / medium / medium-hard / hard, default medium-hard. I report a relabel as definite when I am confident it is at least one ladder step off, and as advisory otherwise.
9. **Explanations, hints and why texts.** I read every one against the key and against the option each is attached to (in shipped order).
10. **Originality.** I judged from my own knowledge of JEE Main and Advanced papers (AIEEE 2002 onward) and of standard Indian textbooks (NCERT, RD Sharma, Cengage, Arihant). I did not do a fresh web search; the fix-1 solver searched the 22 rewritten items.

## Scorecards

File: `reports/content/2026-11-13-math-in-batch1-audit.scorecards.jsonl` (76 lines).

| verdict | n |
|---|---|
| pass | 57 |
| flag | 19 |
| fail | 0 |

Of the 19 flagged items, 13 are answer cues (12 template plus c26h0tn1be, all major) and 6 are level-only: 1sc7jowbrf (major, two steps) and 5 minor relabels.

Toughness distribution, my rating:

| test | t1 | t2 | t3 | t4 | t5 |
|---|---|---|---|---|---|
| JEE Main only (61) | 6 | 32 | 23 | 0 | 0 |
| JEE Advanced only (13) | 0 | 0 | 9 | 4 | 0 |
| both (2) | 0 | 0 | 0 | 2 | 0 |

The jee-adv portion is mostly JEE Main-hard material. In my rating 9 of 15 sit at the bottom of the [3, 5] band, and no item reaches t5.

## Human spot check

2% of the 57 passed items, rounded up to 2, drawn with seed 20261115: **math-in:n6o194zc12, math-in:lfq53zamhi**. No earlier human checks exist for this bank, so no miss rate can be measured yet.

## Error rate

Faults are items with a critical or major fault (the convention in `queue.md`). Intervals are 95% Wilson.

| scope | major faults / items | rate [95% CI] |
|---|---|---|
| overall | 14 / 76 | 18.4% [11.3, 28.6] |
| quadratic-equations | 7 / 38 | 18.4% [9.2, 33.4] |
| limits-continuity | 7 / 38 | 18.4% [9.2, 33.4] |
| jee-main items | 13 / 63 | 20.6% [12.5, 32.2] |
| jee-adv items | 1 / 15 | 6.7% [1.2, 29.8] |
| critical (keys) | 0 / 76 | 0.0% [0.0, 4.8] |

With minor faults included (5 more definite relabels): 19 / 76 = 25.0% [16.6, 35.8].

## Faults

### F1. Generator answer cues (category: choices; severity: major; template fault, 12 live items, 4 families)

Sweep of seeds 1 to 300 per family. Rank is the key's position among the sorted option values (A = smallest).

| family | items | key rank A/B/C/D | no-math rule | hits |
|---|---|---|---|---|
| lim-factor | xb9rputx80, s66156gjd5, 18fp56702a | 88 / 157 / 55 / 0 | the key is the option whose double is also an option (d2 = 2·key, d3 = 2a·key) | 229/300; 3/3 live |
| lim-sqrt-diff | agnuwcyy6o, lgz9okmzb0, y2q6sjqebj | 47 / 196 / 57 / 0 | the same rule (d1 = 2·key); d2 = (p+q)/2 always exceeds the key | 279/300; 3/3 live |
| quad-sum-squares | bvvy08kk6g, 03pq6mmmeu, gr3fwkel6p | 59 / 0 / 241 / 0 | d3 = (b²−2c)/a always exceeds the key; d1, d2, key are collinear with the key at the end nearer d2, so the key is always rank A (c > 0) or C (c < 0) | 300/300; 3/3 live |
| quad-shift-roots | rdsqc1qjne, 2s2qakgopd, hbuo0kvzbd | positions 88 / 71 / 64 / 77 (text options, shuffled) | exactly two options share the x-coefficient (key and the dropped-h² distractor); take the one with the larger constant term (the key adds h² > 0) | 300/300; 3/3 live |

The validator agrees on the first three: `--strict --sweep 300` reports 3 `cue-rank` errors (lim-factor, lim-sqrt-diff and quad-sum-squares never key the largest value; quad-sum-squares keys rank 3 in 80% and never rank 2). quad-shift-roots is not caught by `cue-rank` because its options are text equations. The solver's batch and fix-1 reports checked only the 2 to 3 live items per family. The fix-1 claim that the key-rank cue was fixed covers lim-one-inf only.

Families that are clean: lim-one-inf v2 (rank 69 / 69 / 84 / 78 as written; it also ships shuffled, since `e^{…}` options are not read as numbers), and the numeric families quad-cube-sum, quad-equal-roots-k, lim-trig and diff-piecewise-ab (no options). Capacity note: lim-trig yields only 8 distinct answers over 300 seeds, which is fine for 2 items but not for more.

Suggested fix:
- lim-factor and lim-sqrt-diff: replace the "×2" distractor with one that is not a fixed multiple of the key, and add a distractor that is larger than the key by construction (for lim-sqrt-diff, e.g. (q−p)/2, the sign slip, sorted in), so that every rank gets about 25%.
- quad-sum-squares: replace d2 (b² − ac)/a² by an error that lands on the other side, e.g. (b² − 2ac)/a with the a² slip on the other term, or −key from a sign slip on b. Then re-sweep until the rank is uniform.
- quad-shift-roots: break the shared-coefficient pairing. Make the dropped-h² distractor also carry a sign slip in b, or add a second distractor with the key's constant term, so that neither coefficient singles out the key.
- Re-run `--strict --sweep 500` and my heuristic check. Regenerate the 12 items with `rev + 1`, a revisions entry and `resetProgress: true` (options change).

### F2. c26h0tn1be: one-to-one elimination cue (category: choices; severity: major; single item)

As shipped, the options are: A "A-2, B-6, C-2, D-1"; B "A-5, B-4, C-2, D-1" (key); C "A-2, B-6, C-2, D-3"; D "A-5, B-4, C-2, D-3". Options A and C send two List I rows to List II 2. A student who assumes each List II entry is used at most once (the usual reading in JEE Advanced match-lists) is left with B and D, which differ only in row D. Knowing (cos x)^{1/x²} → e^{−1/2} then answers a four-limit item. Row C (C-2) is the same in every option, so it is never tested. The consensus cue itself is gone: rows A, B and D split 2-2.

Fix: rebuild the options so that every option is a valid one-to-one matching and the key cannot be found from a single row. For example, use the List II decoys ln 5 and e^{1/2} in different rows across options, and let row C vary in at least two options.

`f3frvxy6wx` is clean: all four options are one-to-one, the A/D coupling reflects real mathematics (the {−1, 2} set and the (−1, 2) interval), and at least two rows are needed.

### F3. Levels (category: level)

Major (two or more steps off):
- **1sc7jowbrf**: jee-main hard t4 → **medium t2**. One condition, f(1) < 0, and the hint states that rule outright.

Minor (definite, one step):
- **sau94ba2sh**: jee-main medium (t2) → **easy t1**. The label and toughness disagree, and it is a one-step conjugate.
- **tgali01ssa**: jee-main hard t4 → **medium-hard t3**. Three textbook location-of-roots conditions.
- **aw8wy98fy3**: jee-adv hard t4 → **medium-hard t3**. A routine Maclaurin expansion of ln cos x; agrees with the fix-1 solver.
- **86fgn791la**: jee-adv hard t5 → **medium-hard t4**. Constant and linear terms of one series; t5 is not justified.
- **su7t3mjkyh**: jee-adv medium-hard t4 → **medium t3**. D < 0 gives ac > 0, which with a + c < 0 settles everything in one line; the fix-1 solver agrees.

Advisory (author's call): naov0v240x and m64758zb0a, jee-main medium-hard → medium; pdcird82tk, jee-main hard → medium-hard; c26h0tn1be, jee-adv → medium; wiwn2fc87m, jee-adv hard → medium-hard; 51o430d2vb, jee-adv hard → medium-hard; f3frvxy6wx, jee-adv hard → medium-hard; dty0l54gkm and 8vp55ttomt, jee-adv medium-hard t4 → medium t3. On the pack level, the next jee-adv batch needs genuine t4 and t5 items: multi-concept limits, and parameter problems with case analysis.

### F4. Minor notes (no verdict change)

- Template twins: n6o194zc12 and wn36fficld, sow460sju2 and im5idychhh, and ub116xa1ht and xydi5ji6lq (same numerator, 1 − cos 6x). This is acceptable, but practice sets should not serve twins back to back.
- The 1sc7jowbrf hint gives the method away. Once it is relabelled medium, soften it, e.g. "Where is an upward parabola negative?".
- The match-list items number List II 1 to 6. SCHEMA.md's Statement-labels section says List II takes I, II, III, IV. JEE Advanced 2025-26 papers print (1) to (5), and the validator accepts it, so either update SCHEMA.md or the items.
- Originality: nothing looks copied. Close-to-classic stems that remain are generic textbook forms that nobody owns: (x + |x|)/x, [x] + [−x], [x²] on (0, 3), the fixed-point property, and the no-real-roots sign argument in su7t. posxe359oh and 21tgdwnhfo echo PYQ templates with different expressions and answers; acceptable.
- Explanations, hints and why texts: all 76 agree with the key, and every why text fits the option it ships with. None names an option by letter.

## Fix list for satprep-developer (template faults first)

1. **lim-factor generator** (3 items: xb9rputx80, s66156gjd5, 18fp56702a). Remove the 2·key distractor pattern and add a distractor above the key, so the key rank is uniform. Re-sweep, then regenerate with rev+1 and resetProgress.
2. **lim-sqrt-diff generator** (3 items: agnuwcyy6o, lgz9okmzb0, y2q6sjqebj). Same fix.
3. **quad-sum-squares generator** (3 items: bvvy08kk6g, 03pq6mmmeu, gr3fwkel6p). Build distractors that straddle the key, so that ranks B and D occur.
4. **quad-shift-roots generator** (3 items: rdsqc1qjne, 2s2qakgopd, hbuo0kvzbd). Break the shared-x-coefficient / larger-constant pairing.
5. Make `--strict --sweep 500` pass with 0 errors. Consider extending `tools/generator-sweep.js` to text-option templates with a shared-component check, which would have caught item 4.
6. **c26h0tn1be**. Rebuild the options as one-to-one matchings that need at least two rows; let row C vary. Change the jee-adv level to medium at the same time (advisory).
7. **Relabels** (difficulty only; each needs a rev+1 entry without resetProgress):
   - 1sc7jowbrf: jee-main hard t4 → medium t2 (major), and soften the hint.
   - sau94ba2sh: jee-main medium t2 → easy t1.
   - tgali01ssa: jee-main hard t4 → medium-hard t3.
   - aw8wy98fy3: jee-adv hard t4 → medium-hard t3.
   - 86fgn791la: jee-adv hard t5 → medium-hard t4.
   - su7t3mjkyh: jee-adv medium-hard t4 → medium t3.
8. Advisory relabels from F3, at the author's discretion.
9. Re-solve only the changed items (12 regenerated plus c26h0tn1be). Then a change audit, after which the batch can move to `reviewed`.

## Not checked

- No fresh web search for originality; I relied on my own knowledge and the fix-1 solver's searches.
- Hindi translations: there are none in this batch.
- No live response data, so no IRT comparison.
- Rendering was checked through the build dump, not in a browser. KaTeX parses (the validator reports no errors), but I did not inspect the display visually.
- The retired item hhp0cqz2aj was checked only for status: retired, with `provenance.pyq` set, and absent from the shipped preview.
