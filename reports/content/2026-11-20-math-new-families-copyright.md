# Copyright and originality review: SAT Math new families (2026-11-20)

- **Reviewer:** xp-copyright-reviewer
- **Content:** branch `math-new-families` at 5c2a84a (read-only checkout `/Users/anuppatil/Projects/SATPrep-mnf`).
- **Scope:** 4,909 generated items in 36 families, from `reports/content/2026-11-20-math-new-families.ids.json`. The bank is `data/v4/math.json` and the generators are `math-new/*.js`, diffed against `origin/repetition-fixes` (f1ea5b0).
- **Per-record file:** `reports/content/originality/math-new-families-2026-11-20.jsonl`. It holds 42 records: one for each family, two near items, the whole-batch offline compare, and the trademark, directions and pyq checks.
- **Feedback:** 25 lines appended to `reports/content/feedback/math-new-families-2026-11-20.jsonl`, addressed `to: "generator"`.

## Verdict: **blocked**, on 25 items only

There are 0 `match` items and 25 `near` items. All 34 other families, and the other templates in `mn-disc` and `mn-fn-notation`, are **clear**.

The batch is clear once both of these are done:

1. Change the two templates below.
2. Regenerate their items, or withhold the 25 IDs.

### Must fix

| # | Items | Class | Source | Must change |
|---|---|---|---|---|
| 1 | `math:m4c223b40d8` (`mn-fn-notation`, the "solve f(a) = value" template, `math-new/advanced2.js` ~l.518) | near (major) | College Board **SAT Practice Test 9 (digital), Math Module 1, Q4**: "The function g is defined by g(x) = x² + 9. For which value of x is g(x) = 25?" (choices 4/5/9/13). Ours: "f(x) = x² + 9. If f(a) = 25 and a > 0, what is the value of a?" It has the same key (4) and two shared choices (4, 5). https://satsuite.collegeboard.org/media/pdf/sat-practice-test-9-digital.pdf | Exclude k = 9 with sq = 4. Better, move the template off the bare `x² + k` form (for example `2x² + k`, `x² − k`, or sq ≥ 6) so that no published (c, v) pair can recur. Regenerate the item. The other 11 items in this template are clear. |
| 2 | 24 items of `mn-disc` kind `oneB` (`math-new/advanced.js` ~l.502): `m1b019a1934`, `m00b6f09bfc`, `md7a34780c1`, `meb98e7ea17`, `ma9bbd977fa`, `mbff0d5c486`, `mb96b41e6b9`, `med69b3a66f`, `m4bcc989189`, `me9b8521702`, `m692b1b4845`, `m960d231c58`, `me3512c5137`, `m240bc7aeab`, `m5f6c848247`, `mf65aaae4d2`, `m3b89c75fe0`, `m353d20cdeb`, `m61f6d9ea6c`, `mb3ebf52085`, `m781d2bc69a`, `m8cff9bb3ef`, `mabf3b21619`, `me3fc71ab2a` | near (minor, trivial collision) | The template is "v² + kv + c = 0 has exactly one real solution, k positive", with c = r² or 4r² and r from 2 to 9. This is the stock textbook "equal roots" drill, and three of its constants are published with the same numbers and ask: c = 9 is Pearson Algebra 2 (2011) p.244 Lesson Check ex. 8 (https://mathleaks.com/study/pearson-algebra-2-common-core-2011/4-the-quadratic-formula); c = 16 is an RD Sharma/CBSE exercise (https://tutorialspoint.com/p-write-all-the-values-of-k-for-which-the-quadratic-equation-x-2pluskxplus16-0-has-equal-roots-find-the-roots-of-the-equation-so-obtained-p); c = 64 is an NCERT Exemplar/CBSE exercise (https://byjus.com/question-answer/the-positive-value-of-k-for-which-the-equation-x2-kx-64-0-has-equal). Swapping the letter (x, t, z) doesn't change the item. | Replace with a non-monic form, for example 3x² + kx + 12 = 0 (so k = 12). Pick (a, c) so that 4ac is a square, check that the pair isn't a common textbook one, or ask for c given k. Regenerate all `oneB` items. The other `mn-disc` templates (`ax² + bx + c` with no real solutions, `kx² + bx + c` with exactly one solution, k ranges, counting solutions) are clear. |

## Method

1. **Templates.** I read every family's stem frames: 1,325 distinct frames once numbers are masked. I also read the generator code for the templates that carry the most risk.
2. **Web searches.** About 75 exact-phrase and number searches with the built-in WebSearch. I searched 2–4 frame spans for each family plus rendered instances (equations and number sets), and ran domain-limited queries on satsuite.collegeboard.org, khanacademy.org and the CB question-bank mirror sat-questions.onrender.com. Byjus, Testbook, Allen/Doubtnut, Vedantu, Varsity Tutors, Manhattan Review, Mathleaks, Symbolab and Mathway showed up in the results.
3. **Offline compare against College Board.** I downloaded SAT Practice Tests 4–10 (digital, PDF) from satsuite.collegeboard.org into the scratchpad and converted them to text. I then compared every one of the 4,909 stems in three ways:
   - exact 7-word shingles containing at least 2 numbers;
   - 9-word frame shingles;
   - every equation string, with spaces, minus signs and superscripts normalised;
   - plus a number-set window scan.

   Results:
   - The 7-word shingles found 0 hits.
   - The frame shingles matched only stock interrogatives.
   - The equation strings found one real hit: item 1 above. All other equation hits were sub-expressions of unrelated CB items.
4. **Recalled official SAT items.** I checked the generators' parameter spaces against the official items I know with grep:
   - kx − 3y = 4 / 4x − 5y = 7;
   - x² + 20x + y² + 16y = −20;
   - sin x° = 4/5 with cos(90° − x°);
   - √(2x + 6) + 4 = x + 3;
   - y = x² + 6x + c meeting y = 4x + 3 (Manhattan Review).

   None of them is generated.
5. **Replaced set-ups.** The x/(x − k) equation, the freight-elevator inequality and the open-box volume model are gone. Grep over the items and generators finds no freight, open-box or cut-corner set-up. The remaining rational and radical templates are concept-only: only auto-solver pages have them.

## Per-family verdict

The class is the worst class found in the family.

| Family | Items | Class | Verdict | Note |
|---|---|---|---|---|
| mn-lin-model | 200 | none | clear | Hiker, bike-share, candle and other contexts not found. |
| mn-lin-interp | 160 | concept-only | clear | "What is the best interpretation of # in this context?" is CB's stock 9-word interrogative (PT5, PT6, PT10). It isn't a directions block, and contexts and numbers are ours. |
| mn-ineq-context | 128 | concept-only | clear | Capacity inequality is a standard set-up (McGraw Hill canoe, IM fishing boat), with different numbers. |
| mn-ineq-compare | 80 | none | clear | |
| mn-ineq-system | 120 | none | clear | |
| mn-sys-param | 210 | concept-only | clear | The official kx − 3y = 4 / 4x − 5y = 7 pair is not generated. |
| mn-sys-context | 220 | concept-only | clear | Classic two-ticket system with our own numbers. |
| mn-lin-count | 120 | concept-only | clear | Same task type as the CB question-bank item 3(kx + 13) = (48/17)x + 36, in a different form. |
| mn-lin-table | 110 | concept-only | clear | "...values of x and their corresponding values of f(x)" is CB's generic table lead-in. |
| mn-formula | 110 | concept-only | clear | Rearrangements of public formulas. |
| mn-abs | 60 | concept-only | clear | Tolerance intervals (IM cereal 750 g ± 5%), with different numbers. |
| mn-lines | 240 | concept-only | clear | |
| mn-exp-model | 260 | concept-only | clear | Algae, viral-video and decay contexts are standard; no shared numbers. |
| mn-lin-vs-exp | 80 | none | clear | |
| mn-quad-model | 184 | concept-only | clear | Fencing area and price-increase revenue are classics, in our wording. The open-box model was removed. |
| mn-nonlin-system | 140 | concept-only | clear | xy = 12 with x − y = 1 is on a watch-list: Shaalaa has the mirror x + y = 1, xy = −12. |
| mn-disc | 140 | **near** | **blocked: `oneB` template (24 items)** | Must fix 2. The other templates are clear. |
| mn-complete-square | 110 | concept-only | clear | |
| mn-equiv | 200 | concept-only | clear | |
| mn-zeros | 200 | concept-only | clear | |
| mn-rad | 140 | concept-only | clear | The replaced x/(x − k) pattern is gone. |
| mn-transform | 150 | concept-only | clear | A forum exercise (image-only) has y = −2^x + 6 as a graph to identify. Ours runs in the other direction, so it is low risk. |
| mn-fn-notation | 196 | **near** | **blocked: 1 item** | Must fix 1. The diagonals and handshake formulas are given in the stem, so these are evaluation tasks, not the textbook counting exercise. |
| mn-moe | 130 | concept-only | clear | |
| mn-study | 100 | none | clear | |
| mn-spread | 120 | none | clear | |
| mn-rates | 56 | concept-only | clear | |
| mn-pct2 | 76 | concept-only | clear | |
| mn-ratio | 120 | none | clear | |
| mn-circle-eq | 140 | concept-only | clear | Official circle equations are not generated. |
| mn-radians | 90 | concept-only | clear | |
| mn-trig | 100 | concept-only | clear | The official sin x° = 4/5 / cos(90 − x) pair is not generated. |
| mn-volume | 109 | concept-only | clear | Bowl-into-bottles is an NCERT class-10 classic (9 cm into 1.5 × 4 cm bottles; 18 cm into 3 × 9 cm). None of our 10 bowl sets uses those numbers. |
| mn-special-rt | 100 | concept-only | clear | Bare interrogatives on figures we draw. |
| mn-similar | 120 | concept-only | clear | Basic proportionality and shadows are textbook staples. |
| mn-boxplot | 90 | concept-only | clear | |

### Counts per class (42 records)

| Class | Records |
|---|---|
| match | 0 |
| near | 2 (`math:m4c223b40d8`; the `mn-disc` `oneB` template, 24 items) |
| concept-only | 29 |
| none | 11 |

**Items:** 25 are near. The other 4,884 are concept-only or none.

## Other checks

- **Trademarks and claims.** I searched the stem, choices and explanation of all 4,909 items for SAT, PSAT, ETS, College Board, Khan Academy, official, actual exam, previous year, past paper, Bluebook, Desmos, ®, ™, Princeton and Kaplan. There were 0 hits; the only brand-like tokens were LED and 3D, which are generic.
  - The `coach.js` additions have no marks in learner-facing strings.
  - `packs/sat/*` and `packs/registry.js` changed only the bank hash, count and version. The existing notice text, "PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT®", is untouched.
- **Test-maker directions.** No CB directions appear in item text: no student-produced-response or "drawn to scale" wording. The only "grid" hits are our own explanations ("grid corners").
- **pyq and past-paper claims.** The math bank has no pyq field, and no item claims to be a past-paper or "official" question.
- **Source quotes.** There are no quoted passages; all explanations are generated.

## Not searched (human spot-check)

- **Bluebook practice tests and earlier digital PDFs.** Bluebook practice tests 1–3 run in the app only; the PDF URLs for digital tests 1–3 returned HTML. The paper SAT Practice Tests 1–10 (2016–2023) were not reached: the URLs I tried returned HTML. An exact check of their item numbers is worth doing for `mn-sys-param`, `mn-nonlin-system`, `mn-disc`, `mn-circle-eq` and `mn-lin-count`.
- **CB question bank and Khan Academy.** The SAT Suite Question Bank (educator, about 3,000 math items) and Khan Academy's Official Digital SAT Prep exercises are not full-text indexed. Only scattered copies (Scribd, Testbook, sat-questions.onrender.com) were reachable. The same five families above carry the highest risk of a numeric coincidence.
- **Print-only books.**
  - The Official Digital SAT Study Guide;
  - Princeton Review Digital SAT Premium Prep;
  - Kaplan Digital SAT Prep Plus;
  - Barron's Digital SAT;
  - The College Panda;
  - Erica Meltzer;
  - R. S. Aggarwal and RD Sharma (only their online copies on Byjus and Tutorialspoint were searched).
- **Blocked pages.** Shaalaa 124747 returned 403, so it was classified from its title and search snippet.
- **Search engine.** Only the built-in WebSearch was used. Google, DuckDuckGo, Brave, Mojeek and Startpage were blocked on 2026-11-16 and weren't retried.

## Out of scope: notes for the quality reviewer

I saw these while reading frames; they have no copyright effect:

- `mn-study` has "people at random from the apartment buildings / tomato farms / lettuce growers" and "had taking medication on schedule more often".
- `mn-moe` pairs sub-groups with the wrong population, for example "employees … first-time visitors and returning visitors" and "registered voters … juniors and seniors".
- `mn-ratio` has "In the shelf", "In the bus", "seats of window seats" and "plants of tomato plants".
- `mn-similar` has "the height h … of a tree / of a flagpole".
- `mn-rad` has "(x)/(x − 6)".
- `mn-ineq-system` has "1 hours".
