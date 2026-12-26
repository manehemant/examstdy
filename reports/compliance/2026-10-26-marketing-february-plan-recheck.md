# Compliance recheck: February 2027 pre-test-window push plan

Reviewer: satprep-compliance-reviewer. Date: 2026-10-26.

This report points out compliance risks. It is not legal advice, and nothing in it means the plan is "legally safe".

## Verdict: CLEAR WITH NOTES (as a draft plan)

- All 18 findings from `reports/compliance/2026-10-26-marketing-february-plan.md` are applied.
  - F1 to F11 and F13 to F18 are closed at plan level.
  - F12 is partly closed: P17 and P21 are left as they were, and my report gave no replacement text for them. Text is given below.
  - Some items stay open because the owner, a lawyer or the build has to act: F2 (lawyer check, India method), F13 (free tier decision, Q6), Q5 (operator logs), and the [VERIFY] checks in Ads Manager. The plan gates every one of them correctly.
- The edits introduced four new issues to fix before the landing pages and creatives are built (R1 to R4), plus some notes (R5 to R10).
  - R1 comes from my own F4 wording. As written, M1 can't count sign-ups by ad variant.
  - R2: the current app shows marks on the very screens the creatives are built around, not only on the test selector.
- **Nothing here can be posted or launched.** G1 to G11, P1 to P4, A0 and the per-batch and per-ad-set reviews (G10) all still apply.

## Scope

- `marketing/2026-10-26-february-push-plan.md` (untracked, 621 lines), read in full, including the new "Compliance changes, 2026-10-26" table (plan:598-621).
- Checked against my earlier report `reports/compliance/2026-10-26-marketing-february-plan.md` (F1 to F18).
- Working-tree code checked read-only:
  - `consent.js:18, 33-56`: default age 16; `email_plus` for every non-US country; India TODO still there.
  - `index.html`:
    - `:225-227, 804-806`: test selectors with marks.
    - `:253, 400, 554, 580, 635, 728`: marks on the home, progress-chart, estimate and test screens.
  - A search for `utm` and `fbclid` in `*.js` and `*.html`: no UTM handling exists yet. That matches M1's "small app change".
- No source pages were re-fetched. The edits make no new claim about College Board, Meta or legal rules. The Meta [VERIFY] items stay with Q13.
- Only read-only commands were run. No file other than this report was changed.

## Status of F1 to F18

| Finding | Status | Evidence |
|---|---|---|
| F1 Pixel contradiction | Closed | plan:422 uses my text. 5.1 M1 (plan:503) and 3.3 (plan:320) agree |
| F2 Consent gate per market | Closed in the plan; open for the lawyer and the build | G11 at plan:43. India block at plan:45, 297, 308, 462. "G11 for the market" in A8 to A10, "G11 for India" in A13 (plan:543-548). Q11, Q12. `consent.js:53-55` still returns `email_plus` for India, so the India gate is still unmet. See R4 for organic reach |
| F3 M2/M3 conditions; 3.1 default | Closed (see note R5) | plan:283-284, 504, 505 |
| F4 `fbclid` / UTMs | Closed for `fbclid`. **New problem R1** in the UTM wording. Q5 open (operator) | plan:75, 423, 561 |
| F5 Marks in frames | Rule closed. **New problems R2, R3** | plan:86, 492 |
| F6 Meta tags, Page fields | Closed (see note R10) | plan:425, 33 |
| F7 Preteens audience | Closed. Q10 is the owner's call | plan:310-313, 566 |
| F8 "real sitting" | Closed | plan:204 |
| F9 Cramming claim | Closed | plan:197 |
| F10 "keep skills fresh" | Closed | plan:458 |
| F11 "know where things stand" | Closed | plan:430, 442, 454, 464 |
| F12 Ambiguous test reference | Partly closed (R8) | P09 plan:149 and P29 plan:254 done. P21 plan:211 not changed |
| F13 "Start free" / "trial" | Closed in the plan. Q6 open (owner) | plan:418, 283, 562; claims row 16 |
| F14 Prices | Closed | plan:416, 352 |
| F15 Boosting | Closed | plan:76 |
| F16 Music, stock, fonts | Closed | plan:89, 490, 493 |
| F17 Spend controls | Closed (see note R6) | A0 plan:535; plan:340-341; A8 to A10, A13; Q13 |
| F18 Phone claim | Closed | plan:444-446, 466-468; claims row 13 |

## New findings from this revision

### R1. M1 can't count sign-ups per ad variant: "fixed values written into the page" vs `utm_content=<A|B|C>`. Severity: fix soon (before the landing pages are built)

- **Rule:**
  - COPPA data minimisation (16 CFR 312.7; https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule).
  - F10 hosting rules (no client scripts, no identifying parameters).
- **Where:**
  - plan:75 and :423 (my F4 text): the 'Start free' link carries `utm_campaign` and `utm_content` "as fixed values written into the page".
  - plan:407: one landing page per market (for example `/parents/us`), with `utm_content=<A|B|C>` varying by ad.
  - plan:392 and :503: the primary metric is cost per free family account by variant, counted first-party.
- **Risk:**
  - A single `/parents/us` page can't hold a fixed `utm_content` that is right for A, B and C at the same time.
  - The obvious workarounds are a client script that copies the query string, or passing the whole query string on. Either one could carry `fbclid` or other parameters into the app, which is what F4 is meant to stop.
  - The wording came from my report, so the campaign manager applied it as written.
- **Fix (pick one and write it into 2.1 and 4.3):**
  - (a) **Per-variant URLs.** Use `/parents/us/a`, `/b`, `/c` (the same content), each with its own fixed values written in. This is the simplest option.
  - (b) **Server-side allowlist.** At the stripping redirect, the server keeps only `utm_campaign` and `utm_content`, and only if each matches an allowlist (for example `b-feb27-us` and `A|B|C`). It writes them into the 'Start free' link when the page is rendered. Every other parameter is dropped. No client script.
  - Either way, add: "The app accepts only allowlisted `utm_campaign`/`utm_content` values and discards anything else." (This goes in the M1 app change.)

### R2. The app's own screens show marks, not only the test selector. Severity: fix soon (before any creative is produced)

- **Rule:** College Board trademark guidelines: no marks in ads, no implied endorsement (https://privacy.collegeboard.org/copyright-trademark/guidelines). FTC net impression for screenshots (https://www.ftc.gov/business-guidance/advertising-marketing).
- **Where:**
  - plan:492 says "set-up recordings must start after" the selector. But the current build also shows marks on:
    - the home badge `index.html:253` ("PSAT™ 8/9 practice")
    - the progress chart title `index.html:400` ("Daily progress · PSAT 8/9 score estimate"), with no ™
    - the estimate panel `index.html:554` and the scoring notes `:580`, `:728`
    - the test badge `index.html:635`
  - The affected briefs are:
    - AD-1, whose hero is the progress chart (plan:481)
    - AD-2 (plan:487-488)
    - P12, the results screen (plan:163)
    - P16, the progress chart (plan:183)
    - P20, the test screens (plan:206)
- **Risk:**
  - Following the briefs as written, almost every recording or screenshot from today's build would show a mark.
  - Editing the UI text out of a screenshot would make the ad show a product that doesn't exist. That's a separate truth-in-advertising risk.
- **Fix:**
  - Add to G2, or as a new build item: "The renamed build shows no mark in the progress-chart title, home badge, estimate panel or test badge. The test name appears only where it is needed, with ®/™ and the footnote." Otherwise the briefs must crop these elements out. Cropping is fine. Changing the UI text in an image is not.
  - Replace the plan:492 note with: "The current build shows marks on the selector, home badge, chart title, estimate panel and test badge (`index.html:225-227, 253, 400, 554, 635`). Record only from a build where these are removed, or crop them out. Never edit UI text in an image."
  - Separate app note for the operator, not for this plan: `index.html:400` uses "PSAT 8/9" with no ™ on a screen where it may be the first use.

### R3. P24 brief: "footnote visible at the end" conflicts with the new no-marks-in-frames rule. Severity: fix soon (before P24 is produced)

- **Rule:** as R2. Plan:86 and :492 (F5).
- **Where:** P24 brief, plan:227. 4.9 lists P24 as covered by the rule (plan:492).
- **Risk:**
  - The check's footnote and trademark notice name the College Board and the marked tests, and the check's body uses the marked names (plan:17).
  - A frame showing them breaks the plan's own rule. If the footnote is shown without the body, the frame shows a disclaimer for marks that aren't visible.
- **Fix:** "Scroll only the [Brand]-written steps and the word bands. Stop before any marked test name, the footnote or the trademark notice. The linked page carries them." Or keep the footnote shot only if Q3 is answered in favour of naming the tests in organic content.

### R4. Organic posts and the `/parents` chooser reach India and the Gulf before G11. Severity: fix soon (chooser); open question (product)

- **Rule:** SATPrep rule 2. India DPDP Act 2023, s.9 (verifiable parental consent for under-18s).
- **Where:**
  - G11 gates only "That market's ad set" (plan:43).
  - Organic posts are global (plan:70) and link to PARENTS, a market chooser that "links to the per-market pages in 4.3" (plan:98), and so to `/parents/in` (A4, plan:539).
  - `consent.js:53-55`: India uses `email_plus`.
- **Risk:**
  - The plan correctly blocks the paid India ad set. But from January, organic posts and the chooser would invite Indian families to sign up through the method the code itself says DPDP doesn't accept.
  - The same applies, less certainly, to the Gulf and East Asia until the lawyer's check (Q11).
- **Fix:**
  - Add to 2.2 or 4.3: "`/parents` lists only markets whose G11 is met. `/parents/in` isn't published or linked until G11 for India."
  - Ask the owner whether the app should accept Indian under-18 sign-ups at all before the verified-adult method exists. That's a product decision, outside this plan (open question 1).

## Notes (wording and consistency)

- **R5. 3.1 learning-phase note (plan:286).** It says "which is why the event is the free account, not the purchase". Under the new M1 default the event is link clicks. Reword to "If M2 is approved, optimise for the free account rather than the purchase, because...".
  - The M3 sub-bullet (plan:285) is nested under the M2 line. Move it to the top level.
- **R6. A13 (plan:548) bundles the India spend and the spending-limit raise in one row** and calls the raise "a separate approval". The plan also says "Approving one item doesn't approve the next" (plan:531). Split them into A13a (launch) and A13b (raise the limit by the exact amount), so neither is approved by implication.
- **R7. Header status (plan:5).** It says "This revision has not been re-reviewed". Update it to cite this recheck and its verdict. The 2026-10-25 conditions P1 to P4 are still owner holds.
- **R8. F12 leftovers.**
  - P21 (plan:211) could read: "The grade 10 test in our guide uses a different scale (160 to 760 per section) from the grade 8 and 9 test in our guide (120 to 720)."
  - P17 (plan:189-192) is generic enough to keep as it is. "Scores are typically online a few weeks later" doesn't state a sourced figure.
  - The header (plan:17) still describes the tests as "the grade 8 and 9 school test". Align it with the P09 and P29 wording.
- **R9. 4.9 brief list (plan:492)** leaves out P08, which has a review-queue screenshot (plan:144). The 2.1 rule (plan:86) covers all briefs anyway, so this is a completeness fix only.
- **R10. A1 (plan:536)** covers "name, domain, Page name and handle" but not the username, category, About text and bio now in G1 (plan:33). Add "and the Page's username, category, About text and Instagram bio" to A1.
- Unchanged and still open:
  - "Start free" (claims row 16, Q6).
  - "Board exams done?" timing (plan:472).
  - The PSAT 8/9 spring-window [CONFIRM] (plan:55).
  - Every [VERIFY] Meta setting (Q13).

## External requests found

No change from the first report. The revision adds no script or third-party service. If R1 option (b) is chosen, it adds one server-side redirect on [Brand]'s own host.

| Domain | Purpose | What it could receive |
|---|---|---|
| facebook.com, instagram.com, `l.facebook.com` / `l.instagram.com` | Organic posts, ads, outbound link shims | Viewer's Meta identity and clicks. Adds `fbclid` to the landing URL (stripped per F4) |
| The marketing site's host (own domain, not chosen) | GUIDE, CHECK, `/parents`, `/parents/<market>`, bio link page, `fbclid`-stripping redirect | IP, user agent, referrer, path, and the full query string on the pre-redirect request, including `fbclid` (Q5: log handling open) |
| The app host (renamed build) | "Start free" | `utm_campaign` and `utm_content` only (allowlisted, R1), then what the app collects |
| `graph.facebook.com` (Conversions API, M2 only) | Server-side events | Parent event data. Not approved, needs a lawyer (open question 1 of the first report) |
| Meta Lead Ads form (M3 only) | Parent email | Held by Meta and passed to [Brand]. Not approved |
| `graph.facebook.com` (Marketing API, read-only) | Weekly reporting | No user data sent. Token from the environment |

## Open questions for the owner or a lawyer

1. **Owner and lawyer (R4):** before the DPDP verified-adult method exists (`consent.js:45-50`), should the app accept sign-ups from Indian students at all, and should organic content link Indian families to sign-up? Source: DPDP Act 2023, s.9, and the DPDP Rules as published in the Gazette.
2. **Owner (R2):** will the renamed build remove marks from the chart title, home badge, estimate panel and test badge? Or should the creatives be cropped around them?
3. **Owner/operator (R1):** per-variant URLs or a server-side allowlist for UTMs?
4. Carried over and still open:
   - From the first report: open questions 1 to 4 and 6 to 8. Question 5 is answered: the preteens option is dropped (Q10).
   - From the plan: Q5 (pre-redirect logs), Q6 (free tier), Q11 and Q12 (consent ages; India timing), Q13 (Meta checks at build time).
