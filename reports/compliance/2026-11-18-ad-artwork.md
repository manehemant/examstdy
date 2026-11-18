# G12: compliance check of the V1 ad artwork, ExamStdy Meta starter test (2026-11-18)

Reviewer: satprep-compliance-reviewer. I am not a lawyer. This report flags risks. It does not find anything legally safe.

## Verdict: PASS WITH CHANGES

The four images follow the section 5 rules. Each one has the age line and the per-exam disclaimer. None has "official", "PYQ" or past-paper wording, SAT® or GRE® marks, exam-body logos or emblems, people, prices, "free", rank claims or before/after framing. The question, answer and explanation match the shipped items, and the Stories versions stay inside the safe zones.

Before publishing, finding 1 needs one change: the footer text is too small and too faint for the line the plan relies on.

Separately from the artwork, gate G3 is still not met (finding 2). The landing pages still say "Indian history", but the ad copy says "modern Indian history". Don't publish until G3 is met.

## Scope
- Images (scratchpad `ads/`):
  - `upsc-v1-feed-1080x1350.png`
  - `upsc-v1-story-1080x1920.png`
  - `mpsc-v1-feed-1080x1350.png`
  - `mpsc-v1-story-1080x1920.png`
- Their source, `render-ads.js`.
- The plan: `marketing/examstdy/ads/2026-11-17-launch-campaign.md` sections 4.0 and 5, read from `origin/phase-4c`.
- My earlier review: `reports/compliance/2026-11-17-launch-campaign.md`.
- The content audit: `reports/content/2026-11-18-ad-items.md`.
- Pack data at the deployed commit `origin/production` `9dbaecf`:
  - `packs/{upsc-pre,mpsc-pre}/{manifest,pack}.json`
  - `content-dist/csat/*.en.json`
  - `core/runner.js`
- Not reviewed: V2, V3 and V4, the primary text as it will be typed into Ads Manager, and the audience setup. The starter test runs UPSC only. The MPSC images are checked here but were prepared for the next test.

## Checks that passed
| Check | Result |
|---|---|
| Age line | "For students 18+" is in the footer on all four images. The primary text and Description carry the full line (section 5). |
| Per-exam disclaimer | "Independent practice, not affiliated with UPSC" / "...MPSC" is on all four images and matches the section 5 footer text word for word. |
| No "official", "real questions", "PYQ", "past papers", "previous year" | None, in the images or in `render-ads.js`. |
| No rank, selection, score or usage claims; no fear or urgency | None. |
| No SAT®, PSAT, GRE® | None. "CSAT" is UPSC's own name for Paper II, and the MPSC pack calls it "Paper II (CSAT)" (`packs/mpsc-pre/pack.json:673`). That is not a use of the College Board mark. |
| No exam-body logos, emblems or buildings | None. The only logo is ExamStdy's own (`marketing/examstdy/assets/profile-400.png`). The orange and pink pills are our palette (section 5), not UPSC or MPSC branding. |
| Exam names used descriptively | "UPSC Prelims · CSAT practice" and "MPSC Prelims · CSAT practice" describe what the practice is for, and the word "practice" sits in the pill itself. |
| No people, before/after, or personal attributes (Meta Advertising Standards, https://transparency.meta.com/policies/ad-standards/, "Privacy Violations and Personal Attributes" section, re-checked today) | No people. Nothing asserts or implies the viewer's age, finances, education status or other attributes. "For students 18+" says who the product is for. |
| No "free", no prices | The images don't say "free", so the G13 "free" rule needs no image change if `plans` or `paywall` turns on. |
| Correct answer and explanation | Both match the shipped items exactly (see finding 4). The key is correct: I re-solved both. |
| MPSC item not from Decision Making | `csat:uwz23z734l` is in `csat.numeracy`. |
| Safe zones (Stories and Reels: top 250, bottom 340, right 120) | Measured on the pixels: on both story images, content sits at x 64–895 (limit 959) and y 316–1569 (allowed 250–1579). The only thing above y 250 is the 12 px decorative gradient bar at the very top (finding 7). |
| Text size | The main text is 44–56 px, the explanation is 34 px and the pill is 34 px. The brief's 40 px minimum is met for the stem and options. The explanation strip is 34 px, slightly under 40, but section 5 calls it a one-line strip and it reads easily. Note only. |
| Contrast | Footer text: #ffffff on #1e1b3a is 16.5:1, and #d9d6ee on #1e1b3a is 11.6:1. |
| File metadata | The PNGs carry only IHDR, IDAT and IEND chunks, so no paths or names are embedded. |
| Fonts | Inter (SIL Open Font License), rendered into the image. That is fine for ad use. |

## Findings

**1. Footer legibility: enlarge before publishing. Severity: fix before publish (minor).**
- **Rule:** section 5 says the footer strip "must still be legible". My 2026-11-17 review (C3, C4) moved the age line and the disclaimer into the image *because* most placements hide or cut the primary text and Description. Two sources back this up:
  - ASCI's disclaimer guideline: disclaimers must be legible to an average consumer on the device where the ad is seen. Re-check the exact size rules at https://www.ascionline.in, because I could not confirm the numbers today.
  - Truth in advertising: a qualifier has to be clear and conspicuous.
- **Where:** `render-ads.js` `.ft` (26 px feed, 27 px story) and `.ft span` (the disclaimer part is weight 400 in the lighter #d9d6ee).
- **Risk:** a 1080-wide image shows at about 390–430 points wide on a phone, so 26 px renders at about 9–10 pt. The disclaimer is also the visually weakest text on the card: lighter weight and lighter colour than the domain and age line next to it. On the feed images the line also wraps, leaving "UPSC" / "MPSC" alone on the second line. Read at a glance, that becomes "...not affiliated with" followed by an orphaned exam name. This line is the main hedge for the descriptive use of "UPSC"/"MPSC" (open question 2), and it carries the 18+ signal (DPDP s.9(3)). It shouldn't be the hardest thing on the card to read.
- **Fix (no copy change):**
  - Set the footer to at least **32 px**, all of it **weight 600 in white**, so the disclaimer is no fainter than the rest.
  - Break the line before "Independent practice", so the domain and age sit on line 1 and the whole disclaimer on line 2.
  - There is room. On the feed images about 170 px of empty space sits between the explanation strip and the tagline. On the story images the footer can grow upward if the gaps above it shrink, but its bottom edge must stay at or above y 1579.
  - Re-render, then re-measure the safe zones. The tester or designer can do this; it doesn't need another G12, as long as the text is unchanged. Send me the new files if the layout changes beyond the footer.

**2. Landing-page coverage note still says "Indian history". Severity: publishing gate (G3), not the artwork.**
- **Rule:** truth in advertising. In India: Consumer Protection Act 2019 s.2(28), and the CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024 (re-check these).
- **History:** this is my 2026-11-17 finding C1. The revised G3 requires the landing page to match the ad.
- **Where:** `packs/upsc-pre/pack.json:808`, which reads "Practice so far covers Indian history and polity...". This wording is on `origin/production` `9dbaecf`, on `origin/phase-4c`, and live at `https://examstdy.com/packs/upsc-pre/pack.js` (fetched today). The MPSC pack has the same wording on phase-4c.
- **Risk:** the ad's primary text says "modern Indian history", but the landing page implies ancient and medieval history too, which has no questions.
- **Fix:** the developer changes both `coverageNote`s to "modern Indian history", deploys, and the tester re-checks G3 on a cold visit to `/upsc-pre/`. I haven't edited them.

**3. The added image line is true today. Keep it true. Severity: note.**
- **The line:** "One short practice set a day. A hint and an explanation for every question." It isn't in the section 5 table, but it repeats a claim already in the approved primary text.
- **Verification:**
  - At `9dbaecf`, the UPSC and MPSC manifests both list 99 items. All 99 have a non-empty hint string and a non-empty explanation string in `content-dist`.
  - `core/runner.js:347-350, 409-415` shows the Hint button whenever a hint exists.
  - "One short practice set a day" describes a suggested habit and doesn't claim a limit. The default set length is 10.
- **Two actions:**
  - Add the line to the section 5 table for A and B, so the copy of record matches the artwork.
  - The nightly content builder (render-content-agents) can add items. Before the ad goes live, and in each weekly report while it runs, re-run the hint-and-explanation count on the deployed manifests for `upsc-pre`. If any served item lacks either one, pause the ad or fix the item.

**4. Showing the answer. Severity: note.**
- **Accuracy:**
  - The images show the correct option marked and a condensed explanation. Both match the shipped items: `csat:szd2fq67i3` (key C 102) and `csat:uwz23z734l` (key C 8).
  - The runner shuffles question order, not option order (content report, and `core/runner.js:204-217`), so the letter "C" matches what a user sees.
  - The condensed explanations are faithful. The UPSC version leaves out "for n = 1 to 5", which is acceptable for a one-line strip.
- **Compliance:** Meta's policies don't object to showing an answer. It also avoids the "can you solve this?" bait-style framing.
- **Two side effects for the owner to accept:**
  - (a) These two items are now public. Anyone who saw the ad will get them right in the app. That slightly inflates that item's accuracy and the user's first-set level. Consider leaving them out of level placement, or accept the effect.
  - (b) An advertised item carries the most copying exposure. The content reviewer records condition C1 (an originality search before promotion) as met from the 2026-11-16 search, but no fresh search could be run today. Re-run the search for both items before scaling beyond the starter test (open question 3).

**5. Footer disclaimer is shorter than the pack notice. Severity: note.**
- The image says "not affiliated with UPSC". The pack notice says "not affiliated with, endorsed by or connected to the Union Public Service Commission (UPSC)", and the primary text says "not affiliated with or endorsed by UPSC". The image wording is the one approved in section 5, so it's acceptable.
- If finding 1's two-line layout leaves room, "Independent practice, not affiliated with or endorsed by UPSC" is stronger, since "endorsed" is the word that addresses implied approval. This is optional.

**6. "CSAT" and the College Board mark. Severity: note, no action.** "CSAT" contains the letters SAT, but it is UPSC's established name for the Civil Services Aptitude Test. It isn't a reference to the SAT® and doesn't suggest one. Don't style it "C-SAT" or put the SAT part in a different weight.

**7. Gradient bar in the Stories top zone. Severity: note.** The 12 px decorative bar at y 0–12 sits under Meta's progress bar and profile row. It carries no information, so it's fine if it's covered.

**8. MPSC images, for the next test. Severity: note.**
- **What's in order:** the item comes from numeracy, not Decision Making. "MPSC Prelims · CSAT practice" matches the MPSC pack's "Paper II (CSAT)". The item is served on `/mpsc-pre/`, at level medium.
- **One gap:** the image doesn't say the bank is shared with UPSC practice. Only the primary text does, and it gets truncated. That's acceptable, because the pill makes no claim about MPSC-specific content.
- **Before the MPSC test starts:**
  - Apply finding 1 to these images too.
  - Confirm the current MPSC Prelims scheme (Paper II still exists and is still qualifying).
  - Send the images back for G12 if anything changes beyond the footer.
  - The audience must still be 19–38 (C7).

**9. Text density. Severity: note.** Meta dropped its 20% image-text rule in 2020, so text density isn't a policy issue. Meta still suggests less text can deliver better, which is a performance question, not a compliance one.

## External requests found
None in the artwork. The images are static PNGs with no embedded links or metadata. `render-ads.js` runs locally (puppeteer-core, local Chrome, a local Inter CSS file and the local logo) and makes no network requests. Landing-page requests are unchanged from the 2026-11-17 review:
- examstdy.com (Render)
- Supabase
- accounts.google.com/gsi (sign-in only)
- desmos.com (calculator only)
- Meta's in-app browser (S6)

## Open questions for the owner or a lawyer
1. ASCI disclaimer size: does ASCI's current guideline set a minimum size or on-screen proportion for disclaimers in static social images? Source: https://www.ascionline.in, "Guidelines for Disclaimers". Finding 1 assumes "legible on a phone" and nothing stricter.
2. Still open from 2026-11-17 (question 3): can "UPSC"/"MPSC" be used in paid ads at all under the Emblems and Names (Prevention of Improper Use) Act 1950, given that the use is descriptive and carries a disclaimer? The artwork has no emblem, so the question is only about the name.
3. Owner: should a fresh originality search for `csat:szd2fq67i3` and `csat:uwz23z734l` run before any spend beyond the ₹4,200 starter test? I recommend it does.
4. Owner: should the two advertised items stay in the scored bank (finding 4a)?

## Coordinator follow-up (2026-11-18)
Finding 1 applied: footer 32 px, weight 600, white, line break before "Independent practice", disclaimer on its own line (kept the section 5 wording "not affiliated with UPSC/MPSC" so it fits one line; finding 5 not taken). Re-measured: story content y 316–1570, x ≤ 896; feed footer 2 lines. Only the footer changed. Final files: marketing/examstdy/ads/artwork/.
Finding 2 (landing page "modern Indian history") sent to the developer as a separate fix; G3 stays open.
