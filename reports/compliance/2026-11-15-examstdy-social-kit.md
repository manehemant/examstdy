# Compliance review: ExamStdy social media launch kit

- **Date:** 2026-11-15
- **Reviewer:** satprep-compliance-reviewer (finds risks only; this is not legal advice and nothing here is declared legally safe)
- **Verdict:** **BLOCK** for publishing the drafts as written. The kit is careful and most of it is sound. The blocks come from a few profile lines and one measurement proposal, and each has a small, specific fix (findings 1 to 4). Creating and securing the accounts (handles, 2FA, admins, moderation settings) is not blocked, as long as the profile copy is the corrected version.

## Scope

The six drafts in `marketing/examstdy/`, read line by line:
`setup-checklist.md` (184 lines), `brand-voice.md` (94), `calendar-30d.md` (157), `posts-week1.md` (433, including the author's self-check), `paid-plan-draft.md` (130), `visual-assets-brief.md` (99).

Cross-checked against:
- `content/csat`, `content/gre-q`, `content/gre-v` (every cited item ID: status, provenance, key), plus the review status of every bank
- `packs/*/facts.md` (pattern facts, non-affiliation wording, the ETS notice)
- `supabase/functions/_shared/brand.js` (the College Board notice)
- `index.html`, `privacy.html`, `config.js`, `script.js` (what a visitor's browser loads when they follow a post link)

No drafts were edited and no git operations were run.

Two rule pages could not be re-read today: the Meta "About advertising to teens" help page returned no body text, and the ASCI guidelines index returned the wrong page. The Meta and ASCI rules below therefore come from earlier knowledge and are marked **(re-check)**.

---

## Confirmation of the author's blocker

**Confirmed, and wider than stated.** No post, bio link, Story link sticker or Telegram or WhatsApp link may point to examstdy.com until both of these are true:
- the ExamStdy rename is deployed; today the site name is still "SAT Prep", which is the College Board name problem;
- every exam the linking copy names as available is actually practisable on the site.

The calendar's gate (`calendar-30d.md:7`, `posts-week1.md:7`) asks only for "the GRE and CSAT practice sets". That covers posts P4 to P8. It does **not** cover the profile bios, P1, P9 or the YouTube and WhatsApp descriptions. Those copies present JEE, NEET and UPSC GS practice as available, but the `phy`, `chem`, `math-in`, `bio` and `gs` banks are all `draft` (finding 1).

---

## Findings

Severity key: **BLOCK** = must be fixed before the item is published; **fix soon** = fix before that item goes out, or before the stated stage; **note** = advisory.

### 1. Profiles and P1 advertise practice that doesn't exist yet. BLOCK
- **Rule:** truth in advertising. ASCI Code Chapter I (truthful, not misleading) (re-check: https://www.ascionline.in/the-asci-code/); India CCPA Guidelines for Prevention of Misleading Advertisement in the Coaching Sector, 2024 (re-check); FTC Act s.5 for US reach.
- **Where:**
  - `setup-checklist.md:72-73` (Facebook bio): "Daily exam practice for JEE, NEET, UPSC, MPSC, GRE® and SAT®", with the Hindi version.
  - `:94-95` (Instagram bio): "Daily adaptive practice for JEE, NEET…".
  - `:122, 127` (YouTube): "daily practice for JEE Main and Advanced, NEET-UG… Try a free practice set".
  - `:168-169` (WhatsApp).
  - `posts-week1.md:21-23, 29, 31, 42` (P1 slides 1 to 3 and captions).
  - `:24` (P1 slide 4): "Full practice tests in each exam's pattern".
  - `:339` (P9): "Every question on ExamStdy…" across "JEE, NEET, UPSC, MPSC, GRE® and SAT®".
  - `visual-assets-brief.md:61` (Facebook cover pills).
- **Risk:** a JEE or NEET student follows the profile or post and finds no JEE or NEET practice. "Adaptive", "personal study plan" and "full practice tests in each exam's pattern" are product claims that must be true for each exam named.
- **Fix:** split the copy into "Practice now: GRE®, SAT®, UPSC and MPSC CSAT" and "Coming soon: JEE, NEET, UPSC and MPSC GS". The Telegram description (`setup-checklist.md:148`) already does this correctly ("JEE and NEET questions join soon"). Alternatively, widen the gate so these copies wait until the named banks are `reviewed` and live. Make P1 slide 6's "Live now" list name the packs that are live on the day. Show slide 4's "full practice tests" claim only for packs that have them.

### 2. The Facebook bio claims parent-visible progress before it exists. BLOCK
- **Rule:** as in finding 1; also the kit's own rule (`brand-voice.md:47`: until parent reports are live, say "parent reports are coming").
- **Where:** `setup-checklist.md:72` "with progress parents can see"; `:73` (Hindi) "ऐसी प्रगति जो माता-पिता भी देख सकें".
- **Fix:** "…parent progress reports coming soon" / "…माता-पिता के लिए प्रगति रिपोर्ट जल्द". The P1 and P10 wording ("coming with accounts") is already correct.

### 3. Meta Pixel on landing pages that children can reach. BLOCK (for the paid stage; the plan itself is marked not-to-launch)
- **Rules:**
  - DPDP Act 2023 s.9(1) and 9(3): verifiable parental consent for under-18s; no tracking, behavioural monitoring or targeted advertising directed at children. https://www.meity.gov.in/data-protection-framework (re-check the DPDP Rules 2025 commencement dates; the child provisions were reported as phased in about 18 months after notification).
  - COPPA 16 CFR 312 as amended: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule
  - UK Age Appropriate Design Code, standards 7 (default settings) and 12 (profiling): https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/
- **Where:** `paid-plan-draft.md:121`: "The landing pages may carry the Pixel for PageView and Lead only if they are adult/parent pages and a consent banner is in place."
- **Risk:** `/jee` and `/neet` "parent pages" are public URLs. The organic calendar sends 15 to 18-year-olds to the same site, and nothing stops a teen opening a parent page. A browser Pixel would send their IP, user agent, URL, `fbclid` and Meta cookies to Meta, which is tracking a child. A consent banner doesn't fix this, because an under-18 cannot give valid consent under DPDP. The Pixel would also be the first third-party tracker on the site. Today the site loads no ad or analytics script; the scan below found only Desmos and, once configured, Supabase.
- **Fix:** no browser Pixel anywhere on examstdy.com. Keep the Conversions API, server-side only, for accounts that passed the age gate as 18+, with consent captured and disclosed in `privacy.html`. The plan already proposes this for in-app pages; extend it to all pages. Lawyer question 1 covers whether a self-declared 18+ is enough.

### 4. The YouTube Hindi description names SAT® without the College Board notice. BLOCK (for that text)
- **Rule:** College Board trademark guidelines, non-affiliation notice wherever a mark is used. https://privacy.collegeboard.org/copyright-trademark/guidelines
- **Where:** `setup-checklist.md:127-129`. The body names "GRE® और SAT®", but the notice carries only the ETS sentence.
- **Fix:** append "SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product." in English, as with the ETS line.

### 5. The Instagram and WhatsApp bios name GRE® and SAT® with no notice. Fix soon
- **Rules:** ETS required notice (`packs/gre/facts.md:99`); College Board guidelines (link above).
- **Where:**
  - `setup-checklist.md:94-95` (Instagram). It has "Independent: not affiliated with any exam body", which is good, but not the ETS or College Board sentences. Instagram has no About field.
  - `:168-169` (WhatsApp description).
  - `:19` assumes WhatsApp channels have a "pinned message"; this wasn't verified.
- **Fix:**
  - Instagram: put the full notice in a "Start here" highlight and a pinned first post, and keep "Independent…" in the bio.
  - WhatsApp: confirm in the app whether channels support pinning. If they don't, put the short notice in the channel description, or drop the GRE® and SAT® names from it.

### 6. The JEE Advanced post uses the wrong one-liner. Fix soon
- **Rule:** descriptive use only, no implied affiliation; `packs/jee-adv/facts.md:5`.
- **Where:** the `calendar-30d.md:17` rule gives "Not affiliated with NTA, UPSC or MPSC" for all Indian-exam posts. Day 15 (`:114`) is about JEE Advanced, which is run by the IITs and the Joint Admission Board, not NTA.
- **Fix:** for JEE Advanced posts use "Independent practice. Not affiliated with the IITs or the Joint Admission Board (JAB)." Also add NMC to NEET posts as standard; P3 already does this.

### 7. "The GRE®" used as a noun. Note
- **Rule:** ETS marks used as adjectives (ETS trademark guidance; re-check https://www.ets.org/legal/trademarks.html).
- **Where:** `calendar-30d.md:117` "The GRE® in 1 hour 58 minutes"; `posts-week1.md:217` "GRE® Verbal · 10-second challenge" (acceptable).
- **Fix:** "The GRE® General Test in 1 hour 58 minutes". Never "GREs" or "GRE's"; `brand-voice.md:41` already says this.

### 8. Marathi text: one claimed source is wrong, so a native review is needed. Fix soon
- **Where:**
  - `brand-voice.md:34` says the name "राज्यसेवा पूर्व परीक्षा" is "taken word for word from `packs/mpsc-pre/facts.md`". It isn't: the string doesn't occur in facts.md or in the pack files.
  - `calendar-30d.md:93` P7 title "MPSC राज्यसेवा Prelims".
  - `posts-week1.md:252`: the exam name does match facts.md:36 word for word (verified).
  - `posts-week1.md:266`: "हे उत्पादन MPSC शी संलग्न नाही." is a shortened form of the facts.md:3 notice, which also says "किंवा आयोगाने त्यास मान्यता दिलेली नाही" (not approved).
- **Fix:** a native Marathi reviewer checks all of it before posting. Use the full facts.md:3 Marathi sentence, or record the reviewer's approval of the short form. Correct the source claim in `brand-voice.md:34`.

### 9. Hindi text needs a native review. Fix soon
- **Where:** `setup-checklist.md:73, 95, 127-129, 149, 169`; `posts-week1.md:44, 124, 163, 379-384, 413`.
- **Status:** I read every line and found no meaning that goes beyond the English, apart from finding 2. I can't certify grammar or tone, so a native Hindi speaker should review it before posting, as the kit already intends for questions.

### 10. The organic-month measurement must not add a tracker. Fix soon
- **Rule:** DPDP s.9; COPPA (no third-party tracking without consent); UK AADC.
- **Where:** `calendar-30d.md:157` ("site sessions by utm_source").
- **Risk:** the site has no analytics tool. Measuring sessions by UTM invites someone to add one (GA, Clarity, Hotjar and so on) on pages that teens and under-13s use.
- **Fix:** state in the calendar: "site sessions from first-party server logs only (count by `utm_source`; no third-party analytics). Any new analytics tool needs a compliance review first." UTM parameters in links are fine. Logs shouldn't keep `fbclid` or `igshid` beyond counting.

### 11. Paid copy promises features and "free" before they're confirmed. Fix soon (paid stage)
- **Rules:** ASCI Chapter I and its use of "free" (re-check); CCPA coaching-sector guidelines 2024 (re-check); Meta Advertising Standards (re-check https://transparency.meta.com/policies/ad-standards/).
- **Where:**
  - `paid-plan-draft.md:89` "a weekly progress report for you".
  - `:94` "One focused CSAT and GS practice set a day" (GS is draft).
  - `:89, 94, 99` "Free to start".
- **Fix:**
  - Add to the preconditions (`:8-15`): parent reports are live (for ad set A) and GS is live (for B and C).
  - "Free to start" must link to clear terms that say what stays free and what will cost money, and give the price with currency once paid plans exist.
  - Add "Independent; not affiliated with UPSC" to the primary text of the UPSC and MPSC ads (`:95` headline "Daily practice for UPSC Prelims"), so the ad can't read as a government ad.

### 12. Second-order data use in the paid plan. Fix soon (paid stage); needs a lawyer
- **Where:**
  - `paid-plan-draft.md:34`: targets "Parents (with teenagers 13–17)", which is Meta inferring that a child exists.
  - `:42`: uploads hashed adult emails as an exclusion list.
  - `:26`: `PracticeSetCompleted`. It's unclear whether this event is sent to Meta.
- **Fix:**
  - Keep `PracticeSetCompleted` first-party only, and never send learning-behaviour events to Meta.
  - Disclose CAPI and custom-audience uploads in `privacy.html`, with an opt-out. For EU and UK adults, get GDPR consent before sending.
  - Lawyer question 2 covers parent targeting.
- **What is right:** no ad set reaches under-18s; ad set E uses age and location only, with a hard minimum of 19; no engager or lookalike audiences. This goes beyond Meta's teen limits (Meta allows age and location only for under-18s since February 2023; re-check https://www.facebook.com/business/help/229435355723442).

### 13. The YouTube "made for kids" setting is the owner's legal declaration. Note
- **Rule:** COPPA, plus YouTube's made-for-kids requirements (FTC/YouTube settlement 2019; re-check https://support.google.com/youtube/answer/9528076).
- **Where:** `setup-checklist.md:136` "No, it's not made for kids".
- **Assessment:** exam prep for 15+ and adults, with calm, non-cartoon visuals, points to "not made for kids". The owner must confirm it, and set it per video as well.
- **Revisit if:** content ever aims at PSAT™ 8/9 (grade 8, ages 13 to 14) or at Olympiads for younger students (P1 slide 2, "Olympiads: planned"). Keep illustrations adult-styled (P10 brief `posts-week1.md:388` is fine).

### 14. Public comments and engagement from teens. Note
- **Rule:** UK AADC standard 7 (high privacy by default); DPDP s.9 (no behavioural monitoring).
- **Where:**
  - `posts-week1.md:188, 191` "Comment your answer".
  - `calendar-30d.md:25` Story quiz stickers.
  - `:134` (Day 30, aggregate poll results).
- **Assessment:** acceptable as drafted. The plan uses anonymous Telegram polls, no linked discussion group, no named results, and the auto-reply warning about personal details. Never export commenter or voter lists, and never build audiences from them; the paid plan already rules this out (`paid-plan-draft.md:43`). Suggest "react or answer in the poll" as the main CTA, with commenting optional.

### 15. Combined trademark notice wording. Note; a lawyer should confirm
- **Where:** `setup-checklist.md:21, 25, 27`.
- **Checked:**
  - The ETS sentence is exactly the required wording (`packs/gre/facts.md:99`).
  - The SAT sentence matches `brand.js:54-55` in substance ("registered by" is used instead of "registered or owned by"; acceptable, because only SAT® is named).
  - The NTA, MoE, NMC, IIT/JAB, UPSC and MPSC names match the facts.md notices.
- **Gaps:**
  1. PSAT is not named in the kit, which is correct. If it ever is, use the full brand.js notice, with PSAT/NMSQT in full and the National Merit Scholarship Corporation sentence (the checklist says this at `:29`).
  2. The final sentence, "All practice questions are written for ExamStdy; none are taken from past papers", is a standing factual claim. It is true today: every bank has `pyq: null`, apart from one retired math-in item with pyq metadata. It must be kept true. Add to the content workflow that no item with `pyq` set or of kind `pyq-inspired` ships while this notice is live.
  3. Whether "JEE", "NEET", "JoSAA" or the UPSC/MPSC names are registered marks wasn't checked (lawyer question 4).

### 16. Small accuracy points. Note
- **P3 slide 5** (`posts-week1.md:111`): "NEET and JEE Main share the same Physics and Chemistry chapters". Facts.md:58 supports this for NEET 2026 and JEE Main 2027, with NEET's added scalars and vectors. Add the years ("NEET 2026 and JEE Main 2027 syllabi") until the NEET 2027 syllabus is out.
- **P2 "13 languages"** (`:74`): verified (`packs/jee-main/facts.md:27`). Fine to state; adding "English, Hindi and 11 regional languages" is optional.
- **P9 "every question… has an explanation and a hint"** (`:334, 339`): true for all 190 reviewed csat, gre-q and gre-v items. The SAT bank (`questions.js`) wasn't checked item by item; check it before the claim covers SAT.

---

## Sample questions: provenance check (rule 4)

All **39** item IDs cited in `calendar-30d.md` and `posts-week1.md` exist, are `review.status: "reviewed"`, are not retired, have `provenance.pyq: null` and have source kind `original`. Of these, 30 were authored and 9 came from seeded generators. The verbal items are recorded as "not derived from ETS material". Every answer the kit prints matches the item's key, including the letter positions of the GRE text-completion items and all four WhatsApp digest answers. No sign of copying, so the content reviewer doesn't need to be involved.

IDs checked: csat kd7xot35lm, 8wrzg53lh6, jfdwotj9f8, j0a474pvi4, tihfp6yx26, sq7hofm2rl, psg542zq2q, ud929swbht, sil0psj7lc, 7ds531tuu0, m3uepl3dl4, 3qfws9zrab, l8oeompv2x, szd2fq67i3, hf3xbk8dcb, o7zq8of35x, ntvopvzryn, knv9aokktj, uwz23z734l, 08wtog6jhs; gre-v xgmbynpusy, hgrxdcxm4c, wlhkhlq78n, 2eqt3dlfix, unzfg24a91, x512bpyjs0, fnda7za5aq, 9x0s8jqwaz, 3528o0jktk; gre-q 8ufywoaevq, yxzp77tb23, 9tsk6glgki, l0yu6kr0lq, ccuo8xu3t8, e2podovykk, xgj2o15mik, 0g2kdzknlx, mdtobpukao, h47v1r79ya.

The pattern facts in P2, P3, P4 and P7 match `packs/jee-main`, `neet`, `upsc-pre` and `mpsc-pre` `facts.md`: counts, marking, CSAT 33%, the MPSC ¼ penalty and decision-making exception, about 12 candidates per post, and the JEE dates. The kit's "date check" flags are appropriate.

## What the kit does well (no action)

- No results, rank, selection, topper, testimonial, usage-number, urgency or fear claims anywhere. The "Don't say" list (`brand-voice.md:38-50`) matches ASCI and CCPA risks.
- Score wording: "An estimate, not an official score" (P1).
- No exam names in the brand name, handles, Page name or Instagram name field. No exam-body logos or emblems.
- Under-18s are reached only organically. Paid audiences are 19+ or 21+ with hard age controls, and no engager or lookalike audiences.
- Fictional names only; illustrations or hands-only footage; no real students.
- Wellbeing rules: no posting after 22:30 IST, calmer tone before exams, no question on exam day.

## External requests found

Social posts make no requests to the site themselves. Following a post link to examstdy.com loads:

| Domain | Purpose | Data it could receive |
|---|---|---|
| examstdy.com (Render) | The site itself | IP, user agent, full URL with UTM parameters and any `fbclid`/`igshid` added by Meta (server logs) |
| www.desmos.com (`script.js:3993`) | Graphing calculator script, loaded when the calculator is used | IP, user agent, referrer (the page URL), API key. A production key and paid-product terms are needed before charging (rule 9) |
| Supabase (`config.js:14`, empty today) | Accounts and sync once configured | Account and progress data (covered by the existing privacy notice) |
| Meta Pixel / CAPI (proposed, `paid-plan-draft.md:121`) | Ad measurement | IP, UA, URL, cookies (Pixel); hashed email, IP, UA, event (CAPI). See finding 3 |

The platforms the kit uses (Meta, YouTube, Telegram, WhatsApp) collect their own users' data under their own terms. ExamStdy receives only aggregate insights under this plan.

`privacy.html:43` still reads "Last updated: [date]", and `brand.js` `privacyEmail` is a placeholder (`setup-checklist.md:76`). Both must be complete before any post links to the site.

## Open questions for the owner or a lawyer

1. **DPDP s.9 and age assurance:** is a self-declared birth year at the age gate enough to treat an account as adult for sending Conversions API events to Meta? What verifiable parental consent mechanism will India accept for under-18 accounts? Also confirm the DPDP Rules 2025 commencement dates for ss.6 and 9, and whether any Fourth Schedule exemption (educational purposes) could apply to ExamStdy. It probably doesn't, because ExamStdy is not an educational institution.
2. **Parent progress reports and s.9(3):** could reports to a consenting parent about an under-18's practice count as "behavioural monitoring" of a child? Is targeting ads at adults Meta identifies as "parents of teenagers" compatible with s.9?
3. **CCPA Coaching Sector Guidelines 2024:** does an online practice platform count as "coaching" under them? If so, which disclosure duties apply to the ads and the site (fees, refund terms, faculty claims)?
4. **Trademarks:** are "JEE", "JEE Main", "JEE Advanced", "NEET", "JoSAA", "UPSC" and "MPSC" registered marks, and is the combined notice (`setup-checklist.md:21`) enough for descriptive use in India and abroad? Confirm the College Board and ETS wording, which `brand.js` already flags for a lawyer.
5. **YouTube made-for-kids:** the owner should confirm the "not made for kids" declaration (finding 13).
6. **Meta ad review:** will Meta treat "Daily practice for UPSC Prelims" as implying a government affiliation, given its policies on government-related ads? Re-check Meta's current teen-targeting help page and Advertising Standards before the first campaign.
7. **ASCI:** re-read the current ASCI Code and education-ad guidelines; the source page couldn't be fetched today.
8. **UK/EU:** before any non-India paid campaign, confirm GDPR consent for CAPI events and the parental consent age in each target country.

## Conditions to move to PASS

1. Fix findings 1, 2 and 4 in the profile and post copy.
2. Strike the browser-Pixel clause from `paid-plan-draft.md:121` (finding 3).
3. Keep every site link off until the rename is deployed, the linked exams are live, and `privacy.html` and the support email are complete.
4. Native Hindi and Marathi review recorded (findings 8 and 9).
5. Findings 5, 6, 10 and 11 fixed before the posts or stages they affect.

Then send the revised batch back for a re-check.
