# February pre-test-window push (2027): organic calendar and paid campaign plan

> **DRAFT, NOT APPROVED. Do not publish, schedule, post, launch or spend.**
>
> - **Compliance:** satprep-compliance-reviewer, 2026-10-26 (`reports/compliance/2026-10-26-marketing-february-plan.md`): **CLEAR WITH NOTES as a draft plan.** Its findings F1 to F18 are applied in this revision (see "Compliance changes, 2026-10-26" at the end). This revision has not been re-reviewed. Every final post batch and each ad set still needs its own review (P4, G10), and nothing runs until G1 to G11 and P1 to P4 are met.
>
> - Written: 2026-10-26 by satprep-campaign-manager, for backlog item 6 (second part: "plan for the February pre-test push").
> - Read first:
>   - `ops/backlog.md` item 6 and the rollout plan: accounts by Dec 18, payments Dec to Jan, paid launch Feb 1, 2027.
>   - `marketing/2026-10-25-lead-magnet-on-track.md`, `marketing/2026-10-25-guide-is-my-child-on-track.md`, `marketing/2026-10-25-lead-magnet-C2-HELD.md`, `marketing/2026-10-25-lead-magnet-email-HELD.md`.
>   - `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md`: CLEAR WITH NOTES. N1 to N4, N6 and N7 are closed. N5 is open on the owner's side. P1 to P4 are owner holds. The F10 hosting rules apply.
>   - `supabase/functions/_shared/brand.js`.
>   - Not found: `CLAUDE.md`, `marketing/brand.md`, `marketing/campaigns/results/`. There's no past performance, so every benchmark below is a stated assumption, not a measured number.
> - **Product name.** `brand.js` still has `name: "SAT Prep"`, which contains a College Board mark, so this plan uses **"[Brand]"**, as the 2026-10-25 drafts do. Replace it once the owner picks the new name (P2). The page name, Instagram handle, domain, ad account name and campaign names must have no mark either.
> - **Marks in this plan:**
>   - **None** in any ad text, headline, image, hashtag, campaign or ad set name, or targeting choice. That includes the College Board name, and also SAT, PSAT, PSAT/NMSQT, PSAT 8/9, PSAT 10 and Bluebook.
>   - Organic captions and images use none either. Tests are called "spring school tests" or "the grade 8 and 9 school test". The linked guide and check pages carry the marked names, the non-affiliation line and the full trademark notice. Whether organic captions may say "the College Board's benchmarks" as source attribution is open question Q3.
>   - Marked names appear below only in internal notes and source rows.
> - **Prices:** every price is **[CONFIRM]**. Family Plus is USD 9.99/mo [CONFIRM]. The annual price, 59 vs 39, is undecided [CONFIRM]. Regional prices are [CONFIRM]. No ad text names a price, and "a tenth of the cost of a course" is held (variant D, section 4.8).
> - **Audience:** parents and guardians of grades 8 to 10, adults only. Nothing is addressed to a teen, targeted at one, or built from app users' data.
> - **Claims:** no score-improvement, outcome or guarantee claims, no fear-selling, and "estimated score", never "official". Every feature named is live on master today, or marked [CONFIRM] or [HOLD] as in the 2026-10-25 drafts.
>
> **Strip before anything is used:** this header, all reviewer and internal notes, the claims table, the [CONFIRM]/[HOLD]/[ITEM] markers (resolve each one first), and every "internal" label.

---

## 0. Gates: nothing in this plan can run until these are met

The campaign-manager rule is "no paid campaigns until accounts and the parent sign-up flow exist". This plan is drafted ahead of that, because the owner asked for it, but **the paid section is conditional**. It has a go/no-go on **Fri Jan 15, 2027**. If any paid gate is open that day, the recommendation is to move the paid launch (to Feb 15, or to the Aug to Sep window) and run organic only.

| # | Gate | Needed for | Owner of the gate | Source |
|---|---|---|---|---|
| G1 | New name, domain, Facebook Page name and Instagram handle, and the Page's username, category, About text and Instagram bio, all without a mark | Organic and paid | Owner | P1, P2; backlog `[owner]`; compliance F6 |
| G2 | Renamed phase-4c build live: non-affiliation footnote, published privacy notice, production Desmos key | Any link to the app or guide | Owner / operator | P1 |
| G3 | Accounts and parent confirmation live (phase-4c), so a family can start free and the parent can see progress | Paid (the conversion) | Operator, owner merge | Backlog items 2 and 3 |
| G4 | Payments (Family Plus) live, with the annual price decided (59 vs 39) and regional prices for India, the Gulf and East Asia | Paid (paying family), landing pages | Owner decision, then backlog item 4 | Backlog item 4 |
| G5 | Per-market parent landing pages (section 4.3) drafted by satprep-growth-writer, cleared by compliance and published under F10 | Paid | Growth writer, compliance, owner | P4, F10 |
| G6 | Measurement option chosen and built (M1, M2 or M3, section 5.1) | Paid | Owner, then compliance and a lawyer for M2 or M3 | F10 |
| G7 | Meta Business account, ad account, payment method, verified Page, and an **account spending limit** equal to the approved total | Paid | Owner | Section 6, A7 |
| G8 | satprep-content-reviewer list of audited items cleared for social (for the question-of-the-day slots) | Organic question posts | Content reviewer | Re-audit 4 is FAIL today (`reports/content/2026-10-27-reaudit4.md`) |
| G9 | Tester confirms an explanation for every question in the live bank. Until then, use the "feedback after each answer" fallback | Feature copy | Tester | Recheck N2, fix 10 |
| G10 | Compliance review of this plan, and then of the final post batch and each ad set (P4) | Everything | satprep-compliance-reviewer | P4 |
| G11 | For each paid market: the consent age and consent method in `consent.js` checked by a lawyer (Gulf and East Asia have no row and use the default 16); for India, the DPDP verifiable-parental-consent method (`consent.js:45-50` TODO) built and live before the India ad set; parent-only billing with payment methods that work in that market | That market's ad set | Owner, lawyer, operator | Rule 2, rule 6 |

**The India ad set is blocked until G11 is met for India**, that is, until a verified-adult (DPDP verifiable-parental-consent) method is built and live, whatever date the DPDP Rules take effect. Today `consent.js` uses `email_plus` for India, which isn't enough. The Gulf and East Asia ad sets are likewise blocked until a lawyer has checked their consent age and method (compliance F2).

Organic posts can't start on Jan 4 unless G1, G2, G8 (for the question posts) and G10 are met by about Dec 28. If they aren't, start the calendar the week the gates clear and drop the earliest weeks. Don't compress it.

---

## 1. Timing and market context (why February)

| Date (2027) | What | How the plan uses it | Source |
|---|---|---|---|
| Mar 1 to Apr 30 | Spring in-school window for SAT School Day, PSAT 10 and PSAT 8/9 (US). The school or district registers students | The "before the spring school tests" frame for grades 8 to 10. [CONFIRM: one cached copy of the College Board page leaves PSAT 8/9 out of the spring window. Re-check in January before any post states it] | College Board, SAT Suite dates and deadlines |
| Mar 6 | Weekend SAT (registration closes Feb 19) | Not used in copy. The audience is grades 8 to 10, and the push is about the school-day tests | College Board, March 6, 2027 test date page |
| Feb 6 | Lunar New Year / Seollal | East Asia: don't run Feb 4 to 10 [CONFIRM local dates] | General calendar |
| about Feb 8 to Mar 9 | Ramadan (moon-sighting dependent) [CONFIRM] | Gulf: a respectful tone, no hard sell, evening delivery. Owner choice: run Feb 1 to 7 only, or run through at a lower budget | General calendar |
| mid-Feb to Mar | India: CBSE and state board exams (class 10 and 12) and school annual exams; the new session starts in April [CONFIRM 2027 board dates] | **Recommendation: no India paid in February.** Class 10 parents are in board season, and class 8 and 9 parents are in annual-exam season. Draft the India ad set now and propose it for April | CBSE schedules in prior years; re-check |
| Jan 18, Feb 15 | US federal holidays (MLK Day, Presidents' Day) | No change; long weekends suit "quiet afternoon" baseline posts | |

---

## 2. Organic calendar: Jan 4 to Feb 28, 2027 (ISO weeks 2027-W01 to W08)

This is one file, as the owner asked. If the owner wants it, the weekly files `marketing/calendar/2027-W01.md` to `2027-W08.md` can be split out later.

### 2.1 Rules for every post

- **Rhythm:** 4 posts a week: Mon explainer, Wed tip, Fri question of the day, Sun app feature (Reel where noted). Post at 19:30 US Eastern by default. The page is global, so no market-specific organic posts are planned in Feb.
- **Links:**
  - Instagram: "link in bio", using a bio link page on [Brand]'s own domain, with no third-party link-in-bio service (F10: no external widgets or trackers).
  - Facebook: the link goes in the post.
  - UTM tags are **campaign-level only, never per person**: `?utm_source=facebook|instagram&utm_medium=organic&utm_campaign=feb27-organic&utm_content=<post id>`.
  - Meta appends an `fbclid` click ID to outbound links. Landing pages strip `fbclid` (and any other click ID) at the server, by redirect, with no client script. The 'Start free' link carries only `utm_campaign` and `utm_content`, as fixed values written into the page. The app stores only those two values, and the privacy notice says so. (Compliance F4; F10: no identifying parameters.)
- **No boosting or promoting organic posts.** A boost is an ad and needs its own approval, the 3.3 audience and a compliance pass. (Compliance F15.)
- **Hashtag sets** (3 to 5 per post, no marks, no test names):
  - **HX (explainer):** #ParentingTeens #MiddleSchoolParents #HighSchoolParents #8thGrade #9thGrade
  - **HT (tip):** #StudyHabits #StudyTips #TestAnxiety #ParentingTips
  - **HQ (question):** #QuestionOfTheDay #MathPractice #GrammarPractice #ReadingSkills
  - **HF (feature):** #StudyApp #EdTech #ParentingTeens #StudyHabits
- **Creative rules (all briefs):**
  - No College Board logo, acorn, colours or score-report styling.
  - **No real students, faces or names** (written parental permission isn't planned for this push). Use illustrations, hands and desk shots, or licensed stock of adults.
  - App screenshots come from the **renamed** build with demo data only: no real names, no real scores.
  - No College Board mark or test name visible in any frame or screenshot, including the test selector, headings, question text, results screens and the browser tab or address bar. Crop or choose screens to avoid them. Compliance checks the final cut frame by frame. (Compliance F5.)
  - No score-jump graphics (no "before/after"), no countdown clocks, no alarm-red urgency.
  - Alt text on every image. Captions in Reels.
  - Reels use only Meta's Sound Collection, or music licensed for paid social. Trending library audio isn't licensed for business use. Keep each stock or illustration licence ID and the font licences with the creative files. (Compliance F16.)
- **Question of the day:** only items on satprep-content-reviewer's audited-for-social list (G8). The slots below are [ITEM] placeholders. Each image says "Practice question written by [Brand]", never "real" or "official". The answer and explanation go in the first comment the next morning.
- **Feature posts:** only features live at posting time. The phase-4c parent features (accounts, parent confirmation, daily parent email) are **HELD** with the C2 file's conditions, including DPDP open question 5. The calculator stays HOLD until the production Desmos key is in place.

### 2.2 Weekly plan

Landing-page short names:
- **GUIDE** = `/guides/good-score-grade-8-9`
- **CHECK** = `/on-track-check`
- **PARENTS** = `/parents` (new market chooser that links to the per-market pages in 4.3; to be drafted)

#### W01 (Jan 4 to 10): a calm start

**W01-P01 Mon, explainer, carousel (5 slides).** Landing: GUIDE. Hashtags: HX. CTA: "Read the parent's guide (link in bio)."
> New year, new score report questions? Here's what the grade benchmarks are, and what they aren't.
> 1. There's a benchmark for each section, Reading and Writing and Math, not just one for the total.
> 2. A score at the benchmark means your child is roughly where you'd expect for their grade.
> 3. Below it is a starting point, not a verdict.
> 4. Benchmarks aren't meant for placing students in tracks.
> Our free guide has the numbers for grades 8, 9 and 10.

Brief: an illustrated two-column card ("Reading and Writing", "Math") with a soft marker line labelled "grade benchmark". Last slide: "Free parent guide, link in bio". No numbers on the slides (the numbers live on the sourced page).

**W01-P02 Wed, tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Want a starting point? Free 10-minute check (link in bio)."
> Our suggestion for grades 8 to 10: 15 to 20 minutes, a few days a week, beats one long session a month. Small and regular is easier to keep up, and easier on everyone at home.

Brief: a calendar illustration with three small ticks a week. Kitchen-table colours.

**W01-P03 Fri, question of the day (math), single image.** [ITEM: audited math id, toughness 1 to 2]. Landing: PARENTS. Hashtags: HQ. CTA: "Try it with your child tonight. Answer and explanation in the comments tomorrow."
> Friday question. Try it together. No timer, no pressure. Practice question written by [Brand].

Brief: the question on a clean card in [Brand] colours, with the "Practice question written by [Brand]" line.

**W01-P04 Sun, feature, Reel (20 to 30 s).** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works (link in bio)."
> How a practice set works in [Brand]: your child picks Reading and Writing, Math or both, then the topics, the difficulty and the length. Short sets fit around homework.

Brief: a screen recording (renamed build, demo profile) of the set-up screen. Topic chips, difficulty, length, start. On-screen captions. No score shown.

#### W02 (Jan 11 to 17): reading the score report

**W02-P05 Mon, explainer, carousel.** Landing: GUIDE. Hashtags: HX. CTA: "Read the guide."
> Looking at a score report? Read each section on its own. Reading and Writing and Math each have their own benchmark, so a total score doesn't tell you much. It's common to meet one and not the other.

Brief: two simple bars side by side, labelled by section. No real scale numbers.

**W02-P06 Wed, test-anxiety tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "More questions to ask in our free check."
> After a test, try asking "How did it feel?" before "What did you get?" Running out of time, guessing on one type of question, or feeling rushed tells you more than the number, and it's an easier conversation.

Brief: two speech bubbles on a sofa illustration, a parent and an unseen child. No child's face.

**W02-P07 Fri, question of the day (reading and writing).** [ITEM: audited R&W id]. Otherwise as P03.

**W02-P08 Sun, feature, carousel.** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works."
> Missed a question? In [Brand] it comes back for another look after 1 day, then 3, 7, 14 and 30 days each time it's answered correctly. Weak spots get revisited without anyone having to remember.

Brief: a timeline graphic (1, 3, 7, 14, 30 days). The last slide is a demo-data screenshot of the review queue. Make no claim that it "makes it stick" (no outcome claim).

#### W03 (Jan 18 to 24): no score yet

**W03-P09 Mon, explainer, single image.** Landing: GUIDE. Hashtags: HX. CTA: "How to get a first score: in the guide."
> No score yet? That's fine, especially in grade 8. A full-length practice test gives you a baseline. Set aside a quiet afternoon at home: the grade 8 and 9 test in our guide is 2 hours 14 minutes of testing. Treat the result as a starting point, not a grade.

Brief: a desk on a calm afternoon, a laptop and a glass of water, with no person in the shot. (Source: claims row 3.)

**W03-P10 Wed, tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Free 10-minute check."
> Pick one or two skills, not ten. "Fractions and percentages" is something you can work on. "A 360" isn't.

Brief: a sticky note reading "This week: percentages". Hand-drawn style.

**W03-P11 Fri, question of the day (math).** [ITEM]. As P03.

**W03-P12 Sun, feature, Reel.** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works."
> After every practice set and test, [Brand] shows an estimated score with a likely range. It's an estimate, not an official score, but it gives you a number to set against the grade benchmark.

Brief: a screen recording of the results screen with demo data, with "Estimated" visible on screen. Caption overlay: "Estimate, not official". Don't show grade 10 comparisons (fix 8).

#### W04 (Jan 25 to 31): progress you can see

**W04-P13 Mon, explainer, carousel.** Landing: GUIDE. Hashtags: HX. CTA: "Read the guide."
> Every score has a range. A score report shows how much a score would likely vary on a different day with a different form of the test. Two students 10 points apart may simply have had different days.

Brief: a single dot with a soft band around it. Calm blues.

**W04-P14 Wed, test-anxiety tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Free check."
> A practice run of the timing can make test day feel familiar. Our suggestion: one full-length practice test before the spring school tests, at home, at an easy pace afterwards. No big debrief that evening.

Brief: a wall clock and a cup of tea. No countdown imagery.

**W04-P15 Fri, question of the day (reading and writing).** [ITEM]. As P03.

**W04-P16 Sun, feature, carousel.** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works."
> Progress you can see: [Brand] keeps a daily progress chart, a daily goal and today's study time, so you can see practice add up, at a glance over your child's shoulder.
> [HELD alternative, only once phase-4c is live and C2's conditions are cleared, not in India until DPDP open question 5 is answered: "...and an optional daily email for you: what your child practised yesterday, questions answered and correct, minutes, and the latest estimated score."]

Brief: a demo-data progress chart screenshot. A phone mock-up next to a laptop.

#### W05 (Feb 1 to 7): spring school tests are coming (paid launch week)

**W05-P17 Mon, explainer, carousel.** Landing: GUIDE. Hashtags: HX. CTA: "Read the guide."
> Spring school tests: what parents of grades 8 to 10 need to know.
> - Many schools test in March and April. [CONFIRM window before posting]
> - The school or district handles registration, so there's usually nothing for you to sign up for.
> - Your child's school decides which test they take.
> - Scores are typically online a few weeks later.

Brief: a calendar illustration with March and April softly shaded. No test names or logos.

**W05-P18 Wed, test-anxiety tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Free check."
> The week before a school test, we suggest keeping things ordinary: usual bedtime, usual breakfast, light practice. A calm week is easier on everyone at home.

Brief: a bedside lamp and an alarm set to a normal time.

**W05-P19 Fri, question of the day (math).** [ITEM]. As P03.

**W05-P20 Sun, feature, Reel.** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works."
> A full-length timed practice test in [Brand]: two modules per section, and Module 2 is easier or harder depending on how Module 1 went. There's a 10-minute break before Math, and no feedback until the end.

Brief: a screen recording of the module progress bar and the break screen (renamed build). No calculator on screen until the Desmos key HOLD clears.

#### W06 (Feb 8 to 14): grade 10 and confidence

**W06-P21 Mon, explainer, single image.** Landing: GUIDE (grade 10 section). Hashtags: #ParentingTeens #HighSchoolParents #10thGrade. CTA: "Read the guide."
> Grade 10 parent? The grade 10 school tests use a different scale (160 to 760 per section) from the grade 8 and 9 test (120 to 720). Don't compare a grade 10 score with the grade 8 or 9 table.

Brief: two rulers of different lengths. Simple and clear.

**W06-P22 Wed, test-anxiety tip, carousel.** Landing: CHECK. Hashtags: HT. CTA: "Free check."
> When your child says "I'm just bad at math": try "Which kind of question?" instead of "No you're not." Naming one skill turns a feeling into something you can practise.

Reviewer note: no clinical claim. If the post draws comments about serious anxiety, reply pointing to the school counsellor (moderation guide, section 2.3).

Brief: a speech-bubble carousel, illustrated.

**W06-P23 Fri, question of the day (reading and writing).** [ITEM]. As P03.

**W06-P24 Sun, check walkthrough, Reel (30 s).** Landing: CHECK. Hashtags: HX. CTA: "Free, no sign-up (link in bio)."
> Is my child on track? Our free 10-minute check: find one score, compare it with the grade benchmark, pick one small next step. Print it or keep it on your phone. No sign-up.

Brief: a hand scrolling the printable check (renamed, footnote visible at the end). Show the bands as words, not numbers.

#### W07 (Feb 15 to 21): habits

**W07-P25 Mon, explainer, single image.** Landing: GUIDE. Hashtags: HX. CTA: "Read the guide."
> "Do I need to register my child for the spring school test?" Usually not. For the tests taken at school, the school or district handles registration. If you're unsure, your child's school counsellor can tell you.

Brief: an illustrated envelope with a tick. Calm. [CONFIRM against the College Board page before posting]

**W07-P26 Wed, tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Free check."
> A calm test-day morning, planned the night before: bag packed, device charged if the school asks for one, and a breakfast your child actually likes.

Reviewer note: "device charged" is phrased generally ("if the school asks"). Make no claim about specific device rules.

Brief: a flat-lay of a backpack, a charger and a banana.

**W07-P27 Fri, question of the day (math).** [ITEM]. As P03.

**W07-P28 Sun, feature, carousel.** Landing: PARENTS. Hashtags: HF. CTA: "See how [Brand] works."
> In practice sets, [Brand] gives an explanation after each question, so a wrong answer becomes something to learn from.
> [CONFIRM G9. Until then use: "In practice sets, [Brand] gives feedback after each answer, so a wrong answer becomes something to learn from."]

Brief: a demo-data screenshot of an answered question with the explanation panel open (or the feedback panel if the fallback is used).

#### W08 (Feb 22 to 28): after the test

**W08-P29 Mon, explainer, single image.** Landing: GUIDE. Hashtags: HX. CTA: "Read the guide."
> After the spring school test: for the grade 8 and 9 test covered in our guide, scores are typically online 2 to 4 weeks later. When they arrive, start with each section on its own, and with how your child felt about it.

Brief: an envelope arriving on a doormat, illustrated.

**W08-P30 Wed, test-anxiety tip, single image.** Landing: CHECK. Hashtags: HT. CTA: "Free check."
> If a test felt hard, that's useful information, not bad news. Try: "What was the trickiest part?" and then let it rest for a day.

Brief: an illustration of a parent and an unseen child walking. Warm.

**W08-P31 Fri, question of the day (reading and writing).** [ITEM]. As P03.

**W08-P32 Sun, recap, carousel.** Landing: CHECK. Hashtags: HX. CTA: "Free 10-minute check (link in bio)."
> A one-page spring plan for parents: 1) find one score, 2) compare each section with the grade benchmark, 3) pick one or two skills, 4) short practice a few days a week, 5) ask how it felt. Our free check walks you through it.

Brief: five numbered cards. Last card: "Free, no sign-up".

### 2.3 Comment moderation (organic and paid)

- If a commenter appears to be a teen: reply politely and briefly. Don't collect details and don't invite them to sign up. Redirect: "Ask a parent to take a look." Hide comments that share a child's name, school or scores.
- Never ask for or repeat a score or a child's name in comments or DMs.
- Questions about official scores, registration or accommodations: point to the child's school counsellor or the test maker's own pages. Never answer as if [Brand] were official.
- Distress or anxiety disclosures: a kind reply, point to the school counsellor, no product mention.

---

## 3. Paid campaign structure (conditional on section 0)

### 3.1 Objective and conversion event

- **Default (M1, recommended):** Traffic, optimising for link clicks. Free family accounts (a parent-confirmed family account; internally the "trial", see F13 for public wording) and paying families (Family Plus) are counted first-party by `utm_content`. Paying family is tracked as the business result.
- Only if M2 is approved: Sales or Leads, optimising for 'Free family account started'.
  - The on-track check is ungated and its email block is held, so a "lead for the on-track check" can't be counted unless the owner chooses M3 (section 5.1).
- **Learning-phase note:** Meta's delivery generally needs about 50 optimisation events per ad set per week to stabilise [CONFIRM current Meta guidance]. At the budgets likely here, optimising for *paid* conversions won't get there, which is why the event is the free account, not the purchase.

### 3.2 Campaigns and ad sets

Internal names have no marks: `B-FEB27-<market>-<variant>`.

| Campaign | Ad set | Markets | Language | Run dates (2027) | Status |
|---|---|---|---|---|---|
| B-FEB27 | US | United States | English | Feb 1 to Feb 28 | Primary. Holds the formal A/B test |
| B-FEB27 | GULF | UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman [CONFIRM list] | English (Arabic: owner decision Q8, needs native review) | Feb 1 to 7, then the owner's Ramadan choice (section 1) | Exploratory |
| B-FEB27 | EASIA | Hong Kong, Taiwan, South Korea, Japan, Singapore [CONFIRM list]. Mainland China excluded (Meta not available) | English (to international-school parents). Korean and Traditional Chinese later | Feb 1 to 3 and Feb 11 to 28 (Lunar New Year gap) | Exploratory |
| B-APR27 (proposed) | INDIA | India | English (Hindi later, owner decision) | **Recommended: Apr 5 to 30, 2027**, after the board exams, not February | Draft only. **Blocked until G11 for India** (verified-adult consent method live) |

Each ad set has **its own budget** and **its own landing page and price**, as campaign budget optimisation would move money across markets and blur the comparison. Use ad-set budgets, with CBO **off**.

### 3.3 Audiences (adults only)

Checked 2026-10-26 from public sources: since 2023 Meta has limited ads to under-18s to age and location, with no gender or interest targeting. Re-check Meta's Business Help Center "About advertising to teens" page in Ads Manager when building. Its body wouldn't load here, so this is not confirmed against Meta's own page. This plan **never** includes under-18s, so those limits don't bind. The age floor is set well above 18.

- **Age: 30 to 60** [CONFIRM]. This is a hard limit, as an approximation of parents of 13 to 16 year olds.
  - Use **original audience options** (not Advantage+ audience), so the age range is a hard control and not a "suggestion" Meta can expand.
  - If only Advantage+ audience is available, confirm in Ads Manager that the **minimum age** is a hard control set to at least 25, and record it.
  - India: same 30 to 60 floor (DPDP: under-18s are children, and nothing here targets them). The ad set itself waits for G11 (section 0).
- **Gender:** all.
- **Location:** per ad set (3.2), "people living in" (not "recently in" or "travelling in") [VERIFY that "People living in this location" is still a selectable option on the build date; Meta has changed location options before].
- **Detailed targeting** [VERIFY each option still exists in Ads Manager on the build date; Meta has removed and merged options before]:
  - Demographics, Parents: "Parents with teenagers (13-17 years)" only.
  - "Parents with preteens (8-12 years)" is **not used** (compliance F7): it aims at families who are mostly under 13 and past the product's age range. If the owner wants to reach parents of 12-year-olds in grade 8, that is an owner decision (Q10), recorded here before the build.
  - If the teenagers option is gone, fall back to age and location only and let the creative do the qualifying.
- **Never used:**
  - interests or keywords containing SAT, PSAT, College Board, Bluebook or any test name
  - competitor brand names
  - custom audiences or lookalikes built from app users (the app's users are children)
  - uploaded email lists (none exist with consent)
  - retargeting pixels (F10)
- **Excluded:** none needed for ages, because the age floor handles it.

### 3.4 Placements

**Manual placements:** Facebook Feed, Instagram Feed, Instagram Stories, Facebook and Instagram Reels.

**Excluded:** Audience Network (third-party apps and sites, including games, where we can't control context), Messenger, right column, in-stream video, search results.

### 3.5 Budget (placeholders; nothing is set or spent without approval)

| Ad set | Daily budget | Days | Total | Suggested share |
|---|---|---|---|---|
| US | [US_DAILY: USD __] | 28 | [US_DAILY × 28] | about 60% |
| GULF | [GULF_DAILY: USD __] | 7 (or 28, owner's Ramadan choice) | [GULF_DAILY × days] | about 20% |
| EASIA | [EASIA_DAILY: USD __] | 21 | [EASIA_DAILY × 21] | about 20% |
| **February total** | | | **[FEB_TOTAL: USD __]** | |
| INDIA (April, separate approval) | [INDIA_DAILY: USD __] | 26 | [INDIA_DAILY × 26] | separate |

- The **account spending limit** in Meta is set to [FEB_TOTAL] before launch (G7), so spend can't run past the approved total even by mistake.
  - The limit covers the whole account and all spend. The India ad set (A13, April) needs its own approval to raise or reset the limit, by an exact amount.
  - Meta may spend more than the daily budget on some days, while the account limit still applies [VERIFY against Meta's current budget help page at build time]. The A8 to A10 approval requests will state what Meta's page says (compliance F17).
- **Sizing note for the owner:** to compare three variants on CTR with any confidence, each variant needs a few thousand impressions. To read cost per free account per variant, each needs roughly 30 or more accounts. At realistic costs that is a meaningful budget. With a small budget, treat February as a **learning budget**: read CTR and cost per free account, not cost per paying family per variant.

### 3.6 CPA caps (placeholders)

- **US:** cost per paying family **[CPA_CAP_US: USD __]**. The business plan ceiling is "under USD 20 blended".
- **Other markets:** cap = CPA_CAP_US × (regional annual price ÷ US annual price). Both prices are [CONFIRM].
  - Illustration only, with a USD 20 US cap and India Family Plus at USD 19 to 25 a year:
    - US annual 59: India cap about USD 6.40 to 8.50.
    - US annual 39: India cap about USD 9.70 to 12.80.
  - Gulf: [CPA_CAP_GULF]. East Asia: [CPA_CAP_EASIA]. Both from the same formula once prices are set.
  - The USD 20 cap and the USD 19 to 25 India figures are internal illustrations. They must never reach a public page (compliance F14).
- **Break-even check.** The highest affordable cost per free account = CPA cap × trial-to-paid rate. At a USD 20 cap:

| Trial-to-paid | Highest cost per free account |
|---|---|
| 5% | USD 1.00 |
| 10% | USD 2.00 |
| 20% | USD 4.00 |
| 30% | USD 6.00 |

  These are demanding numbers for Meta traffic. We have no past data, so the first week's cost per free account is the key reading. If it's far above the line, scale won't fix it, and the recommendation will be to change the offer or the landing page, not to spend more.

### 3.7 Stop rules

I recommend, the owner decides. Each one triggers a written recommendation, never an action by me.

| Rule | Trigger | Recommendation |
|---|---|---|
| S1 Dead ad | An ad has spent 2 × the market's CPA cap with zero free accounts | Pause that ad |
| S2 Low engagement | CTR (link) under 0.5% after 3,000 impressions [assumed threshold, no own data] | Pause that ad, or swap the creative |
| S3 CPA over cap | Cost per paying family over the market cap for 7 consecutive days | **Flag to the owner the same day** (required rule) and recommend a pause or a budget cut |
| S4 Fatigue | 7-day frequency over 3 | Refresh the creative |
| S5 Compliance | An ad is rejected, there's a trademark complaint, teens are commenting, or a misleading-claim complaint | Pause the ad set and send it to compliance |
| S6 Budget | Spend reaches 100% of the approved total | Stopped by the account spending limit. No extension without a new approval |
| S7 Win | A variant leads on cost per free account by 25% or more, with at least 30 accounts each | Propose moving budget to it (a new approval for the exact amount) |

Optional, owner decision Q7: set S1, S2 and S6 as **Meta automated rules**, so pauses happen without waiting. Each rule is a separate write action and needs its own approval.

---

## 4. Ads: 3 copy variants per ad set

### 4.1 A/B design: one variable at a time

- **Test 1 (Feb 1 to 14), variable = primary text (message angle).**
  - Held constant within an ad set: headline, image, CTA button, landing page, audience, placements.
  - Angles: **A** calm early start, **B** progress you can see, **C** small and regular.
  - The US runs it as a **Meta A/B test (Experiments)** with an even split, so the variants don't compete in the auction. Gulf and East Asia run the three as ads in one ad set (exploratory, uneven delivery), read for direction only.
- **Test 2 (Feb 15 to 28, US only), variable = creative format.** The test 1 winner's text, as a static image vs a 15-second Reel. Everything else is constant.
- **Test 3 (proposed for August, not February), variable = landing page.** The test 1 winner sent to the market page vs to the free on-track check first. This needs M3 or a first-party email step to measure.
- **Primary metric:** cost per free family account. **Secondary:** link CTR, cost per landing-page visit (M1: link click). **Business metric** (not used to pick a test winner in February, as the volume will be too low): cost per paying family and trial-to-paid.
- **Hypotheses:**
  - **H1:** angle A ("start early, calm") gets the highest CTR among grade 8 and 9 parents, because it matches the low-stress positioning and has no deadline. Evidence: positioning only, no own data.
  - **H2:** angle B gets the lowest cost per free account, because "see the progress" speaks to the parent as buyer. Evidence: positioning only. The weakest point is that B's strongest feature (the daily parent email) is HELD.
  - **H3:** the Reel beats the static image on CTR in Stories and Reels placements. Evidence: placement fit, no own data.

### 4.2 Constant elements per ad set

| Element | US | GULF | EASIA | INDIA (April) |
|---|---|---|---|---|
| Headline (≤ 40 chars) | Start early. Keep it calm. | Start early. Keep it calm. | Start early. Keep it calm. | Start early. Keep it calm. |
| Description | For parents of grades 8 to 10 | For parents of grades 8 to 10 (Years 9 to 11) | For parents of grades 8 to 10 | For parents of classes 8 to 10 |
| CTA button | Learn more | Learn more | Learn more | Learn more |
| Landing | `/parents/us` | `/parents/gulf` | `/parents/east-asia` | `/parents/in` |
| Creative | Brief AD-1 (static) | AD-1 | AD-1 | AD-1 (Indian-family stock/illustration) |
| UTM | `?utm_source=facebook\|instagram&utm_medium=paid&utm_campaign=b-feb27-us&utm_content=<A\|B\|C>` | `...&utm_campaign=b-feb27-gulf&utm_content=<A\|B\|C>` | `...&utm_campaign=b-feb27-easia&utm_content=<A\|B\|C>` | `...&utm_campaign=b-apr27-in&utm_content=<A\|B\|C>` |

No price in any ad. The price is shown only on the market landing page [CONFIRM].

### 4.3 Market landing pages (to be drafted by satprep-growth-writer; not in this file)

Each `/parents/<market>` page needs:
- the H1 "Start early. Keep it calm."
- the C1 feature list (as cleared on 2026-10-25, with the [CONFIRM]/[HOLD] conditions)
- the regional price [CONFIRM], shown with its currency, in the local currency where one is charged (for example INR), saying whether tax is included (compliance F14)
- a "Start free" button to the app's family sign-up
- under 'Start free': what is free and for how long, whether a card is needed, what happens when the free period ends, the price with currency, and how to cancel. If the free tier doesn't end, never call it a 'trial' in public copy. (Compliance F13.)
- a link to the free check
- the non-affiliation line near the top ("Made by [Brand]. Not from, or endorsed by, the College Board.")
- the full trademark notice, a privacy-notice link, and the F10 hosting rules
- No Meta pixel, tag manager or other third-party script, under any option. If M2 is approved, server-side Conversions API events only, as defined in 5.1.
- Landing pages strip `fbclid` (and any other click ID) at the server, by redirect, with no client script. The 'Start free' link carries only `utm_campaign` and `utm_content`, as fixed values written into the page. The app stores only those two values, and the privacy notice says so. (Compliance F4.)

Marked names may appear in the body as adjectives ("digital SAT® practice" at most) with the footnote. Never in the H1, title tag, meta description, Open Graph or Twitter card tags, image alt text, URL, or the bio link page.

### 4.4 US ad set

- **US-A (calm early start):**
  > Grades 8 to 10 are a good time to start, gently. [Brand] gives your child short practice sets in reading, writing and math, plus an estimated score after each one (an estimate, not an official score), so you both get a sense of where things stand. No cramming. Start free.
- **US-B (progress you can see):**
  > Wondering how practice is really going? [Brand] keeps a daily progress chart, a daily goal and today's study time, so you can see practice add up at a glance. Estimated scores with a likely range, never "official" ones. Start free.
  >
  > [HELD alt, phase-4c live and C2 cleared: "...and an optional daily email for you with what your child practised yesterday."]
- **US-C (small and regular):**
  > 15 minutes, a few days a week: that's the rhythm we suggest for grades 8 to 10. [Brand] keeps sets short, and missed questions come back for another look after 1, 3, 7, 14 and 30 days. Start free.

### 4.5 Gulf ad set

Run in English. Arabic only after native-speaker review and a new compliance pass. During Ramadan (if it runs): no food imagery, no urgency, evening delivery.
- **GULF-A:**
  > Grades 8 to 10 (Years 9 to 11) are a good time to start, gently. [Brand] gives your child short practice sets in reading, writing and math, with an estimated score after each, so you both get a sense of where things stand. Start free.
- **GULF-B:**
  > See practice add up. [Brand] keeps a daily progress chart, a daily goal and today's study time, all in the browser on a laptop or tablet. Estimated scores, never official ones. Start free.
  >
  > [HOLD alt, only after a test on at least one real Android phone and one iPhone (compliance F18): "...all in the browser on a laptop, tablet or phone."]
- **GULF-C:**
  > A few short sessions a week, around school and family time. [Brand] keeps sets short, and missed questions come back for another look after 1, 3, 7, 14 and 30 days. Start free.

### 4.6 East Asia ad set

English, aimed at parents at international schools.
- **EASIA-A:**
  > Starting in grade 8 to 10 means there's time to go slowly. [Brand] gives your child short practice sets in reading, writing and math, with an estimated score after each, so you both get a sense of where things stand. Start free.
- **EASIA-B:**
  > Progress you can see, without asking twice. [Brand] keeps a daily progress chart, a daily goal and today's study time. Scores are estimates with a likely range, never official ones. Start free.
- **EASIA-C:**
  > Around tutoring, music and homework, a short set a few days a week fits in. [Brand] brings missed questions back after 1, 3, 7, 14 and 30 days. Start free.

### 4.7 India ad set (draft for April, not February)

English. Adults only (DPDP: under-18s are children). C2 parent-email features are not used in India until DPDP open question 5 is answered. **Blocked until G11 for India:** the DPDP verifiable-parental-consent (verified-adult) method must be built and live first, whatever the DPDP Rules' commencement date.
- **IN-A:**
  > Board exams done? Class 8 to 10 is a good time to start, gently. [Brand] gives your child short practice sets in reading, writing and math, with an estimated score after each, so you both get a sense of where things stand. Start free.
- **IN-B:**
  > See practice add up. [Brand] keeps a daily progress chart, a daily goal and today's study time, in the browser on a laptop or tablet. Scores are estimates, never official. Start free.
  >
  > [HOLD alt, only after a test on at least one real Android phone and one iPhone (compliance F18): "...in the browser on a laptop, tablet or phone."]
- **IN-C:**
  > 15 minutes, a few days a week, around school and coaching. [Brand] keeps sets short, and missed questions come back for another look after 1, 3, 7, 14 and 30 days. Start free.

  Reviewer note: "Board exams done?" assumes the timing. Use it only if the ad runs after the board exams finish [CONFIRM 2027 dates]. It is not addressed to the child: the ad is aimed at 30 to 60 year olds.

### 4.8 Variant D (HELD): price comparison

Positioning "at a tenth of the cost of a course" needs a sourced comparison of course prices per market, and decided prices (G4). Don't use it, and don't add it as a 4th variant in Test 1 (that would add a second variable). Once substantiated, it is a candidate for an August test.

### 4.9 Ad creative briefs

- **AD-1 (static, 1080×1350 feed and 1080×1920 Stories/Reels crop):**
  - A warm, illustrated kitchen-table scene: a laptop showing the [Brand] progress chart with demo data, a mug, an open notebook.
  - Adult hands only, or no people.
  - Overlay, small: "[Brand]". No other text in the image, no score numbers, no before/after, no test names or logos.
  - Same image for A, B and C (the Test 1 constant).
- **AD-2 (Reel, 15 s, Test 2):**
  - 0 to 3 s: a hand opens the laptop.
  - 3 to 9 s: a screen recording of a short practice set (renamed build, demo data).
  - 9 to 13 s: the progress chart.
  - 13 to 15 s: "[Brand]. Start early. Keep it calm."
  - Captions burned in. Soft music from Meta's Sound Collection, or music licensed for paid social (no trending library audio). No calculator on screen until the Desmos HOLD clears. No voice of a minor.
- **India and Gulf variants of AD-1:** licensed stock or an illustration of an adult parent fitting the market. No children's faces.
- **All briefs (AD-1, AD-2 and organic P04, P12, P16, P20, P24, P28):** No College Board mark or test name visible in any frame or screenshot, including the test selector, headings, question text, results screens and the browser tab or address bar. Crop or choose screens to avoid them. Compliance checks the final cut frame by frame. (Compliance F5. The onboarding test selector at `index.html:222-227` shows marked test names, so set-up recordings must start after it.)
- Keep each stock or illustration licence ID and the font licences with the creative files (compliance F16).

---

## 5. Measurement and reporting

### 5.1 Measurement options (owner decision Q1; F10 currently bans pixels)

| Option | How | For | Against | Needs |
|---|---|---|---|---|
| **M1 Privacy-first (recommended for February)** | No pixel and no Conversions API. Meta optimises for link clicks. When a family account is created, the app records only the landing page's `utm_campaign` and `utm_content` (campaign-level, not per person) and counts free and paid accounts by variant | Keeps F10. No data about children or parents goes to Meta | Meta can't optimise for sign-ups, so cost per account is likely higher. There's a reporting delay | A small app change (backlog item, outside marketing), a privacy-notice line, compliance review |
| M2 Conversions API, parent events only | The server sends Meta "account started" and "purchase" events for the **adult parent's** action only, never on child pages, with no child data | Meta can optimise for conversions | Shares parent data with Meta. Needs a DPA, a privacy-notice change, EU/UK consent handling, and a COPPA/DPDP review because the product serves children. The event comes from the sign-up of a child-directed service, and the parent email may have been collected for consent only. Lawyer to confirm it may be sent to Meta at all. No IP, user agent, device ID or fbclid from the student's session. | Lawyer, compliance, owner |
| M3 Meta Lead Ads (instant form) | A parent's email collected in Meta's form for the check or tips | A true "lead" metric | Needs everything the held email block needs (backend, notice, retention, double opt-in, operator address, DPDP age-screen answer) | All items in `marketing/2026-10-25-lead-magnet-email-HELD.md`. Form says it is for adults (18+), with a link to [Brand]'s privacy notice (Meta requires one). No question about the child. |

### 5.2 KPIs tracked (each per ad and per market)

| KPI | Definition | US target | Other markets |
|---|---|---|---|
| Spend, reach, impressions, frequency | Meta (read-only) | Within the approved budget | Same |
| Link CTR | Link clicks ÷ impressions | Watch only (S2 floor 0.5%) | Same |
| Cost per landing visit | Spend ÷ landing visits (M1: link clicks) | Watch only | Same |
| Cost per parent email | Only if M3 | [CPL_TARGET] | Pro-rated |
| Cost per free family account (trial) | Spend ÷ accounts with the campaign's utm | ≤ CPA_CAP_US × trial-to-paid (3.6) | Pro-rated |
| Trial-to-paid | Paid ÷ free accounts within [14] days [CONFIRM window] | [TTP_TARGET] | Same |
| **Cost per paying family** | Spend ÷ new Family Plus families | **< [CPA_CAP_US] (business plan: under USD 20 blended)** | Regional cap (3.6) |

### 5.3 Weekly reports

- One report per week, in `marketing/campaigns/results/2027-W05.md` to `2027-W09.md`.
  - Each covers spend, reach, CTR, cost per lead, cost per trial and cost per paying family, all by ad. Plus what worked and the recommended changes (pause, scale, new test), each with its numbers.
  - Not written now, since there's no data.
- Meta API access is **read-only**. The token comes from the environment, never the repository.
- A results file is written every Monday, Feb 8 to Mar 1, with a final read on Mar 15 to catch late conversions from paid trials.

---

## 6. Approval list: every action needs the owner's explicit yes for that action

Nothing below has been done. I won't do any of it. Approving one item doesn't approve the next.

| # | Exact action | Where | Cost | When |
|---|---|---|---|---|
| A0 | Go/no-go decision on Jan 15, 2027, based on G1 to G11 | Owner | none (a no-go moves paid to Feb 15 or Aug to Sep and runs organic only) | Fri Jan 15, 2027 |
| A1 | Decide the name, domain, Page name and handle (no marks) | Owner | none | By Dec 18, 2026 |
| A2 | Decide the annual price (59 vs 39) and the regional prices for India, the Gulf and East Asia, so the [CONFIRM] prices and the regional CPA caps can be set | Owner | none | By Jan 4, 2027 |
| A3 | Choose the measurement option M1, M2 or M3 (5.1). M2 and M3 also need a lawyer and compliance | Owner | M1: small dev task. M2/M3: legal review cost [owner] | By Dec 18, 2026 |
| A4 | Ask satprep-growth-writer to draft `/parents`, `/parents/us`, `/parents/gulf`, `/parents/east-asia` (and `/parents/in` for April) | Repo, `marketing/` | none | Dec 2026 |
| A5 | Approve the organic batch W01 to W04 for posting on the Facebook Page and Instagram account, 16 posts on the dates in 2.2, after the compliance verdict | Meta Business Suite | USD 0 | Approve by Dec 28, 2026 |
| A6 | Approve the organic batch W05 to W08, 16 posts | Meta Business Suite | USD 0 | Approve by Jan 25, 2027 |
| A7 | Set the Meta ad account spending limit to [FEB_TOTAL: USD __] | Meta Ads Manager, account settings | Caps spend at [FEB_TOTAL] | Before Feb 1 |
| A8 | Create and launch the US ad set, Meta A/B test of US-A/B/C, [US_DAILY] a day, Feb 1 to Feb 28, 2027 (28 days). G11 for the market. The request will state Meta's current daily-overspend rule | Meta Ads Manager | [US_DAILY × 28] | Go/no-go Jan 15; launch Feb 1 |
| A9 | Create and launch the GULF ad set, GULF-A/B/C, [GULF_DAILY] a day, Feb 1 to 7 (7 days), or Feb 1 to 28 (owner's Ramadan choice). G11 for the market. The request will state Meta's current daily-overspend rule | Meta Ads Manager | [GULF_DAILY × 7 or 28] | Feb 1 |
| A10 | Create and launch the EASIA ad set, EASIA-A/B/C, [EASIA_DAILY] a day, Feb 1 to 3 and Feb 11 to 28 (21 days). G11 for the market. The request will state Meta's current daily-overspend rule | Meta Ads Manager | [EASIA_DAILY × 21] | Feb 1 |
| A11 | (Optional) Create Meta automated rules S1, S2, S6 on the ad sets in A8 to A10 | Meta Ads Manager, Rules | USD 0 (they only pause) | Before Feb 1 |
| A12 | Start Test 2 (US, static vs Reel, test 1 winner's text) at the same US daily budget, Feb 15 to 28 | Meta Ads Manager | Within A8's budget | Feb 15 |
| A13 | India ad set IN-A/B/C, [INDIA_DAILY] a day, Apr 5 to 30, 2027 (26 days). G11 for India (verified-adult consent method live). Includes a separate approval to raise or reset the account spending limit by [INDIA_DAILY × 26] | Meta Ads Manager | [INDIA_DAILY × 26] | Decide by Mar 15 |
| A14 | Each pause, budget move or scale-up proposed in a weekly report | Meta Ads Manager | As stated in the proposal | As they come |

---

## 7. Open questions

| # | Question | For |
|---|---|---|
| Q1 | Measurement option M1, M2 or M3 (5.1) | Owner, lawyer, compliance |
| Q2 | `brand.js` still says "SAT Prep". This plan uses "[Brand]". Confirm that's correct until the rename | Owner |
| Q3 | May organic captions name "the College Board" as the source of the benchmarks, or the test names with ™/® and a short non-affiliation line? This draft says neither. The linked pages carry them | Compliance, lawyer (relates to recheck open questions 1 and 2) |
| Q4 | Run India in February (board-exam season) or in April as recommended? | Owner |
| Q5 | Decided by compliance F4: landing pages strip `fbclid` at the server by redirect (2.1, 4.3). Open for the operator: how server logs handle the pre-redirect request | Operator, compliance |
| Q6 | Is "Start free" accurate? Is the free tier time-limited (a "trial") or permanent? That depends on what the free tier includes once payments ship (backlog item 4). Claims row 16 stays [CONFIRM] until then (F13) | Owner, compliance |
| Q7 | Pre-approve Meta automated pause rules (A11)? | Owner |
| Q8 | Arabic, Korean, Traditional Chinese or Hindi versions: each needs native review and its own compliance pass | Owner |
| Q9 | Trial-to-paid attribution window (14 days suggested) | Owner |
| Q10 | Reach parents of 12-year-olds in grade 8 (the dropped "Parents with preteens" option)? Default: no (F7) | Owner |
| Q11 | Consent ages and methods for UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman, Hong Kong, Taiwan, South Korea, Japan and Singapore: is the default 16 with email confirmation enough? (G11) | Lawyer |
| Q12 | India: when do the DPDP Rules' consent obligations take effect? This plan's position, per compliance: the April ad set waits for the verified-adult method whatever the date (G11) | Owner, lawyer |
| Q13 | At build time, re-read in Ads Manager and record: "About advertising to teens", the Advantage+ audience age controls, the location options and the daily-budget overspend rules | Campaign manager, at build |

---

## Claims for the compliance reviewer

| # | Claim | Where | Source / status |
|---|---|---|---|
| 1 | Benchmark per section; at the benchmark = roughly where expected for the grade; not for tracking | P01, P05 | College Board Benchmarks page (cleared in the guide, claims 1 to 6) |
| 2 | A score report shows a score range; "two students 10 points apart may simply have had different days" | P13 | Guide claims 12 and 13 |
| 3 | The grade 8 and 9 test is 2 hours 14 minutes of testing; "quiet afternoon" | P09 | Guide claim 26 (N1 closed) |
| 4 | Grade 10 scale 160 to 760, grade 8/9 scale 120 to 720 | P21 | Guide claims 3 and 8 |
| 5 | Scores typically online 2 to 4 weeks after the grade 8/9 test | P29 | Guide claim 14 |
| 6 | Spring school tests in March and April; the school or district handles registration | P17, P25 | College Board SAT Suite dates and deadlines page (searched 2026-10-26: "March 1 to April 30, 2027"; "Students taking SAT School Day or PSAT-related assessments do not need to register on their own"). [CONFIRM] PSAT 8/9's inclusion in the spring window: one cached copy omits it |
| 7 | Practice sets: subject, topics, difficulty, length | P04, ads | Lead magnet claim 13 |
| 8 | Missed questions return after 1, 3, 7, 14, 30 days | P08, ads C | Lead magnet claim 17 |
| 9 | Estimated score with a likely range after each set and test; not official | P12, ads A, B | Lead magnet claim 16 |
| 10 | Daily progress chart, daily goal, today's study time | P16, ads B | Lead magnet claim 18 |
| 11 | Full-length test: two modules per section, adaptive Module 2, 10-min break before Math, no feedback until the end | P20 | Lead magnet claim 15 |
| 12 | Explanation after each question in practice sets | P28 | [CONFIRM] G9; fallback given (lead magnet claim 14) |
| 13 | Works in a browser on a laptop or tablet ("or phone" HELD) | GULF-B, IN-B | Lead magnet claim 20 (phones tested emulated only). Phone wording only after a real Android and iPhone test (F18) |
| 14 | Daily parent email | P16 alt, US-B alt | HELD (C2 claim 25; DPDP open question 5) |
| 15 | Practice-rhythm suggestions (15 to 20 min, a few days a week; week-before routine; morning plan) | P02, P14, P18, P26, ads C | Our suggestions, worded as such, unsourced |
| 16 | "Start free" | All ads | [CONFIRM] Q6: depends on the free tier after payments |
| 17 | Price comparison with courses | Variant D | HELD, unsubstantiated |
| 18 | Meta limits ads to under-18s to age and location | 3.3 | Press coverage of Meta's 2023 announcement (Search Engine Land, WARC). Meta's help page body didn't load. Re-verify in Ads Manager. Not relied on, as no under-18 targeting is planned |

---

## Compliance changes, 2026-10-26

These changes apply `reports/compliance/2026-10-26-marketing-february-plan.md` (verdict: CLEAR WITH NOTES as a draft plan). The report's exact replacement text is used where it gives one. This revision has not been re-reviewed.

| Finding | Severity | How it was handled |
|---|---|---|
| F1 Pixel contradiction | Fix before final | 4.3: "the pixel or Conversions API only if M2 is approved" replaced with the report's text (no pixel, tag manager or third-party script under any option; M2 = server-side CAPI only) |
| F2 Consent gate per market | Fix before final | G11 added to section 0 with the report's text, plus a note that **the India ad set is blocked until a verified-adult consent method is live** and that Gulf and East Asia wait for the lawyer's check. G11 is referenced in A8 to A10 ("G11 for the market"; A8 too, for consistency) and in A13 ("G11 for India"), in 3.2 (India status), 3.3 and 4.7. New Q11 and Q12 |
| F3 M2/M3 conditions; 3.1 default | Fix before final | 3.1 now leads with "Default (M1, recommended): Traffic, optimising for link clicks", then "Only if M2 is approved: Sales or Leads...". The old separate M1 bullet is merged into the default. The report's text is added to the M2 "Against" cell and the M3 "Needs" cell |
| F4 `fbclid` and UTM pass-through | Fix soon | The report's text is added to 2.1 Links and 4.3. Q5 is updated (decided; one operator detail left open) |
| F5 Marks in frames | Fix soon | The report's text is added to the 2.1 creative rules and 4.9, which now lists the affected briefs, with a note on the `index.html` test selector |
| F6 Meta tags and Page fields | Fix soon | The 4.3 "Never in..." line is replaced with the report's text. G1 now covers the Page's username, category, About text and Instagram bio |
| F7 Preteens audience | Fix soon | "Parents with preteens (8-12 years)" is removed. Only "Parents with teenagers (13-17 years)" remains. The owner decision is recorded as Q10. "People living in this location" is added to the [VERIFY] list |
| F8 "just like a real sitting feels" | Fix before final | The P20 caption now ends at "...and no feedback until the end." The reviewer note is deleted |
| F9 Cramming claim | Fix before final | The second sentence of P18 is now "A calm week is easier on everyone at home." The reviewer note is deleted |
| F10 "keep skills fresh" | Fix before final | EASIA-C is replaced with the report's text. The reviewer note is deleted |
| F11 "know where things stand" | Note | US-A, GULF-A, EASIA-A and IN-A now say "get a sense of where things stand". US-A also gets the optional "(an estimate, not an official score)" |
| F12 Ambiguous test reference | Note | P09 and P29 use the report's wording. P17 and P21 are unchanged: the report lists them under "Where" but gives no replacement. Revisit them when Q3 is answered |
| F13 "Start free" / "trial" | Fix soon | The report's text is added to the 4.3 landing-page list. 3.1 marks "trial" as internal only. Claims row 16 stays [CONFIRM]. Q6 is updated |
| F14 Prices | Note | 4.3 now requires the price with its currency (local currency where charged) and whether tax is included. 3.6 says the cap and India figures are internal only |
| F15 Boosted posts | Note | The no-boosting rule is added to 2.1 |
| F16 Music, stock, fonts | Note | 2.1 and 4.9 now require Meta's Sound Collection or music licensed for paid social, and licence IDs kept with the creative files. The AD-2 music line is updated |
| F17 Spend controls | Note | A0 (go/no-go on Jan 15, 2027, on G1 to G11) is added. 3.5 and A13 now say India needs its own approval to raise or reset the account spending limit. The daily-overspend note is added to 3.5 and to A8 to A10 as [VERIFY]. Q13 lists the build-time Meta checks. The G8 report date (2026-10-27) is left as is: the file exists and its FAIL verdict is current |
| F18 Phone claim | Note | GULF-B and IN-B now say "on a laptop or tablet". The phone wording is a [HOLD alt] until a real Android and iPhone test. Claims row 13 is updated |
