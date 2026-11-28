# Compliance re-check: ExamStdy social media launch kit (revised)

- **Date:** 2026-11-15
- **Reviewer:** satprep-compliance-reviewer (finds risks only; this is not legal advice and nothing here is declared legally safe)
- **Previous review:** `reports/compliance/2026-11-15-examstdy-social-kit.md` (BLOCK, 16 findings)
- **Verdict:** **PASS WITH CONDITIONS.** Every original finding the author took on is fixed in the text. One new problem came from the edits (R1): the "corrected profile copy" that the owner may use **now** says "Practice now: GRE®, … CSAT" and carries site links, although those exams aren't live and the gate forbids links. With a pre-launch profile variant (conditions A1 to A3 below), the owner can create the accounts. Posting waits for the conditions in list (b).

## Scope

The revised drafts in `marketing/examstdy/`, re-read in full: `setup-checklist.md` (218 lines), `brand-voice.md` (104), `calendar-30d.md` (158), `posts-week1.md` (445), `paid-plan-draft.md` (144), `visual-assets-brief.md` (105). Each was checked against the 16 findings of the first review, and the new and changed text was read line by line for new problems. The item IDs, facts and external requests from the first review were not re-run, because no new item IDs or facts were added. The sample questions are the same IDs, all `reviewed`, with `pyq: null`. No drafts were edited and no git operations were run.

---

## Status of the original findings

| # | Finding | Status | Evidence |
|---|---|---|---|
| 1 | Profiles and P1 advertised practice that doesn't exist | **Fixed in the text; one gap (see R1)** | "Practice now: GRE®, SAT®, UPSC & MPSC CSAT / Coming soon: JEE, NEET, GS" in `setup-checklist.md:90-91, 114-115, 143, 148, 189-190`, `posts-week1.md:21-26, 31, 44, 380`, `visual-assets-brief.md:61-66`. P1 slide 4 names full tests only per pack (`:24`). P1 checks per exam that the adaptive set, plan and chart work (`:17`). JEE and NEET posts use "Follow" (`calendar-30d.md:7, 56`). Day 13 and Day 20 are limited to live exams (`:60, 72`). There are swap-in variants by stage (`setup-checklist.md:202-212`). |
| 2 | Facebook bio claimed parent-visible progress | **Fixed** | `setup-checklist.md:90-91` now has "Coming soon: … parent progress reports"; `brand-voice.md:53` |
| 3 | Browser Pixel on landing pages | **Fixed** | `paid-plan-draft.md:25, 133, 142`: no browser Pixel anywhere; Conversions API only for 18+ age-gated accounts; privacy disclosure is precondition 7 (`:16`) |
| 4 | YouTube Hindi description lacked the College Board notice | **Fixed** | `setup-checklist.md:150` |
| 5 | Instagram and WhatsApp bios named marks with no notice | **Fixed** | Instagram "Start here" highlight and pinned post (`setup-checklist.md:116, 119`; `visual-assets-brief.md:86-87`). WhatsApp descriptions now name no GRE® or SAT® mark, pinning is marked unverified, and digests carry the notice (`setup-checklist.md:189-191`; `calendar-30d.md:106`). |
| 6 | JEE Advanced used the NTA one-liner | **Fixed** | `setup-checklist.md:42`; `brand-voice.md:59`; `calendar-30d.md:17, 67` |
| 7 | "The GRE®" used as a noun | **Fixed, one leftover (R3)** | Day 18 now reads "The GRE® General Test…" (`calendar-30d.md:70`); rule at `brand-voice.md:60` |
| 8 | Marathi: false source claim, short notice | **Fixed in the text; review still to do** | False claim corrected (`brand-voice.md:36-40`). P7 uses the full facts.md:3 sentence (`posts-week1.md:270`), which I checked character for character against facts.md:3. Native review is required (`:252`). |
| 9 | Hindi needs native review | **Marked; review still to do** | Every Hindi line carries "needs native review" |
| 10 | Organic measurement could add a tracker | **Fixed** | `calendar-30d.md:110`: first-party server logs only; no new analytics tool without review |
| 11 | Paid copy promised features and "free" | **Fixed** | `paid-plan-draft.md:17-21` (preconditions 8 and 9), `:95-111` (no parent-report or GS promise; non-affiliation lines; "free" only with published terms) |
| 12 | Second-order data use in the paid plan | **Fixed (lawyer still needed)** | Parent targeting only if the lawyer clears it (`:40`); `PracticeSetCompleted` and all learning events stay first-party (`:32, 134`); custom-audience consent and disclosure (`:135`) |
| 13 | YouTube made-for-kids declaration | **Open, left to the owner (by design)** | `setup-checklist.md:157`, `:218` |
| 14 | Teen comments and engagement | **Fixed** | Poll, quiz sticker or reaction first (`brand-voice.md:62`; `calendar-30d.md:18`; `posts-week1.md:192, 195`) |
| 15 | Combined notice; the "no past papers" claim | **Wording fine; workflow rule still to add** | `setup-checklist.md:45` says to add the rule to the content workflow "before the notice goes live". This is an open action, not yet done (condition B5). |
| 16 | Accuracy points | **Fixed** | P3 names the years and the scalars-and-vectors difference (`posts-week1.md:115, 137`). P9 limits the hint claim to the reviewed csat, gre-q and gre-v items (`:328, 338, 343`). |

---

## New findings from the revision

### R1. The profile copy for creating accounts now claims live practice and carries site links. Fix before creating the accounts
- **Rule:** truth in advertising, ASCI Chapter I (re-check https://www.ascionline.in/the-asci-code/); the kit's own gate (`setup-checklist.md:6-15`); College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines).
- **Where:** `setup-checklist.md:17` says accounts "may go ahead now, using the corrected profile copy below". `:208` labels that copy "**Now** (SAT live; GRE and CSAT before the first link)". But the copy itself says:
  - "Practice now: GRE®, SAT®, UPSC & MPSC CSAT" (`:90, 114, 143, 148`; WhatsApp "UPSC & MPSC CSAT and more" `:189`; Telegram `:169`);
  - site links in the Facebook Website field and "Learn more" button (`:93-94`), the Instagram link (`:117`), the YouTube links (`:139`), the Telegram description "Try a free set: examstdy.com" (`:169`) and the WhatsApp description (`:189`);
  - the Facebook cover with "Practice now" pills and "examstdy.com" (`visual-assets-brief.md:61-64`).
- **Risk:** profiles are public the moment they are created. Today GRE and CSAT aren't on the site, and the only live product is still branded "SAT Prep". So a public profile would claim practice that doesn't exist, and send visitors to a site that carries "SAT" in its name. This is the exact situation the gate exists to prevent.
- **Fix:** add a **"Pre-launch" stage** above "Now" in the bio-variants table (`:206-210`), used from account creation until the gate is ticked:
  - Bios: "Daily exam practice is coming: GRE®, SAT®, UPSC & MPSC CSAT first, then JEE, NEET, GS. Follow for a daily question. Independent: not affiliated with any exam body." (Check the length per platform; on Facebook, put the notice in About.)
  - Facebook Website field empty and no "Learn more" button; no Instagram or YouTube site link; no "examstdy.com" in the Telegram and WhatsApp descriptions.
  - The Facebook cover without "Practice now" pills or the URL (a "coming soon" variant).
  - Swap to the "Now" stage, links included, only when every gate box is ticked.

### R2. The Telegram template carries a site link, but Telegram runs before the gate. Fix before the first Telegram post
- **Where:** `calendar-30d.md:7` allows Telegram and Instagram Stories to run before the gate, "with no site link". But the Telegram message template keeps "Practise more like this: examstdy.com/…" (`calendar-30d.md`, Telegram template, the line beginning "Practise more like this"). Story B also has a "link sticker to examstdy.com" (`:26`).
- **Fix:** add a pre-gate template variant without the link line, and Story B without the link sticker, until the gate is ticked. GRE questions posted before the gate still need the short ETS line, which the template already has.

### R3. "GRE® is…" used as a noun in WhatsApp digest #3. Note
- **Where:** `calendar-30d.md:103`: "GRE® is 1 h 58 min, five sections".
- **Fix:** "The GRE® General Test takes 1 h 58 min, in five sections." This digest names GRE®, so it carries the ETS line, as `:106` already requires.

### R4. Leftover wording. Note
- `calendar-30d.md:40` still says "the 'Live now' slide"; P1 now calls it "Practice now". Align the wording so nobody looks for the old slide.
- `visual-assets-brief.md:87`: the sentence "Each is a white line icon on its exam accent fill…" belongs to the highlight covers (`:85`), not to the pinned notice post. This is editorial only.
- P9's caption footer (`posts-week1.md:347`) carries the College Board sentence, although the caption no longer names SAT®. This is harmless and can stay or go.

### R5. "Free" claims must be re-checked when accounts or paid plans launch. Note
- **Where:** "free demo sets" and "Try a free practice set" (`posts-week1.md:26, 37, 44, 161, 234, 268, 417` and the calendar CTAs).
- These are true today: the demo has no paid tier. When accounts or paid plans go live, every organic "free" line must match the published free-tier terms, as `paid-plan-draft.md:21` already requires for ads.

---

## What must happen before each step

### (a) Before creating the accounts with the profile copy
1. **A1.** Use a pre-launch profile variant (R1): no "Practice now" claims, no site links or URLs in any field, bio or cover, and "Follow for a daily question" as the only CTA.
2. **A2.** Post Hindi bio and description variants only after native review. Until then, use the English versions only.
3. **A3.** Put the full trademark notice in the Facebook About section and the YouTube About section. Pin it on the Telegram channel. On Instagram, put it in a "Start here" highlight and a pinned post; for now, those must not contain the "Practice now" lines or a site link. Keep the WhatsApp description free of marks.
4. **A4.** The owner personally confirms the YouTube "No, it's not made for kids" declaration (finding 13).
5. Security set-up as drafted (2FA, second admins, moderation word lists, reviews off, no linked Telegram discussion group). No ad account, Pixel or Conversions API.

### (b) Before the first post
**Before any post at all**, including the no-link Telegram and Stories posts allowed before the gate:
1. **B1.** Use the pre-gate Telegram template and Story B variant without links (R2). GRE questions carry the ETS line.
2. **B2.** Record native Hindi review (and native Marathi review for MPSC posts) for any post that contains those languages, or post English-only.
3. **B3.** Get the owner's explicit yes on the batch.

**Before any post that links to examstdy.com, or before switching profiles to the "Now" stage**, every box in `setup-checklist.md:8-15` must be ticked:
4. **B4.** The rename is deployed, with "ExamStdy" in brand.js, the manifest and the titles, and the multi-exam notice in the site footer.
5. `privacy.html` "Last updated" is filled in, and the support email is set.
6. GRE® and UPSC/MPSC CSAT practice are live and work on examstdy.com. P1 and every "Practice now" line list only what is live that day. The adaptive set, plan and chart claims in P1 hold for each listed exam (`posts-week1.md:17`), or the line is dropped.
7. **B5.** The "no item with `pyq` set or of kind `pyq-inspired` ships" rule is added to the content workflow before the full notice ("none are taken from past papers") goes live (finding 15).
8. "Date check" facts are re-verified in the week of posting (JEE Main Session 2 notice, the UPSC CSE 2027 notice on 13 Jan 2027, the NEET 2027 bulletin).
9. Fix R3 before digest #3 goes out.

**Paid campaigns** stay not-to-launch until every precondition in `paid-plan-draft.md:8-21` is met, the lawyer has read the measurement plan, and the final ads have had a compliance verdict.

## Open questions for the owner or a lawyer (carried forward, unchanged)

1. Whether a self-declared 18+ age is enough for sending Conversions API events; the DPDP Rules 2025 commencement dates for ss.6 and 9; and whether any educational exemption applies.
2. Whether parent progress reports, and targeting ads at "parents of teenagers", count as behavioural monitoring or targeting under s.9(3). The paid plan now waits for this answer (`paid-plan-draft.md:40`).
3. Whether the CCPA Coaching Sector Guidelines 2024 apply to ExamStdy.
4. The trademark status of JEE, NEET, JoSAA, UPSC and MPSC, and whether the combined notice is enough; the College Board and ETS wording.
5. The YouTube made-for-kids declaration (owner).
6. Whether Meta's ad review would read "Daily CSAT practice for UPSC Prelims" as implying government affiliation.
7. Re-read the ASCI code and Meta's teen-ads page; neither source page could be fetched on 2026-11-15.
8. GDPR consent for Conversions API events before any EU or UK campaign.
