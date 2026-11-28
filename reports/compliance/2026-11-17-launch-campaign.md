# Compliance review: ExamStdy first paid Meta campaign (draft, 2026-11-17)

Date: 2026-11-17. Reviewer: satprep-compliance-reviewer. I am not a lawyer. This report flags risks and does not find anything legally safe.

## Verdict: PASS WITH CHANGES

The design is sound and conservative: no Pixel, no remarketing or lookalikes, adult-only hard age targeting, first-party measurement only, no SAT®/PSAT/GRE®, and no rank or selection claims. Before anything is created in Meta, the copy changes in section 3 and the gates in section 5 are required. The optional M1 (Conversions API) is **BLOCKED** until the privacy notice is rewritten and a lawyer has read it. It is not part of this approval.

## Scope

- Draft: `marketing/examstdy/ads/2026-11-17-launch-campaign.md`, every section, line by line (it supersedes `marketing/examstdy/paid-plan-draft.md`).
- Live site, fetched 2026-11-17: `https://examstdy.com/config.js`, `/privacy.html`, `/`, `/upsc-pre/`, `/mpsc-pre/`, `/jee-main/`, `/neet/`, `/trademarks/`, `/sw.js`, the response headers on a landing URL with UTMs, and the live `brand.js`.
- Repo at the deployed commit `b935469` (`origin/production`, the branch Render deploys, per `render.yaml:87`): `packs/*/pack.json`, `packs/*/manifest.json`, `packs/registry.js`, `core/workspace.js`, `core/runner.js`, `index.html`, `render.yaml`. Item-level hint and explanation counts come from `content-dist/*/*.en.json` in the working tree.
- Context: `ops/launch-adults-first.md` and `reports/compliance/2026-11-17-l1-adults-first.md`.

## 1. Verified facts (corrections to the draft's section 0)

| Draft says | Verified | Evidence |
|---|---|---|
| Live config `DEMO_MODE: false`, production Supabase | **True.** The PRODUCTION profile has `SUPABASE_URL https://oegcdncigoicbfofmocl.supabase.co`, `DEMO_MODE: false`, `plans: false`, `minorAccounts: false`, `RAZORPAY_KEY_ID ""`. The live file is byte-identical to `b935469:config.js` | curl and diff |
| l3-launch-fix "not merged"; privacy "Last updated" blank | **Outdated.** `origin/l3-launch-fix` is an ancestor of `b935469`, and the live `privacy.html` is byte-identical to `b935469:privacy.html`. The date is filled in by JS from `brand.js` `PRIVACY_UPDATED = "2026-11-17"` (curl shows the empty span only because JS doesn't run). No `[bracketed]` placeholders remain. It **is not** in `origin/master`, but master no longer deploys, so this doesn't matter for the live site | git merge-base, cmp |
| Live privacy wording on ads | Short version: "No ads, no third-party trackers or analytics, and we never sell your data." Later: "we don't build advertising profiles". Changes section: "New kinds of data are never collected from your device until this notice covers them." Meta is not a listed recipient, and nothing about acquisition source is disclosed | live privacy.html |
| L4 live E2E done | **No report on file** (`reports/testing/` has nothing after 2026-11-16 for L4). G1 stays open | ls reports/testing |
| Coverage note on the landing pages (G3 "partly") | UPSC and MPSC have `practice.coverageNote`. **JEE Main and NEET have none.** For them the picker shows "Early practice · 7 of 65 chapters" (`core/workspace.js:177`) and `coverageText`, but there is no named-topics note on the practice screen | `b935469:packs/*/pack.json` |
| Bank sizes | Totals from the manifests: UPSC 99, MPSC 99 (the same items), JEE Main 172, NEET 140. Set length defaults to 10. Every item has a hint and an explanation (368/368) | `packs/*/manifest.json`, content-dist |
| UPSC "Indian history" | History items exist **only in modern-India topics** (1857, socio-religious reform, early nationalism, Gandhian era, revolutionary/left, constitutional developments, independence/partition). Prehistory, Vedic, Mauryan and the other ancient and medieval topics have **zero** items. Polity has items in 4 topics | `packs/upsc-pre/manifest.json` counts |
| Landing-page trackers | The CSP on the exam paths allows only self, desmos.com, accounts.google.com/gsi and the prod Supabase. No Pixel or analytics. No Referrer-Policy header is set, so the browser default (strict-origin-when-cross-origin) keeps the UTM query from reaching third parties | response headers |

## 2. Findings

### Must change before launch (blocking for the campaign; none blocks the site)

**C1. UPSC and MPSC copy overstates history coverage.** Rule: truth in advertising (FTC principles carried over in the reviewer brief; India: Consumer Protection Act 2019 s.2(28) "misleading advertisement", and the CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024, which I could not re-fetch today and which need re-checking). Where: draft lines 178 and 193 ("covers Indian history, polity and CSAT"), and the alternate copy at line 187 ("history, polity, CSAT"). Risk: an aspirant expects ancient and medieval history, which has no questions. Fix: say "modern Indian history" (copy in section 3). Separately, the developer should make the same change to the `coverageNote` in `packs/upsc-pre/pack.json` and `packs/mpsc-pre/pack.json`, so the landing page matches the ad. I have not edited them.

**C2. "One short practice set a day" with no size disclosure.** Same rules. Where: every primary text (lines 178, 193, 207, 222). Risk: at 10 questions a set, UPSC/MPSC (99 items) runs out in about 10 days and JEE/NEET in 14 to 17. A paid ad that sells a daily habit leaves out a material fact. "Early practice" helps but doesn't size it. Fix: state a rounded-down question count in the primary text (section 3). Re-read `manifest.json` `total` on the day the ads are built.

**C3. The "18 and over" line sits only in the Description field.** Rule: DPDP s.9(3) (no targeted advertising directed at children) and Meta placement behaviour. The Description isn't shown on Instagram placements, Stories or Reels, and is often cut on Facebook Feed. Where: lines 147, 180, 195, 209, 224. Risk: the plan relies on this line to turn teens away, but most placements never show it. Fix: put "For students 18 and over" in the primary text (first 125 characters if possible, section 3) **and** in the image footer strip and the Reel end card. Keep the Description as well.

**C4. The non-affiliation line is in the primary text only, and is generic.** Rule: descriptive (nominative) use of exam names with a clear non-affiliation statement (pack `trademark.notice` and the `rules` "never 'official'"). Where: the line 145 rule and every primary text. Risk: Meta truncates the primary text behind "See more" after about 125 characters, so most viewers see "UPSC Prelims" in the headline with no disclaimer. A UPSC ad that names NTA, or a NEET ad without the Ministry of Education, also doesn't match the pack notices. Fix: one disclaimer per exam that matches the pack notice (section 3), placed (a) at the end of the primary text, (b) in the image footer strip on V1 and V2 (V2 currently has none), and (c) on the V3 end card, held long enough to read (suggest at least 4 s; check ASCI's guideline on disclaimers).

**C5. Hindi V4 variants have no Hindi disclaimer or age line.** Rule: ASCI disclaimer guidelines (a disclaimer in the language of the claim; re-check at https://www.ascionline.in), and C3/C4 above. Where: lines 186, 215, 230 (only Marathi, line 201, carries both languages). Fix: every V4 adds a natively reviewed translation of both the age line and the disclaimer, followed by the English disclaimer. Exam names stay in Latin script.

**C6. MPSC "questions in the exam's pattern".** Rule: truth in advertising. Where: line 193. Risk: the MPSC items are the UPSC bank (pack coverageNote), the Decision Making marking is still being corrected (draft line 198), and MPSC sets its papers in Marathi and English. "The exam's pattern" overstates. Fix: use the section 3 copy ("multiple-choice questions like the Prelims, shared with our UPSC Prelims practice").

**C7. JEE and NEET minimum age must be 19, not 18.** Rule: DPDP s.9(3), with age as a hard control. Where: lines 82, 83, and open question 1 at line 272. Risk: these audiences sit next to 17-year-olds, and Meta's age is self-declared. 19 gives a one-year buffer. Interest targeting stays off for C and D, as drafted. Fix: set C to 19–21 and D to 19–22, and treat 18 as **not approved**. UPSC 21–35 and MPSC 19–38 with adult interests are acceptable: these exams' audiences are adults (pack `audience.minorsExpected: false`) and the targeting can't reach under-18s.

**C8. Do not build the optional under-18 refusal counter for this campaign.** Rule: DPDP s.9(3) ("tracking or behavioural monitoring of children"). Where: line 58, and the line 137 kill rule. Risk: each count is a network request made when a minor enters their birth year, tying that minor's IP (in Supabase and Render logs) to the ad that brought them. That is ad measurement on a child, even when the stored count is aggregate. Fix: drop it. Use instead Meta's own age breakdown (reach should show 18–24 and up only), comment monitoring (G4), and the "Stop everything" rule at line 139. Drop the "under-18 refusal count >5%" condition at line 137 and the matching report column at line 252, or mark them "not built".

**C9. M0 needs a privacy notice change before the code ships, not just before launch.** Rule: COPPA/DPDP-style notice-before-collection, and the notice's own promise ("New kinds of data are never collected from your device until this notice covers them"). Where: lines 55–59, and G2/G6. The notice lists browser storage keys by name (satprep:guest etc.), so a new sessionStorage key is a new kind of device data. Fix: deploy the notice first, then the code, with `CONSENT_NOTICE_VERSION` bumped. Wording to add is in section 3.
- Design notes that go with this: (a) Prefer no storage at all: `choose()` already carries `location.search` across exam paths (`core/workspace.js`, pushState), so the sign-up call can read the UTMs from the current URL. If sessionStorage is used, it must hold only `utm_campaign`/`utm_content`, and be cleared on an under-18 birth year and on guest-mode entry. (b) Whitelist the values server-side (`^[a-z0-9-]{1,40}$`) so free text can't be stored. (c) Include the fields in the export and delete them with the account (as drafted).

**C10. "fbclid is never stored" is not accurate as written.** Where: line 47. Meta adds `fbclid` to every click. Render's access logs keep the full request URL, including `fbclid` and the UTMs, with the IP address, for teen clickers too. The privacy notice already discloses host logs, so this is a wording fix. Fix: change line 47 to "fbclid is never read or stored by our code. Render's standard access logs record request URLs (disclosed in privacy.html). The page removes fbclid from the address bar on load." The client-side strip is optional and doesn't change the logs. Ask the owner what Render's log retention is.

### Fix soon (before Scale 1, or at setup)

**S1. JEE Main and NEET landing pages need a named-topics coverage note.** G3 isn't met for C and D. Add `practice.coverageNote` to `packs/jee-main/pack.json` and `packs/neet/pack.json` (for example JEE: "Practice so far covers units and measurements, kinematics and laws of motion (Physics), basic concepts and chemical bonding (Chemistry), and quadratic equations and limits and continuity (Mathematics). Other chapters aren't covered yet."; NEET: the same with cell and breathing for Biology). Or run the test with A and B only (draft open question 2). I recommend A and B only for December: it removes the riskiest audiences and the thinnest coverage at once.

**S2. Feature claims need a tester check on each landing path.** "a study plan and a progress chart" and "a hint and an explanation for every question". Hints and explanations are verified in the data (368/368). The study plan and the progress chart need confirming in a cold guest visit and in a new 18+ account on `/upsc-pre/`, `/mpsc-pre/`, `/jee-main/` and `/neet/`. Any feature a pack lacks comes out of that ad.

**S3. "Free account".** True today (`plans: false`; the live home page says "Free to start. No card needed."). Use "Free account, no card needed." Gate: if `FEATURES.paywall` or `plans` is switched on, pause every ad that says "free" until the free-tier limits are shown on the landing page and the copy is re-reviewed. Don't use "free" in headlines.

**S4. Advantage+ audience and age controls.** Before publishing, the owner should screenshot each ad set's audience panel showing "Advantage+ audience" off (original audience options), age min/max as set, no detailed-targeting expansion for C and D, and India/Maharashtra. Meta's interface changes often, and some objectives force Advantage+. If Advantage+ can't be turned off for the Traffic objective, stop and come back for review: the maximum age then becomes a suggestion, and C and D need a minimum age of 19 as a hard control at the very least.

**S5. V2 chart.** Keep "Sample data". If the chart has a score axis, label it "Estimated" (rule 5: score figures are estimates). No values that read like a real student's result.

**S6. Meta's in-app browser.** Ad clicks open in Facebook's and Instagram's in-app browsers. Meta has been reported to inject scripts into pages opened there, and our CSP can't block that. This is outside our control and isn't a tracker we add, but it is one more reason to keep under-18s out of the audience (C7) and to add nothing Meta-side to the page. Note for the lawyer question in section 6.

### Notes (no change needed)

- **Trademarks:** no SAT®, PSAT, PSAT/NMSQT® or GRE® in any copy, headline, ad name, UTM or creative brief. Good. GRE is on hold (`/gre/` 404). The landing pages (the same `index.html`) carry the College Board footnote in the footer (`FOOT_LINE = TM_LINE + CB_NOTICE`) because SAT® appears elsewhere in the app, so there is no rule 3 problem on landing. "JEE Main", "NEET-UG", "UPSC Prelims" and "MPSC Prelims" in headlines read as descriptive ("Daily practice for ..."). No emblems, logos or buildings (line 149), and no "official", "PYQ", "past papers" or "previous year" (line 144). Good. Whether the name "UPSC" (a constitutional body) can be used commercially at all, under the Emblems and Names (Prevention of Improper Use) Act 1950, is a lawyer question (section 6).
- **Personal attributes (Meta Advertising Standards, https://transparency.meta.com/policies/ad-standards/):** the listed attributes are race, ethnicity, religion, beliefs, age, sexual orientation, gender identity, disability, health, vulnerable financial status, voting status, trade union membership, criminal record and name. "Preparing for JEE Main again?" and "...alongside work or college?" don't assert a listed attribute. "For students 18 and over" states who the product is for, not the viewer's age. Low risk. If Meta rejects an ad, the fallback is "For JEE Main repeaters: ...".
- **No urgency or fear, and exam weeks off** (lines 105, 96–97): consistent with the coaching-sector guidelines' ban on false urgency. Keep "No 'last chance'".
- **Not allowed list** (lines 233–235): good. Keep "mock test" out until mocks are confirmed in production per exam.
- **Budgets and kill rules:** the lifetime cap, owner yes per step and pause-not-delete create no compliance risk. The rollback "campaign paused before or with any DEMO_MODE change" (line 260) is required: ads must never land on demo data. The "comments suggest teens" stop rule needs a number. Suggest: 3 or more comments in 7 days from people who say they are under 18 (for example "class 12", "I'm 17") means pausing that ad set. Hide any comment from a minor that contains personal data, and never DM a minor (S2 from the social profile review).
- **DPDP timing:** s.9 appears to commence with the remaining provisions on 13 May 2027 (DPDP Rules notified 13 Nov 2025, phased). The campaign should still comply now, as drafted. Re-check the commencement notification (MeitY returned 403 today).
- **"No ads" in the privacy notice:** it means no ads inside the app. Running our own ads on Meta doesn't make it false, but a reader could take it either way. Suggest the developer change it to "No ads in the app, no third-party trackers or analytics" at the next notice edit.

## 3. Exact replacement copy

Brackets: `[Free account, no card needed.]` is used only while `plans`/`paywall` are off and G3 is met. Question counts are rounded down and re-checked on build day.

**A. UPSC (V1–V3)**
- Primary text: "For students 18 and over: one short practice set a day for UPSC Prelims, with a hint and an explanation for every question, a study plan and a progress chart. Early practice: about 90 questions so far, on modern Indian history, polity and CSAT. Geography, economy, environment, science and current affairs aren't covered yet. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by UPSC."
- Headline: "Daily practice for UPSC Prelims" (unchanged)
- Description: "For students 18 and over" (unchanged)
- Image footer strip (V1, V2) and V3 end card: "examstdy.com · For students 18+ · Independent practice, not affiliated with UPSC"
- Alternate copy (line 187): "Preparing for UPSC Prelims alongside work or college? One focused set a day, explained. Early practice: modern Indian history, polity and CSAT so far. For students 18 and over."

**B. MPSC (V1–V3)**
- Primary text: "For students 18 and over: one short practice set a day for MPSC Prelims, with a hint and an explanation for every question, a study plan and a progress chart. Early practice: about 90 multiple-choice questions so far, shared with our UPSC Prelims practice, on modern Indian history, polity and CSAT. Maharashtra topics, current affairs and Marathi and English comprehension aren't covered yet. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by MPSC."
- Headline: "Daily practice for MPSC Prelims" (unchanged)
- Image footer and end card: "examstdy.com · For students 18+ · Independent practice, not affiliated with MPSC"
- V4 Marathi: as drafted, plus a reviewed Marathi version of "For students 18 and over" and the pack's Marathi notice, followed by the English disclaimer.

**C. JEE Main (V1–V3)**
- Primary text: "Preparing for JEE Main again? For students 18 and over: one short practice set a day in the exam's pattern, with a hint and an explanation for every question, a study plan and a progress chart. Early practice: about 170 questions so far, from 7 of 65 Physics, Chemistry and Mathematics chapters. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by NTA or the Ministry of Education."
- Image footer and end card: "examstdy.com · For students 18+ · Independent practice, not affiliated with NTA"

**D. NEET-UG (V1–V3)**
- Primary text: "Preparing for NEET-UG again? For students 18 and over: one short practice set a day in the exam's pattern, with a hint and an explanation for every question, a study plan and a progress chart. Early practice: about 140 questions so far, from 7 of 75 Physics, Chemistry and Biology chapters. [Free account, no card needed.] Independent practice, not affiliated with or endorsed by NTA or NMC."
- Image footer and end card: "examstdy.com · For students 18+ · Independent practice, not affiliated with NTA or NMC"

**Hindi V4 (A, C, D):** a reviewed Hindi translation of the whole primary text, including the age line and the disclaimer, then the English disclaimer sentence. Image text: the Hindi footer plus "For students 18+".

**Shared rule (replace line 145):** "Disclaimer: the per-exam line above, at the end of the primary text, on every image footer strip and on the Reel end card (on screen at least 4 s)."

**Privacy notice row for M0 (developer adds it to "What we collect"; deploy before the code):**
- What: "If you came to ExamStdy from one of our ads or links: the campaign and ad name in that link (for example in-launch-upsc-2612 and a-v1). Kept in your browser for this visit only (`<key name>`), and saved on your account only if you create an account (adults only). Never for anyone under 18 or without an account."
- Why: "To learn which of our ads bring people who sign up, so we spend less on ads that don't. It isn't shared with Meta or anyone else, isn't used to show you ads and is deleted with your account; it's included when you download your data."
- Short version line, edited: "No ads in the app, no third-party trackers or analytics, and we never sell your data. We advertise on Facebook and Instagram, but we don't send Meta anything about you."

## 4. External requests found (ad-to-sign-up path)

| Domain | Purpose | Data it could receive |
|---|---|---|
| facebook.com / instagram.com (Meta) | ad delivery; click opens the in-app browser | everything Meta already holds on the viewer; possibly page activity in its in-app browser (S6). Nothing is sent by our code |
| examstdy.com (Render) | landing page and static files | IP, user agent, full URL including UTMs and fbclid, in the host's access logs |
| oegcdncigoicbfofmocl.supabase.co (Mumbai) | sign-up, auth, sync; under M0 also `acq_campaign`/`acq_content` on 18+ profiles | email, birth year, country, progress, IP |
| accounts.google.com/gsi | Google sign-in button on the sign-in and sign-up screens (not loaded for a device known to be under 18) | IP, user agent, Google cookies |
| www.desmos.com | calculator, only when opened | IP, user agent |
| Resend (Tokyo region) | confirmation email | email address, subject, delivery status (30-day log) |
| graph.facebook.com (M1 only, NOT approved) | Conversions API | hashed email, event time. Blocked pending notice rewrite and lawyer |

No Meta Pixel, SDK, analytics or ad scripts on any page (CSP checked live). Razorpay isn't loaded (key empty, plans off).

## 5. Gates before any Meta object is created or any spend starts

Carry over G1–G10 from the draft, with these changes and additions:
1. **G1:** an L4 live E2E report filed under `reports/testing/` (sign-up, Resend confirmation, sign-in, sync, export, delete, a 17-year-old blocked in the UI and the API, and test accounts deleted afterwards).
2. **G2 (revised):** l3-launch-fix is already live (done). What remains: the M0 row and short-version line from section 3, deployed **before** the M0 code, with `CONSENT_NOTICE_VERSION` bumped.
3. **G3 (revised):** on each landing URL, checked by the tester on a cold visit: "Early practice" with the chapter count, a named-topics coverage note (UPSC and MPSC fix C1 wording; JEE and NEET need S1 or must drop out of the test), "Accounts are for students aged 18 and over", the non-affiliation footer, and "No card needed" if any ad says free. S2 feature check passed.
4. **G6 (revised):** M0 only. No under-18 counter (C8). The server whitelists the UTM values. M1 is out of scope and BLOCKED.
5. **G7 (revised):** creatives use the section 3 copy, footers and end cards. Hindi and Marathi carry translated age and disclaimer lines (C5).
6. **New G11:** C and D set to a minimum age of 19 (C7). An S4 audience-panel screenshot for every ad set, filed with the weekly report.
7. **New G12:** a compliance re-check of the final creatives (images, Reel cuts, every language) before publishing. This verdict covers the plan and the copy text only, not artwork I haven't seen.
8. **New G13:** a standing rule that any ad saying "free" is paused if `plans` or `paywall` turns on (S3).

## 6. Open questions for the owner or a lawyer

1. DPDP s.9(3): is a 19–21 or 19–22 audience chosen by age only, for an exam whose typical candidate is 16 to 19, "targeted advertising directed at children" if some of the people reached misstate their age to Meta? Is self-declared age (Meta's, then ours) a sufficient control? This links to open question 2 of the L1 report.
2. Does the guest mode built for under-18s make examstdy.com a service "directed at children" for Meta's Business Tools Terms or DPDP purposes, even with no Pixel? This matters for any future M1 or customer-list use.
3. Is using the name "UPSC" (and "MPSC") in paid ad headlines acceptable under the Emblems and Names (Prevention of Improper Use) Act 1950 and the State Emblem rules, given that it is descriptive and comes with a disclaimer?
4. Do the CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024 apply to a free online practice app? If they do, what disclosures does a free-tier ad need (for example a refund policy once plans exist)? I could not fetch the guideline today (consumeraffairs.nic.in refused the connection). Re-check the text.
5. Render's access-log retention for examstdy.com, so the privacy notice can state it (C10).
6. Who does the native Hindi and Marathi review, and will they also check the disclaimers (C5)?
7. Owner: run December with A and B only (my recommendation) or all four?

## Sources

- DPDP Act 2023 s.9 and the DPDP Rules 2025 (commencement phases; re-check the MeitY notification).
- Meta Advertising Standards: https://transparency.meta.com/policies/ad-standards/ (personal attributes, targeting). Meta's help page "About advertising to teens" (re-check at setup).
- College Board trademark guidelines: https://privacy.collegeboard.org/copyright-trademark/guidelines (no marks in ads; landing footnote present).
- ASCI Code and disclaimer guidelines: https://www.ascionline.in
- CCPA coaching-sector guidelines 2024 (consumeraffairs.nic.in; not reachable today).
