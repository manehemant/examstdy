# ExamStdy: first paid Meta campaign (adults-first launch), DRAFT

> **DRAFT ONLY. NOT TO LAUNCH.** No ad account, dataset, Pixel, Conversions API, audience, creative, budget or campaign has been or will be created by an agent. Each Meta action in this file happens only after the owner says yes to that exact action.

- Date: 2026-11-17, revised the same day after compliance review. Prepared by satprep-campaign-manager.
- Supersedes: `marketing/examstdy/paid-plan-draft.md` (2026-11-15). The parent ad set, the GRE ad set and the "free to start" control are dropped (no parent accounts, GRE on hold, no paid plans).
- **Compliance verdict: PASS WITH CHANGES** (`reports/compliance/2026-11-17-launch-campaign.md`). Must-fix items C1 to C10 are applied below. **M1 (Conversions API) is BLOCKED.** The verdict covers the plan and the copy text only. Final artwork needs its own re-check (G12).
- Rules carried over: DPDP s.9 frame from the 2026-11-15 draft; no SAT®, PSAT or GRE® in any ad, ad name, UTM or creative, ever (compliance S1, `reports/compliance/2026-11-15-social-profiles.md`); the `brand-voice.md` wording table.

## 0. What is true today (verified by compliance 2026-11-17)

| Item | Status | Source |
|---|---|---|
| Deployed commit | `b935469` on `origin/production` (the branch Render deploys, `render.yaml:87`). Master no longer deploys | compliance §1 |
| Live `config.js` | PRODUCTION: Supabase `oegcdncigoicbfofmocl`, **`DEMO_MODE: false`**, **`minorAccounts: false`**, **`plans: false`**, `RAZORPAY_KEY_ID` empty. Byte-identical to `b935469:config.js` | curl + diff |
| Privacy page | **The final launch version is live** (l3-launch-fix is an ancestor of `b935469`; live file byte-identical). "Last updated" is filled by JS from `PRIVACY_UPDATED = "2026-11-17"`. No placeholders. It says "No ads, no third-party trackers or analytics", "we don't build advertising profiles" and "New kinds of data are never collected from your device until this notice covers them". It doesn't list Meta or acquisition source | live privacy.html |
| Trackers on landing pages | **None.** The CSP allows only self, desmos.com, accounts.google.com/gsi and the prod Supabase. No Referrer-Policy header is set, so the browser default keeps UTMs from reaching third parties | response headers |
| L4 live E2E | **No report on file** in `reports/testing/`. G1 is still open | ls |
| Exam paths | `/jee-main/`, `/jee-adv/`, `/neet/`, `/upsc-pre/` and `/mpsc-pre/` return 200. The short aliases 301 to them and keep the query string. `/gre/` returns 404 | curl |
| Coverage | All packs are `beta`, "Early practice". JEE Main 7 of 65 chapters, JEE Advanced 6 of 74, NEET 7 of 75, UPSC 7 of 17, MPSC 7 of 22 | `packs/registry.js` |
| Bank sizes | **UPSC 99 and MPSC 99 (the same items), JEE Main 172, NEET 140.** A set is 10 questions. Every item has a hint and an explanation (368 of 368) | `packs/*/manifest.json`, content-dist |
| UPSC/MPSC history | **Modern Indian history only** (1857 to independence and partition). No ancient or medieval items. Polity: 4 topics | `packs/upsc-pre/manifest.json` |
| Coverage notes | UPSC and MPSC have `practice.coverageNote` (both still say "Indian history"; the developer should change it to "modern Indian history"). **JEE Main and NEET have none**: there's a chapter count only | `b935469:packs/*/pack.json` |
| Social profiles | Pre-launch stage ("coming soon", no links) | `reports/compliance/2026-11-17-social-profiles-recheck.md` |

**What this means:**
- Copy must size the offer: about 90 questions for UPSC and MPSC, about 10 days of sets.
- The December test is **UPSC and MPSC only** by default (section 3).
- The live privacy notice rules out a Pixel for good, and the Conversions API until it is rewritten and a lawyer has read it.

## 1. Gates before any Meta object is created or any spend starts

| # | Gate | Who | Status |
|---|---|---|---|
| G1 | **Real sign-up verified live:** an **L4 live E2E report filed under `reports/testing/`** (sign-up, Resend confirmation, sign-in, sync, export, delete, a 17-year-old blocked in the UI and the API, test accounts deleted afterwards) | coordinator, tester | **Open** (no report) |
| G2 | **Privacy notice:** the launch version is live (**done**). Still to do: the M0 row and the edited short-version line (section 2), deployed **before** the M0 code, with `CONSENT_NOTICE_VERSION` bumped | developer, compliance | **Open** |
| G3 | **Landing pages,** checked by the tester on a cold visit to each URL in use: "Early practice" with the chapter count; a named-topics coverage note (UPSC/MPSC with "modern Indian history"; JEE/NEET need a new `coverageNote` or they stay out); "Accounts are for students aged 18 and over"; the non-affiliation footer; "No card needed" if any ad says free. **Feature check (S2):** a study plan and a progress chart confirmed in a new 18+ account on each path (the copy says they come with a free account; 2026-11-18 live test: guests do not get them). A feature that is missing comes out of that ad | tester, developer | **Open** |
| G4 | **Social profiles in the "Now" stage** (`setup-checklist.md` link gate). The DM/comment rule for minors (S2) and comment moderation switched on | owner | **Open** |
| G5 | **Ad account** in the "ExamStdy" portfolio: INR, Asia/Kolkata time zone (neither can be changed later), a payment method, 2FA for every admin, a second admin, `examstdy.com` domain verified. No Pixel | owner | **Done except payment method** (2026-11-18: ad account INR + Asia/Kolkata, domain verified; owner declined 2FA and a second admin) |
| G6 | **Measurement: M0 only.** No under-18 counter. The server whitelists UTM values. M0 is built, tested and compliance-checked. M1 is out of scope and **BLOCKED** | owner, developer, compliance | **Open** |
| G7 | **Creatives** use the section 5 copy, footers and end cards; every question shown is an item audited by satprep-content-reviewer (ID recorded). Hindi and Marathi variants carry translated age and disclaimer lines and are natively reviewed, or V4 stays off | designer/owner, content reviewer | **Open** |
| G8 | **Compliance verdict on the plan and copy:** PASS WITH CHANGES, applied in this revision | compliance | **Done** (pending recheck of this revision) |
| G9 | **Owner yes per step** (section 7) | owner | **Open** |
| G10 | Standing rules: no SAT®/PSAT/GRE® in any ad; the pinned post is never boosted; no ad links to `/gre/` or `/sat/` | everyone | In force |
| G11 | **Age and audience proof:** C and D minimum age **19** (18 not approved). A **screenshot of every ad set's audience panel**, taken at setup and filed with the first weekly report: Advantage+ audience off, age min/max as set, no detailed-targeting expansion (C, D), location India or Maharashtra. If Advantage+ can't be turned off for the Traffic objective, **stop and return to compliance** | owner | **Open** |
| G12 | **Compliance re-check of the final artwork** (images, Reel cuts, every language) before publishing | compliance | **Open** |
| G13 | **Standing "free" rule:** if `FEATURES.plans` or `paywall` turns on, every ad that says "free" is paused until the landing page shows the free-tier limits and the copy is re-reviewed | everyone | In force once ads exist |

## 2. Objective, optimisation event and DPDP-safe measurement

### Principles
- **No browser Meta Pixel anywhere on examstdy.com**, ever. Any page can be opened by a teen, and guest mode is built for under-18s.
- **No remarketing, engagement audiences or lookalikes** in this campaign.
- No learning-behaviour data (sets, scores, time) is ever sent to Meta.
- **`fbclid`** is never read or stored by our code. Render's standard access logs record request URLs, including `fbclid` and UTMs, with the IP address (disclosed in `privacy.html`). The page removes `fbclid` from the address bar on load (optional; it doesn't change the logs). Render's log retention is an open question (section 8).
- **Meta's in-app browser** opens ad clicks and may inject its own scripts, which our CSP can't block. This isn't a tracker we add, but it is one more reason the audiences stay adult-only and nothing Meta-side is added to the page.

### M0: launch measurement (first-party only; nothing sent to Meta)

| Piece | What happens | Where |
|---|---|---|
| Meta objective | **Traffic**, performance goal **Maximise link clicks** ("Landing page views" needs a Pixel) | Ads Manager |
| UTMs | On every ad (section 5) | Ad URL |
| Capture | **Preferred: no storage.** `choose()` already carries `location.search` across exam paths (`core/workspace.js`), so the sign-up call reads `utm_campaign`/`utm_content` from the current URL. If sessionStorage is used instead, it holds only those two values and is cleared on an under-18 birth year and on guest-mode entry | Browser |
| Sign-up event | When the server creates an account **and its own age check says 18+**, it saves `acq_campaign` and `acq_content` on that adult profile. Values are whitelisted server-side (`^[a-z0-9-]{1,40}$`). They are included in the export and deleted with the account | `account` Edge Function |
| Activation | The account's first finished practice set, reported per `acq_content` | first-party DB query |
| Teen-reach check | **No under-18 counter** (C8: it would tie a minor's IP to an ad). Instead: Meta's own age breakdown (reach should show 18–24 and up only), comment monitoring, and the stop rule in section 4 | Ads Manager, owner |
| Order | **Privacy row deployed first, then the code**, with `CONSENT_NOTICE_VERSION` bumped (the notice promises no new device data until it covers it) | G2 |

**Privacy notice row for M0** (the developer adds it to "What we collect"):
- What: "If you came to ExamStdy from one of our ads or links: the campaign and ad name in that link (for example in-launch-upsc-2612 and a-v1). Kept in your browser for this visit only (`<key name>`), and saved on your account only if you create an account (adults only). Never for anyone under 18 or without an account."
- Why: "To learn which of our ads bring people who sign up, so we spend less on ads that don't. It isn't shared with Meta or anyone else, isn't used to show you ads and is deleted with your account; it's included when you download your data."
- Short-version line, edited: "No ads in the app, no third-party trackers or analytics, and we never sell your data. We advertise on Facebook and Instagram, but we don't send Meta anything about you."

Cost of M0: Meta optimises for clickers, not sign-ups, so cost per sign-up will run higher. That is acceptable for a small test (₹4,200 starter, section 4.0), and nothing about any user reaches Meta.

### M1: Conversions API, BLOCKED (not part of this plan or its approval)

M1 means a server-side `CompleteRegistration` event for opted-in, email-confirmed, server-age-checked 18+ adults, sending only the hashed email and the event time. It is **blocked** until:
- `privacy.html` is rewritten (Meta becomes a recipient);
- a lawyer has read it, including the guest-mode / "directed at children" question (section 8);
- compliance and the tester have signed off.

It is worth raising again only if M0 shows ad sets with 50 or more sign-ups a week.

### Attribution
Decisions use first-party sign-ups by `utm_content`. Meta's numbers are for CTR, CPC and age breakdown only.

## 3. Campaign structure

**One campaign:** `IN-launch-adults-2612`, objective Traffic (M0). Ad-set budgets (not Advantage campaign budget), with a **lifetime spend cap** on the campaign at the approved total.

**December test default: ad sets A and B only.** C and D are later ad sets. They join only after their landing pages carry a named-topics `coverageNote` (G3) and with a separate owner yes. This stays an open question for the owner (section 8), but A + B is the default.

| Ad set | Phase | Who | Age (hard) | Location | Targeting | Creative language | Landing |
|---|---|---|---|---|---|---|---|
| **A. UPSC aspirants** | Test + scale | Adults preparing for Civil Services Prelims | **21–35**, Advantage+ audience off | India | Adult interests allowed (civil services preparation, public administration, current affairs); check each exists at setup | English; Hindi V4 after review | `/upsc-pre/` |
| **B. MPSC aspirants** | Test + scale | Adults preparing for MPSC Prelims | **19–38**, Advantage+ off | Maharashtra | As A, plus MPSC or state-services interests if offered | English; Marathi V4 after review | `/mpsc-pre/` |
| **C. JEE Main repeaters** | Later (after the JEE coverage note) | Adults taking JEE Main again | **19–21** (18 not approved) | India | **Age and location only.** No interests, lookalikes or expansion | English; Hindi V4 after review | `/jee-main/` |
| **D. NEET repeaters** | Later (after the NEET coverage note) | Adults taking NEET-UG again | **19–22** (18 not approved) | India | **Age and location only** | English; Hindi V4 after review | `/neet/` |

- **Age is a hard control:** with Advantage+ audience off, Meta respects both minimum and maximum age. With it on, only the minimum (up to 25) is hard. Proof is a screenshot per ad set (G11).
- **Ages are targeting choices, not eligibility rules.** UPSC's minimum (21) and MPSC's (19) aren't in `packs/*/facts.md`. Re-verify them against the 2027 notices.
- **JEE Advanced:** no ad set (6 of 74 chapters; 2027 brochure pending).
- **Language:** no Meta language targeting. Hindi and Marathi are creative variants for the same audience. Exam names stay in Latin script.
- **Placements (manual):** Facebook Feed, Facebook Reels, Facebook Stories, Instagram Feed, Instagram Stories, Instagram Reels. **Excluded:** Audience Network, Messenger, in-stream video, Threads, search, Instagram Explore.
- **Exclusions:** none (customer-list uploads aren't disclosed in the privacy notice).

### Schedule against the exam calendars

| Date (from facts.md) | Source key | Re-verify? | What the campaign does |
|---|---|---|---|
| UPSC CSE 2027: notification 13 Jan 2027, last date 2 Feb 2027, Prelims Sun 23 May 2027 | `upsc-calendar-2027` | **Yes**, when the notice is out | A's main push 4 Jan–7 Feb 2027 |
| MPSC 2027 prelims: no advertisement yet. The 2026 cycle had Advt 132/2025 dated 24 Dec 2025 and the exam on 31 May 2026 | `mpsc-advt-132-2025`, `mpsc-qp-2026-p1` | **Yes**: check mpsc.gov.in | B scales only once the 2027 advertisement is out |
| JEE Main 2027 Session 1: exams 20, 21, 22, 23, 24 and 28 Jan 2027 | `jm27-ib`, `jm27-notice` | No | If C is running: off 19–28 Jan |
| JEE Main Session 2: applications 5 Jan–3 Feb 2027, exams 2–7 Apr 2027 | `jm27-ib` | **Yes** (separate notice to follow) | If C is running: off 1–7 Apr |
| JEE Advanced 2027: Sun 23 May 2027, IIT Delhi | `ja27-home` | **Yes** (brochure pending) | None |
| NEET-UG 2027: no 2027 bulletin. The 2026 bulletin opened applications 8 Feb 2026; the exam was 3 May 2026 | `neet26-ib` | **Yes** | D waits for its coverage note and the 2027 bulletin |

- **Test phase:** 14 days, **7–20 Dec 2026** if every gate clears by 4 Dec; otherwise the first Monday after they clear.
- **Scale 1:** 4 Jan–7 Feb 2027.
- No ads on the day of an exam we cover. No "last chance" or deadline urgency.
- **DPDP timing:** s.9 appears to commence on 13 May 2027 (phased DPDP Rules, notified 13 Nov 2025; re-check the MeitY notification). The campaign complies now anyway.

## 4. Budget (INR, before GST)

Meta bills Indian accounts **18% GST on top** of spend (check the first invoice).

### 4.0 Starter test (owner's choice, 2026-11-18): supersedes "Test (default)" below

The owner chose to start small: **₹300/day, split 50/50 between Facebook and Instagram**, then decide from the results. Everything else in this plan (gates, ages, copy, disclaimers, measurement, teen signal, "free" rule) is unchanged.

| Item | Starter test |
|---|---|
| Campaign | `IN-starter-upsc-2612`, objective Traffic (M0), lifetime cap **₹4,200** (≈ ₹4,956 with GST) |
| Audience | **Ad set A only (UPSC, 21–35, India, Advantage+ audience off).** At ₹300/day, splitting across UPSC and MPSC as well as two platforms would leave ₹75 per cell: too little for Meta to learn or for us to read. MPSC (B) is the next test |
| Split | **Meta A/B test (Experiments), variable = placement**, so the two arms reach separate people: **A-FB** ₹150/day on Facebook Feed, Reels and Stories; **A-IG** ₹150/day on Instagram Feed, Stories and Reels. Same audience, same ads, same landing page |
| Ads | V1 (question card) in both arms, with the 1080x1920 version for Stories and Reels. V2 and V3 wait: one variable per test, and here it is the platform |
| Dates | 14 days from the first Monday after the gates clear (7–20 Dec 2026 if clear by 4 Dec) |
| Tracking | `utm_source={{site_source_name}}` already separates fb and ig in our own sign-up counts |

**What ₹4,200 buys (estimate):** about ₹2,100 per platform. At ₹6 CPC and 12% sign-up, that's about 350 clicks and 40 sign-ups per platform. That's enough for a directional read, not a precise one.

**Rules scaled to ₹150/day per arm** (they replace the ad-level thresholds in "Kill and scale rules" for this test):
- Pause an arm if it spends ₹500 with 0 sign-ups, or if its CPC is above ₹12 after 100 clicks.
- Flag an arm if its cost per sign-up is above ₹60 after ₹700 spend. Pause it if that is still true after ₹1,000.
- The teen-signal, "free" (G13) and stop-everything rules apply unchanged.

**Check-ins:** day 3 (delivery and policy only, no decisions), day 7 (first read of CPC and sign-ups per platform), day 14 (decision).

**Day-14 decision, per platform (on cost per sign-up, first-party, then cost per activated sign-up):**

| Result | Recommendation to the owner |
|---|---|
| One platform ≤ ₹40 and the other > ₹60 | Move the budget to the winner and keep ₹300/day; next test is creative (T1) on that platform |
| Both ≤ ₹60 | Keep both; propose MPSC (B) at the same ₹300/day, or a step to ₹600/day, as separate yeses |
| Gap under 20% | Treat as a tie: run Advantage+ placements (one ad set, both platforms) and let Meta allocate |
| Both > ₹60 | Stop. Fix the landing page or the creative before spending more |

| Phase | Dates | A UPSC | B MPSC | C JEE | D NEET | Daily total | Days | **Lifetime cap** |
|---|---|---|---|---|---|---|---|---|
| **Test (default)** | 7–20 Dec 2026 | ₹750 | ₹750 | not running | not running | ₹1,500 | 14 | **₹21,000** (≈ ₹24,780 with GST) |
| Test (if the owner chooses all four, after the JEE/NEET coverage notes) | same | ₹600 | ₹400 | ₹250 | ₹250 | ₹1,500 | 14 | ₹21,000 |
| **Scale 1** (separate yes) | 4 Jan–7 Feb 2027 | ₹1,500 | ₹900 | ₹550 if approved | ₹550 if approved | ₹3,500 max | 35 | **₹1,22,500** (≈ ₹1,44,550 with GST) |

Only ad sets that passed the test get Scale 1 money. If only A and B run in Scale 1, the cap is ₹2,400/day × 35 = ₹84,000. Moving money between ad sets is a new owner decision.

### Caps and the numbers behind them

| Metric | Target | **Hard cap** | Basis |
|---|---|---|---|
| CPC (link) | ₹6 | ₹12 | Assumption; replaced with week-1 data |
| Click-to-sign-up rate | 12% | n/a | Assumption |
| **Cost per sign-up** (18+ account, first-party) | **₹40** | **₹60** | ₹6 ÷ 12% ≈ ₹50. Under the 2026-11-15 model (about 10% of sign-ups pay later; India Family Plus near USD 19–25 a year), the paying-family cap is ₹560–750, so 10 × ₹60 = ₹600 fits |
| Cost per activated sign-up (first set completed within 24 h) | ₹70 | ₹100 | About 60% of sign-ups finish a set (assumption) |

Caps are re-set after 100 sign-ups or at the end of the test, whichever is later.

### Kill and scale rules
- **Pause an ad** (recommended to the owner the same day) if any of these is true:
  - it has spent ₹1,000 with 0 sign-ups;
  - its link CTR is below 0.6% after 4,000 impressions;
  - its CPC is above ₹12 after 150 clicks;
  - its cost per sign-up is above ₹60 for 3 days running, after at least ₹1,200 spend;
  - its frequency is above 3.0 over 7 days.
- **Pause an ad set** if 2 of its ads hit the pause rules, or its cost per sign-up is above ₹60 over 7 days (flagged the same day; never left above cap for more than a week).
- **Teen signal:** pause an ad set if Meta's age breakdown shows any reach under 18, or if there are **3 or more comments in 7 days** from people who say they are under 18 (for example "class 12", "I'm 17"). Hide any minor's comment that contains personal data. Never DM a minor.
- **Scale an ad set** if its cost per sign-up stays at or below ₹40 for 7 days with at least 30 sign-ups. Steps are +20% at most, no more often than every 3 days, inside the approved cap, with an owner yes each time.
- **"Free" rule (G13):** if `plans` or `paywall` turns on, pause every "free" ad at once.
- **Stop everything** and report to the owner if Meta flags a policy problem, a landing page breaks, sign-up fails, or production goes back to `DEMO_MODE: true`. Ads must never land on demo data.

## 5. Creatives

### Shared rules for every ad
- Exam names are used only as descriptions. Never "official", "real questions", "PYQ", "past papers" or "previous year". No rank, selection or score promises, and no fear or urgency.
- **Age line:** "For students 18 and over" in the primary text (within the first 125 characters where possible), on every image footer strip and on every Reel end card, **and** in the Description.
- **Disclaimer:** the per-exam line below goes at the end of the primary text, on every image footer strip (V1 and V2) and on the Reel end card, where it stays on screen for **at least 4 s**.
- **Question counts:** rounded down. Re-read `manifest.json` `total` on the day the ads are built.
- **"Free":** `[Free account, no card needed.]` is used only while `plans` and `paywall` are off and G3 is met. Never in headlines. No prices.
- **Visuals:** palette and fonts from `visual-assets-brief.md`.
  - Colours: ink #1e1b3a; tint #f5f3ff; accent text #7c3aed. The gradient #8b5cf6→#ec4899 goes on bars and corners only.
  - Exam fills: UPSC #f97316 (ink text), MPSC #ec4899 (white bold), JEE #6366f1 (white), NEET #10b981 (ink). Correct answer: #047857 on #ecfdf5.
  - Fonts: Inter 800/600/400; Noto Sans Devanagari 700/400. Text at least 40 px on 1080-wide images, except the footer strip, which must still be legible.
  - Reel safe zones: nothing in the top 250 px, the bottom 340 px or the right 120 px.
- No people (hands-only recordings are fine). No exam-body logos, emblems or buildings. **Charts carry "Sample data", and any score axis is labelled "Estimated".** No values that read like a real result.
- Every question shown is a `reviewed` item audited by satprep-content-reviewer, with its ID in the weekly report.
- **Sizes:** feed 1080x1350. Stories and Reels get their own 1080x1920 version through placement asset customisation. Royalty-free audio only.

### Variants (one variable from the control each)

| Variant | Changes from V1 | Same as V1 |
|---|---|---|
| **V1 control** | Static question card 1080x1350, English, CTA "Sign up" | n/a |
| V2 | Visual: progress chart + today's plan ("Sample data", "Estimated" axis) | Copy, CTA, format, language |
| V3 | Format: 15 s Reel 1080x1920 (screen recording) | Copy, CTA, language, the same question |
| V4 | Language: Hindi (A, C, D) or Marathi (B), with translated age and disclaimer lines followed by the English disclaimer | Visual, CTA, format; **off until native review** |

### Landing URLs
`{{site_source_name}}` is filled in by Meta (`fb` or `ig`, reported as facebook or instagram). Ad names match `utm_content`.

| Ad set | URL |
|---|---|
| A | `https://examstdy.com/upsc-pre/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-launch-upsc-2612&utm_content=a-v1` (v2/v3/v4) |
| B | `https://examstdy.com/mpsc-pre/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-launch-mpsc-2612&utm_content=b-v1` |
| C (later) | `https://examstdy.com/jee-main/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-launch-jee-2612&utm_content=c-v1` |
| D (later) | `https://examstdy.com/neet/?utm_source={{site_source_name}}&utm_medium=paid&utm_campaign=in-launch-neet-2612&utm_content=d-v1` |

### A. UPSC aspirants

| Field | Copy (V1 to V3) |
|---|---|
| Primary text | For students 18 and over: one short practice set a day for UPSC Prelims, with a hint and an explanation for every question. With an account you also get a study plan and a progress chart. Early practice: about 90 questions so far, on modern Indian history, polity and CSAT. Geography, economy, environment, science and current affairs aren't covered yet. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by UPSC. |
| Headline | Daily practice for UPSC Prelims |
| Description | For students 18 and over |
| CTA button | Sign up |
| Image footer / end card | examstdy.com · For students 18+ · Independent practice, not affiliated with UPSC |

- **V1 (question card):** tint background, 12 px gradient bar, logo mark top left. Orange pill "UPSC Prelims · CSAT practice". One audited CSAT item (short enough for 44 px), options as large pills, the correct one in green, and a one-line "Explanation" strip. Footer strip as above.
- **V2 (chart):** ink background. A white card with the app's progress chart, "Sample data", the score axis labelled "Estimated", and a "Today's plan: 1 practice set" row. Image line: "Small daily practice adds up." Footer strip as above.
- **V3 (Reel, 15 s):** a screen recording of `/upsc-pre/`. 0–3 s: the question, captioned "One set a day". 3–7 s: Hint, then an answer. 7–11 s: the explanation. **11–15 s: the end card** (logo, footer line, at least 4 s).
- **V4 (Hindi):** a reviewed Hindi translation of the whole primary text, including the age line and the disclaimer, then the English disclaimer sentence. Image: the Hindi footer plus "For students 18+".
- Alternate copy (later copy test, not live): "Preparing for UPSC Prelims alongside work or college? One focused set a day, explained. Early practice: modern Indian history, polity and CSAT so far. For students 18 and over."

### B. MPSC aspirants

| Field | Copy (V1 to V3) |
|---|---|
| Primary text | For students 18 and over: one short practice set a day for MPSC Prelims, with a hint and an explanation for every question. With an account you also get a study plan and a progress chart. Early practice: about 90 multiple-choice questions so far, shared with our UPSC Prelims practice, on modern Indian history, polity and CSAT. Maharashtra topics, current affairs and Marathi and English comprehension aren't covered yet. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by MPSC. |
| Headline | Daily practice for MPSC Prelims |
| Description | For students 18 and over |
| CTA button | Sign up |
| Image footer / end card | examstdy.com · For students 18+ · Independent practice, not affiliated with MPSC |

- **V1:** as A's V1, with a pink pill (white bold) "MPSC Prelims · CSAT practice". Use a CSAT item **not** from Decision Making (its marking is still being corrected).
- **V2:** as A's V2, with the pink accent.
- **V3:** as A's V3, recorded on `/mpsc-pre/`.
- **V4 (Marathi):** the primary text in Marathi, plus a reviewed Marathi version of "For students 18 and over" and the full Marathi notice from `packs/mpsc-pre/facts.md` line 3, then the English disclaimer. Needs native review. Don't present "राज्यसेवा" as an official name.

### C. JEE Main repeaters (later ad set)

| Field | Copy (V1 to V3) |
|---|---|
| Primary text | Preparing for JEE Main again? For students 18 and over: one short practice set a day in the exam's pattern, with a hint and an explanation for every question. With an account you also get a study plan and a progress chart. Early practice: about 170 questions so far, from 7 of 65 Physics, Chemistry and Mathematics chapters. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by NTA or the Ministry of Education. |
| Headline | Daily practice for JEE Main |
| Description | For students 18 and over |
| CTA button | Sign up |
| Image footer / end card | examstdy.com · For students 18+ · Independent practice, not affiliated with NTA |

- **V1:** indigo pill "JEE Main · Physics practice" with one short audited single-correct item. **V2:** the chart concept ("Sample data", "Estimated"), with the image line "One set today. Then the next." **V3:** a Reel on `/jee-main/` showing the numeric input and the explanation. **V4:** Hindi, per the rule above.
- Don't use "dropper" in the copy, and nothing like "don't waste another year". If Meta rejects "again?" as a personal attribute, the fallback is "For JEE Main repeaters: ...".

### D. NEET-UG repeaters (later ad set)

| Field | Copy (V1 to V3) |
|---|---|
| Primary text | Preparing for NEET-UG again? For students 18 and over: one short practice set a day in the exam's pattern, with a hint and an explanation for every question. With an account you also get a study plan and a progress chart. Early practice: about 140 questions so far, from 7 of 75 Physics, Chemistry and Biology chapters. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by NTA or NMC. |
| Headline | Daily practice for NEET-UG |
| Description | For students 18 and over |
| CTA button | Sign up |
| Image footer / end card | examstdy.com · For students 18+ · Independent practice, not affiliated with NTA or NMC |

- **V1:** green pill "NEET-UG · Biology practice" with one audited Biology item. **V2:** the chart ("Sample data", "Estimated"). **V3:** a Reel on `/neet/`. **V4:** Hindi, per the rule above.

### Not allowed in any variant
- "Mock test" or "full test", until mocks are confirmed in production for that exam.
- "Adaptive", unless auto-level practice is confirmed for that pack.
- Rank, AIR, "selection", "crack", usage numbers or testimonials.
- Ancient or medieval history, or any topic not in the manifest.

## 6. A/B tests, weekly report and rollback

### Tests (run in order, one variable each)

| # | When | Variable | Setup | Decide on | Hypothesis (expected effect) | Evidence today |
|---|---|---|---|---|---|---|
| T1 | Test phase, ad set A | Visual: V1 vs V2 | **Meta A/B test (Experiments)**: two copies of A at ₹375/day each, 50/50. B runs V1+V2 together; its result is directional only | Cost per sign-up (first-party); CTR early | The question card shows the product: 15–25% lower cost per sign-up | None yet (no organic posts); a hypothesis |
| T2 | Scale week 1 | Format: T1 winner vs V3 Reel | Same split | Cost per sign-up | Reels lower CPM for 21–30s on Instagram; CPC about −20% | Industry pattern only |
| T3 | Scale week 2+ (after native review) | Language: English vs V4 | Same split | Cost per sign-up, first-set completion | Hindi or Marathi lowers cost per sign-up outside metros by 15–30% | Large Hindi- and Marathi-medium candidate bases (MPSC prints both languages, `packs/mpsc-pre/facts.md`); unmeasured |
| T4 | Later | CTA: "Sign up" vs "Learn more" | Same split | Cost per **activated** sign-up | "Learn more" gets more clicks but fewer committed sign-ups | None |

A test ends at 7 days or 50 sign-ups per arm, whichever is later, with at most 14 days. A winner needs a gap of at least 20% in cost per sign-up; otherwise the control stays.

### Weekly report template (`marketing/campaigns/results/<yyyy>-W<week>.md`)

| Ad set | Ad (`utm_content`) | Item ID | Spend ₹ | Reach | Reach by age (Meta) | Impr. | Freq. | Link clicks | CTR % | CPC ₹ | Sign-ups (18+, first-party) | ₹ / sign-up | First set done | % activated | ₹ / activated | Action |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| A | a-v1 | csat:… | | | 18–24 / 25–34 / 35+ | | | | | | | | | | | keep / pause / scale |

Each report also has: totals against the lifetime cap; cap breaches with the days above cap; teen-signal comment count; the audience-panel screenshots (first report); what worked; recommended actions, each exact (what, where, how much, how long); and the next test.

### Pause and rollback
- **Pause, not delete.** The owner does it in Ads Manager after a recommendation.
- **Site rollback:** the campaign is paused **before or at the same time as** any `DEMO_MODE` change, or any break in sign-up, the confirmation email or the privacy page. It resumes only after G1 to G3 are re-checked.
- **Copy rollback:** if compliance or Meta flags an ad, pause it at once. A reviewed earlier version comes back only with a new verdict.

## 7. Owner decisions (one at a time, in order)

1. **Create the ad account** in the ExamStdy portfolio (INR, Asia/Kolkata, payment method, 2FA, second admin, domain verification). No spend.
2. **Approve M0 measurement:** the developer deploys the privacy row first (with a notice version bump), then the acquisition-source code. M1 stays blocked.
3. **Approve the starter test (section 4.0, owner's choice 2026-11-18):** ad set A (UPSC) as a Facebook-vs-Instagram A/B test at ₹150/day each, ₹300/day, 14 days, lifetime cap ₹4,200 plus GST, V1 only. *Previous default, now superseded:* approve the test phase: campaign `IN-launch-adults-2612`, **ad sets A and B at ₹750/day each**, 7–20 Dec 2026 (or the first Monday after the gates clear), **lifetime cap ₹21,000 plus GST**, ads V1–V3 (V4 only after native review), T1 on ad set A.
4. **Scale 1** (up to ₹3,500/day, 4 Jan–7 Feb 2027, cap ₹1,22,500 plus GST; ₹84,000 if A and B only), only for ad sets that passed. A separate yes.
5. **C and D** (JEE, NEET): each is a separate yes, after its coverage note is live.

## 8. Open questions

**For the owner**
1. The December test: A and B only (default, recommended by compliance), or all four once the JEE and NEET coverage notes are live?
2. Is "Free account, no card needed" OK? It's true today (`plans: false`; the home page says "Free to start. No card needed.").
3. Who does the native Hindi and Marathi review, including the age and disclaimer lines?
4. Who designs the creatives, and by when, for a 7 Dec start?
5. What is Render's access-log retention for examstdy.com, so the privacy notice can state it?

**For a lawyer**
1. **DPDP s.9(3):** is a 19–21 or 19–22 audience chosen by age only, for an exam whose typical candidate is 16 to 19, "targeted advertising directed at children" if some people reached misstate their age to Meta? Is self-declared age (Meta's, then ours) a sufficient control? (Links to open question 2 of the L1 report.)
2. **Guest mode and Meta's terms:** does guest mode, built for under-18s, make examstdy.com a service "directed at children" for Meta's Business Tools Terms or DPDP, even with no Pixel? This matters for any future M1 or customer-list use.
3. **Emblems and Names (Prevention of Improper Use) Act 1950** and the State Emblem rules: is "UPSC" or "MPSC" in a paid-ad headline acceptable when it is descriptive and comes with a disclaimer?
4. **CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024:** do they apply to a free online practice app? If so, what must a free-tier ad disclose (for example, a refund policy once plans exist)? The text needs re-fetching.
5. **Render log retention:** is the retention period acceptable for logs holding IPs and ad URLs from teen clickers, and how should the notice state it?
