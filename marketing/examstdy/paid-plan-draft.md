# ExamStdy: first Meta campaign, draft

> ## NOT TO LAUNCH until owner approval and live sign-up.
> This is a plan, not a setup. No ad account, Pixel, Conversions API, audience, budget or campaign has been or will be created by an agent. Each step below happens only after the owner says yes to that specific action, after sign-up and accounts are live on examstdy.com, and after a satprep-compliance-reviewer verdict on the final ads.

Status: DRAFT, revised 2026-11-15. The compliance re-check `reports/compliance/2026-11-15-examstdy-social-kit-recheck.md` confirmed findings 3, 11 and 12 fixed. Still NOT TO LAUNCH: preconditions, a lawyer's read and a verdict on the final ads come first. Prepared by satprep-campaign-manager.

## Preconditions (all must be true before launch)

1. Accounts are live (Supabase), with an age gate, and parental consent for under-18 accounts (DPDP: everyone under 18 is a child).
2. A **parent sign-up flow** and an **adult (18+) sign-up flow** exist, each with a landing page per exam path (`/upsc`, `/mpsc`, `/gre`, `/jee`, `/neet`).
3. The site shows the ExamStdy name and the full multi-exam trademark notice in the footer (`setup-checklist.md`).
4. Paid plans: if they are still not live, the campaign optimises for free sign-ups and must not mention prices. If they are live, landing pages show the regional price in INR.
5. A measurement plan that respects DPDP s.9 (below) has been approved, ideally after a lawyer's read.
6. Business Portfolio set up with 2FA, a second admin and a verified domain (`setup-checklist.md`).
7. **`privacy.html` discloses**, before launch: that sign-up events from 18+ accounts are sent to Meta through the Conversions API (what is sent: hashed email, IP, user agent, event name and time); that hashed adult emails may be uploaded to Meta as custom audiences (for exclusion); and how to opt out. For EU and UK adults, GDPR consent comes before any event is sent. The "Last updated" date is filled in.
8. **Every feature an ad names is live for that ad set's exam:**
   - ad set A (parents) runs only once **parent progress reports are live** and the JEE and NEET packs are live (its landing pages are `/jee` and `/neet`);
   - ad sets B and C run "GS" wording only once the **GS bank is live**; until then, their copy names CSAT only;
   - ad set E runs only once JEE and NEET are live.
9. **"Free to start" links to clear terms** on the landing page: what is free (and for how long), what will cost money, and, once paid plans exist, the price with currency. Until those terms are published, don't use "free" in ads.

## Compliance frame (why the audiences look like this)

- **DPDP Act s.9 (India):** no tracking, behavioural monitoring or targeted advertising directed at children (under 18). So: no ad set may target or be optimised towards under-18s; no remarketing or lookalike audiences built from site visitors or app users unless the source list holds **only verified-adult accounts** with consent; **no browser Meta Pixel anywhere on examstdy.com** (any public page, including parent and adult landing pages, can be opened by a teen, and an under-18 can't give valid consent).
- **Meta's teen rules:** since February 2023, advertisers may reach under-18s only by age and location (no interests, no gender, no in-app engagement signals). We go further: **no ad set reaches under-18s at all.**
- **Ad set rule for anyone near 18:** age and location only. No detailed targeting, no lookalikes, no Advantage+ detailed-targeting expansion. Set the minimum age as a **hard control**, not a suggestion.
- **Copy rules:** exam names only descriptively; GRE® and SAT® with their marks and notices; no "official", no guarantees, no rank or score promises, no fear ("Is your child falling behind?"), "estimated score" only; no exam names in ad **headlines** for GRE and SAT (trademarks). For JEE, NEET, UPSC and MPSC, descriptive use in the headline is acceptable ("Daily practice for UPSC Prelims"); the compliance reviewer to confirm.

## Objective

**Phase 1 (paid plans not live):** Sales/Leads objective with **website conversions**, optimised for the event **`CompleteRegistration`**, fired only for **adult accounts and parent accounts** (age ≥ 18, self-declared at the age gate). Secondary metric, not optimised: `PracticeSetCompleted` (first practice set finished within 24 h of sign-up) = an **activated sign-up**. **`PracticeSetCompleted` is first-party only and is never sent to Meta.** No learning-behaviour event (practice, scores, time spent) is ever sent to an ad platform.

**Phase 2 (paid plans live):** optimise for `StartTrial` or `Purchase` by parents and adults, once there are 50 or more of those events a week per ad set; until then, stay on `CompleteRegistration`.

## Audiences (India first)

| Ad set | Who | Age | Location | Targeting | Language | Landing |
|---|---|---|---|---|---|---|
| **A. Parents** | Parents of JEE and NEET students (Class 11–12) | **30–55** (inside the 25–55 brief; 30+ reduces the chance of reaching older students who claim to be parents) | India; start with metros and large tier-2 cities, then all India | Demographics: "Parents" (with teenagers 13–17) **if still offered in Ads Manager at setup time, and only if the lawyer clears it** (it relies on Meta inferring that a child exists: compliance open question 2); otherwise broad, and let the parent-specific creative do the work | English; Hindi variant in test 2 | `/jee` or `/neet` parent page (parent account and the parent report) |
| **B. UPSC aspirants** | Adult civil-services aspirants | **21–35** | India | Interests allowed (adults): civil services preparation, public administration, current affairs. Never name UPSC as the advertiser | English and Hindi | `/upsc` |
| **C. MPSC aspirants** | Adult Maharashtra state-services aspirants | **21–38** | Maharashtra | As B, plus Marathi language | Marathi (after native review) and English | `/mpsc` |
| **D. GRE® aspirants** | Graduates and final-year students planning a master's abroad | **21–30** | India | Interests: study abroad, graduate school, MS in the US / Germany / Canada | English | `/gre` |
| **E. JEE/NEET droppers (optional, test last)** | Adults taking another attempt | **19–21** (hard minimum 19, a one-year buffer above 18; the owner can choose 18) | India | **Age and location only.** No interests, no lookalikes, Advantage+ audience off or with age as a hard control | English, Hindi | `/jee`, `/neet` adult page |

The age bounds for B to D are targeting choices, not eligibility rules; the eligibility ages in the 2027 notices weren't re-verified for this draft.

**Exclusions on every ad set:** existing ExamStdy accounts (hashed list of **adult** emails only, with consent); people who already converted.
**Never:** audiences built from Instagram or Facebook engagers (followers include teens); lookalikes seeded from any list that might contain minors; "Advantage+ audience" without the age minimum as a hard control.

## Placements

- **Facebook Feed, Instagram Feed, Instagram Reels, Instagram Stories.** Manual placements.
- Exclude Audience Network, Messenger and in-stream video at launch (brand safety and little education intent).
- Parents (A) skew Facebook Feed; aspirants (B to E) skew Instagram Reels. Let delivery decide within those placements.

## Budget options (INR)

| Option | Daily | Days | Total | Split | When |
|---|---|---|---|---|---|
| **1. Pilot** (recommended first) | ₹1,500 | 14 | **₹21,000** | A ₹500 · B ₹500 · D ₹500 | First 2 weeks after sign-up is live |
| **2. Standard** | ₹3,000 | 21 | **₹63,000** | A ₹1,000 · B ₹800 · C ₹500 · D ₹700 | Only if the pilot meets the caps below |
| **3. Seasonal push** | ₹6,000 | 28 | **₹1,68,000** | Shifted to the best-performing ad sets | Ahead of a testing window (below), and only if Option 2 holds the caps |

Each budget is a **lifetime cap** set on the campaign, so spend can't exceed the approved total. Raising any budget is a separate owner decision.

### Cost-per-acquisition caps

| Metric | Target | Hard cap (stop rule) | Basis |
|---|---|---|---|
| Cost per sign-up (`CompleteRegistration`, adult or parent) | ₹40 | **₹60** | Working assumption: ~10% of activated sign-ups become paying families later. 10 × ₹60 = ₹600, which keeps within the paying-family cap below |
| Cost per activated sign-up (first set finished) | ₹70 | ₹100 | About 60% of sign-ups expected to finish a first set (assumption; replace with real data after 100 sign-ups) |
| Cost per paying family (phase 2) | ₹450 | **₹650** | Business plan: under USD 20 blended in the US against a USD 59/year plan (about 34% of a year's price). India Family Plus near USD 19–25/year → 34% ≈ USD 6.4–8.5 ≈ ₹560–750 at about ₹88/USD. ₹650 is provisional until the owner sets the India price |

All three caps are re-set as soon as real conversion rates exist (after 100 sign-ups or 2 weeks, whichever comes later).

## Schedule (India testing windows)

The organic month runs first. Paid campaigns follow only once sign-up is live. Candidate windows:

| Window | Ad sets | Why (sources in `packs/*/facts.md`) |
|---|---|---|
| **Early Jan to early Feb 2027** | B (UPSC), D (GRE) | UPSC CSE 2027 notification due 13 Jan, applications close 2 Feb, Prelims 23 May 2027 [upsc-calendar-2027] |
| **Feb to Mar 2027** | C (MPSC) | Depends on MPSC's 2027 advertisement (not yet published; check mpsc.gov.in) |
| **Avoid Feb to Mar for parents of Class 12** | (A) | Board exams. Avoid adding pressure; resume after |
| **Apr to Jul 2027** | A (parents of new Class 11 and 12), E (droppers) | After JEE Main Session 2 (2–7 Apr 2027 [jm27-ib]) and results, when the next cycle's plans are made |

Global markets (GRE and SAT outside India; the Gulf; East Asia) follow as separate campaigns with their own prices, languages and calendars after the India pilot.

## Ads and A/B tests (one variable at a time)

**Control ad (all ad sets):** a 1080x1350 static image of the dashboard progress chart (sample data, labelled so), with copy built around "a short daily practice set, a plan, and an explanation for every question" (each only if live for that ad set's exam). CTA button "Sign up" (allowed only once sign-up is live). Wherever "Free to start" appears, the landing page carries the free-tier terms (precondition 9). The copy below assumes those terms exist; otherwise drop "Free to start".

Example copy, parents (A):
- Primary text: "A short daily practice set for JEE or NEET, with an explanation for every question. Free to start: see what's included."
- Add "and a weekly progress report for you" **only once parent reports are live** (precondition 8).
- Headline: "Daily practice you can see"
- Description: "Score estimates are estimates, not official scores."

Example copy, UPSC (B):
- Primary text: "One focused CSAT practice set a day, in the Prelims Paper II pattern, with explanations. Free to start: see what's included. Independent; not affiliated with UPSC."
- Headline: "Daily CSAT practice for UPSC Prelims"
- Change "CSAT" to "CSAT and GS" **only once the GS bank is live** (precondition 8).

Example copy, MPSC (C) (English; a Marathi version needs native review):
- Primary text: "One focused CSAT practice set a day, in the MPSC Prelims Paper II pattern, with explanations. Free to start: see what's included. Independent; not affiliated with MPSC."
- Headline: "Daily CSAT practice for MPSC Prelims"

Example copy, GRE (D), with no exam name in the headline:
- Headline: "Verbal and Quant practice, daily"
- Primary text: "Short adaptive GRE® practice sets with an explanation for every question. Free to start: see what's included. GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS."

Tests, run one after another within an ad set (each with a 50/50 split and the same budget, until at least 50 conversions per variant or 7 days):

| # | Variable | Variant A | Variant B | Hypothesis and expected effect | Evidence |
|---|---|---|---|---|---|
| 1 | Creative concept | Progress chart (outcome visible) | One practice question with the explanation (the product in action) | Showing a real question earns more saves and clicks from aspirants; the chart works better for parents. Expected: ±20% in cost per sign-up between variants | Organic month: compare saves and link clicks of question posts against product posts |
| 2 | Language (A, B) | English | Hindi (same creative) | Hindi lowers cost per sign-up with parents outside metros by 15–30% | Facebook post insights on the bilingual parent posts in the organic month |
| 3 | Format | Static 1080x1350 | 15-second Reel 1080x1920 | Reels cut CPM on Instagram for 21–30-year-olds; static converts better with parents on Facebook | Reel reach compared with feed posts in the organic month |
| 4 | Landing | Exam page (`/upsc`) | Straight into a free practice set, with sign-up at the end | Practice first raises activation but may lower sign-up rate; judge on **cost per activated sign-up** | Site funnel from the organic month's UTM traffic |

## Stop and scale rules

- **Pause an ad** if: spend reaches ₹1,500 with 0 sign-ups; or the cost per sign-up is above ₹60 for 3 days in a row once it has 300 or more link clicks; or CTR (link) is below 0.5% after 5,000 impressions; or frequency is above 3.0 in 7 days.
- **Pause an ad set** if two ads in it hit the pause rules, or if the cost per paying family (phase 2) is above ₹650 for 7 days. Above-cap for more than a week is flagged to the owner the same day.
- **Scale** (owner approval each time): an ad set that holds the cost per sign-up under ₹40 for 7 days with 50 or more sign-ups can step up by 20% at most every 3 days, within the approved total.
- **Brand-safety stop:** pause everything at once if an ad draws comments suggesting that teens are being reached in numbers, or if Meta flags a policy issue. Report to the owner.

## Measurement (DPDP-aware)

- **UTMs** on every ad: `utm_source=facebook|instagram&utm_medium=paid&utm_campaign=in-<adset>-<yyyymm>&utm_content=<ad-id>`.
- **First-party measurement only** on the site: sessions from server logs (counted by UTM; `fbclid` not kept beyond counting), and sign-ups and activation from our own database. No third-party analytics or trackers, and no new analytics tool without a compliance review.
- **No browser Meta Pixel, anywhere on examstdy.com.** No Pixel on landing pages, parent pages, adult pages or in-app pages.
- **Conversions API, server-side only (proposal for owner and lawyer):** send `CompleteRegistration` (and later `StartTrial`/`Purchase`) **only for accounts that passed the age gate as 18+** (adults and parents), with consent captured at sign-up and disclosed in `privacy.html` (precondition 7). Never send events for under-18 accounts. Never send `PracticeSetCompleted` or any learning-behaviour event. Whether a self-declared 18+ is enough is lawyer question 1 in the compliance report.
- **Custom-audience uploads** (hashed adult emails, for exclusion only) need the same consent and the same `privacy.html` disclosure, with an opt-out.
- **Weekly report** in `marketing/campaigns/results/<yyyy>-W<week>.md`: spend, reach, CTR, CPC, cost per sign-up, cost per activated sign-up, (phase 2) trials, paying families and trial-to-paid, by ad; what worked; recommended pauses, scales and new tests.
- **Attribution:** Meta's 7-day click, 1-day view, cross-checked against first-party sign-ups by UTM. When they disagree, first-party wins for decisions.

## Decisions the owner will be asked for (later, one at a time)

1. Create the ad account in the ExamStdy Business Portfolio and add a payment method (no spend).
2. Approve the measurement approach above (no browser Pixel anywhere; Conversions API server-side for 18+ accounts only; `PracticeSetCompleted` first-party only; `privacy.html` disclosure first), after a lawyer's read.
3. Approve **Option 1, Pilot: ₹1,500/day for 14 days, lifetime cap ₹21,000**, with ad sets A, B and D, the control ads, and test 1, starting on a named date after sign-up is live. If parent reports and the JEE and NEET packs aren't live by then (precondition 8), run B and D only, at ₹750/day each, within the same ₹21,000 cap.
4. Each later step (Option 2 or 3, any new ad set, especially E) is a separate yes.
