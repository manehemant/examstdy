# Guide page: "What's a good score in grade 8 or 9? A parent's guide to the benchmarks"

> **DRAFT, NOT APPROVED. Revised after compliance review (PASS with conditions) and again after the re-check (CLEAR WITH NOTES). Needs the compliance reviewer's sign-off on the second fix round before the owner treats it as final. Do not publish, post or send.**
>
> - Written: 2026-10-25, satprep-growth-writer, for backlog item 6 (first part). Revised the same day after `reports/compliance/2026-10-25-marketing-lead-magnet.md`, and again after `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (N1, N2, N3, N7 apply here; N5 is owner-side).
> - Product name: "[Brand]" is a placeholder. `supabase/functions/_shared/brand.js` still has `name: "SAT Prep"`, which contains a College Board mark, so it isn't used here. Check that the final name, domain and any social handle have no mark (P2).
> - Audience: parents of students in grades 8 and 9 (grade 10 gets a short section). Found through search.
> - Goal: answer the parent's question fully on the page, then lead to the "Is my child on track?" check (`marketing/2026-10-25-lead-magnet-on-track.md`). [Brand] is mentioned once, near the end, without pressure.
> - Release state: describes only what the live app does today. Parent emails and accounts (unreleased `phase-4c`) are left out. No price is mentioned.
>
> **Before publication (fix 12, conditions P1 to P4):**
> - Don't publish, and don't link to the app, until the renamed phase-4c build is live with a name and domain without a College Board mark, the non-affiliation footnote, a published privacy notice, and a production Desmos key (P1).
> - Strip every internal note before publication (P3, N3):
>   - this header block and both "Changes" sections
>   - the claims table
>   - the designer brief above the H1 (it's an instruction to the designer, not page copy)
>   - the [CONFIRM] markers (resolve each one first)
>   - the target search phrase line, and the "Title tag", "Meta description" and "URL slug" labels (they go into the page settings, not the body)
> - Hosting: no analytics, tag manager, ad pixels, external fonts, embeds or social widgets unless compliance reviews them first. Add a privacy-notice link in the site footer. Use `rel="noopener noreferrer"` on College Board links (F10).
> - Never buy search ads on the target phrases, and never put them in meta keywords (F3). Any paid promotion needs its own review (P4).
>
> **Open questions for the owner or a lawyer (from the compliance report, not yet answered):**
> 1. Footnote: should it also attribute College Board®? Is ™ right for Bluebook, PSAT 10 and PSAT 8/9? Is "this product" right for a free guide page, or should it be "this site"?
> 2. Organic SEO: is it acceptable to target search phrases containing "PSAT 8/9" in body text and H2s, given the College Board's ban on using its marks in search engine marketing?
> 3. Owner: commit `53e0cc3` removed the app's own "PSAT 8/9-level questions" disclosure. This draft keeps the disclosure. Should the app show it again?
> 4. Owner: when the lead magnet's held email block is built, should the mailing list be parent-only by design (no age tick), or keep the 18+ tick? (This affects the guide only through claim 25, "free, no sign-up".)
> 5. DPDP: once the parent daily report is advertised to Indian parents, is that "behavioural monitoring" under s.9(3)? (This guide doesn't advertise it.)

## Changes after compliance review 2026-10-25

| Fix | What changed |
|---|---|
| 1 | No email block in this file. Claim 25 ("free, no sign-up") kept as is. It stays true because the lead magnet's email block is now held in `marketing/2026-10-25-lead-magnet-email-HELD.md`. |
| 2 | "in its Bluebook app" is now "in the Bluebook™ testing app". Bluebook™ sentence added to the footnote. Bluebook practice page added to Sources. |
| 3 | The H1 no longer has a mark: "What's a good score in grade 8 or 9? A parent's guide to the benchmarks". The first marked use is now "the PSAT™ 8/9 test" in the short answer. The file's title line was changed to match. Target phrases are for organic use only, with no search ads (header). |
| 4 | Added "Made by [Brand]. Not from, or endorsed by, the College Board." under the H1. The page relies on College Board data throughout, so I applied F4 here too. Designer brief: no College Board logos, acorn, colours or score-report styling. |
| 5 | I looked for a College Board page that names the PSAT 8/9 test as digital and adaptive and found none I could open and quote. `satsuite.collegeboard.org/psat-8-9` doesn't say it. The educator guide PDF returned 404, and the student guide PDF couldn't be read as text. So I used the reviewer's wording: "Like the other tests in the College Board's digital SAT® Suite, it's taken on a device and adapts...", with "for these tests" on the scoring sentence. The timing (2 hours 14 minutes) is now its own bullet. SAT® now gets its first marked use here. |
| 6 | The "on a path ... by the end of high school" sentence is replaced with the reviewer's wording: "roughly where the College Board would expect at this grade ... It's a reference point, not a prediction." I left out the optional 75% sentence. When I re-opened the benchmarks page, the 75% figure was tied to specific course areas (Reading and Writing: history, literature, social sciences or writing; Math: algebra, statistics, precalculus or calculus). A one-line version would overstate it. |
| 7 | Item 1: "small and regular beats long and rare" is now "We suggest small, regular practice...". Item 2: "a few questions' worth" is now "close to the benchmark". Item 3: "10 to 20 points under" kept (this guide covers grades 8 and 9 only). Item 5: the grade 10 line uses the reviewer's wording ("Your child's school decides which test they take"). Item 6: "years before the tests that colleges look at" is now "most students have several years before they take a college admission test". Item 7: "2 to 4 weeks" is limited to the PSAT 8/9 test, with "typically". |
| 8 | The [Brand] estimate line now says "when the PSAT 8/9 test is chosen" and limits the comparison to the grade 8 or 9 table. It adds that grade 10 parents shouldn't compare it with the grade 10 benchmark. |
| 9 | Not applicable. The guide has no C2 content (accounts and parent consent aren't mentioned). |
| 10 | "With an explanation after every question" is marked [CONFIRM], with fallback wording, until the tester confirms it on master's live bank. |
| 11 | Footnote kept in step with `brand.js` (`trademarkNotice`, "this product"), with the Bluebook™ sentence added. "This site" is left to open question 1. A `brand.js` change would be outside `marketing/`, so I didn't make it. |
| 12 | "Before publication" checklist added to the header (P1 gate, P3 strip list, F10 hosting conditions, F3/P4 no paid search). |

## Changes after recheck 2026-10-25

Source: `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (CLEAR WITH NOTES).

| Note | What changed |
|---|---|
| N1 | "One quiet hour at home is enough to start" is now "Set aside a quiet afternoon at home: the PSAT 8/9 test is 2 hours 14 minutes of testing. After that, you have a baseline." I left out the reviewer's "plus breaks": I re-opened the College Board structure page, and it gives the 2 hours 14 minutes but doesn't mention a break. No ™ here, because the first marked use is in the short answer. Claims row 26 added. |
| N2 | Already limited to practice sets. Made it explicit: "with an explanation after each question in the set", with the fallback "with feedback after each answer in the set". Still [CONFIRM]. The full-test sentence now says "with no feedback until the end" (master `index.html:460`). No claim about explanations in the full-test review. Claims rows 19 and 21 updated. |
| N3 | Strip list now names the designer brief, both "Changes" sections and the page-settings labels. There's no C2 content or note under the footnote in this file. |
| N7 | "Look at which skill areas on the score report were weakest" is now "Your child's score report may show results by skill area, and many practice tools do too. If you can see them, pick the one or two weakest..." The College Board page I checked doesn't confirm a skill breakdown for the PSAT 8/9 report, so I softened the wording rather than citing it. Claims row 27 added. |
| N4, N6 | Not applicable to this file (no held email; no PDF). |
| N5 | Not changed (`brand.js` is outside `marketing/`; owner action). |

---

**Target search phrase:** good PSAT 8/9 score for 8th grade (secondary: PSAT 8/9 benchmark, PSAT 8/9 score meaning for parents). Organic body text only. Never use it for search ads or meta keywords.

**Title tag (53 characters, no College Board marks):** What's a Good Score in Grade 8 or 9? A Parent's Guide

**Meta description (120 characters, no College Board marks):** What grade 8 and 9 test scores mean, the benchmark for each section, and calm next steps if your child isn't there yet.

**URL slug:** /guides/good-score-grade-8-9

> Designer brief: no College Board logos, acorn, colours or score-report styling.

---

## H1: What's a good score in grade 8 or 9? A parent's guide to the benchmarks

*Made by [Brand]. Not from, or endorsed by, the College Board.*

**Short answer:** for the PSAT™ 8/9 test, the College Board publishes a benchmark for each section and grade. For grade 8 it's **390 in Reading and Writing and 430 in Math**. For grade 9 it's **410 and 450**. A score at or above the benchmark means your child is roughly where the College Board expects for their grade. A score below it is a starting point, not a verdict.

Below: how the scores work, what the benchmarks mean, and what to do next at each level.

## H2: How PSAT 8/9 test scores work

- **Two sections, scored separately.** Reading and Writing, and Math. Each is scored from **120 to 720**, and the total runs from **240 to 1440**.
- **Like the other tests in the College Board's digital SAT® Suite, it's taken on a device and adapts.** Each section has two parts, called modules. The questions in the second module depend on how your child did in the first. The College Board says that for these tests the section score is based on all the questions in both modules, and on their difficulty.
- **About 2¼ hours of testing.** The Reading and Writing section has 54 questions in 64 minutes. Math has 44 questions in 70 minutes. That's 2 hours and 14 minutes of testing in all.
- **Every score comes with a range.** The score report shows a score range: how much the score would likely vary on a different day with a different form of the test. Two students 10 points apart may simply have had different days.
- **Scores take a few weeks.** For the PSAT 8/9 test, the College Board says scores are typically online 2 to 4 weeks after the test.

## H2: The grade 8 and grade 9 benchmarks

| Grade | Section | Benchmark | "Approaching" | "Not yet approaching" |
|---|---|---|---|---|
| 8 | Reading and Writing | 390 | 370 to 380 | 120 to 360 |
| 8 | Math | 430 | 410 to 420 | 120 to 400 |
| 9 | Reading and Writing | 410 | 390 to 400 | 120 to 380 |
| 9 | Math | 450 | 430 to 440 | 120 to 420 |

Source: [College Board, Benchmarks](https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks)

**What the benchmarks mean.** The College Board says its grade-level benchmarks are "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade." Put simply, a score at the benchmark means your child is roughly where the College Board would expect at this grade for a student growing toward its SAT college-readiness benchmark. It's a reference point, not a prediction.

**What they don't mean.** The College Board says benchmarks shouldn't be used to assign academic tracks or to discourage students from pursuing college. It also says college readiness is a continuum, and that students who score below the SAT benchmarks can still do well in college.

**Look at each section separately.** The benchmarks are per section, so a total score doesn't tell you much on its own. It's common for a child to meet one benchmark and not the other.

## H2: What about grade 10?

The College Board publishes PSAT™ 10 and PSAT/NMSQT® benchmarks for grade 10. Your child's school decides which test they take. Those tests use a different scale: **160 to 760** per section. The grade 10 benchmarks are **430 in Reading and Writing and 480 in Math** ([same College Board page](https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks)). Don't compare a grade 10 score with the grade 8 or 9 table above.

## H2: "My child is below the benchmark. Should I worry?"

No. In grade 8 or 9, most students have several years before they take a college admission test. Here's what helps, by band.

**Meets or exceeds.** Keep doing what's working. The College Board recommends that these students keep taking challenging courses. Extra practice is optional.

**Approaching (10 to 20 points under).** That's close to the benchmark. Your child's score report may show results by skill area, and many practice tools do too. If you can see them, pick the one or two weakest and practise them a little at a time.

**Not yet approaching.** Treat it as a baseline. The College Board suggests connecting students with classroom work that focuses on the areas they need, so a short conversation with your child's teacher is a good first step. At home, we suggest small, regular practice rather than long, rare sessions.

**In all three cases:** ask your child how the test felt. Running out of time, guessing on one question type, or feeling rushed tells you more than the number.

## H2: No score yet? How to get a first one

If your child hasn't taken the test at school, or you'd like a check between school tests:

- **College Board practice tests.** The College Board offers free full-length practice tests in the Bluebook™ testing app, which work like the real test. [College Board, Practice](https://satsuite.collegeboard.org/practice)
- **A practice app.** [Brand] gives an **estimated** score after each practice set and each full-length timed practice test, with a likely range, on the same 120 to 720 scale when the PSAT 8/9 test is chosen. It's an estimate, not an official score, but it gives you a number to set against the grade 8 or 9 table above. For a grade 10 student, don't compare it with the grade 10 benchmark. (More on [Brand] below.)

A full-length test gives a closer estimate than a short practice set. Set aside a quiet afternoon at home: the PSAT 8/9 test is 2 hours 14 minutes of testing. After that, you have a baseline.

## H2: Check where your child stands in 10 minutes

We made a one-page check for parents: find a score, compare it with the benchmark for your child's grade, and pick one next step. It's free, and you don't need to sign up.

[Button: Open the "Is my child on track?" check] → /on-track-check

## H2: About [Brand]

[Brand] is a practice app for the digital tests in the SAT Suite, used in a web browser. Your child can do short practice sets in Reading and Writing or Math, with an explanation after each question in the set. [CONFIRM: use only once the tester has confirmed it on master's live bank. Until then, use: "with feedback after each answer in the set".] Missed questions come back for review after 1, 3, 7, 14 and 30 days. There's also a full-length timed practice test that adapts between modules, with no feedback until the end, and a daily progress chart of the estimated score. The questions are written at PSAT 8/9 level, so it fits grades 8 and 9 best.

[Link: See how [Brand] works]

## Sources

- College Board, Benchmarks: https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks
- College Board, PSAT 8/9 test structure: https://satsuite.collegeboard.org/psat-8-9/whats-on-the-test/structure
- College Board, How scores are calculated: https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated
- College Board, Understand your scores: https://satsuite.collegeboard.org/scores/what-scores-mean
- College Board, PSAT 8/9 score information: https://satsuite.collegeboard.org/scores/psat-8-9
- College Board, Practice: https://satsuite.collegeboard.org/practice
- College Board, Bluebook practice: https://satsuite.collegeboard.org/practice/bluebook

---

SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product. PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product. Bluebook™ is a trademark owned by the College Board, which is not affiliated with, and does not endorse, this product.

---

## Claims for the compliance reviewer

| # | Claim in the draft | Source (opened 2026-10-25) |
|---|---|---|
| 1 | Grade 8 benchmarks 390 (Reading and Writing) and 430 (Math); grade 9: 410 and 450 | [College Board, Benchmarks](https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks) (re-opened after review; matches) |
| 2 | "Approaching" and "not yet approaching" ranges for grades 8 and 9 | Same page |
| 3 | Grade 10 (PSAT 10 / PSAT/NMSQT): scale 160 to 760, benchmarks 430 and 480 | Same page |
| 4 | Grade-level benchmarks "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade" (quoted) | Same page (re-checked word for word) |
| 5 | Benchmarks shouldn't be used to assign tracks or to discourage college; readiness is a continuum; students below the SAT benchmarks can still succeed in college | Same page |
| 6 | Meets: keep taking rigorous courses. Doesn't meet: connect with classroom work on the areas they need | Same page (paraphrased) |
| 7 | "Roughly where the College Board would expect at this grade for a student growing toward its SAT college-readiness benchmark. It's a reference point, not a prediction." | Reviewer's replacement wording (F6), based on claim 4 |
| 8 | Section scores 120 to 720, total 240 to 1440 | [College Board, Understand your scores](https://satsuite.collegeboard.org/scores/what-scores-mean) |
| 9 | 54 Reading and Writing questions in 64 minutes; 44 Math questions in 70 minutes; 2 hours 14 minutes in total | [College Board, PSAT 8/9 structure](https://satsuite.collegeboard.org/psat-8-9/whats-on-the-test/structure) |
| 10 | "Like the other tests in the College Board's digital SAT Suite, it's taken on a device and adapts" | Reviewer's wording (F5 option b). [How scores are calculated](https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated) says "the digital SAT Suite". No page I opened names the PSAT 8/9 test as digital: `/psat-8-9` checked on 2026-10-25, educator guide PDF 404, student guide PDF not readable as text. |
| 11 | Two modules per section; the second depends on the first; "for these tests" the score uses all questions in both modules and their difficulty | Same page ("SAT and PSAT-related assessments") |
| 12 | The score report shows a score range (likely variation on another administration) | [College Board, Understand your scores](https://satsuite.collegeboard.org/scores/what-scores-mean) |
| 13 | "Two students 10 points apart may simply have had different days" | Illustration based on claim 12. No ± figure given. |
| 14 | For the PSAT 8/9 test, scores are typically online 2 to 4 weeks after the test | [College Board, PSAT 8/9 score info](https://satsuite.collegeboard.org/scores/psat-8-9) |
| 15 | The College Board publishes PSAT 10 and PSAT/NMSQT benchmarks for grade 10; the school decides which test | Benchmarks page. "Usually take" removed (fix 7). |
| 16 | Free full-length practice tests in the Bluebook™ testing app, which use the same adaptive model as the real test | [College Board, Practice](https://satsuite.collegeboard.org/practice); [College Board, Bluebook practice](https://satsuite.collegeboard.org/practice/bluebook) ("same multistage adaptive model") |
| 17 | "Most students have several years before they take a college admission test" | Reviewer's softened wording (F7 item 6). A general statement, not a sourced figure. |
| 18 | [Brand]: estimated score on 120 to 720 with a likely range when the PSAT 8/9 test is chosen, after sets and full tests; not official | Master `script.js` `psatRangeNote`, `psatNote` (reviewer). Limited to grades 8 and 9 (fix 8). |
| 19 | [Brand]: practice sets in Reading and Writing or Math with an explanation after each question in the set (fallback: feedback after each answer in the set) | Sets: master `index.html:186-197, 656-672`. Per-question feedback in sets: master `script.js:1865` (recheck N2). Explanation coverage: **pending**, marked [CONFIRM] (fix 10, N2). |
| 20 | [Brand]: missed questions return after 1, 3, 7, 14, 30 days | Master `index.html:242` |
| 21 | [Brand]: full-length timed practice test that adapts between modules, with no feedback until the end | Master `index.html:396, 477-484`. "No feedback until the end": master `index.html:460`, working tree `index.html:641` (recheck N2). |
| 22 | [Brand]: daily progress chart of the estimated score | Master `index.html:110-139, 219-234` |
| 23 | [Brand]: questions at PSAT 8/9 level | Master `script.js:1985` comment. See open question 3. |
| 24 | [Brand]: used in a web browser | Live app https://satprep-hd7s.onrender.com |
| 25 | The on-track check is free and needs no sign-up | True while the lead magnet is published ungated. Its email block is held in `marketing/2026-10-25-lead-magnet-email-HELD.md`. Change this line if that block is ever used. |
| 26 | "Set aside a quiet afternoon at home: the PSAT 8/9 test is 2 hours 14 minutes of testing." | Time: [College Board, PSAT 8/9 structure](https://satsuite.collegeboard.org/psat-8-9/whats-on-the-test/structure), re-opened 2026-10-25: "The PSAT 8/9 takes 2 hours and 14 minutes." The page doesn't mention a break, so none is claimed (recheck N1). "A quiet afternoon" is our suggestion. |
| 27 | "Your child's score report may show results by skill area, and many practice tools do too." | Softened, unsourced (recheck N7). [College Board, Understand your scores](https://satsuite.collegeboard.org/scores/what-scores-mean) (opened 2026-10-25) describes a "Knowledge and Skills" section with "performance on each of the eight content areas", but doesn't say the PSAT 8/9 report includes it, so it isn't cited as proof. |
