# Lead magnet: "Is my child on track?" (a 10-minute check for parents)

> **DRAFT, NOT APPROVED. Revised after compliance review (PASS with conditions) and again after the re-check (CLEAR WITH NOTES). Needs the compliance reviewer's sign-off on the second fix round before the owner treats it as final. Do not publish, post or send.**
>
> - Written: 2026-10-25, satprep-growth-writer, for backlog item 6 (first part). Revised the same day after `reports/compliance/2026-10-25-marketing-lead-magnet.md`, and again after `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (N1, N2, N3, N4, N6, N7; N5 is owner-side).
> - Product name: "[Brand]" is a placeholder. `supabase/functions/_shared/brand.js` still has `name: "SAT Prep"`, which contains a College Board mark, so it isn't used here. Replace "[Brand]" once the owner picks the new name, and check that the name, domain and any social handle have no mark (P2).
> - Audience: parents and guardians of students in grades 8 to 10. Nothing here is addressed to the child.
> - Goal: give a parent a calm, sourced way to read a score against the College Board's grade benchmark, then offer [Brand] as one optional next step.
> - Data: the check is **ungated** (an open web page plus a printable PDF, no form). The parent fills it in on paper or in their head. Nothing is typed in, stored or sent. The "Email me a copy" block has been moved out of this file to `marketing/2026-10-25-lead-magnet-email-HELD.md` and must not be used. If the web version ever gets score input boxes, they must work entirely in the page, with nothing stored or sent, and need another review (F10).
> - Release state: the parent features once drafted as Variant C2 (accounts, parental consent, daily progress emails) are on the unreleased `phase-4c` branch. C2 has been moved out of this file to `marketing/2026-10-25-lead-magnet-C2-HELD.md` and is **held** until phase-4c is merged and live. Use C1 only. Payments don't exist, so no price appears anywhere in this draft.
>
> **Before publication (fix 12, conditions P1 to P4):**
> - Don't publish this page or the PDF, and don't link to the app, until the renamed phase-4c build is live with a name and domain without a College Board mark, the non-affiliation footnote, a published privacy notice, and a production Desmos key (P1). Today the C1 calculator bullet would advertise a calculator that runs on Desmos's demo key.
> - Strip every internal note before publication (P3, N3):
>   - this header block and both "Changes" sections
>   - the reviewer notes and the claims table
>   - the designer brief at the top of section B (it's an instruction to the designer, not page copy)
>   - the note under the trademark notice (about `brand.js` and open question 1); keep the notice itself
>   - the "[Operator ...]" placeholders, the [CONFIRM] and [HOLD] markers (resolve each one first), and the "[Trademark notice, as below ...]" placeholder in the check's footer (replace it with the notice text)
>   - the target search phrase line, and the "Title tag", "Meta description" and "URL slug" labels (they go into the page settings, not the body)
>   - Variant C2 is no longer in this file. Don't copy anything from `marketing/2026-10-25-lead-magnet-C2-HELD.md` into the page until that file is cleared.
> - Hosting pages: no analytics, tag manager, ad pixels, external fonts, embedded video or social widgets unless compliance reviews them first. Serve the PDF from the same origin, with no tracking links or identifying UTM parameters. Add a privacy-notice link to the site footer. Use `rel="noopener noreferrer"` on College Board links (F10).
> - Never buy search ads on the target phrases, and never put them in meta keywords (F3). Any paid promotion needs its own review (P4).
>
> **Open questions for the owner or a lawyer (from the compliance report, not yet answered):**
> 1. Footnote: should it also attribute College Board®? Is ™ right for Bluebook, PSAT 10 and PSAT 8/9? Is "this product" right for a free guide page and PDF, or should it be "this site"?
> 2. Organic SEO: is it acceptable to target search phrases containing "PSAT 8/9" in body text and H2s, given the College Board's ban on using its marks in search engine marketing?
> 3. Owner: commit `53e0cc3` removed the app's own "PSAT 8/9-level questions" disclosure. This draft keeps the disclosure. Should the app show it again?
> 4. Owner: when the email block is built, should the mailing list be parent-only by design (no age tick), or keep the 18+ tick? A lawyer should decide what's acceptable for Indian visitors under DPDP.
> 5. DPDP: once C2 (now in `marketing/2026-10-25-lead-magnet-C2-HELD.md`) advertises the daily parent report to Indian parents, is that "behavioural monitoring" under s.9(3) (phase-4c open question 10)?

## Changes after compliance review 2026-10-25

| Fix | What changed |
|---|---|
| 1 | Section D ("Email me a copy") and the delivery email moved, unchanged, to `marketing/2026-10-25-lead-magnet-email-HELD.md`, marked "HELD: needs backend, notice, retention, operator address; do not use", with F1's list of what it needs. Removed from this file, from the trademark-notice heading and from the header's data note. |
| 2 | Step 1: "in its Bluebook app" is now "in the Bluebook™ testing app" (adjective, marked on first use). Bluebook™ sentence added to the trademark notice. Claims row 10 updated. |
| 3 | Not applicable to this file (the H1 has no mark). Target search phrase kept for organic use only. Header now says never to buy search ads on it. |
| 4 | "Made by [Brand]. Not from, or endorsed by, the College Board." added under the H1 in section A and as the top line of section B (the PDF's first lines). Footer now reads "This check, made by [Brand], uses...". Designer brief added: no College Board logos, acorn, colours or score-report styling. |
| 5 | Not applicable to this file. It makes no digital or adaptive claim about the PSAT 8/9 test. C1 describes [Brand]'s own test. |
| 6 | Step 3, "Meets or exceeds": "Your child is roughly where the College Board expects for their grade." |
| 7 | Item 1: practice advice reworded as suggestions ("We suggest..."). Item 2: "within a few questions' worth" is now "close to the benchmark". Item 3: the "10 to 20 points under" figure isn't used here. Item 4: "A score just below the benchmark, in the 'Approaching' band, is close." Item 5: "Many schools give..." replaced with the reviewer's wording ("Your child's school decides which test they take"). Item 7: the 2 to 4 weeks line is now limited to the PSAT™ 8/9 test, with "typically". Claims rows 8, 11 and 12 updated. |
| 8 | C1 estimate bullet: comparison limited to the grade 8 or 9 rows when the PSAT 8/9 test is chosen. The PSAT 8/9-level line now tells grade 10 parents not to compare the estimate with the grade 10 benchmark. |
| 9 | C2 marked HELD until phase-4c is merged and live. Added the US under-13 card check (USD 0.50, refunded straight away). "Where you live" is now "where your child lives". The DPDP note links to open question 5. |
| 10 | "An explanation after every question" kept but marked [CONFIRM]. It can't be used until the tester confirms it on master's live bank. If that isn't confirmed, use the fallback wording given in the same bullet. |
| 11 | Footnote kept in step with `brand.js` `trademarkNotice` ("this product"), with the Bluebook™ sentence added. The "this site" variant is left to open question 1 and would need a `brand.js` change (not made here, outside `marketing/`). PDF instructions added: repeat the marked first uses and the full footnote on the PDF. |
| 12 | "Before publication" checklist added to the header: P1 gate, what to strip (P3), hosting conditions (F10), no paid search on marks (F3, P4). |

## Changes after recheck 2026-10-25

Source: `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (CLEAR WITH NOTES).

| Note | What changed |
|---|---|
| N1 | Step 1, "No score yet?": "A first practice test in a quiet hour at home" is now "A first full-length practice test, on a quiet afternoon at home, is a good place to start." (the reviewer's wording). No break length is given. |
| N2 | C1 bullet scoped to practice sets: "**In practice sets, an explanation after each question**, so a wrong answer becomes something to learn from." Fallback scoped the same way: "**In practice sets, feedback after each answer**...". Still [CONFIRM] for explanation coverage on master's live bank. The full-test bullet now adds "There's no feedback until the end" (master `index.html:460`, as cited in the recheck). I didn't add "explanations in the review at the end", because the tester hasn't confirmed that the full-test results show them. Claims rows 14 and 15 updated. |
| N3 | Operator decision: Variant C2 moved, unchanged, to `marketing/2026-10-25-lead-magnet-C2-HELD.md`, marked HELD until phase-4c is live. Its reviewer note and claims rows 22 to 25 went with it (rows here now point to the held file). Section C now has C1 only. The header's strip list now names the designer brief, the note under the trademark notice, the footer's notice placeholder and the page-settings labels, and says not to copy from the C2 file. |
| N4 | Not in this file. The held email file now has the trademark notice written out. |
| N6 | Designer brief: SAT® removed from the PDF's list of marked first uses. The brief now says SAT appears on the PDF only inside the College Board quotation in Step 2, must not get a ® there (that would change the quote), and is covered by the trademark notice. The quotation itself is unchanged. |
| N7 | Step 3, "Approaching": "The score report and most practice tools break scores down by skill area." is now "Your child's score report may show results by skill area. Many practice tools do too." (the reviewer's wording). I checked the College Board "Understand your scores" page: it describes a "Knowledge and Skills" section on the score report, but doesn't say it applies to the PSAT 8/9 test, so I used the softer wording instead of a source. Claims row 27 added. |
| N5 | Not changed (`brand.js` is outside `marketing/`; owner action). |

---

## A. Landing page

**Target search phrase:** is my child on track for the PSAT 8/9 (secondary: PSAT 8/9 benchmark for 8th grade). Organic body text only. Never use it for search ads or meta keywords.

**Title tag (51 characters, no College Board marks):** Is My Child On Track? A 10-Minute Check for Parents

**Meta description (133 characters, no College Board marks):** A free printable check for parents of grades 8 to 10: find a score, compare it with the grade benchmark, and pick one calm next step.

**URL slug:** /on-track-check

### H1: Is my child on track? A 10-minute check for parents

*Made by [Brand]. Not from, or endorsed by, the College Board.*

If your child is in grade 8, 9 or 10, you may have seen a score report from a school test and wondered what the numbers mean. This check helps you read the numbers in about 10 minutes, without guesswork and without panic.

It's free, and you don't need to sign up. Print it, or keep this page open.

**What you'll do:**
1. Find one recent score (or decide how to get one).
2. Compare it with the College Board's benchmark for your child's grade.
3. Pick one small next step that fits where your child is.

[Button: Open the check] [Button: Print the check (PDF)]

---

## B. The check (web page and printable PDF)

> Designer brief: no College Board logos, acorn, colours or score-report styling, on the page or the PDF. The PDF travels without the page, so it carries its own non-affiliation line at the top, its own marked first uses (PSAT™ 8/9, PSAT™ 10, PSAT/NMSQT®, Bluebook™) and the full trademark notice at the bottom. SAT appears on the PDF only inside the College Board quotation in Step 2. Don't add ® there, because that would change the quote. The trademark notice covers it.

**Is my child on track? A 10-minute check for parents**

*Made by [Brand]. Not from, or endorsed by, the College Board.*

### H2: Step 1. Find one score

Use whichever of these you have. You only need one.

- **A score report from school.** The College Board publishes PSAT™ 8/9 benchmarks for grades 8 and 9, and PSAT™ 10 and PSAT/NMSQT® benchmarks for grade 10. Your child's school decides which test they take. For the PSAT 8/9 test, the College Board says scores are typically online 2 to 4 weeks after the test.
- **A full-length practice test.** The College Board offers free full-length practice tests in the Bluebook™ testing app. A full practice test gives a closer estimate than a short set of questions.
- **No score yet?** That's fine, especially in grade 8. Skip to Step 3. A first full-length practice test, on a quiet afternoon at home, is a good place to start.

Write down two numbers: **Reading and Writing** and **Math**. Check each section on its own, not the total. The benchmarks are set per section.

### H2: Step 2. Compare with the benchmark for your child's grade

The College Board publishes a benchmark score for each section and grade. It describes grade-level benchmarks as "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade." In plain terms, a score at the benchmark suggests your child is roughly where the College Board expects a student to be at that grade.

| Grade and test | Score scale (each section) | Reading and Writing benchmark | Math benchmark |
|---|---|---|---|
| Grade 8, PSAT 8/9 test | 120 to 720 | 390 | 430 |
| Grade 9, PSAT 8/9 test | 120 to 720 | 410 | 450 |
| Grade 10, PSAT 10 or PSAT/NMSQT test | 160 to 760 | 430 | 480 |

Source: [College Board, Benchmarks](https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks)

Now find your child's band for each section:

| Grade | Section | Not yet approaching | Approaching | Meets or exceeds |
|---|---|---|---|---|
| 8 | Reading and Writing | 120 to 360 | 370 to 380 | 390 or more |
| 8 | Math | 120 to 400 | 410 to 420 | 430 or more |
| 9 | Reading and Writing | 120 to 380 | 390 to 400 | 410 or more |
| 9 | Math | 120 to 420 | 430 to 440 | 450 or more |
| 10 | Reading and Writing | 160 to 400 | 410 to 420 | 430 or more |
| 10 | Math | 160 to 440 | 450 to 470 | 480 or more |

Source: the same College Board page (band names as the College Board uses them).

**Two things to keep in mind:**
- Every score has a range. The College Board's score report shows a score range, meaning how much a score would likely vary on a different day with a different form of the test. A score just below the benchmark, in the "Approaching" band, is close.
- The College Board itself says benchmarks shouldn't be used to assign academic tracks or to discourage students from pursuing college. A benchmark is a reference point, not a verdict.

### H2: Step 3. Pick one next step

Choose the row that matches each section. Your child might be in different rows for Reading and Writing and for Math. That's common.

**Meets or exceeds.** Your child is roughly where the College Board expects for their grade.
- Keep doing what's working. The College Board recommends that students who meet a benchmark keep taking challenging courses.
- There's no need to add more. If your child enjoys it, we suggest a short practice session once or twice a week to keep skills fresh.

**Approaching.** Your child is close to the benchmark.
- Ask which kinds of questions felt hardest. Your child's score report may show results by skill area. Many practice tools do too.
- We suggest a little regular practice on one or two of those skills, rather than a long session now and then.

**Not yet approaching.** This is a starting point, not a problem, and in grade 8 or 9 there is plenty of time.
- The College Board suggests connecting students with classroom work that focuses on the areas they need. A short chat with your child's teacher is a good first step.
- At home, we suggest short, regular practice, such as 15 to 20 minutes a few days a week, rather than one long session a month.
- Look at the skills, not the number. "Fractions and percentages" is something you can work on; "a 360" isn't.

**No score yet.**
- In grade 8 there's no rush. One full practice test gives you a first number to compare with the table above. Treat it as a baseline, not a grade.

### H2: Step 4. Five questions to ask your child (optional)

These matter as much as any score. There are no right answers.
1. Which part felt easier: reading and writing, or math?
2. Did you run out of time, or have time left over?
3. Was there a type of question you skipped or guessed on?
4. How did you feel during the test: calm, rushed, bored?
5. What would make practice feel less like homework?

### Footer of the check

This check, made by [Brand], uses the College Board's published benchmarks. It isn't an official score or a placement decision. If you have questions about your child's results, your child's school counsellor is the best person to ask.

[Trademark notice, as below, in full on the page and on the PDF]

---

## C. Optional next step: [Brand] (one block, after the check)

### Variant C1: the only variant to use for now

**H2: If you'd like a practice tool**

[Brand] is a practice app for the digital tests in the SAT® Suite. Your child can use it in a web browser on a laptop, tablet or phone.

What it does today:
- **Practice sets** in Reading and Writing, Math, or both mixed. Your child picks the topics, the difficulty and the length of each set.
- **In practice sets, an explanation after each question**, so a wrong answer becomes something to learn from. [CONFIRM: use only once the tester has confirmed an explanation for every question in master's live bank. Until then, use: "**In practice sets, feedback after each answer**, so a wrong answer becomes something to learn from."]
- **A full-length timed practice test** in two modules per section, where Module 2 is easier or harder depending on how Module 1 went, with a 10-minute break before Math. There's no feedback until the end.
- **An estimated score** after each set and each test, with a likely range, on the PSAT 8/9 scale (120 to 720 per section) when your child chooses that test, so you can set it against the grade 8 or 9 rows above. It's an estimate, not an official score.
- **Weak-spot review:** a missed question comes back after 1 day, then 3, 7, 14 and 30 days each time it's answered correctly.
- **A daily progress chart**, a daily goal and today's study time, so your child (and you, looking over their shoulder) can see practice add up.
- A built-in graphing calculator and a math reference sheet. [HOLD this bullet until the production Desmos key is in place (P1).]

[Brand]'s questions are written at PSAT 8/9 level today, so it fits grades 8 and 9 best. For grade 10, treat it as practice on the basics, and don't compare its estimate with the grade 10 benchmark.

[Button: See how [Brand] works]

---

## Trademark notice (footer of the page and the PDF)

SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product. PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product. Bluebook™ is a trademark owned by the College Board, which is not affiliated with, and does not endorse, this product.

> Note: the first two sentences match `brand.js` `trademarkNotice` word for word. The Bluebook™ sentence is the reviewer's wording (fix 2) and isn't in `brand.js` yet. To keep one source, the owner may want it added there (outside `marketing/`, not changed here). "This product" vs "this site" is open question 1.

---

## Claims for the compliance reviewer

| # | Claim in the draft | Source (opened 2026-10-25) |
|---|---|---|
| 1 | Grade 8 benchmarks: Reading and Writing 390, Math 430; scale 120 to 720 | [College Board, Benchmarks](https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks) (re-opened after review; matches) |
| 2 | Grade 9 benchmarks: Reading and Writing 410, Math 450; scale 120 to 720 | Same page |
| 3 | Grade 10 (PSAT/NMSQT and PSAT 10) benchmarks: Reading and Writing 430, Math 480; scale 160 to 760 | Same page |
| 4 | "Not yet approaching / Approaching / Meets or exceeds" bands and their score ranges (all six rows) | Same page |
| 5 | Grade-level benchmarks are "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade" (quoted) | Same page |
| 6 | Benchmarks shouldn't be used to assign tracks or to discourage students from pursuing college | Same page |
| 7 | Students who meet a benchmark: keep taking rigorous courses; students who don't: connect them with classroom work on the areas they need | Same page (paraphrased) |
| 8 | For the PSAT 8/9 test, scores are typically online 2 to 4 weeks after the test | [College Board, PSAT 8/9 score info](https://satsuite.collegeboard.org/scores/psat-8-9). Now limited to the PSAT 8/9 test (fix 7). |
| 9 | The score report shows a score range, meaning how much scores would likely vary on a different administration | [College Board, Understand your scores](https://satsuite.collegeboard.org/scores/what-scores-mean) |
| 10 | Free full-length practice tests in the Bluebook™ testing app | [College Board, Practice](https://satsuite.collegeboard.org/practice); [College Board, Bluebook practice](https://satsuite.collegeboard.org/practice/bluebook) |
| 11 | The College Board publishes PSAT 8/9 benchmarks for grades 8 and 9 and PSAT 10 / PSAT/NMSQT benchmarks for grade 10; the school decides which test | Benchmarks page (which benchmarks exist). "Your child's school decides" is the reviewer's wording. The "many schools" claim has been removed. |
| 12 | Practice suggestions (short, regular; 15 to 20 minutes a few days a week; once or twice a week) | Not sourced. Now worded as our suggestions ("We suggest..."), not as facts (fix 7). |
| 13 | [Brand]: practice sets in Reading and Writing, Math or mixed, with topic, difficulty and length options | Master `index.html:186-197, 656-672` (reviewer's check against `53e0cc3`) |
| 14 | [Brand]: in practice sets, an explanation after each question (fallback: in practice sets, feedback after each answer) | Practice-set feedback: master `script.js:1865` (recheck N2). Explanation coverage: **pending**. The tester confirmed it only for release 4 on phase-4c. Marked [CONFIRM], with fallback wording (fix 10, N2). |
| 15 | [Brand]: full-length timed test, two modules per section, adaptive Module 2, 10-minute break before Math; no feedback until the end | Master `index.html:396, 477-484` (reviewer). "No feedback until the end": master `index.html:460`, working tree `index.html:641` (recheck N2). |
| 16 | [Brand]: estimated score with a likely range, on the 120 to 720 scale when the PSAT 8/9 test is chosen, not official | Master `script.js` `psatRangeNote`, `psatNote` (reviewer). Comparison limited to grades 8 and 9 (fix 8). |
| 17 | [Brand]: weak spots return after 1, 3, 7, 14 and 30 days | Master `index.html:242` (reviewer, word for word) |
| 18 | [Brand]: daily progress chart, daily goal, study time | Master `index.html:110-139, 219-234` (reviewer) |
| 19 | [Brand]: graphing calculator and reference sheet | Live, but on the Desmos demo key (master `script.js:3825-3829`). Bullet marked HOLD until P1. |
| 20 | [Brand]: works in a web browser on laptop, tablet or phone | Live app https://satprep-hd7s.onrender.com. Phones tested emulated only (tester bug 3, LOW). |
| 21 | [Brand]'s questions are PSAT 8/9 level whichever test is chosen | Master `script.js:1985` comment (reviewer). See open question 3. |
| 22 to 25 | (C2, HELD) | Moved with Variant C2 to `marketing/2026-10-25-lead-magnet-C2-HELD.md` (same numbers there). |
| 26 | No price, no payment, no "free" claim about [Brand] itself. "Free" refers only to this check and to College Board practice tests | Payments don't exist yet (backlog item 4) |
| 27 | "Your child's score report may show results by skill area. Many practice tools do too." | Softened, unsourced (recheck N7). [College Board, Understand your scores](https://satsuite.collegeboard.org/scores/what-scores-mean) (opened 2026-10-25) describes a "Knowledge and Skills" section showing "performance on each of the eight content areas", but doesn't say the PSAT 8/9 report includes it, so it isn't cited as proof. |
