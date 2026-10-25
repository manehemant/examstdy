# Compliance review: February 2027 pre-test-window push plan

Reviewer: satprep-compliance-reviewer. Date: 2026-10-26.

This report points out compliance risks. It is not legal advice, and nothing in it means the plan is "legally safe".

## Verdict: CLEAR WITH NOTES (as a draft plan)

The plan follows the rules it was checked against:
- Ads go to adults only (30 to 60, original audience controls). No audiences are built from app users. No pixels under the recommended M1 option.
- No College Board marks appear in any ad text, headline, description, hashtag, campaign name or targeting choice. Marked names appear only in internal notes and source rows.
- There are no score-improvement or guarantee claims. Price comparison (variant D) is held. Every price is a placeholder, and no ad names a price.
- Every spend and posting action sits in an approval list (section 6) that needs the owner's yes for that specific action. Spend is capped by an account spending limit.

Before the owner treats the plan as final, these need fixing: one internal contradiction on pixels (F1), a missing gate for each market's consent rules (F2), and the M2 description (F3). F4 to F6 cover tracking and trademark gaps in the briefs and landing-page specs. The rest are wording edits and notes. **Nothing here can be posted or launched until the plan's own gates G1 to G10, the new G11, and the 2026-10-25 conditions P1 to P4 are met.** Each final post batch and each ad set still needs its own review (P4, G10).

## Scope

- `marketing/2026-10-26-february-push-plan.md` (untracked draft, 575 lines), read in full.
- Prior context: `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` (rules F10, P1 to P4, N1 to N7).
- Cross-checked against working-tree code (read-only):
  - `consent.js:18, 33-56, 59-102`: consent ages and methods per country
  - `index.html:6, 9, 222-227`: title, meta description, and the onboarding test selector
  - `script.js:2351, 2412`: review intervals 1, 3, 7, 14, 30
  - `supabase/functions/_shared/brand.js:41`: `name: "SAT Prep"`
  - `marketing/2026-10-25-lead-magnet-on-track.md:1, 187`: the 10-minute check and the full-test description
  - `reports/content/2026-10-27-reaudit4.md:3`: verdict FAIL, which confirms G8
- Sources: I tried Meta's "About advertising to teens" help page (https://www.facebook.com/business/help/229435355723442) and only the title loaded, same as for the campaign manager. The plan doesn't target under-18s, so nothing here depends on it, but it must be re-read in Ads Manager at build time. College Board pages were not re-fetched, and the plan adds no new claim about marks.
- Nothing was run except read-only `ls`/`grep`/`sed`. No file other than this report was changed.

## Findings

### F1. 4.3 allows "the pixel", which contradicts M2 and F10. Severity: fix before final

- **Rule:** COPPA, no third-party tracking without parental consent (16 CFR 312, as amended; https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule). Hosting rule F10 (no pixels).
- **Where:**
  - Plan:413: "the pixel or Conversions API only if M2 is approved".
  - M2 at plan:490 is defined as Conversions API only, server-side, never on child pages.
- **Risk:** the landing pages are linked from public organic posts that teens can see and click. A Meta pixel there is a third-party script that sets cookies and sends browsing data to Meta, which is what F10 bans. As written, approving M2 would also seem to approve a pixel, which M2 doesn't describe.
- **Fix:** replace plan:413 with: "No Meta pixel, tag manager or other third-party script, under any option. If M2 is approved, server-side Conversions API events only, as defined in 5.1."

### F2. No gate for each paid market's consent rules. Severity: fix before final (BLOCK for the India and Gulf ad sets until resolved)

- **Rule:** SATPrep rule 2. India DPDP Act 2023, s.9 (verifiable parental consent for everyone under 18; no tracking, behavioural monitoring or targeted ads at children). Check consent flows and payment methods for each market the release touches.
- **Where:**
  - "Start free" goes to the family sign-up in every ad set (plan:409).
  - `consent.js:53-55` uses `email_plus` for every non-US country, India included.
  - `consent.js:45-50` has a TODO: India needs a "verified_adult" method (DPDP Rule 10, which the code expects around May 2027).
  - The Gulf and East Asia countries aren't in `CONSENT_AGES` (`consent.js:59-102`), so they fall back to `DEFAULT_AGE = 16` (`consent.js:18`). The file marks every age as a draft for legal review.
- **Risk:**
  - India ads (April) would bring sign-ups from under-18 students whose parents are checked only by email, before the method the code itself says DPDP needs.
  - For UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman, Hong Kong, Taiwan, South Korea, Japan and Singapore, nobody has checked whether 16 and email confirmation meet local law. I can't confirm the correct age for these markets. For example, Saudi law may require guardian consent until 18.
  - G4 covers prices but not payment methods per market (rule 6).
- **Fix:** add a gate after G10:
  > "G11 | For each paid market: the consent age and consent method in `consent.js` checked by a lawyer (Gulf and East Asia have no row and use the default 16); for India, the DPDP verifiable-parental-consent method (`consent.js:45-50` TODO) built and live before the India ad set; parent-only billing with payment methods that work in that market | That market's ad set | Owner, lawyer, operator | Rule 2, rule 6"

  Also add "G11 for India" to A13 (plan:533) and "G11 for the market" to A9 and A10.

### F3. M2 and M3 need more conditions. 3.1 assumes M2 by default. Severity: fix before final

- **Rule:** COPPA (as above). DPDP s.9(3). Meta Lead Ads terms.
- **Where:** plan:279-281 (objective), plan:490-491 (M2, M3).
- **Risk:**
  - **M2:** the "account started" event comes from the sign-up of a child-directed service. The parent's email is often collected so the parent can consent (`index.html:102`, entered by the student). Whether that email, hashed or not, can then go to Meta for ad measurement is a lawyer question (open question 1). So is whether IP and device data in the event could belong to the child's device. The plan's "no child data" line doesn't settle either.
  - **3.1:** it leads with Sales/Leads optimising for "Free family account started". Meta can only see that event under M2, yet 5.1 recommends M1.
- **Fix:**
  - Plan:279: start with "**Default (M1, recommended):** Traffic, optimising for link clicks." Then: "Only if M2 is approved: Sales or Leads, optimising for 'Free family account started'."
  - Add to the M2 "Against" cell: "The event comes from the sign-up of a child-directed service, and the parent email may have been collected for consent only. Lawyer to confirm it may be sent to Meta at all. No IP, user agent, device ID or fbclid from the student's session."
  - Add to the M3 "Needs" cell: "Form says it is for adults (18+), with a link to [Brand]'s privacy notice (Meta requires one). No question about the child."

### F4. `fbclid` and UTMs passed on from the landing page to the app. Severity: fix soon (before any paid or organic link goes live)

- **Rule:** COPPA data minimisation (312.7 and the amended 312.10 retention policy). F10, no identifying parameters.
- **Where:**
  - Plan:69-70 and Q5 cover server logs only.
  - M1 (plan:489) has the app record `utm_campaign` and `utm_content`.
- **Risk:** Meta adds `fbclid` to every outbound click. If the landing page's "Start free" link passes on its query string, the click ID reaches the app and could be stored with a child's family account.
- **Fix:** add to 2.1 Links and 4.3:
  > "Landing pages strip `fbclid` (and any other click ID) at the server, by redirect, with no client script. The 'Start free' link carries only `utm_campaign` and `utm_content`, as fixed values written into the page. The app stores only those two values, and the privacy notice says so."

### F5. App screenshots and recordings may show marks. Severity: fix soon

- **Rule:** College Board trademark guidelines: no marks in ads or slogans, no implied endorsement (https://privacy.collegeboard.org/copyright-trademark/guidelines).
- **Where:**
  - Briefs P04 (plan:117, set-up screen), P12, P20, P28, AD-1 and AD-2 (plan:468-478).
  - The app's onboarding selector shows "PSAT™ 8/9", "PSAT/NMSQT® & PSAT™ 10" and "SAT®" (`index.html:222-227`). The question text and results screens may name tests too.
- **Risk:** the plan bans marks in "any ad text, headline, image" (plan:14), but the briefs don't tell the editor to check every frame. A screen recording of set-up could show the test selector.
- **Fix:** add to 2.1 Creative rules and 4.9:
  > "No College Board mark or test name visible in any frame or screenshot, including the test selector, headings, question text, results screens and the browser tab or address bar. Crop or choose screens to avoid them. Compliance checks the final cut frame by frame."

### F6. Meta tags, link previews and Page fields aren't covered. Severity: fix soon

- **Rule:** College Board guidelines (no marks in names, handles, page names or meta tags).
- **Where:**
  - Plan:415: "Never in the H1, title tag or URL."
  - G1 (plan:31).
- **Risk:** Facebook and Instagram build link previews from `og:title`, `og:description` and `og:image`. A mark there would appear in the ad and post preview itself.
- **Fix:**
  - Plan:415: "Never in the H1, title tag, meta description, Open Graph or Twitter card tags, image alt text, URL, or the bio link page."
  - G1: add "the Page's username, category, About text and Instagram bio".

### F7. "Parents with preteens (8-12 years)" widens the audience past the product. Severity: fix soon

- **Rule:** COPPA, collect only what's needed. Meta's advertising standards.
- **Where:** plan:308.
- **Risk:** the product is for grades 8 to 12, and the ads say "grades 8 to 10". Targeting parents of children aged 8 to 12 aims at families who are mostly under 13, which means more under-13 sign-ups and more COPPA consent load. It also points the product at an age group it isn't built for.
- **Fix:** keep "Parents with teenagers (13-17 years)" only. If the owner wants parents of 12-year-olds in grade 8, record that as a decision.
- **Also check:** whether "People living in this location" (plan:306) is still a selectable option. Meta has changed location options before. Add it to the [VERIFY] list.

### F8. "just like a real sitting feels". Severity: fix before final

- **Rule:** FTC truth in advertising, net impression (https://www.ftc.gov/business-guidance/advertising-marketing). College Board guidelines (no implied endorsement or equivalence).
- **Where:** P20, plan:198.
- **Risk:** the phrase invites the reading that the practice test reproduces the official test.
- **Fix:** end the caption at "...and no feedback until the end." Delete the reviewer note at plan:200.

### F9. "Last-minute cramming tends to raise the temperature more than the score." Severity: fix before final

- **Rule:** FTC, unsupported claims. SATPrep rule 5.
- **Where:** P18, plan:189.
- **Risk:** this is an unsourced claim about the effect on scores.
- **Fix:** replace the second sentence with "A calm week is easier on everyone at home." Delete the reviewer note at plan:191.

### F10. "can be enough to keep skills fresh". Severity: fix before final

- **Rule:** FTC, outcome claims.
- **Where:** EASIA-C, plan:446.
- **Fix:**
  > "Around tutoring, music and homework, a short set a few days a week fits in. [Brand] brings missed questions back after 1, 3, 7, 14 and 30 days. Start free."

  Delete the note at plan:448. The intervals match `script.js:2351, 2412`.

### F11. "so you both know where things stand" overstates an estimate. Severity: note

- **Where:** US-A (plan:420), GULF-A (:432), EASIA-A (:442), IN-A (:454).
- **Risk:** the score is an estimate. "Know" sounds more certain than that, and US-A doesn't say "not official".
- **Fix:** "...plus an estimated score after each one, so you both get a sense of where things stand." Optionally add "(an estimate, not an official score)" to US-A, as B already does.

### F12. "The grade 8 and 9 school test" is ambiguous. Severity: note

- **Where:** P09 (plan:141), P29 (:250), P21 (:207) and P17 (:180-184).
- **Risk:** US parents also see state tests in spring. A sourced figure (2 hours 14 minutes, 2 to 4 weeks for scores) could be read as applying to a test it doesn't describe.
- **Fix (until Q3 is answered):**
  - P09: "...the grade 8 and 9 test in our guide is 2 hours 14 minutes of testing."
  - P29: "...for the grade 8 and 9 test covered in our guide, scores are typically online 2 to 4 weeks later."

### F13. "Start free" and "trial". Severity: fix soon (before payments ship)

- **Rule:** SATPrep rule 6 (trial terms clear, cancelling easy, parent is the buyer). FTC (ROSCA, negative-option enforcement). US state automatic-renewal laws.
- **Where:** all ads; plan:279 ("the 'trial'"); Q6.
- **Fix:**
  - Add to the 4.3 landing-page list: "Under 'Start free': what is free and for how long, whether a card is needed, what happens when the free period ends, the price with currency, and how to cancel. If the free tier doesn't end, never call it a 'trial' in public copy."
  - Keep claims row 16 as [CONFIRM] until backlog item 4 is decided.

### F14. Prices. Severity: note

- Every price is a placeholder ([CONFIRM]), and no ad names one, so that rule is met.
- The USD 20 cap and the USD 19 to 25 India figures (plan:339-343) are internal illustrations. They must never reach a public page.
- Landing pages must show the price with its currency, in the local currency where one is charged (for example INR), and say whether tax is included.

### F15. Boosted posts. Severity: note

- **Where:** section 2 has no rule on boosting.
- **Risk:** a boost is a paid ad with its own audience settings. It would get around the approval list and the adults-only audience.
- **Fix:** add to 2.1: "No boosting or promoting organic posts. A boost is an ad and needs its own approval, the 3.3 audience and a compliance pass."

### F16. Music, stock and fonts in creatives. Severity: note

- **Rule:** SATPrep rule 9 (third-party licences).
- **Where:** AD-2 "soft music (licensed)" (plan:478); licensed stock (:78, :479).
- **Fix:**
  - Reels for a business account use only Meta's Sound Collection, or music licensed for paid social. Trending library audio isn't licensed for business use.
  - Keep each stock or illustration licence ID and the font licences with the creative files.

### F17. Spend controls. Severity: note

- The approval list (A1 to A14) is good. No action is taken without a specific yes, and S1 to S7 only produce recommendations.
- **Add A0:** "Go/no-go decision on Jan 15, 2027, based on G1 to G11". Section 0 needs this, but it isn't an approval item yet.
- The account spending limit covers the whole account and all spend. A13 (India, April) needs its own approval to raise or reset that limit, and the plan should say so.
- Meta may spend more than the daily budget on some days, while the account limit still applies. Check Meta's current budget help page and tell the owner in the A8 to A10 approvals.
- G8 cites a content report dated 2026-10-27, one day after this plan. The file exists and its verdict is FAIL, so the gate is right. Only the date is odd.

### F18. Phone claim in GULF-B and IN-B. Severity: note

- **Where:** plan:434 and :456 ("on a laptop, tablet or phone").
- **Risk:** claims row 13 says phones were tested only in an emulator. A paid ad is a stronger claim than the cleared lead magnet.
- **Fix:** test on at least one real Android phone and one iPhone before these ads run. Otherwise use "in the browser on a laptop or tablet".

## Points checked and found in order

- **Children's privacy:**
  - Adults 30 to 60 only, with a hard control (plan:301-304).
  - Custom audiences, lookalikes, uploaded lists and retargeting pixels are all banned (plan:310-315).
  - Audience Network is excluded.
  - Moderation is right: no collecting from teens, hide comments with a child's name, school or score, point distress to the counsellor.
  - No real students, faces or minors' voices.
  - UTMs are campaign-level only.
- **Trademarks:**
  - No marks in ad text, headlines, descriptions, hashtag sets (plan:71-75), campaign names (plan:286) or targeting (plan:311).
  - Landing pages put the non-affiliation line near the top and carry the full notice.
  - Q3 is correctly left open.
- **Claims:**
  - "Estimated", never "official".
  - No before/after or countdown images.
  - Practice suggestions are worded as suggestions.
  - Variant D is held.
  - The phase-4c parent email is held, with the C2 and DPDP conditions.
  - Explanation copy uses the practice-set wording and fallback (N2).
  - Sourced figures match the cleared guide.
- **Content:** question-of-the-day posts are gated on the content reviewer's audited list (G8), labelled "Practice question written by [Brand]" and never "official".
- **Desmos:** no calculator on screen until the production key is in place.

## External requests found

The plan adds no script to the app or the landing pages under M1. Requests it would create:

| Domain | Purpose | What it could receive |
|---|---|---|
| facebook.com, instagram.com, `l.facebook.com` / `l.instagram.com` (link shims) | Organic posts and ads; outbound clicks | Viewer's Meta identity, clicks; adds `fbclid` to the landing URL (F4) |
| The marketing site's host (own domain, not chosen) | GUIDE, CHECK, PARENTS, `/parents/<market>`, bio link page | IP address, user agent, referrer, paths, query string including `fbclid` unless stripped (F4, Q5) |
| The app host (renamed build) | "Start free" | UTMs (campaign-level), then what the app collects (phase-4c reports) |
| `graph.facebook.com` (Conversions API, M2 only) | Server-side conversion events | Parent event data and any matching keys sent (F3). Not approved |
| Meta Lead Ads form (M3 only) | Parent email in Meta's form | Parent email held by Meta and passed to [Brand]. Not approved |
| `graph.facebook.com` (Marketing API, read-only reporting) | Weekly results | No user data sent from SATPrep. Token from the environment |

## Open questions for the owner or a lawyer

1. **M2 (lawyer):** May a parent email collected through the student's sign-up for consent purposes (`index.html:102`) be sent to Meta, even hashed, for ad measurement? Is the "account started" event from a child-directed service allowed under COPPA's amended third-party disclosure consent and DPDP s.9(3)? Source: the COPPA amendments, Federal Register 2025-05904 (link above).
2. **Consent ages (lawyer):** for UAE, Saudi Arabia, Qatar, Kuwait, Bahrain, Oman, Hong Kong, Taiwan, South Korea, Japan and Singapore, is the default 16 with email confirmation enough? Source: each country's data-protection law. South Korea's PIPA, for example, sets 14 for legal-guardian consent.
3. **India (owner and lawyer):** when do the DPDP Rules' consent obligations take effect? `consent.js:45` expects around May 2027 and says to verify in the Gazette. Does the April ad set wait for the verified-adult method, whatever the date? I recommend it does.
4. **Q3 (lawyer):** my view for drafts is to keep organic captions free of marks, as written. "College Board" is itself a registered mark, so naming it in captions would need the notice. Source: https://privacy.collegeboard.org/copyright-trademark/guidelines.
5. **Owner:** keep or drop "Parents with preteens (8-12 years)" (F7).
6. **Owner:** is the free tier time-limited (a "trial") or permanent (F13, Q6)?
7. **Meta (at build time):** re-read "About advertising to teens", the Advantage+ audience age controls, the location options and the daily-budget overspend rules in Ads Manager, and record what they say. None could be loaded today.
8. Unchanged from the 2026-10-25 recheck: N5 (`brand.js` notice variant, "this product" vs "this site"), and the tester's explanation-coverage check (G9).
