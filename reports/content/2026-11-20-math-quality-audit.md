# SAT Math quality and variety audit (2026-11-20)

The owner's feedback was: "Even Maths has very repetitive questions and mediocre ones." This audit confirms it.

**Verdict: FAIL on quality.** The keys pass: 0 wrong keys in 224 blind solves and in 6,874 recomputed items. The problems are level, coverage and variety:

- **Below level.** 35% of the bank is below SAT level (toughness 1, pre-algebra fluency).
- **Off the blueprint.** 10% (1,552 items: arithmetic, number theory, scientific notation) is not digital SAT content at all.
- **No hard items.** The bank has no item at real SAT-hard level, and only 241 (1.6%) are medium-hard.
- **Tags too high.** 60% of the difficulty tags rate the item higher than the effort it takes. 1,416 items tagged hard take SAT-easy effort.
- **Missing skills.** Whole blueprint skills are missing: circle equations, radians, sphere and cone volume, special right triangles, linear inequalities (2 items), systems with a parameter or a solution count, rational and radical equations, exponential models, sampling and margin of error, study design, standard deviation, box and dot plots.
- **Weak distractors and explanations.** About half the distractors are mechanical ±1 or random numbers rather than named errors. Explanations show the computation but rarely the method.

## Scope

- **Data:** `data/v4/math.json` on `origin/repetition-fixes` at f1ea5b0, read from a temporary detached worktree. The main tree's branch was not touched. 15,306 items in 19 topics, 152 families (topic plus hint code) and 603 build templates (row `f`).
- **Structural check:** `node tests/validate-bank.js` reports ALL CHECKS PASSED. It recomputed 2,256 template answers and 5,207 figure answers, with 0 wrong.
- **Full-bank census (every item):** for each family I counted size, difficulty split, distinct wordings (`frame`) and distinct items once names and numbers are masked (`cloneKey`, from `tools/repetition-lib.js`). I also measured:
  - typed-answer share
  - how many items have no context and no figure
  - distractors with an error rationale, and bare off-by-one distractors
  - explanation length
  - key position
  - wording defects
  - a skill census against the blueprint, by keyword scan
- **Independent recompute (whole bank):** my own parser and solver ran over 34 text families (linear, function, expression-equivalence, statistics, percent, ratio, system, quadratic, number and geometry stems). It covers **6,874 items: 0 wrong keys, 0 choices equivalent to the key**. It does not read the explanations. The other 2,232 text items have no figure but use stem forms the parser doesn't read; the 7,400 figure items are covered by the validator.
- **Blind sample:** stratified by topic × stored difficulty, 4 items per cell, 56 cells (systems/easy is empty). Seed **20261120** (mulberry32, Fisher–Yates per cell). **224 items:** 79 typed-answer and 72 with a figure.

| Domain (my mapping) | easy | medium | hard | total |
|---|---|---|---|---|
| Algebra | 8 | 14 | 15 | 37 |
| Advanced Math | 20 | 18 | 15 | 53 |
| Problem-Solving & Data Analysis | 28 | 28 | 28 | 84 |
| Geometry & Trigonometry | 8 | 8 | 8 | 24 |
| Off-blueprint (arithmetic, numbers, sci. notation) | 8 | 8 | 10 | 26 |

- **How I solved the sample:**
  - Attempt 1: each item printed with no key and no explanation, solved by hand, answers recorded in a file and then compared with the keys. **224/224 match.** Figure items were solved from the figure's own data (axes, bars, table cells, scatter points, polygon labels).
  - Attempt 2: the independent recompute script (above), plus the validator's figure recompute. These are script checks, not a second hand solve.
- **Family verdicts:** for every family I gave a domain, a skill, a toughness rank (1 below SAT level, 2 SAT easy, 3 SAT medium, 4 SAT medium-hard, 5 SAT hard), and a verdict of KEEP, CAP, REWRITE or RETIRE with a keep count. All 152 rows are in `reports/content/2026-11-20-math-quality-audit.families.csv`. Toughness is my judgment against College Board's easy, medium and hard bands. No IRT data exists yet.
- **Scripts:** these are in my scratchpad, not the repo: `mq/load.js`, `sample.js`, `blind.js`, `cmp.js`, `solve.js`, `quality.js`, `census.js`, `fams.js` (the classification), `agg.js` and `score.js`, all under `/private/tmp/claude-501/-Users-anuppatil-Projects-SATPrep/33357f4b-12ff-45a1-98ce-2a29c4e61327/scratchpad/mq/`.

## Scorecards

`reports/content/2026-11-20-math-quality-audit.scorecards.jsonl` (224 lines).

| Fits best on | pass | flag | fail | toughness distribution |
|---|---|---|---|---|
| PSAT 8/9 | 11 | 165 | 0 | 1: 78, 2: 98 |
| PSAT/NMSQT | 8 | 39 | 0 | 3: 47 |
| SAT | 1 | 0 | 0 | 4: 1 |
| **All** | **20** | **204** | **0** | 5: none |

- Flags break down as 59 major and 145 minor (queue severity rules).
- Every flag is a template fault, not a wrong answer: RETIRE family, level tag, or domain label. Every flagged item is listed in `reports/content/queue.md` under "2026-11-20 SAT Math quality audit".
- The 20 passes come from inscribed angle, line-eq, par-vertex, ratio-parts, scat-predict, scat-slope, sys-combo, the two-way table probability families and perp. Two of those families (ratio-parts, perp) are still marked REWRITE for variety.

## Human spot check

- 2% of the 20 passed items, rounded up to 1, seed 202611202: **mb668f1b5fa** (inscribed angle).
- Measured miss rate from earlier human checks: **none exists.** No earlier spot check has been graded, so my miss rate is still unmeasured.

## Error rate

| Scope | critical | major or worse | 95% interval (Wilson), major |
|---|---|---|---|
| All 224 | 0 (0–1.7%) | 59 (26.3%) | 21.0–32.5% |
| Algebra | 0 | 10/37 | 15.4–43.0% |
| Advanced Math | 0 | 8/53 | 7.9–27.1% |
| PSDA | 0 | 15/84 | 11.1–27.4% |
| Geometry & Trig | 0 | 0/24 | 0–13.8% |
| Off-blueprint | 0 | 26/26 | 87.1–100% |

"Major" uses the queue's rule: a fault a student or parent would notice, or a difficulty tag two or more steps off. With the 145 minor items (tags one band high, below-level items in CAP families, domain labels) added, 204/224 items carry at least one fault.

## Bank measurements

| Measure | Value |
|---|---|
| Items / families / build templates | 15,306 / 152 / 603 |
| Typed-answer (SPR) share | 33.5% (5,127). The digital SAT is about 25% |
| No context and no figure ("bare") | 47.5% (7,277) |
| Domain share vs the blueprint (about 35/35/15/15) | Algebra 19.7%, Advanced 21.3%, **PSDA 35.1%**, Geo/Trig 13.8%, **off-blueprint 10.1%** |
| My toughness across the bank | 1: 5,419 (35.4%), 2: 6,424 (42.0%), 3: 3,222 (21.1%), 4: 241 (1.6%), 5: **0** |
| Stored tags | easy 5,033, medium 6,201, hard 4,072 |
| Tag vs my band | agree 6,073 (39.7%); one band high 7,813; **two bands high (hard, takes SAT-easy effort) 1,416**; one band low 4 |
| Distractors with an error rationale code | 52.2% of 30,537 |
| Bare off-by-one distractors (±1 from the key, no rationale) | 4,771 (15.6%); about 66% of distractors in fn-eval, lin-undo, slope, yint, fn-solve, fn-abs, stat-mean; 63% in sys-words and exp-solve |
| Key position A/B/C/D | 2,608 / 2,538 / 2,512 / 2,521 (balanced) |
| Long-text choices where the key is the unique longest | 0 of 164 |
| Non-easy explanations under 10 words / hard under 15 words | 574 / 359 |
| Stems saying "fictional" | 1,359 (figure titles: 1,380) |
| Stems mixing ASCII "-" and the minus sign "−" | 671; ASCII minus in choices: 2,108 |

**Coverage census (keyword scan of stems, choices and figures; 0 means none found):**
- radians 0, sphere 0, cone 0, pyramid 0
- circle equation in the xy-plane 0 (the 27 keyword hits are exponent items, not circles)
- margin of error 0, standard deviation 0, box plot 0, dot plot 0, outlier 0
- observational study or experiment 0, random sample 0
- linear inequalities 2, "no solution" / "infinitely many solutions" (systems) 0
- rational equations 0, radical equations 1, completing the square 0
- exponential functions or models: 17 compound-interest items plus 105 common-base equations, and no a·bˣ modelling at all
- polynomial zeros or factors 0 (the 43 keyword hits are GCF items)
- special right triangles 0 (√3 does not occur)
- interpreting a model in context: only the 164 scat-slope items

## Faults

| # | Items | Category | Severity | What is wrong | Fix | Template? / count |
|---|---|---|---|---|---|---|
| F1 | arithmetic (all 7 families), numbers (all 7), alg-like, alg-sub, stat-mode, prob-cards, exp-zero, pow-value. Sampled: m3ee1f822be, mc428d94ad2, m3dba243031, m1d331a3000, m9ee32a515c, … (31) | level / skill | major | Not digital SAT content: order of operations, signed arithmetic, primes, GCF and LCM, remainders, units digits, mode. Some are tagged hard (arith-negsq 57, arith-order 69, num-rem 57, num-units 48, num-count 46). | RETIRE from SAT and PSAT practice. Optionally move to a separate "Foundations" warm-up that is not scored or tagged SAT. | yes: **21 families, 1,869 items** |
| F2 | 1,416 items tagged hard that take SAT-easy effort: sys (315), alg-foil (92), exp-sci (85), line-graphs shift (187), scat-extend (144), sys-words hard (69), linear-equations xint (60), geo-cyl (43), stat-mean-missing (39), … Sampled: m9ef70075a4, me3c97ba413, mfd37eafb18, m1cc79a69c3, … (28) | level | major | "Expand (x + 5)(x − 5)", "Solve the system 4x + y = 29 and 2x − y = 7" and "g(x) = f(x) + 3" are SAT easy, but they fill the hard pool. The adaptive hard module is mostly easy items. | Retag in the generator using the toughness column of the families CSV (1–2 easy, 3 medium, 4–5 hard). | yes: 1,416 |
| F3 | 7,813 items tagged one band high, mostly medium items that take SAT-easy effort (alg-mono, fn-abs, fn-eval, stat-mean, pct-what, proportion, cube, scat-count, prob, …) | level | minor | Same as F2, but one band. | Retag. | yes: 7,813 |
| F4 | The whole bank | coverage | major | There are **no SAT-hard items** (toughness 5), only 241 at toughness 4, and the blueprint gaps listed above. | Add the new families in the brief. | — |
| F5 | sys-words 253 items / 2 wordings; perp 210 / 1; stat-mode 176 / 1; stat-mean 201 / 3; ratio-parts 288 / 5; pct-change 194 / 6; prob-not 66 / 1; prob-cond 116 / 4; geo-figures (ext-angle, zigzag, inscribed, parallel, iso: 1 or 2 wordings each) | variety | major | The same sentence with new numbers, over 60 to 250 times. This is the repetition the owner sees. | REWRITE (11 families) or CAP (≤40 per difficulty, matching the build guard). | yes: about 2,000 items in families of 150+ with ≤3 wordings |
| F6 | 4,771 distractors; worst in fn-eval, lin-undo, slope, yint, fn-solve, fn-abs, stat-mean, sys-words, exp-solve | choices | minor | ±1 from the key with no named error. A student who knows nothing can't eliminate them, and a student who errs doesn't land on them, so they don't measure anything. | Build every distractor from a named error with a rationale code. Drop ±1 fillers. | yes: 4,771 |
| F7 | par-count (208) | choices | minor | "Infinitely many" can never be the answer for a parabola meeting a horizontal line. It works as a free elimination. | Use 0 / 1 / 2 / 3, or ask for the solutions. | yes: 208 |
| F8 | 574 non-easy items with explanations under 10 words (quad-sum, quad-vertex, pct-what, fn-abs, num-prime, …) | explanation | minor | The explanations are correct but only compute. For example, "Sum of roots = −b/a = -15/3 = -5" doesn't say why that works or how to check it. | Write a template explanation: method, worked step, check, and the most common trap. | yes: 574 (359 hard under 15 words) |
| F9 | topic "algebra" (683 items) is labelled Algebra; fn-linear and fn-solve (185) are labelled Advanced Math; arithmetic and numbers (1,459) are labelled Problem-Solving and Data Analysis in `packs/sat/pack.js` | skill | minor (major for the score report) | On the SAT, equivalent expressions are Advanced Math, linear functions are Algebra, and arithmetic and number theory are not tested. Domain sub-scores are skewed. | Move the topics; drop arithmetic and numbers from the SAT domain list. | yes: 2,421 |
| F10 | 1,359 stems with "fictional"; 671 mixed minus signs; 2,108 choice sets with an ASCII minus | wording | minor | "a fictional bookstore" reads oddly, and SAT items never say it. Mixed "-" and "−" in one stem looks sloppy. | Drop "fictional" from the stem (keep a privacy note elsewhere if needed). Normalise all minus signs to U+2212. | yes |
| F11 | 47.5% of items have no context or figure | level / variety | minor | Bare items are legitimate on the SAT, but about 30% of real SAT math is in context. The bank leans bare and mechanical in Algebra and Advanced Math. | Bring context to about 35–40% through the new families and rewrites. | — |

No figure faults were found: the validator recomputed 5,207 figure answers and I solved 72 sampled figure items from their data, all matching. No item looked copied from College Board. The templates are generic textbook forms, but no corpus search was run this time (see "Not checked").

## Family verdicts (counts)

| Verdict | Families | Items now | Kept after the fix |
|---|---|---|---|
| RETIRE | 21 | 1,869 | 0 |
| REWRITE (keep the best, replace the rest with new contexts) | 11 | 1,778 | 490 kept; about 1,290 to replace |
| CAP (≤N, most-varied first, spread over difficulties) | 72 | 10,444 | 2,585 |
| KEEP (SAT-like; within the 40-per-difficulty guard) | 48 | 1,215 | 987 |
| **Total** | **152** | **15,306** | **4,062** |

Kept items by domain and my band (easy / medium / hard):
- Algebra: 702 / 116 / 40
- Advanced Math: 508 / 344 / 3
- PSDA: 986 / 571 / 0
- Geo/Trig: 494 / 255 / 28
- Off-blueprint: 15 (exp-sci; optional)

The full per-family list (keep N, toughness, notes) is in the CSV. The main ones follow.

- **RETIRE (1,869 items):**
  - arithmetic: arith-order 437, arith-signs 146, arith-abs 122, arith-negsq 57, dec-mult 47, frac-add 38, arith-frac 34
  - numbers: num-rem 136, num-prime 130, num-gcf 128, num-lcm 89, num-units 48, num-count 46, frac-dec 1
  - other: stat-mode 176, alg-like 154, alg-sub 67, exp-zero 6, prob-cards 5, exponents|arith-order 1, pow-value 1
- **REWRITE (keep, then replace with new contexts):** sys-words 253→60, ratio-parts 288→60, perp 210→40, stat-mean 201→30, pct-change 194→60, prob 169→40, pct-discount 135→40, prob-cond (probability topic) 116→60, fn-linear 75→40, geo-similar 71→40, prob-not 66→20
- **CAP (largest cuts):**

| Algebra and Advanced Math | Data and geometry |
|---|---|
| par-vertex 396→90 | two-way prob-cond 385→100 |
| fn-eval 393→80 | bar-read 281→30 |
| sys 317→80 | data-displays stat-median 278→60 |
| line-eq 277→80 | tw-missing 219→60 |
| lin-undo 272→40 | hist-read 206→40 |
| lin-paren 216→40 | two-way prob 196→60 |
| par-count 208→40 | ext-angle 182→40 |
| alg-dist 206→40 | stat-range 182→20 |
| par-shift 202→50 | tw-read 178→40 |
| quad-sum 202→60 | pct-of 178→30 |
| line-graphs shift 187→40 | scat-assoc 166→30 |
| alg-foil 172→50 | scat-eq 162→50 |
| linear-equations slope 172→40 | scat-count 158→20 |
| quad-factor 153→50 | stat-median 158→20 |
| exp-mult 152→20 | zigzag 152→40 |
| par-minmax 152→30 | inscribed 151→40 |
| alg-mono 147→20 | scat-predict 150→50 |
| lin-frac 143→40 | scat-extend 144→50 |
| | parallel 139→40 |

- **KEEP:** scat-slope (≤60), quad-vertex (≤60), exp-rules (≤40), sys-combo (≤40), pct-whole (≤50), trig 67, scat-resid 56, xint (graph) 43, par-roots 42, sector 41, stat-mean-missing 39, geo-arc 31+19, pyth 34+30, scale 34, chord 28, rate-speed 28, circle-area 25, ratio-rate 22, sys-graph 20, pct-compound 17, exp-frac 15, exp-neg 14, fn-comp 13, hist-mean 13, prob-dice 11, and the singletons (disc, sqrt-eq, abs-eq, ineq-int, ineq-flip, alg-identity, and others), which seed new families.

## Fix list for satprep-developer (template faults first)

1. **Retire the 21 RETIRE families** (1,869 ids) through the existing retire path (`data/legacy/retired-repetition.json`, reason "off-blueprint"). Remove `arithmetic` and `numbers` from the SAT domain list in `packs/sat/pack.js`, or move them to an unscored "Foundations" pack.
2. **Retag difficulty in the generators** from the CSV toughness column (1–2 easy, 3 medium, 4–5 hard). This affects 9,233 items: 1,416 hard tags that should be easy, 7,813 one band high and 4 one band low. Once IRT data exists, re-rank from it.
3. **Fix the domain map** in `packs/sat/pack.js`: move topic `algebra` to Advanced Math; move fn-linear and fn-solve under an Algebra "Linear functions" topic, or split the `functions` topic (F9).
4. **Apply the caps** in `build-bank.js` `repetitionPass`, most-varied first. Apply them only after the new families land, so no topic × difficulty cell drops below the existing 300-item floor.
5. **Remove "Infinitely many" from par-count** (208 items) and replace the ±1 filler distractors with named-error distractors with rationale codes (4,771).
6. **Wording:** strip "fictional" from math stems (1,359) and normalise minus signs to U+2212 in stems and choices (671 mixed, 2,108 choice sets).
7. **Explanation template** for non-easy items: method, step, check and trap (574 items).
8. Add `tests/` guards for the new rules (see "Acceptance checks" in the brief).

---

## Brief for xp-content-author

**Goal:** a smaller, harder, SAT-shaped Math bank of about **7,500 items** by the blueprint weights: Algebra 35%, Advanced Math 35%, PSDA 15%, Geometry & Trig 15%. The difficulty mix is 30% easy, 40% medium, 30% hard, and "hard" must mean SAT-hard. All items must be original. Never copy or paraphrase Bluebook, released tests or Khan Academy items, and do not feed College Board items to any model.

### 1. Targets per domain × difficulty

"Kept" uses my toughness bands after the retire, cap and rewrite steps.

| Domain | easy: target / kept / gap | medium: target / kept / gap | hard: target / kept / gap | total target |
|---|---|---|---|---|
| Algebra | 780 / 702 / **+78** | 1,040 / 116 / **+924** | 780 / 40 / **+740** | 2,600 |
| Advanced Math | 780 / 508 / **+272** | 1,040 / 344 / **+696** | 780 / 3 / **+777** | 2,600 |
| PSDA | 345 / 986 / cut 641 | 460 / 571 / cut 111 | 345 / 0 / **+345** | 1,150 |
| Geometry & Trig | 345 / 494 / cut 149 | 460 / 255 / **+205** | 345 / 28 / **+317** | 1,150 |

- **About 4,350 new items are needed.** About 60% of them are medium or hard in Algebra and Advanced Math.
- PSDA and Geometry easy are over target. Cap those families further (bar-read, hist-read, tw-read, scat-count and the bare geometry formulas first).
- Typed answers should be 25–30% of each cell, and items in context 35–40%.

### 2. Retire, cap and rewrite

These are as listed above and in `reports/content/2026-11-20-math-quality-audit.families.csv`. For each REWRITE family:

- **sys-words** "sum of two numbers": replace it with context systems (see contexts S below). Keep at most 10 bare items.
- **perp** (1 wording): vary the ask: k's equation, k's x-intercept, a point on k, the parallel case, and the perpendicular slope given in standard form (ax + by = c).
- **ratio-parts** "two quantities": put it in context, and add part-to-part to part-to-whole changes ("after 6 more are added the ratio becomes …"). That version is SAT medium or hard.
- **stat-mean**: context data sets, mean after adding or removing a value, and comparing means of two groups.
- **pct-change / pct-discount**: contexts P below, with reverse percent and successive change in the hard tier.
- **prob / prob-not / prob-cond (probability topic)**: contexts T below. Drop "bag of tiles" as the default.
- **fn-linear**: in context (cost, temperature, savings), including "what does h(0) mean".
- **geo-similar**: draw the figure (a triangle with a parallel segment), and add a volume version for the hard tier.

### 3. New families to add

Each new family needs at least 3 stem frames, at least 8 contexts where it is a word problem, every distractor built from a named error with a coach.js rationale code, and at most 40 items per template per difficulty (the build guard). The examples below are original. Their keys were checked by hand.

#### Algebra (+1,740)

**A1 Build a linear model from two data points** (M/H, 200)
> A plumber charges a fixed call-out fee plus an hourly rate. A 2-hour job costs $190 and a 5-hour job costs $385. Which equation gives the cost C, in dollars, of a job that lasts h hours?
> A) C = 65h + 60 **(key)**
> B) C = 95h (uses 190 ÷ 2 and ignores the fee)
> C) C = 65h + 190 (uses the first cost as the intercept)
> D) C = 77h (uses 385 ÷ 5)

**A2 Interpret slope or intercept in context** (E/M, 160)
> A phone's battery charge B, in percent, t hours after a full charge during video playback is modelled by B = 100 − 6t. What is the best interpretation of 6 in this context?
> Key: the charge decreases by 6 percentage points each hour.
> Distractors: the charge after 6 hours; the number of hours until the battery is empty; the charge decreases by 6% of its current value each hour.

**A3 Linear inequality in context, one variable** (E/M/H, 180)
> A phone plan costs $25 a month plus $0.10 per text message. Lena wants her monthly bill to be at most $40. What is the greatest number of texts she can send in a month?
> Typed answer: 150.

**A4 Systems of inequalities and feasibility** (M/H, 120)
> A club sells muffins for $2 and smoothies for $5. It can prepare at most 120 items and must raise at least $300. Which system describes m muffins and s smoothies? *(Or: "Which pair (m, s) is a possible combination?")*

**A5 Systems with a parameter, or the number of solutions** (M/H, 200; this is the core hard Algebra family)
> In the system 3x − ky = 7 and 6x + 4y = 14, k is a constant. For what value of k does the system have infinitely many solutions?
> Key: −2.
> Distractors: 2 (sign error), −4 (sets −k = 4 without scaling by 2), 4.
> Variants: no solution; exactly one solution; read the solution count from a graph.

**A6 Systems in context** (M/H, 220)
> A school buys 40 tablets and laptops for $15,600. A tablet costs $300 and a laptop costs $450. How many laptops did the school buy?
> Typed answer: 24.

**A7 Linear equations with no solution or infinitely many solutions** (M/H, 120)
> In the equation a(x − 3) + 2x = 5x + 7, a is a constant. For what value of a does the equation have no solution?
> Key: 3.

**A8 Linear function from a table or graph** (E/M, 120). Students identify the rule, the rate or a missing value.

**A9 Solve a formula for a variable** (M/H, 120)
> Which equation expresses C in terms of F, given F = (9/5)C + 32?

**A10 Absolute-value and two-step forms in context** (M, 60)

**A11 Lines in the xy-plane** (M/H, 240): parallel and perpendicular lines from a point and a standard-form equation, and intercepts in context. This merges into the perp rewrite.

#### Advanced Math (+1,745)

**M1 Exponential models** (E/M/H, 260)
> A town had 12,000 residents in 2020, and its population decreases by 3% each year. Which function gives the population t years after 2020?
> A) P = 12,000(0.97)ᵗ **(key)**
> B) P = 12,000(1.03)ᵗ (direction)
> C) P = 12,000(0.03)ᵗ (uses the rate as the factor)
> D) P = 12,000 − 0.03t (linear)
> Hard variants: "doubles every 6 years" → 3(2)^(t/6); converting an annual rate to a monthly one; interpreting a and b.

**M2 Linear vs exponential from a table or context** (M, 80)

**M3 Equivalent expressions: rational and factoring** (M/H, 200)
> Which expression is equivalent to (x² − 9)/(x + 3), for x ≠ −3?
> Key: x − 3.
> Hard variants: adding rational expressions; matching coefficients; ax² + bx + c = (px + q)(rx + s).

**M4 Polynomial zeros and factors** (M/H, 160): zeros from factored form, "p(2) = 0, so x − 2 is a factor", and matching zeros to a graph.

**M5 Quadratic models in context** (M/H, 160)
> The height h, in meters, of a ball t seconds after it is kicked is h(t) = −5t² + 20t + 1.5. What is the maximum height of the ball, in meters?
> Typed answer: 21.5.

**M6 Nonlinear systems** (H, 140)
> In the xy-plane, how many points do y = x² − 4x + 7 and y = 2x − 2 have in common?
> Key: exactly one, at (3, 4).
> Variants: with a parameter k.

**M7 Radical and rational equations with extraneous roots** (M/H, 140)
> What value of x satisfies √(2x + 7) = x + 2?
> Key: 1. Squaring also gives −3, which is extraneous; that is the distractor.

**M8 Discriminant and parameters** (H, 120)
> The equation x² − 6x + c = 0 has no real solutions. Which could be the value of c?
> Key: 10. Distractors: 9 (gives one solution), 0, −9.
> Variant: kx² + 4x + 1 = 0 has exactly one solution, so k = 4.

**M9 Completing the square and vertex form equivalence** (H, 100)
> x² + 10x + 18 = (x + a)² + b for all x. What is b?
> Key: −7.

**M10 Transformations of nonlinear functions from a table or graph** (M/H, 120): g(x) = f(x + 2) − 3 and reflections; exponential and absolute-value graphs, not only parabolas.

**M11 Function notation and composition in context and tables** (M, 80)

#### PSDA (+345 hard, with a modest number of mediums)

**P1 Inference from a sample, margin of error** (M/H, 120)
> A random sample of 400 of a city's 52,000 households found that 23% compost food waste, with an estimated margin of error of 4 percentage points. Which conclusion is most appropriate?
> Key: the percentage of all the city's households that compost is plausibly between 19% and 27%.
> Distractors: exactly 23%; 92 households; between 19% and 27% of the sample only.

**P2 Study design and the scope of a claim** (M/H, 100): random assignment allows a cause-and-effect claim; random sampling allows generalising to the population sampled.

**P3 Spread** (M/H, 120): compare standard deviations from two dot plots; the effect of removing an outlier on the mean and the median; range vs interquartile range.

**P4 Box plots and dot plots** (E/M, 80)

**P5 Multi-step rates and unit conversion** (M/H, 140)
> A printer prints 18 pages per minute. How many hours does it take to print 4,320 pages?
> Typed answer: 4.
> Hard variants: densities, mixed units, mL/s → L/h.

**P6 Reverse and successive percents** (H, 80)
> After a 20% increase followed by a 15% decrease, a price is $255. What was the original price?
> Typed answer: 250.

**P7 Choose a linear or exponential model for a scatterplot; residuals** (M/H, 60)

**P8 Conditional probability phrased "given that", with expected counts** (H, 60)

#### Geometry & Trig (+520)

**G1 Circle equations** (M/H, 140)
> What is the radius of the circle x² + y² − 6x + 4y − 12 = 0?
> Key: 5.
> Distractors: 25 (gives r²), √12, 12.
> Variants: center and radius from the standard form; a point on or inside the circle.

**G2 Radians and arc length** (M/H, 80)
> A circle has radius 8. What is the length of an arc with a central angle of 3π/4 radians?
> Key: 6π.

**G3 Special right triangles, 30-60-90 and 45-45-90** (M/H, 80), with figures.

**G4 Complementary trig and ratios in context** (M/H, 80)
> In a right triangle, sin(x°) = 0.6. What is cos((90 − x)°)?
> Key: 0.6.
> Variants: tan from two sides; a ladder or ramp angle.

**G5 Volume: cone, sphere, composite solids** (M/H, 100)
> A cone with radius 3 cm and height 8 cm is filled with water, which is poured into an empty cylinder with radius 3 cm. How high is the water in the cylinder, in cm?
> Typed answer: 8/3.

**G6 Similar triangles with a figure** (M/H, 100): parallel segments, shadows, and scale on area and volume.

### 4. At least 8 contexts per kept template group

Rotate the contexts so that no context covers more than 15% of a family. Avoid real brands and people, use inclusive names and roles, and don't label anything "fictional".

- **S, systems and linear models:**
  - concert tickets (student and general)
  - bike-share passes
  - a school bake sale
  - phone or data plans
  - a seed-packet order for a garden club
  - bus fares (single and monthly)
  - museum audio guides
  - a robotics-kit parts order
  - a gym day pass vs membership
  - a cafeteria combo meal
- **R, ratios and rates:**
  - paint mixing
  - a fruit-punch recipe
  - a concrete mix
  - a map scale
  - a model railway scale
  - a 3D-printer filament rate
  - a reading pace
  - a cycling speed
  - water-tank fill rates
  - a classroom seating chart
- **P, percentages:**
  - a sale price and sales tax
  - a restaurant tip
  - a test-score change
  - a phone battery level
  - town population growth
  - a streaming subscription price change
  - a fundraiser goal
  - a sports win percentage
  - plant height growth
- **T, probability and two-way tables:**
  - a survey on club membership by grade
  - a library-card survey
  - a driving-test practice app
  - a greenhouse fertilizer trial
  - commuting mode by age group
  - a school lunch choice
  - an exit survey on museum exhibits
  - a sports team by dominant hand
  - a volunteer hours survey
- **D, data displays and statistics:**
  - minutes of daily exercise
  - books read per month
  - rainfall by month
  - quiz scores
  - commute times
  - heights of seedlings
  - points per game
  - hours of sleep
  - recycling weight per week
- **SC, scatterplots:**
  - study time vs score
  - temperature vs ice-cream sales
  - car age vs resale value
  - altitude vs boiling point
  - price vs units sold
  - distance vs delivery time
  - tree diameter vs height
  - practice time vs typing speed
  - rainfall vs crop yield
- **G, geometry contexts:**
  - a ramp or wheelchair-ramp slope
  - a ladder against a wall
  - a garden bed (L-shape)
  - a pizza slice (sector)
  - a running track
  - a water tank (cylinder)
  - a funnel (cone)
  - a ball (sphere)
  - a shadow and similar triangles
  - a roof truss
- **Abstract templates** (lin-undo, lin-both, fn-eval, par-*, quad-*): at least 8 stem frames or representations, not contexts. Examples:
  - "If …, what is the value of 2x + 1?"
  - "Which value of x satisfies …"
  - a table of values
  - a graph
  - "f(a) = …, find a"
  - "the solution is (x, y); find x − y"
  - "for what value of k…"
  - a choice set of equations

### 5. Writing rules

- **Difficulty rubric:**
  - easy: one step, with the representation given
  - medium: two or three steps, or one translation from context or between representations
  - hard: structure or parameter insight, several representations, a trap built into the item (an extraneous root, a percent of a new base, a scale on area), or four or more steps
- Tag by the rubric, not by the template's place in the generator.
- **Distractors:** every distractor is a named error with a rationale code. No ±1 fillers and no choices that are impossible on their face ("Infinitely many" for a parabola). No two choices may be equivalent.
- **Explanations:** method, worked step, a quick check, and one sentence on the most common trap. Hard items need at least 25 words.
- **Typography:** U+2212 for every minus sign; "What is the value of x?" rather than "what is x?"; no "fictional".
- **Variety:** at most 40 items per template per difficulty; at most 15% of a topic × difficulty cell from one template; at least 3 frames per template; typed answers at 25–30%.
- **Originality:** write from the skill statement, not from any College Board item. Log the template author and date.

### 6. Acceptance checks (the reviewer will run these)

- `node tests/validate-bank.js` passes, and the families CSV is recomputed.
- My recompute script shows 0 wrong keys on the new families.
- A blind sample of at least 20 items per new family solved by hand.
- Toughness 4–5 makes up at least 25% of items tagged hard.
- Off-blueprint items are 0 in the SAT pack.
- Distractor rationale coverage is at least 90% on new items.
- Every topic × difficulty cell keeps at least 300 items, or is greyed out under fix 7.

## Not checked

- **Second hand solve.** Attempt 2 was a script recompute (6,874 text items) and the validator's figure recompute (5,207). It was not a second fresh hand solve of all 224. 2,232 text-only items use stem forms my parser does not read. They are covered only by the validator's 30-template spot check and by the sample.
- **Cell size.** The sample has 4 items per topic × difficulty cell (224 in total, the owner's ≥200), not the full-audit rule of ≥20 per cell. Family verdicts rest on the full-bank census and the stem examples I read for every large family.
- **Toughness and target sizes.** Toughness is my judgment; no IRT or live response data exists yet. The 7,500-item target is my proposal for the owner to confirm.
- **Originality.** I found no copied items, but I did not run a corpus search against College Board material this time (an earlier search exists in `reports/content/2026-11-16-originality-search.md`).
- **Hints and figure rendering.** The hint text (kit[0], generic strategy codes in coach.js) was not reviewed item by item. Rendered figures were not viewed in a browser; only the figure data was checked.
- **Other sections.** Reading, Writing and the exam packs are out of scope.
