# Originality web search: compliance F1 (GRE) and F2 (other banks)

- **Date:** 2026-11-16
- **Requested by:** compliance review `reports/compliance/2026-11-16-e25-practice-release.md`, findings F1 and F2.
- **Content read:** `content/` in the main checkout, read-only. The working tree is on `phase-4c`.
  - Two of the named CSAT items differ from `origin/phase-4c`. The working tree already holds rev 2 rewrites of them (see "Notes on scope").
- **Per-item record:** `reports/content/2026-11-16-originality-search.jsonl`, 92 lines. Each line gives the item, the spans, the exact queries, the engine, the date, the top result URLs, the classification and a note.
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
- Only 15 of the 83 approved gre-q items were sampled.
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
