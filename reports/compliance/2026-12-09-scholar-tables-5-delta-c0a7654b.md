# Compliance review: scholar-tables-5 (backlog 0f), delta 0b3831e3..c0a7654b

**Verdict: PASS** for exactly 0b3831e3..c0a7654b (branch `scholar-tables-5`). Nothing blocks and no code change is required. On the reviewer's own scale this is CLEAR WITH NOTES (three notes).

- **Reviewer:** satprep-compliance-reviewer (static review only)
- **Date:** 2026-12-09
- **Base:** production 0b3831e3 (scholar-lows-4, passed in `reports/compliance/2026-12-09-scholar-lows-4-delta-1dec4f95.md`)
- **Rules applied:** the ExamStdy owner rules of 2026-11-21 (lean compliance, no disclaimers, no downplaying, never "official" about ExamStdy, no score, rank or selection promises under the CCPA coaching-ad guidelines 2024, no age prompts, founder anonymous, official exam names in public and "MSSE" internal only), plus the College Board, ETS and GRE mark rules.

This review points out compliance risks. It is not legal advice.

## Scope
- `git diff 0b3831e3 c0a7654b` for the shipped files: `styles.css` (+8), `core/pyq.js` (+9/-3), `index.html`, `admin.html` (version bumps) and `sw.js` (SHELL_VERSION 134).
- Not shipped, read for intent: `reports/dev/2026-12-09-scholar-tables-5.md`, `tests/scholar-tables5-test.js`, `reports/deploy/2026-12-09-scholar-lows-4-production.md`.
- Context at c0a7654b: `core/runner.js:946-952` (results tables), `core/pyq.js:61-134, 159, 192, 207-230` (where exam short names come from and where they were already shown), `packs/msse-7/pack.json:20-21, 2603-2622`, `packs/msse-4/pack.json:17-40, 2680-2699`, and the MSCE source URLs in `packs/msse-7/pack.json:120-230`.
- Not touched by the delta: `privacy.html`, `consent.js`, `account.js`, `brand.js`, `supabase/`, pack and question data, the trademarks page.

## Focus checks

### 1. Phone table labels: accurate
- **Results tables** (`styles.css:4130`, `.eh-table.pf-table td:nth-of-type(1)::before`). The first `<td>` in `core/runner.js:946` is `${e.right} / ${e.n}`, under the column header "Right" (`runner.js:947`). So "Right: 4 / 10" is literally true.
  - The Marathi escape `\092C\0930\094B\092C\0930` decodes to ब र ो ब र = "बरोबर", which is the same word as the column header and `r.right`. That's accurate.
- **Past-papers table** (`styles.css:4131`, `core/pyq.js:210, 216, 219`). Each cell's `data-label` is now `nameOf(id)`, the same paper name the column `<th>` shows ("Paper 1 (First language and Mathematics)" / "पेपर १ (प्रथम भाषा व गणित)", and so on). Both exams in a shared cell (UPS 7 and PSS Class 8; PSE 4 and PUP Class 5) use the same two-paper structure under the same paper names (`packs/msse-7/pack.json:2619, 2671`). So the column name is true for every sitting in the cell. Empty cells no longer show a raw id.
- The untrue "Questions:" / "प्रश्न:" label on these two tables is gone. That closes N2 of the previous review. The pattern table keeps "Questions: N", which is true there (its first cell is the section count).
- Both rules sit inside the ≤600px media block. Desktop gets no `::before` label.

### 2. Exam short names on the past-papers table: acceptable on a public page
**What's new.** When a cell holds more than one exam's papers, each sitting's `.pyq-shift` tag now shows `s.short` (`core/pyq.js:219-221, 226`). This happens on desktop and phone. The values come from the pack's `pyq.exams[].short`:

| Pack | Exam (pack key) | en short | mr short |
|---|---|---|---|
| msse-7 | MSCE UPS Class 7 | UPS 7 | उच्च प्राथमिक इ. ७ वी |
| msse-7 | MSCE PSS Class 8 | PSS Class 8 | पूर्व माध्यमिक इ. ८ वी |
| msse-4 | MSCE PSE Class 4 | PSE 4 | प्राथमिक इ. ४ थी |
| msse-4 | MSCE PUP Class 5 | PUP Class 5 | पूर्व उच्च प्राथमिक इ. ५ वी |

**These are the conducting body's own abbreviations, not our internal codes.**
- PUP (Pre-Upper Primary, Class 5) and PSS (Pre-Secondary Scholarship, Class 8) are in MSCE's own scholarship portal domain and storage, `puppssmsce.in` and `mscepuppss.s3…` (`packs/msse-7/pack.json:126-230`).
- PSE and UPS are in MSCE's own 2027 notification file name, `adhisuchana-2027-pse-ups-final-cover.pdf` (`packs/msse-7/pack.json:153`). The packs' long names already state "(PSE)" and "(UPS)" against the full official names (`packs/msse-4/pack.json:20`, `packs/msse-7/pack.json:20`).
- The Marathi forms are the official Marathi exam names plus the class.
- None of them contains "MSSE". The internal shorthand doesn't appear in any new visible text.

**This isn't new public exposure.** The same `short` values were already public before this delta:
- in every past-paper question label (`{exam} {year}, {paper}, Q{n}`, `core/pyq.js:192`);
- in the screen-reader title of each "Take timed paper" button (`core/pyq.js:159, 227`);
- in the question-link CTA "Practise more {short} past papers" (`core/qlink.js:201, 258`).

The delta only makes them visible in the year table.

**No "official" and no implied affiliation.** The tag only names the exam a paper belongs to. It sits next to a "Take timed paper" button, inside a "Previous year papers" section. There's no logo, no "official" (or "अधिकृत"), and nothing that suggests MSCE endorses or runs ExamStdy. This follows the owner's past-papers rule: labelled by exam, year and paper.

**The Trade Marks Registry note is still satisfied.** The 2026-12-08 review (`2026-12-08-scholarship-only-delta-69a6c1b6.md:61, 81`) accepted the exam names as descriptive use under Trade Marks Act 1999 s.30(2)(a), and said a Registry search matters only if the names are used in account names, page names or handles. These short names are used descriptively, to say which exam a paper comes from. They aren't in the product name, a domain, a handle, a page title or an ad. That note's condition still holds.

### 3. General owner rules
- **No downplaying.** The delta adds no coverage, "more coming" or "so far" wording.
- **No score, rank or selection promise.** "Right: N / M" is the student's own result in that set. It isn't a predicted or official score.
- **No age prompts, and the founder stays anonymous.** No age, 18+ or birth-year prompt was added. No personal name was added to shipped files. The deploy report in the range names the operator machine ("Dhruv's PC"), as the earlier deploy reports do (see N3).
- **Trademarks.** No changed copy uses SAT, PSAT, PSAT/NMSQT, College Board, ETS or GRE marks. The SAT pack script tag is unchanged.
- **Disclaimers.** None were added or removed, which is consistent with the owner's no-disclaimer rule.

## Findings
1. **N1 (note, closes N2 of the 1dec4f95 review).** The stacked labels are now true on the results and past-papers tables. No action. Rule: the owner's "only flag literally false" rule. Nothing was false in a legal sense before, and now it's accurate too.
2. **N2 (note, product polish and not legal).** The English short names are inconsistent: "UPS 7" and "PSE 4" against "PSS Class 8" and "PUP Class 5". All four are MSCE's own abbreviations, and the meaning is clear, so this isn't a compliance issue. If the owner wants uniform tags, the fix is a pack edit ("UPS Class 7" / "PSE Class 4"), and the question labels would change too. Optional.
3. **N3 (note, pre-existing).** The deploy reports under `reports/deploy/` (six files, including the new `2026-12-09-scholar-lows-4-production.md:5`) name the operator machine "Dhruv's PC". This is an internal repo file, not app copy, and it's not new in kind. I didn't check whether `/reports/` is reachable on examstdy.com, because this review is static only. If it is reachable, it's an owner-rule matter (founder anonymity), not a legal requirement. See open question 1.

## External requests found
None new. The delta adds no external origin, script, font, stylesheet, `url()`, pixel, beacon or `fetch`.
- `index.html`: same-origin `?v=` bumps only (styles.css v78, core/pyq.js v15).
- `admin.html`: styles.css v78.
- `sw.js`: SHELL_VERSION 134. Its comment still states that cross-origin requests (Supabase, Desmos) go to the network.
- `tests/scholar-tables5-test.js` uses only `http://127.0.0.1:<port>` and is not shipped.

The inventory is unchanged from earlier reviews: Supabase (Mumbai) for auth, sync and first-party counts, and Desmos for the paused SAT/JEE practice only.

## Open questions for the owner
None blocking.
1. Optional (N3): is `reports/` excluded from what Render serves? If not, does the machine name "Dhruv's PC" in deploy reports matter for founder anonymity? The deployer could confirm with one live request to a report path.
2. Optional (N2): should the English exam tags be made uniform ("UPS Class 7", "PSE Class 4")? This is a wording choice, not a legal requirement.
