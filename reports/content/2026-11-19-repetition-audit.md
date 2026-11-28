# Repetition audit, 2026-11-19

Trigger: owner complaint (live site, 2026-11-19): "The question pattern is quite repetitive", with an SAT Writing item ("...conforms to the conventions of Standard English?", choices as / than / that / then).

## Verdict: FAIL (repetition)

The SAT Writing bank is mostly name-swapped copies of a few dozen sentences. **62.3% of the 17,578 Writing items are the same as another item apart from the person's name** (the numbers are masked too, but Writing has almost none). 6,627 distinct items remain once names are masked. The selection logic never looks at templates. It avoids only exact item IDs, so in a typical Grammar or Punctuation set the student sees the same sentence and the same four choices 3 to 9 times. Reading repeats in smaller ways: a small pool of answer phrases and one fixed stem per type. Math is acceptable in mixed sets but heavy in topic-filtered sets. The exam packs (UPSC, MPSC, JEE, NEET) have almost no template repetition. Their problem is size: one chapter runs out in 3 to 4 days.

This audit measured repetition only. Keys, levels and explanations were not re-checked (see "Not checked").

## Scope and method

- Files: `data/v4/reading.json` (12,071 items), `writing.json` (17,578), `math.json` (15,306). Also every chunk shipped through `packs/{jee-main,jee-adv,neet,upsc-pre,mpsc-pre}/manifest.json` → `content-dist/`: 15 chunks, 369 distinct items. GRE has no shipped content (`contentHold`).
- **A full census, not a sample.** Every item is counted.
- Decoder: my own copy of `loadSection` from `tests/validate-bank.js`. The hint code comes from `kits[k][0]` and serves as the skill key.
- Keys used:
  - *stem*: question text, normalised.
  - *choice set*: the four options, lower-cased and sorted.
  - *clone*: passage, stem and sorted options, with capitalised words (names, places) and numbers masked.
  - *frame family*: topic, hint code and the function-word skeleton of the stem and passage. Content words are collapsed to `w`. This stands in for "same generator template".
- Student-experience simulation: a seeded Monte Carlo (seed **20261119**; 4,000 sets per scenario, 200 simulated weeks). It copies `script.js` `pickPracticeSet` → `pickByLevel` → `pickRandomQuestions`, with the default "medium" level mix 25/50/25 from `coach.js` LEVELS and the 25% typed-answer share in Math. For packs it copies `core/runner.js` `pick()`.
- Scripts (read-only, in my scratchpad, not in the repo; the repo was read-only for this task): `audit-repetition.js`, `clones.js`, `plan.js`, `caps.js`, `caps2.js`, `fam.js`, `rule.js`. Raw output: `repetition-metrics.json`. All are in `/private/tmp/claude-501/-Users-anuppatil-Projects-SATPrep/33357f4b-12ff-45a1-98ce-2a29c4e61327/scratchpad/`. If wanted, `audit-repetition.js` can be added to `tests/` as a standing check.

## 1. Bank measurements

### 1.1 SAT Writing (17,578 items)

| Measure | Value |
|---|---|
| Distinct stems | 696. The top stem "...conventions of Standard English?" covers 6,959 items (39.6%). Next: "most logical and precise word or phrase" 2,953 (16.8%) and "most logical transition" 2,567 (14.6%). |
| Stems with names masked | **41** |
| Items sharing an exact choice set with at least one other item | 9,718 (55.3%). 2,702 are in sets that repeat 100 times or more. |
| Clones (same item apart from names) | **10,951 items (62.3%)**; 6,627 distinct items remain |
| Passages | 14,511 items have a passage. 10,921 distinct texts, 4,148 once names are masked. 98.4% of items share a function-word frame with another item. |
| Frame families | 582. 17,069 items are in families of 10 or more, and 9,625 in families of 100 or more. |

The stem itself is not the defect. "Which choice completes the text so that it conforms to the conventions of Standard English?" is the real test's standard stem for every Standard English item, so it should stay. The defect is that **the sentence and the choices behind the stem barely change**.

Largest template families (all in `build-bank.js` unless noted):

| Items | Family (topic/hint) | Sentence (names vary only) | Distinct once names are masked | Generator |
|---|---|---|---|---|
| 721 | punctuation/punct-splice, easy | "X finished the proposal ______ Y reviewed it that afternoon." early / early and, / early, and / early, and, | **1** | `G.punctuation`, l.1811–1822 |
| 625 | punctuation/punct-splice, medium | "X likes to <verb> every ______ it helps her/him focus." morning / morning, / morning, and, / morning; | 59 (verb × pronoun); key is always "morning;" | l.1791–1800 |
| 688 | punctuation/punct-apos, easy | "______ <noun> was returned with detailed comments." (X's / Xs / Xs' / **X's'**) | 50 | l.1775–1785 |
| 683 | punctuation/punct-appos, medium | "X, a talented <job>, agreed to lead the workshop." | 36 | l.1729–1740 |
| 653 | structure/faulty-comp, medium | "X's <noun> was more detailed than Y's." | 50 | l.2315–2326 |
| 581 | structure/parallel-form, easy | "The trip involved <gerund>, <gerund>, and <gerund>." | gerund triples | l.2181–2191 |
| 570 | structure/combine, easy | "X wanted to <verb> every day. The weather rarely cooperated." | 20 | l.2293–2305 |
| 548 | grammar/comparison, easy | "X's <noun> is more detailed ______ mine." as / than / that / then (**the owner's example**) | 50 | l.1538–1548 |
| 524 | grammar/sv-neither, medium | "Neither X nor Y ______ available on Thursday." are / have been / is / were | **1** | l.1526–1536 |
| 223 | grammar/word-pair, easy | "The prize money was divided ______ the <n> <jobs> on the winning team." among / between / **amongst each** / **betwixt** | 223 (job × number only) | l.1598–1611 |
| 85 each | grammar/word-pair (good/well), pron-case ("awarded to X and ___"), punct-intro ("After finishing the long quarterly report…"), punct-quote ("X said, 'The meeting starts at noon.'"), modifier ("Rushing to catch the train, X's bag fell open.") | one sentence each | **1** each | l.1624, 1457, 1639, 1760, 2221 |
| 84 | grammar/modal | "X could ______ earlier if the printer had worked." had finished / have finish / have finished / of finished | **1** | l.1583–1596 |
| 68 + 63 + 62 + 62 | style/redundant-context | "X jogs every morning. X ______ before school." and 3 more | 1 each | `HABITS` l.4029, used at l.4150 |
| 950 / 702 / 568 | style/concise (three stems) | content is in the options; 50 / 37 / 166 variants once names are masked | — | l.2335–2460 |
| 640 | structure/transition | "X missed the deadline for the <thing>. ______, the project was delayed…" | 332 | l.2236–2270 |
| 55 to 33 each | transitions | the same exact passage reused up to 55 times with reshuffled transition words (e.g. "The volunteers cleared the trail of fallen branches…" ×55) | — | `genTransition` l.3611 and the `TRANSITION_TEXTS` pool. 877 transition items sit in exact-passage groups of 5 or more. |

**Root cause (systematic):** `generateForTopic` (l.4405) picks a template uniformly at random, then keeps any draw whose text fingerprint is new. Topic targets are 6,250 Grammar, 5,000 Punctuation and so on (l.4370–4377). `NAMES` holds 85 names (l.1343). So a template whose only variable is one name saturates at exactly 85 items, which is why there are eight groups of 85. A template with two names can make 85 × 84 = 7,140, so it keeps filling the topic until the target stops it: 721 for "finished the proposal" and 524 for "Neither…nor". Nothing caps the count per template, and the fingerprint treats a different name as a different question.

**Implausible distractors** (wrong options only; each count is the number of items):

| Distractor | Items | Template |
|---|---|---|
| "betwixt" and "amongst each" (archaic or non-English, both in every item) | 223 | between/among, l.1606 |
| "gooder", "more good" | 85 | good/well, l.1631 |
| "of finished", "have finish" | 84 | could have, l.1590 |
| "whom's" (not a word) | 50 | who's/whose, l.1578 |
| "excepted" next to accept/except/accepting | 50 | l.1561 |
| stacked possessives "Hana's'", "Islas'", "witnessess'", "employeess'" | 693 of 695 punct-apos items | l.1781–1784 |
| "its's", "its'" | 6 | its/it's |

The real test's distractors are errors students actually make: a missing comma, the wrong verb number, its/it's. "Betwixt", "gooder" and "Hana's'" make the key obvious, so they cut difficulty as well as variety.

**Thin difficulty cells** (fewer than 60 items, so a topic and difficulty filter repeats exact items within days): word-choice/easy 14, word-choice/hard 23, grammar/hard 29, punctuation/hard 24, structure/hard 25, style/hard 22, synthesis/hard 40. Writing has 372 hard items in all (2.1%), while Auto at the medium level asks for 25% hard.

### 1.2 SAT Reading (12,071 items)

| Measure | Value |
|---|---|
| Distinct stems | 1,509 (329 with names masked). "The tone of the passage is best described as": 2,498 (20.7%). "According to the passage, X…": 2,483. "The passage most strongly suggests that X…": 2,437. |
| Items sharing an exact choice set | 8,393 (69.5%). The largest set has 192 items. |
| Clones | 2,054 (17.0%), mostly evidence-data: the same researcher sentence with new names and years, up to 17 per frame |
| Passages | 6,813 distinct texts for 12,071 items. One passage is reused across tone, inference and detail questions (up to 8 questions per passage). The digital SAT uses one question per passage. |

Small answer-phrase pools are the main Reading problem:

- **Tone** (2,715 items): 113 distinct option strings and **38 distinct keys**. **85% of tone items (2,300) have "quietly…" in an option** ("quietly proud", "quietly curious", "quietly hopeful"). `genShapeA`/`B`, l.2662–3040, and `build-replacements.js` l.1046 ("appreciative, despite some reservations…", the same set 192 times).
- **Inference** (2,486): 205 option strings and 58 keys. Seven stock feelings ("feels genuine satisfaction…", "feels a gentle sense of loss…") are each the key about 300 times.
- **Detail** (2,544): 101 keys. All 2,483 templated items are tagged easy.
- **Cross-text** "how Text 2 relates to Text 1": fixed answer phrases from `build-phase2c.js` l.358. The same four-choice set appears 177, 144 and 140 times.

No archaic or non-word distractors were found. The 297 "of reported" hits are false positives ("number of reported injuries").

### 1.3 SAT Math (15,306 items)

| Measure | Value |
|---|---|
| Distinct stems | 11,047. The top stem covers 1.9% ("In the figure, line ℓ is parallel to line m. What is the value of x?", 291). |
| Stems with numbers masked | 892 |
| Clones (numbers masked) | 13,879 (90.7%): 1,427 distinct templates. 1,475 items have the same text, choices and answer as another item and differ only in the figure. |
| Items sharing an exact choice set | 3,908 (38.4%). "0 / 1 / 2 / Infinitely many": 208. Scatterplot association set: 166. |

Changing the numbers is legitimate for math, so a number swap is a new problem. The student still sees the same wording many times. Worst families (items / distinct wordings): `systems|sys-words` "The sum of two numbers is … and their difference is …" 253/2 (`build-bank.js` l.892); `line-graphs|perp` 210/1 (`build-phase2c.js` l.1427); `statistics|stat-mode` 176/1, `stat-median` 158/2, `stat-mean` 201/3, `stat-range` 182/18 (`G.statistics` l.1038); `numbers|num-prime` "Which of the following is a prime number?" 130 (l.1331); `arithmetic|arith-order` 437/12; `ratios|ratio-parts` 288/5 (l.1174); `parabola-graphs|par-count` 208/2 (`build-phase2c.js` l.1523); `geo-figures|zigzag` 152/2 (l.1194). No implausible distractors found.

### 1.4 Exam packs (content-dist, 369 distinct items)

| Pack | Items | Items sharing a choice set | Largest repeated set | Number-swap twins |
|---|---|---|---|---|
| UPSC-pre, MPSC-pre (same 7 chunks) | 99 | 49.5% | "1 and 2 only / 1 and 3 only / 1, 2 and 3 / 2 and 3 only" ×19; "only one / two / three / all four" ×12 | 0 |
| NEET | 194 | 17.9% | Assertion–Reason ×18 | 1 pair (chem empirical formula) |
| JEE Main / Advanced | 209 / 208 | 5% | A–R ×7 | 2 pairs (chem; `math-in` α²+β²) |

These repeated sets are part of the exam format. UPSC and NEET papers really do use statement codes and A–R options, so they are **not defects**, but a set should spread them out. There are no stem templates, no clones apart from 3 number-swap pairs, and no implausible distractors (the dictionary hits were LaTeX tokens, British spellings and technical terms). The near-duplicate check covers stem, options and passage only. A–R and statement-list text held in other fields was not compared.

## 2. What a student actually sees

### 2.1 One set (current code, 4,000 simulated sets each)

| Set | P(same choice set twice) | Mean largest group with the same choice set | P(same template frame twice) | Mean largest group of one skill (topic+hint) |
|---|---|---|---|---|
| R&W Auto, 10 | 7% | 1.07 | 15% | 2.2 |
| R&W Auto, 20 | 29% | 1.32 | 52% | 3.4 |
| Writing Auto, 10 | 13% | 1.13 | 46% | 2.7 |
| Writing Auto, 20 | 39% | 1.45 | **95%** | 5.0 |
| Math Auto, 10 / 20 | 2% / 9% | 1.02 / 1.09 | 12% / 56% | 1.3 / 2.0 |
| Topic Grammar, 10 (Auto mix) | **100%** | **4.4** | 100% | 4.3 |
| Topic Punctuation, 10 | 76% | 2.1 | 98% | 3.9 |
| Topic Style, 10 | 93% | 2.3 | 98% | 5.0 |

Fixed topic and difficulty sets are the path the study plan uses (`coach.js` `setTask`: one topic, one difficulty). They are the worst case (10-question sets, 3,000 trials per cell):

| Cell | Items | Top template's share | Largest group with the same choice set in a 10-set | P(3 or more with the same choice set) |
|---|---|---|---|---|
| **grammar/medium** | 672 | sv-neither 78% | **8.7 of 10** ("Neither X nor Y ___ available on Thursday") | 100% |
| **grammar/easy** (the owner's case) | 1,184 | comparison 46% | **4.8** (as/than/that/then) | 98% |
| punctuation/easy | 1,582 | "finished the proposal" 46% | 4.6 | 91% |
| style/medium | 284 | redundant-context 98% | 3.8 | 97% |
| punctuation/medium | 1,803 | appositive 38% | 3.5 | 72% |
| reading purpose/medium | 194 | — | 3.7 | 87% |
| math scatterplots/easy | 242 | scat-assoc 69% | **6.8** (the same four association choices) | 100% |
| math parabola-graphs/hard | 561 | par-count 37% | 3.7 ("0/1/2/Infinitely many") | 79% |
| math ratios/hard | 105 | ratio-parts 100% | 9.9 of 10 share one wording, numbers changed | — |

### 2.2 One week (200 simulated weeks, one seen list carried through)

| Week | Questions | Largest group with the same choice set | Share of items whose choice set was already seen that week | Share of items whose stem was already seen | Share of items whose template frame was already seen | Exact repeats |
|---|---|---|---|---|---|---|
| R&W Auto 20/day | 140 | 4.7 | 8.9% | 59% | 18% | 0 |
| Writing Auto 20/day | 140 | 6.1 | 10.9% | 83% | 43% | 0 |
| Math Auto 20/day | 140 | 3.0 | 3.9% | 6.6% | 25% | 0 |
| Topic Grammar 10/day | 70 | **31** ("are/have been/is/were" about 31 times) | **69%** | 99% | 63% | 0 |
| Topic Punctuation 20+10/day | 210 | **37** ("morning…") and 25 ("early…") | 46% | 99% | 79% | 12% (the hard cell has 24 items) |
| Topic Word-choice 10/day | 70 | 3 | 13% | 96% | 23% | 10% (the hard cell has 23) |
| Reading Tone 10/day | 70 | 4.8 | 26% | 77% | 2% | 0 |
| UPSC/MPSC, all chapters 10/day | 70 | 13 (statement codes) | 39% | 4% | 1% | 0 |
| UPSC/MPSC, gs.polity only (31 items) 10/day | 70 | 27 | 83% | 56% | 56% | **56%** |
| JEE/NEET, phy.kinematics only (39) 10/day | 70 | 3.5 | 44% | 44% | 44% | **44%** |

## 3. Faults

| # | Ids / scope | Category | Severity | Template fault? | Items affected |
|---|---|---|---|---|---|
| F1 | Writing name-swap templates: 12 templates that have a single sentence each (see 1.1) | choices / originality-of-variety | major | yes | 2,339 items; keeping 3 per variant leaves 69, so **2,270 to retire** |
| F2 | Writing low-variety fill-in templates (punct-apos, punct-appos, faulty-comp, combine-weather, comparison, "morning" splice ×2, between/among, parallel "The trip involved", modifier placement, structure/transition) | choices | major | yes | 5,750 items; a cap of 40 per template (80 for the two "morning" frames) means **5,310 to retire** |
| F3 | Implausible distractors (betwixt, amongst each, gooder, more good, of finished, have finish, whom's, excepted, X's', -ss') | choices / level (cue) | major | yes | about 1,190 items (223 + 85 + 84 + 50 + 50 + 693 + 6) |
| F4 | No template, choice-set or skill rule in selection (`script.js` l.953–1040, `drawQuestion` l.3198, `core/runner.js` `pick` l.209) | app logic | major | systematic | every set |
| F5 | Reading tone and inference answer pools (38 and 58 keys; "quietly" in 85% of tone items); cross-text fixed phrases | choices | major | yes | 2,715 + 2,486 + about 1,200 cross-text |
| F6 | Thin cells under 60 items offered as filters or plan targets (Writing hard ×6 cells, word-choice/easy 14, reading hard cells 22–26, detail/medium 1, purpose/easy 43, math probability/easy 14, quadratics/easy 22, statistics/hard 39) | level | major | systematic | exact repeats within 3–4 days |
| F7 | One topic and difficulty cell dominated by one template (grammar/medium 78% sv-neither; style/medium 98% redundant-context; scatterplots/easy 69% scat-assoc) | level / skill spread | major | yes | — |
| F8 | Pack chapters of 31–39 items | coverage | minor (beta) | — | 44–56% exact repeats in a single-chapter week |
| F9 | Math number-swap wording repeats (sys-words, stat-*, num-prime, perp, arith-order, ratio-parts) | wording variety | minor | yes | about 2,000 items in families of 150 or more with 3 or fewer wordings |

No key, explanation or figure faults were assessed (see "Not checked").

## 4. Fix list

Ordered: template and systematic faults first. Owner in brackets.

**1. [satprep-developer] Selection rule (fast; no content change; fixes mixed sets now).**

- **Data.** Have the build emit a template id per item, for example `tf` = generator array + template index (+ the sentence-pool id where there is one), alongside `k`. Do not compute frames in the browser. For packs, use `y` (qtype) + `t` as the family.
- **Within a set:**
  - at most **1 item per `tf`**;
  - at most **1 per exact choice set**. Format-native sets (math "0/1/2/Infinitely many", scatter association, pack statement codes and A–R) may appear at most **2 in a 10-set and 3 in a 20-set**;
  - at most **ceil(n/4) per skill** (topic+hint) in mixed sets;
  - in a one-topic set, round-robin across the topic's hint codes.
- **Across sets:** keep a per-section ring of the **last 60 answered** `tf` and choice-set keys (next to `sat-prep-seen`) and exclude matches.
- **Relax order** when the pool can't fill a set: first the cross-set window, then the skill cap, then the `tf` cap, and the choice-set cap last.
- **Where:** `pickRandomQuestions`/`pickByLevel` (practice), `drawQuestion` (full tests: add a `usedTf` set like `usedPassages`) and `core/runner.js` `pick()`.
- **Simulated effect** (seed 99, 60 weeks):

  | Measure | Today | With the rule |
  |---|---|---|
  | Writing Auto 20/day: P(same choice set twice in a set) | 0.43 | 0.00 |
  | Writing Auto 20/day: largest same-choice-set group per week | 6.5 | 2.0 |
  | Writing Auto 20/day: largest same-frame group per week | 12.3 | 2.0 |
  | R&W Auto: P(same choice set twice in a set) | 0.26 | 0.00 |
  | Topic Grammar: largest same-choice-set group per set | 5.4 | 1.0 |
  | Topic Grammar: largest same-choice-set group per week | 37.7 | 6.1 |

  Topic sets stay repetitive until items 2 to 4 are done, because the pool itself is concentrated.

**2. [satprep-developer] Retire the F1 name-only templates.** Keep at most 3 items per distinct sentence. That retires 2,270 items:

| Template | Items | Keep |
|---|---|---|
| "finished the proposal" (l.1811) | 721 | 3 |
| "Neither X nor Y … Thursday" (l.1526) | 524 | 3 |
| good/well (l.1624) | 85 | 3 |
| "awarded to X and ___" (l.1457) | 85 | 3 |
| "After finishing the long quarterly report" (l.1639) | 85 | 3 |
| "The meeting starts at noon" (l.1760) | 85 | 3 |
| "Rushing to catch the train" (l.2221) | 85 | 3 |
| "could ___ earlier if the printer" (l.1583) | 84 | 3 |
| `HABITS` redundant-context ×4 (l.4029) | 255 | 12 |
| semicolon (l.1659, 3 variants) | 85 | 9 |
| "Ellen enjoys running" combine (3 variants) | 86 | 9 |
| series-comma cities (5 variants) | 159 | 15 |

Use the existing retire path (`_retire` reason plus `data/legacy/` retired list, `tools/build-retired.js`, `tests/id-stability-check.js`), so saved progress and weak spots on those IDs are dropped cleanly. **Build guard:** fail the build if any `tf` passes **40 items per difficulty cell**, if any exact choice set passes **10 per bank** (format-native sets: 40), or if any single template passes **15% of a topic × difficulty cell**.

**3. [xp-content-author → satprep-developer] Replace the F3 distractors** with real student errors:

| Template | Replace | With |
|---|---|---|
| between/among | betwixt, amongst each | "in between", "with" or "for" (wrong preposition) |
| good/well | gooder, more good | "good", "better", "best" |
| could have | of finished, have finish | "finished", "had finished", "has finished" |
| who's/whose | whom's | "who" |
| accept/except | excepted | "expect" or "excepting" |
| punct-apos | X's', -ss' | the standard set X's / Xs' / Xs / X's's only when the noun is plural |

These are rewrites, so the build records them as renames (see makeQ `_before`).

**4. [satprep-developer] Cap the F2 low-variety templates at 40 per template** (5,310 items out). Do this in step with step 5, so no topic × difficulty cell falls under 300 before replacements land. A full cap at 3 per clone group, 10 per choice set and 60 per frame would leave 6,041 of 17,578 Writing items (34%).

**5. [xp-content-author] Add variety to replace the retired Writing items.** Aim for about 6,000 to 9,000 new items. Each rule needs **at least 40 distinct sentence contexts**, written as academic and informational sentences like the test's: science, history, arts, social science, not "X likes to swim". Each context should come in 2 to 3 sentence lengths. Each template should produce at most 40 items.

Priority rules, in order of student exposure: comma splice and run-on, subject-verb agreement (intervening phrase, inverted order, collective nouns, either/or and neither/nor in real contexts), possessives, appositives and nonessential clauses, comparisons, parallelism, and modifiers. For transitions, every passage should be used once, not 55 times. Add hard Writing items first: today there are 372, and Auto at the medium level needs about 25% hard, so the target is **at least 150 hard items per Writing topic**.

**6. [xp-content-author] Reading answer pools.** For tone and inference:
- at least **150 distinct keys per type**, with no key above **2%** of its type;
- no single word (for example "quietly") in more than **10%** of a type's options;
- no exact choice set more than **10 times**.

Cross-text (`build-phase2c.js` l.358): write at least 8 paraphrases per relation and draw them per item. Move toward one question per passage, as on the digital SAT, or make sure selection never shows two questions on the same passage within 60 questions (the `usedPassages` idea, in practice too).

**7. [satprep-developer] Thin cells (F6).** Don't offer a topic × difficulty filter, and don't let `coach.js` `setTask` pick a cell, while it holds **fewer than 60 unseen items**. Fall back to the next difficulty or to all difficulties. Tell the student when a pack chapter is used up instead of silently repeating it.

**8. [xp-content-author] Math wording variety (F9).** For `sys-words`, `stat-mean/median/mode/range`, `num-prime`, `ratio-parts` and `arith-order`, add at least 8 real-world contexts per template and cap each wording at **40 items**. Selection then gives at most 1 per `tf` in a set. Scatter association: keep the fixed four choices (they are format-native), but limit them to 2 per set (step 1).

**9. [xp-content-author] Packs (F8).** Grow each chapter to **at least 120 items** before it is marked ready for daily practice. Spread statement-code and A–R items to at most 3 per 10-set through the step 1 rule. No template work is needed.

**Targets after the fixes, re-measured with the script above:**

| Measure | Target | Today |
|---|---|---|
| Writing items that are name-swap clones | < 5% | 62.3% |
| Largest exact choice set in Writing or Reading | ≤ 10 (format-native ≤ 40) | 721 / 192 |
| Writing Auto 20: P(same choice set twice in a set) | < 2% | 39% |
| Grammar topic week (70 questions): largest same-choice-set group | ≤ 2 | 31 |
| No template above 15% of any topic × difficulty cell | — | 78% (grammar/medium) |

## Scorecards, queue and spot check

None were written. This was a template-level repetition audit, and the task limited writing to this report. No per-item key review was done, so there are no pass, flag or fail scorecards and no 2% spot-check draw. The template ids listed in Faults F1 to F3 are what should go into `reports/content/queue.md` if the owner wants them queued.

## Error rate

Not applicable: no keys were checked. The repetition measures above are a census of every item.

## Not checked

- Keys, distractor correctness, explanations, hints, levels and figures. These are out of scope for this repetition audit.
- Originality against official College Board items. The repeated stems are the test's standard boilerplate stems, which is expected; item content was not compared with released material.
- The difficulty mix at levels other than medium (easy, medium-hard and hard levels shift the mix; the template findings don't change).
- Pack A–R and statement-list fields in the near-duplicate key; only stem, options and passage were compared.
- GRE (no shipped content) and `content-preview/`.
- Live response data: the simulation assumes uniform random use, not real student behaviour.
