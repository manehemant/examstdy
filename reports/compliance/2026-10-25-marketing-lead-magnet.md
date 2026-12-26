# Compliance review: "Is my child on track?" lead magnet and guide page (backlog item 6, drafts)

Reviewer: satprep-compliance-reviewer. Date: 2026-10-25.

This report points out compliance risks. It is not legal advice, and nothing in it means the drafts are "legally safe".

## Verdict: PASS with conditions

Nothing in the two drafts needs a rewrite. They are written for parents, they collect no child data, scores are labelled as estimates, the benchmark figures match the College Board page exactly, and the footnote matches `brand.js` word for word. The fix list below is text edits the writer can apply.

Two kinds of condition, though:

- **Text fixes 1 to 8 must be applied before the owner treats the drafts as final.** Fix 1 (remove section D) and fix 2 (Bluebook mark) are the most important.
- **Publishing is blocked by the state of the live app, not by the drafts.** Both drafts link parents to "[Brand]". Today that is master (`53e0cc3`) at `satprep-hd7s.onrender.com`, which is still called "SAT Prep", has College Board marks in its `<title>` and meta description, has no non-affiliation footnote, has no privacy notice, and loads Desmos with the demo key. Don't publish either page, the PDF or any link to the app until pre-launch items 1 to 5 of `reports/compliance/2026-10-26-phase-4c-final.md` are done and the renamed build is live (see condition P1).

## Scope

- `marketing/2026-10-25-lead-magnet-on-track.md` (sections A to D, trademark notice, claims table 1 to 25)
- `marketing/2026-10-25-guide-is-my-child-on-track.md` (whole page, claims table 1 to 25)
- Compared with:
  - `supabase/functions/_shared/brand.js` (`trademarkNotice`, `name`, `MARKS`)
  - master `origin/master` = `53e0cc3` (`index.html`, `script.js` via `git show`)
  - the `phase-4c` working tree (`script.js:2057-2065`, `account.js:400`, `privacy.html:65-78`)
  - `reports/testing/2026-10-26-final.md`
  - `reports/compliance/2026-10-26-phase-4c-final.md`
- Sources re-fetched on 2026-10-25:
  - College Board trademark guidelines, https://privacy.collegeboard.org/copyright-trademark/guidelines
  - Benchmarks, https://satsuite.collegeboard.org/k12-educators/about/understand-scores-benchmarks/benchmarks
  - PSAT 8/9 structure, https://satsuite.collegeboard.org/psat-8-9/whats-on-the-test/structure
  - How scores are calculated, https://satsuite.collegeboard.org/scores/what-scores-mean/how-scores-calculated
  - Understand your scores, https://satsuite.collegeboard.org/scores/what-scores-mean
  - PSAT 8/9 scores, https://satsuite.collegeboard.org/scores/psat-8-9
  - Practice, https://satsuite.collegeboard.org/practice, and Bluebook practice, https://satsuite.collegeboard.org/practice/bluebook
  - Also tried, with nothing found on digital or adaptive delivery of the PSAT 8/9: `/psat-8-9`, `/psat-8-9/whats-on-the-test`, `/digital`, `bluebook.collegeboard.org`
- Not reviewed: final visual design, the PDF layout, the hosting page's HTML (none exists yet). I didn't run any tests (a developer is editing `tests/`).

## Source check: what matched

| Draft claim | Result |
|---|---|
| Benchmarks for grades 8, 9 and 10, scales 120 to 720 and 160 to 760 (lead magnet 1 to 3; guide 1, 3) | **Match** |
| All six band rows, band names (lead magnet 4; guide 2) | **Match** (the College Board writes "390–720" where the draft writes "390 or more") |
| Quote "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade" | **Match, word for word** |
| Not for tracking or discouraging college; readiness is a continuum; below-benchmark students can succeed | **Match** |
| Meets: "continue to take rigorous courses"; doesn't meet: "connect them to classroom work that is focused on areas that need improvement" | **Fair paraphrase** ("challenging courses", "areas they need") |
| PSAT 8/9 scores "typically available online 2–4 weeks after the test administration" | **Match** for the PSAT 8/9 test only (see fix 7) |
| Score range: "how much your scores would likely vary if you took a different administration of the test under identical conditions" | **Fair paraphrase** |
| Total 240 to 1440, sections 120 to 720 | **Match** |
| 54 questions in 64 min, 44 in 70 min, "2 hours and 14 minutes" | **Match** |
| Free full-length practice tests in Bluebook, including for the PSAT 8/9 | **Match** ("Take a free, full-length practice test on Bluebook"; full-length tests "for the SAT, PSAT/NMSQT, PSAT 10, and PSAT 8/9") |
| Bluebook tests "work like the real test" | **Supported**: "The practice tests use the same multistage adaptive model" |
| Two modules, second tailored to the first, score from all questions in both modules and their difficulty | **Supported, but only for "the SAT and PSAT-related assessments" / "the digital SAT Suite"**. The page doesn't name the PSAT 8/9 test (fix 5) |
| The PSAT 8/9 test is digital | **Not found** on any College Board page I opened (fix 5) |

## Findings

### F1. Section D ("Email me a copy") must be removed from the publishable draft. Severity: BLOCK (for section D only)

- **Rules:**
  - COPPA 16 CFR 312 and the FTC's age-screening guidance: https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
  - UK GDPR / PECR (direct marketing consent), EU GDPR Art. 8, India DPDP Act s.9 (verifiable parental consent under 18)
  - CAN-SPAM (postal address, unsubscribe)
  - SATPrep rule 1 (published privacy notice, written retention policy)
- **Where:** lead magnet lines 147 to 185.
- **Risk:**
  - No backend, privacy notice, retention period or email provider set-up exists for a parent mailing list. `privacy.html` (phase-4c, still DRAFT) covers app accounts, not a marketing list.
  - The "I'm a parent or guardian, aged 18 or over" tick is a yes/no self-attestation, not a neutral age screen. A child can tick it. Under DPDP, any Indian under-18 who ticks it is a child whose data was collected without verifiable parental consent.
  - The delivery email (line 177, "If you'd like to see the practice tool we make") is promotional content sent to people who only asked for the check, including those who left the tips box unticked. Under PECR and GDPR that is direct marketing without consent.
  - The footer (line 182) has placeholder operator details. CAN-SPAM requires a valid postal address in any commercial email.
- **Decision asked for: remove it, don't just hold it in place.** Take section D and the delivery email out of the file the owner may publish from, and move them, unchanged, to a separate held draft (for example `marketing/held/2026-10-25-lead-magnet-email-capture.md`) with a note that it needs: a backend, a privacy-notice section for the mailing list with a retention period, a neutral age screen (or a design that doesn't need one), double opt-in for the tips list, the line 177 promotion dropped unless the tips box is ticked, real operator details, and a new compliance review. The guide's claim 25 ("free, no sign-up") then stays true.

### F2. Bluebook is a College Board mark and isn't marked or footnoted. Severity: fix before final

- **Rule:** College Board guidelines (link above): marks as adjectives, ™/® on first use, attribution statement. The College Board writes "Bluebook™" on its practice-tests page.
- **Where:** lead magnet line 46; guide line 74.
- **Risk:** an unattributed College Board mark, and "in its Bluebook app" uses the mark as a noun.
- **Fix:** "the College Board's free full-length practice tests in the Bluebook™ testing app", and add to the footnote, on the page and the PDF: "Bluebook™ is a trademark owned by the College Board, which is not affiliated with, and does not endorse, this product." Or drop the app name: "the College Board's free full-length digital practice tests". Lawyer to confirm the symbol (open question 1).

### F3. The guide's H1 contains a mark. Severity: fix before final

- **Rule:** SATPrep rule 3 (no marks in page names or meta tags). College Board: no marks "in the main title of your product" without identifying the owner, and none in "meta tags". The drafts' title tags, meta descriptions and slugs are correctly mark-free.
- **Where:** guide line 23, "H1: What's a good PSAT™ 8/9 score in grade 8 or 9?". The title tag (line 15) avoids the mark, but the H1 is the visible page name and is usually what search engines and social cards show.
- **Fix:** match the title tag: "H1: What's a good score in grade 8 or 9? A parent's guide to the benchmarks". Keep "PSAT™ 8/9 test" marked in the first sentence of the short answer, which then becomes the first use. H2s that use the mark as an adjective ("How PSAT 8/9 test scores work") are acceptable.
- **Related:** both drafts give a "target search phrase" containing a mark. Organic body text using the mark as an adjective is acceptable. The College Board "DOES NOT ALLOW third parties to leverage its brand ... in search engine marketing", so **never buy search ads on these phrases** and never put them in meta keywords.

### F4. Make non-affiliation visible where the College Board data is used, not only in the footer. Severity: fix before final

- **Rule:** College Board guidelines: don't express or imply "affiliation with, sponsorship, endorsement, or certification by" the College Board, and don't use its logos. FTC Act s.5.
- **Where:** lead magnet section B and its footer (line 111), "This check uses the College Board's published benchmarks"; the printable PDF. Both drafts lean heavily on "The College Board says...".
- **Risk:** low as written: the citations are nominative and accurate. But a one-page PDF with College Board tables and the College Board's band names can easily be taken for a College Board handout once it's printed, cropped or forwarded without the footer.
- **Fix:**
  - Put one line under the check's title on the web page and at the top of the PDF: "Made by [Brand]. Not from, or endorsed by, the College Board."
  - Footer line 111: "This check, made by [Brand], uses the College Board's published benchmarks..."
  - Brief for the designer: no College Board logos, acorn, colours or score-report styling.

### F5. "Digital" and "adaptive" for the PSAT 8/9 test aren't sourced for that test. Severity: fix before final

- **Rule:** FTC truth in advertising (substantiation); SATPrep rule 5.
- **Where:** guide lines 32 to 33; claims 10 and 11 (the writer flagged both as weak).
- **Finding:** the structure page gives the question counts and times but doesn't say "digital", "adaptive" or "modules". The scoring page says "the digital SAT Suite" and "the SAT and PSAT-related assessments" without naming the PSAT 8/9 test. I couldn't find a College Board page that says it of the PSAT 8/9 test specifically. The statement is very likely true, but it isn't substantiated by the sources cited.
- **Fix (either):**
  - (a) Find and cite a College Board page that names the PSAT 8/9 test as digital and adaptive (an educator or test-day page). Or
  - (b) Reword so it matches the source: "**Like the other tests in the College Board's digital SAT® Suite, it's taken on a device and adapts.** Each section has two parts, called modules... The College Board says that for these tests the section score is based on all the questions in both modules, and on their difficulty." Keep the 2 hours 14 minutes, which is sourced, as its own bullet.

### F6. The "on a path ... by the end of high school" paraphrase overstates the College Board's meaning. Severity: fix before final

- **Rule:** FTC truth in advertising; SATPrep rule 5.
- **Where:** guide line 48 (claim 7).
- **Finding:** the College Board says only that grade-level benchmarks are "based on expected student growth toward SAT College and Career Readiness benchmarks at each grade". "Show whether a student is on a path that, with normal growth, reaches..." reads as a prediction about the individual child. "By the end of high school" is the writer's own addition, and the College Board doesn't set a date.
- **Fix:** "Put simply, a score at the benchmark means your child is roughly where the College Board would expect at this grade for a student growing toward its SAT® college-readiness benchmark. It's a reference point, not a prediction." Optionally add the College Board's own definition of the SAT benchmark: students who meet it "have a 75% chance of earning at least a C in first-semester, credit-bearing college courses" (same page).
- The lead magnet's version (line 53, "roughly where the College Board expects a student to be at that grade") is acceptable. Add "roughly" at line 84 too: "Your child is roughly where the College Board expects for their grade."

### F7. Unsourced general statements the writer flagged. Severity: fix before final (wording only)

- **Rule:** FTC substantiation. Opinions are fine if they read as opinions.
- **Fixes:**
  1. "15 to 20 minutes, a few days a week, beats a long session once a month" (lead magnet line 94), "Short and steady works better than long and rare" (line 90), "small and regular beats long and rare" (guide line 66): reword as suggestions. For example, "We suggest short, regular practice, such as 15 to 20 minutes a few days a week, rather than one long session a month."
  2. "within a few questions' worth of the benchmark" (lead magnet line 88) and "That's a few questions' worth" (guide line 64): not substantiated. On an adaptive, difficulty-weighted test, points per question vary. Say "close to the benchmark" instead.
  3. "Approaching (10 to 20 points under)" (guide line 64) is right for grades 8 and 9. Keep it, but only in the guide, which covers only grades 8 and 9. Don't copy it into the lead magnet: the grade 10 Math band (450 to 470) is up to 30 points under.
  4. "A score 10 or 20 points from the benchmark is close" (lead magnet line 77): acceptable as an opinion. Better: "A score just below the benchmark, in the 'Approaching' band, is close."
  5. "Many schools give the PSAT™ 8/9 test in grade 8 or 9..." (lead magnet line 45) and "students usually take the PSAT™ 10 or PSAT/NMSQT® test" (guide line 56): not sourced. Say "The College Board publishes PSAT™ 8/9 benchmarks for grades 8 and 9, and PSAT™ 10 and PSAT/NMSQT® benchmarks for grade 10. Your child's school decides which test they take."
  6. "there are years before the tests that colleges look at" (guide line 60): soften to "In grade 8 or 9, most students have several years before they take a college admission test." (Many colleges are test-optional, and grade 11 PSAT/NMSQT® scores matter for National Merit, so don't imply that nothing before grade 11 counts.)
  7. "scores are usually online 2 to 4 weeks after the test" (lead magnet line 45) is sourced for the PSAT 8/9 test only. Say "For the PSAT™ 8/9 test, the College Board says scores are typically online 2 to 4 weeks after the test."

### F8. Feature claims vs what's live. Severity: fix before final (C1 and guide); C2 held

Checked against master `53e0cc3` (`git show origin/master:index.html` / `script.js`), not the working-tree line numbers the writer cited:

| Claim | Live on master? |
|---|---|
| Practice sets in Reading and Writing, Math, Mixed; topics, difficulty, length | Yes (`index.html:186-197, 656-672`) |
| Explanation after every question | Probably. Master shows feedback, and the validator requires a non-empty explanation (`tests/validate-bank.js:193`), but the tester's "every one had an explanation" covers only release 4's 9,554 new or reworded questions on phase-4c, not master's 75,528. Ask the tester to confirm it on master, or say "an explanation after each question" once confirmed. |
| Full test, 2 modules, adaptive Module 2, 10-minute break | Yes (`index.html:396, 477-484`) |
| Estimate with likely range, not official | Yes (`script.js` `psatRangeNote`, `psatNote`) |
| Spaced review 1, 3, 7, 14, 30 days | Yes (`index.html:242`), word for word |
| Daily progress chart, daily goal, study time | Yes (`index.html:110-139, 219-234`) |
| Graphing calculator, reference sheet | Yes, but the calculator runs on Desmos's **demo key** (`script.js:3825-3829` on master: "for development only ... must be replaced ... before relying on the calculator publicly"). Advertising it publicly is exactly that. See condition P1 and rule 9. |
| Browser on laptop, tablet, phone | Yes. Phones were tested emulated only, and on phones the feedback can land below the fold (tester bug 3, LOW). Acceptable. |
| Questions at PSAT 8/9 level | True (`script.js:1985` comment on master). But on 2026-10-05 the owner **removed** that disclosure from the app (`53e0cc3`: "Drops ... the 'PSAT 8/9-level practice' badge suffix and the level note"). The drafts disclose it, which is the safer choice for an advertisement. Keep it, and see open question 3. |

Text fixes:

- **Lead magnet C1, line 127:** "on the PSAT 8/9 scale (120 to 720 per section). You can set it against the benchmark table above." Only true if the PSAT 8/9 test is chosen (the default). The app also offers the PSAT/NMSQT/PSAT 10 scale (160 to 760) and the SAT scale, still from PSAT 8/9-level questions. A grade 10 parent invited to set that against the grade 10 benchmark (430/480) would be comparing an estimate from easier questions with a harder test's benchmark. Change it to: "...on the PSAT™ 8/9 scale (120 to 720 per section) when your child chooses that test, so you can set it against the grade 8 or 9 rows above. It's an estimate, not an official score." Then extend line 132: "For grade 10, treat it as practice on the basics, and don't compare its estimate with the grade 10 benchmark."
- **Guide line 75:** fine (it says "on the same 120 to 720 scale" and the guide covers grades 8 and 9). Add "when the PSAT™ 8/9 test is chosen".
- **C2 (lines 136 to 143): hold, unchanged in substance, until phase-4c is merged and live.** The claims match phase-4c (`account.js:400`; tester section 2). Two additions before it's ever used:
  - It leaves out that in the US, for under-13s, the parent confirms with a **USD 0.50 card payment, refunded straight away** (`privacy.html:67,77`). A parent who meets an unannounced card charge after an ad said nothing about it may feel misled, and it's material to a parent deciding. Add: "In the US, for children under 13, you confirm with a small card check (USD 0.50, refunded straight away)."
  - "the law where you live": say "the law where your child lives".
  - Also, the DPDP "behavioural monitoring" question about the daily parent email is still open (phase-4c open question 10). Once C2 is used, it advertises that feature in India.

### F9. Footnote. Severity: note

- **Where:** lead magnet line 191; guide line 102.
- **Finding:** both are **identical, character for character, to `brand.js` `trademarkNotice`** (`brand.js:54-57`), including the required PSAT/NMSQT® / National Merit Scholarship Corporation sentence, as the guidelines require. PSAT/NMSQT is always written in full in both drafts. First uses are marked (lead magnet: PSAT™ 8/9, PSAT™ 10 and PSAT/NMSQT® at line 45, SAT® at line 121; guide: PSAT™ 8/9 at the H1 (see F3), SAT® at line 48, PSAT™ 10 and PSAT/NMSQT® at line 56). Marks are used as adjectives ("the PSAT 8/9 test", "PSAT 8/9 level", "SAT Suite"), never plural or possessive.
- **Notes:**
  - On these surfaces, "this product" reads oddly. The College Board template allows "this [product/site]", so "this site" or "[Brand]" would fit the page, the PDF and the email. Keep it in step with `brand.js` (or add a site variant there) so the wording has one source.
  - Each surface (web page, PDF, any email) needs its own marked first use and its own footnote, because the PDF will travel without the page.
  - The lead magnet's first literal "SAT" is inside the College Board quote at line 53, unmarked. That's acceptable, as it's a quotation, but if the writer prefers, mark the next use ("its SAT® college-readiness benchmark").
  - "College Board®" is itself on the College Board's list of marks. The drafts use it only to name the organisation as a source, which is ordinary nominative use. Whether the footnote should also say "College Board® is a registered trademark..." is a lawyer question (open question 1).
  - Add Bluebook™ (F2).

### F10. Children's privacy in the pages themselves. Severity: note (passes as written)

- The calls to action ("Open the check", "Print the check", "See how [Brand] works") are addressed to the parent. Step 4 gives the parent questions to ask; nothing asks the child to sign up, and the page is written for parents in subject, tone and audience. I agree with the writer's note at lead magnet line 143.
- The check is ungated. Scores are written on paper, not typed in, so sections A and B collect no data. **Condition:** if the web version gets input boxes for scores, they must work entirely in the page, with nothing stored or sent, and the change needs another review.
- **Condition for the hosting pages:** no analytics, tag manager, Meta Pixel or other ad pixels, external fonts, embedded video or social widgets on the landing page, the guide or the PDF host, unless compliance reviews them first. These pages are about children, and some children will read them. The PDF must be served from the same origin, and must carry no tracking links or UTM parameters that identify an individual.
- Even an ungated page has hosting logs (IP address, user agent). The site needs a privacy notice link in its footer (UK and EU GDPR Art. 13). That's the same notice as pre-launch item 3, extended to the marketing pages.

## Pre-publication conditions (outside the drafts)

- **P1. Don't publish, and don't link to the app, until the renamed phase-4c build is live with:**
  - a name and domain without a College Board mark (pre-launch item 1). The live `<title>` is "SAT Prep", and master's meta description reads "SAT Prep: PSAT and SAT-style reading ... practice" (`index.html:6-7` on master), which breaks rule 3
  - the non-affiliation footnote. Master has none, and its score notes use the marks as nouns ("how the digital SAT and PSAT are scored", master `index.html:400,546`)
  - a published privacy notice (master has no `privacy.html`)
  - a production Desmos key and commercial terms (pre-launch item 5). Master has the demo key.
  Marketing would send parents, and through them children, to a site that fails rules 1, 3 and 9 today.
- **P2.** Fill in "[Brand]" with the final name, and re-check that the name, any social handle used to share the pages, and the domain have no mark.
- **P3.** Strip the internal notes before publication: the DRAFT blocks, the "Note for the reviewer", the claims tables, the "[Operator ...]" placeholders and the target search phrases.
- **P4.** Any paid promotion of these pages (Meta, Google) needs its own review: no marks in ad text, handles or keywords; target parents and adults only (rule 8); no search ads on mark phrases (F3).

## External requests found

The drafts are text, so no code was scanned. Requests the published pages would cause, as designed:

| Domain | Purpose | What it could receive |
|---|---|---|
| The marketing site's own host (not yet chosen) | Landing page, guide, PDF | IP address, user agent, referrer, paths (server logs) |
| `satsuite.collegeboard.org` (outbound links only, when clicked) | Sources | Referrer (our page URL), IP address. Suggest `rel="noopener noreferrer"`. |
| The app host (today `satprep-hd7s.onrender.com`; after P1 the new domain) | "See how [Brand] works" | IP address, user agent, referrer; then whatever the app collects (see the phase-4c report) |
| `www.desmos.com` (indirect, via the app, only when the calculator is opened) | Calculator | IP address, user agent, origin; technically anything the app page can read (phase-4c R-A) |
| Email provider (section D only; not built; removed by F1) | Delivery email, tips | Parent email, consent ticks |

None found or proposed: analytics, pixels, tag managers, external fonts, CDNs, embeds.

## Numbered fix list for the writer

1. **Remove section D and the delivery email** (lead magnet lines 147 to 185) from the publishable draft. Move them unchanged to a separate held file, with the list of what they need (F1). Keep guide claim 25 as is.
2. **Bluebook™:** mark it and use it as an adjective ("the Bluebook™ testing app") at lead magnet line 46 and guide line 74, and add a Bluebook™ sentence to both footnotes. Or drop the name (F2).
3. **Guide H1:** remove the mark: "What's a good score in grade 8 or 9? A parent's guide to the benchmarks". Mark "PSAT™ 8/9 test" in the short answer as the first use (F3).
4. **Non-affiliation up front:** add "Made by [Brand]. Not from, or endorsed by, the College Board." under the check's title and at the top of the PDF, and "This check, made by [Brand], uses..." at line 111. Brief: no College Board logos or styling (F4).
5. **Digital and adaptive (guide lines 32 to 33):** cite a College Board page that names the PSAT 8/9 test, or reword it as "Like the other tests in the College Board's digital SAT® Suite..." (F5).
6. **Guide line 48:** replace the "on a path ... by the end of high school" sentence with the wording in F6. Add "roughly" at lead magnet line 84.
7. **Unsourced statements:** apply F7 items 1 to 7. Make practice advice a suggestion, replace "a few questions' worth" with "close to the benchmark", make "many schools" / "usually take" "your child's school decides", soften "years before the tests that colleges look at", and limit "2 to 4 weeks" to the PSAT™ 8/9 test.
8. **Estimate vs benchmark (lead magnet line 127 and 132, guide line 75):** limit the comparison to the grade 8 and 9 rows when the PSAT™ 8/9 test is chosen, and tell grade 10 parents not to compare the estimate with the grade 10 benchmark (F8).
9. **C2 (held until phase-4c is live):** add the US USD 0.50 refundable card check, and change "where you live" to "where your child lives" (F8).
10. **"Explanation after every question":** keep it only once the tester has confirmed it on master's live bank (F8).
11. **Footnote:** keep it in step with `brand.js`. Consider "this site" instead of "this product" for these surfaces, through `brand.js` so there's one source. Repeat the footnote and the marked first uses on the PDF (F9).
12. **Before publication:** strip internal notes, claims tables, placeholders and search phrases (P3). Don't publish until P1 is met.

## Open questions for the owner or a lawyer

1. Footnote: should it also attribute College Board® and Bluebook™? Do PSAT 10 and PSAT 8/9 take ™ (unchanged from phase-4c open question 4)? Is "this product" right for a free guide page and PDF, or should it be "this site"? Source: https://privacy.collegeboard.org/copyright-trademark/guidelines and the full list of marks it links to.
2. Organic SEO: is targeting search phrases that contain "PSAT 8/9" in body text and H2s acceptable to the owner's lawyer, given the College Board's ban on using its marks in search engine marketing? I read the ban as covering paid search and meta tags, not adjectival body text, but it's the lawyer's call.
3. Owner: commit `53e0cc3` removed the app's own "PSAT 8/9-level questions" disclosure, while the app still shows estimates on the PSAT/NMSQT and SAT scales from PSAT 8/9-level questions. The drafts disclose the level, which I recommend for any advertising. Should the app also disclose it again (FTC: the net impression of an estimate on the SAT scale)? This is outside these drafts but affects what the marketing links to.
4. Owner: when section D is built, should the mailing list be parent-only by design, with no age tick, which would mean a lighter notice? Or keep the 18+ tick? Under DPDP neither one verifies age. A lawyer should decide what's acceptable for Indian visitors.
5. DPDP: once C2 advertises the daily parent report to Indian parents, is it "behavioural monitoring" under s.9(3) (phase-4c open question 10)?
