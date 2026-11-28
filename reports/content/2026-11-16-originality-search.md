# Originality web search: compliance F1 (GRE) and F2 (other banks)

- **Date:** 2026-11-16
- **Requested by:** compliance review `reports/compliance/2026-11-16-e25-practice-release.md`, findings F1 and F2.
- **Content read:** `content/` in the main checkout, read-only. The working tree is on `phase-4c`.
  - Two of the named CSAT items differ from `origin/phase-4c`. The working tree already holds rev 2 rewrites of them (see "Notes on scope").
- **Per-item record:** `reports/content/2026-11-16-originality-search.jsonl`, 149 lines: 92 from the first pass plus 57 from the gre-q full-coverage pass. Each line gives the item, the spans, the exact queries, the engine, the date, the top result URLs, the classification and a note.
- **Scratch:** `/private/tmp/claude-501/-Users-anuppatil-Projects-SATPrep/98faf626-bf59-4cb4-b1f9-66998f604322/scratchpad/orig/`

## Method

- **Searches:**
  - Exact-phrase (quoted) searches on distinctive 8–15 word spans: one span per TC/SE sentence and 4 per RC passage.
  - Quant and STEM items have short stems, so they were searched by their exact equations and numbers plus key words.
  - Topic queries restricted to prep sites for both passages and for the most template-like verbal items. The sites were ets.org, magoosh.com, manhattanprep.com, kaptest.com, princetonreview.com, gregmat.com, prepscholar.com, quizlet.com, gmatclub.com, barronseduc.com, greprepclub.com and myprepclub.com.
- **Engine that worked:** the agent's built-in WebSearch tool.
  - The backend isn't disclosed.
  - It does report explicitly whether the quoted phrase occurs in any result, and every "none" below rests on that report.
- **Engines tried and blocked:** see "Searches that couldn't be run".
- **Classes:**
  - **match:** the same item, with the same numbers or wording.
  - **near:** the same structure and numbers, with reworded text.
  - **concept-only:** the same standard concept, with different numbers and wording. This is acceptable.
  - **none:** nothing similar found.

## Counts per class per bank

| Bank | Items checked | match | near | concept-only | none |
|---|---|---|---|---|---|
| gre-v (2 RC passages, 22 TC, 18 SE) | 42 + SE directions | 1 (SE directions sentence) | 0 | 0 | 42 |
| gre-q (15 sampled) | 15 | 0 | 2 | 10 | 3 |
| csat (3 named + 5 spot) | 8 | 1 | 2 | 3 | 2 |
| math-in (1 named + 5 spot) | 6 | 0 | 0 | 4 | 2 |
| phy (5 spot) | 5 | 0 | 0 | 5 | 0 |
| chem (5 spot) | 5 | 0 | 1 | 4 | 0 |
| bio (5 spot) | 5 | 0 | 2 | 3 | 0 |
| gs (5 spot) | 5 | 0 | 0 | 5 | 0 |

The csat:uwz23z734l and csat:szd2fq67i3 rows are classified on rev 1 (origin/phase-4c). Their rev 2 texts in the working tree both classify as none.

## Items to rewrite (match or near)

| Item | Class | What it matches | Suggested fix |
|---|---|---|---|
| gre-v SE directions (all 18 `se.jsonl` stems) | match | ETS GRE Diagnostic Service, Sentence Equivalence page (grediagnostic.ets.org): verbatim | Apply F1 fix 1 (reword the directions; the key doesn't change) |
| gre-q:p274th3asx | near | Textbook age problem "4 times as old as her son; in 20 years twice as old" (UGA EMAT, Symbolab and others); same numbers, answer 40 | Change the numbers and frame |
| gre-q:be7m9fetia | near | "{1, 2, …, 200} How many members of the set shown are multiples of 6 but not multiples of 9?" (reprinted; the original source couldn't be traced); same 6, 9, 200 and answer 22 | Change the divisors and bound |
| csat:uwz23z734l (rev 1) | near | "Unit digit of 7^95 − 3^58" (IndiaBix, Doubtnut, Vedantu, JIPMAT 2021 via Cracku) | Already rewritten as rev 2 `8^43 × 7^66` in the working tree (search: none). Confirm rev 2 is what ships. |
| csat:szd2fq67i3 (rev 1) | match | "1, 2, 6, 15, 31, 56" (IndiaBix, Testbook, Byju's, GeeksforGeeks) | Already rewritten as rev 2 `5, 7, 12, 22, 39, 65` in the working tree (search: none). Confirm rev 2 is what ships. |
| csat:o7zq8of35x | near | Stock coaching item: 30% mark-up, 20% discount, 4% profit (Careers360 prints the inverse and a 30%/20% variant) | This is a generator item: change this seed or exclude the 30/20 pair |
| chem:3kvljmdvpm | near | Reprinted A/R "o-nitrophenol has a lower b.p. than p-nitrophenol / intramolecular H-bonding" (Allen/Doubtnut, Vedantu) with the comparison flipped | New angle (for example steam volatility, or the m-isomer) |
| bio:7vcs30exzs | near | Stock NCERT-sentence MCQ "non-staining secondary constrictions … appearance of small fragment called ___" (Byju's, Collegedunia, Allen), inverted | New angle (NOR function, position of the satellite) |
| bio:6ezxw3i17x | near | Reprinted A/R "changes in volume of thoracic cavity reflect on pulmonary cavity / lungs have no muscles" (Byju's, Allen); our Reason is the inverted wording | New Reason, or a different assertion |

The STEM near items (chem, bio, csat:o7zq8of35x) carry low legal risk: they restate textbook facts or use generic numbers. They still meet the near definition, so they are listed here.

Not rewrites, but worth considering:
- **gre-v:unzfg24a91:** template-like ("Despite the ___ weather, the expedition reached the summit …").
- **gre-q:cfahrpift9:** uses the same "25th digit to the right of the decimal point" wording as GMAT Official Guide PS #20, with different fractions.
- **csat:dx094t2t10:** the 24 km/36 km pair is common in coaching sets.

## Can the GRE banks be cleared for release?

**Not as they stand. They can be cleared once three changes land:**
1. Reword the SE directions sentence in all 18 `gre-v/se.jsonl` items (verbatim ETS).
2. Rewrite gre-q:p274th3asx and gre-q:be7m9fetia, or pull them from the build.
3. Rebuild.

What the searches found:
- **gre-v:** no match or near for either RC passage (8 spans), any of the 22 TC sentences, or any of the 18 SE sentences.
- **gre-q:** the 15-stem sample found no ETS-attributed item. Two stems reuse the exact numbers of widely reprinted generic problems.

Residual limits the release decision should accept knowingly:
- Exact-phrase searching used a single working engine.
- ETS's Official Guide, the Official Verbal/Quant Practice books and POWERPREP aren't full-text indexed. The same goes for the Manhattan, Kaplan, Princeton Review and Barron's books.
- So a "none" means the text was not found on the indexed web. It does not prove the text isn't in a print or test product.
- The first pass sampled only 15 of the 72 approved gre-q records (71 keyed items plus 1 data-set stimulus). Full coverage of the remaining 57 is in the "gre-q full coverage" section below.
- If F1 needs stronger assurance, a human spot check against the printed Official Guide TC/SE sets is the remaining step.

## Searches that couldn't be run, and why

- **Google:** WebFetch of google.com/search returned an "access trouble" page with no results.
- **DuckDuckGo:** html.duckduckgo.com returned a bot challenge (image CAPTCHA).
- **Bing:** WebFetch worked but ignored the quotes. For "its pallor records centuries of use" it returned grammar pages about "its/it's", so it is useless for exact-phrase checks.
- **Brave Search:** HTTP 429.
- **Mojeek:** HTTP 403.
- **Startpage:** the tool can't fetch it.
- **Yahoo:** returned only 3 unrelated YouTube videos for a quoted query.
- **curl to search engines from Bash:** denied by the permission classifier, so it was not attempted further.
- **Quizlet, GregMat, Magoosh question banks, Manhattan/Kaplan question banks:** searchable only as far as the engine indexes them, through the site-restricted queries above. The question pages behind logins (Magoosh, GregMat, Kaplan) weren't reachable.
- **Print books** (ETS Official Guide, POWERPREP, Barron's, R. S. Aggarwal, Arihant, Cengage): not full-text searchable on the web.
- **Failed page checks:**
  - be7m9fetia: the source page for the "{1, …, 200}" set problem returned 404 / DNS failure on fetch, so its original source couldn't be traced.
  - bio:uvrrivn4d0: the GetMarks NEET-style page returned 404, so the statement overlap couldn't be compared directly.

## Notes on scope

- **Two CSAT items differ between the working tree and origin/phase-4c.**
  - Working tree `content/csat/*.jsonl`: csat:uwz23z734l and csat:szd2fq67i3 are rev 2, with new numbers and a new series.
  - `origin/phase-4c`: both are still rev 1.
  - Both versions were searched.
- **Read-only git commands:** to confirm the difference above, I ran `git log -1`, `git show origin/phase-4c:<file>` and `git rev-parse` in the main checkout. Nothing was changed. No files in `content/` were edited.
- **Spot samples:**
  - The 5 items per bank (phy, chem, bio, math-in, gs, csat) were drawn at random (seed 16) from approved, non-set items with stems longer than 60 characters, excluding the named items.
  - The 15 gre-q stems were chosen to cover every topic file (exponents, expressions, functions, linear-quadratic, simultaneous, word problems, coordinate geometry, integers, percent, ratio-rate, decimals, data displays).

## gre-q full coverage (added 2026-11-16, at the coordinator's request)

**Scope:** all 57 approved gre-q records not covered by the first-pass sample of 15, listed in `content/gre-q/{algebra,arithmetic,data-analysis}.jsonl`. That is 56 keyed items plus the data-set stimulus `gre-q:jgya9wc7or`. With the first pass, every one of the 72 approved gre-q records has now been searched. p274th3asx and be7m9fetia were in the first-pass sample and are being rewritten; they weren't searched again.

**Method:** the same as above. Exact equations, numbers and key phrases were searched with the WebSearch tool, and every query, its top result URLs, the class and a note are in the .jsonl (lines tagged `"section": "gre-q full coverage"`). For hits that looked close, I fetched the page to check the numbers:
- **Checked by fetch:** GregMat 7^77 mod 5, Manhattan Review 7^100 mod 5, and myprepclub p84585 (a different function).
- **Fetch failed:** Byju's p²q (404) and the GMAT Club OG10 DS22 page (403). For those two I relied on the search snippets and thread titles.

**How I applied "near" to short algebra stems:** near = a published question with the same numbers asking the same thing. This includes the same computation in a different wrapper, for example an MCQ asking "which equals √48 + √27" against a textbook "simplify √48 + √27".

Two cases count as concept-only instead:
- an equation that appears only as a "solve" exercise or on auto-solver pages, when our item asks something different (for example a QC on the sum vs the product of the roots);
- the same set-up with different numbers.

Near items are marked either:
- **substantive:** a recognisable published problem, so rewrite;
- **trivial collision:** a bare textbook exercise any generic stem can collide with. Low risk, but a cheap rewrite.

### Counts (57 items)

| Class | Count |
|---|---|
| match | 0 |
| near | 7 (2 substantive, 5 trivial collisions) |
| concept-only | 37 |
| none | 13 |

**Whole gre-q bank, both passes (72 records):**

| Class | Count |
|---|---|
| match | 0 |
| near | 9 |
| concept-only | 47 |
| none | 16 |

The 9 near items include the 2 already being rewritten.

### Items to rewrite (gre-q full coverage)

| Item | Kind | What it matches | Suggested fix |
|---|---|---|---|
| gre-q:eiupl3pa6m | substantive | GMAT Official Guide 10th ed. DS #22 (GMAT Club thread "ratios-ds22-og10"): "A and B each received a salary increase. Which one received the greater dollar increase? (1) A's salary increased 8% (2) B's salary increased 5%." Same 8%/5% and the same core question, recast as a QC with an extra condition. This is official test-maker material (GMAC). | New percentages and a new frame (for example, different raise rules or a stated salary ratio) |
| gre-q:l0yu6kr0lq | substantive | "If x is 60% more than y, then by what percentage is y less than x?" (Testbook, Allen/Doubtnut; answer 37.5%) | New percentage (and new options) |
| gre-q:67dxsq5s1y | trivial collision | Factor x² − 5x − 24 = (x − 8)(x + 3) (Socratic, eSaral) | Change the trinomial |
| gre-q:ctautt4p0f | trivial collision | Slope through (−2, 5) and (4, −7) (Prepp.in) | Change the points |
| gre-q:rqbkle1psz | trivial collision | "Simplify √48 + √27" (OpenStax Elementary Algebra via Vaia; Vedantu) | Change the radicands |
| gre-q:4s1bmxoz4r | trivial collision | "0.4666… as a fraction" = 7/15 (BrightChamps) | Change the decimal |
| gre-q:ukmig0n3qs | trivial collision | Byju's "two different primes p and q, number of divisors of p²q" (page 404; unverified) | Use p³q or pq³ and adjust Quantity B |

**Optional, not rewrites:**
- **gre-q:cvd9f509lh:** the same recurrence and seed (a₁ = 3, aₙ = 2aₙ₋₁ − 1) appear in Stewart and in Levin's Discrete Mathematics, though with a different ask.
- **gre-q:we9jvzoi6d:** the stem opening matches a NICL AO 2013 question.
- **gre-q:i0ltputekz:** echoes the Official Guide's "working alone at its constant rate" phrasing.

### Effect on GRE clearance

The clearance statement above still holds, with one more condition. Before GRE practice ships, rewrite or pull:
- **gre-q:eiupl3pa6m:** it carries the Official Guide numbers and question;
- **gre-q:l0yu6kr0lq:** the same item as Testbook's.

The five trivial collisions are low risk and can be fixed in the same pass. No item matched ETS GRE material. The same limits apply: one working engine, and ETS's and the publishers' books are not full-text indexed.

### Searches that couldn't be run (this pass)

- Same engine limits as above. All 57 queries ran on the WebSearch tool; I didn't retry the other engines, which were blocked earlier the same day.
- **Byju's p²q page:** 404 on fetch.
- **GMAT Club OG10 DS22 thread:** 403 on fetch.
- **Paywalled:** the Official Guide answer keys and the myprepclub "OA" sections are behind logins.
