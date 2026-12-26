# Compliance review: ExamStdy live social profiles and draft pinned post

- **Date:** 2026-11-15
- **Reviewer:** satprep-compliance-reviewer. This report finds risks. It is not legal advice, and it does not declare anything legally safe.
- **Verdict:** **BLOCK.** Do not publish the pinned post as drafted. Today, change the two live bios and the Facebook cover to the replacement text below.
  - The live Facebook bio, the live Instagram bio and the live cover do not use the "Pre-launch" copy that the previous review cleared (`setup-checklist.md:5-16, 106, 130, 227-229`; `visual-assets-brief.md:61-64`). Instead, they bring back problems that review had already fixed: features described as live when they aren't, a parent-progress claim, exam pills plus a URL on the cover, and ETS or College Board marks with no notice on the same surface.
  - Once M1 to M6 are done, this becomes **PASS WITH CHANGES**, and the S items should follow soon.

## Scope

- `marketing/examstdy/live-profiles.md`: the live Facebook bio, the Instagram name and bio, the account-setup facts, and the draft pinned-post caption. Each was read line by line.
- Images I opened and looked at: `assets/profile-1080.png`, `assets/fb-cover-1702x630.png` and `assets/pinned-post-1080x1350.png`. I also read `assets/render.js` to get the exact text on the images.
- The agreed rules: `brand-voice.md`, `setup-checklist.md`, the compliance frame in `paid-plan-draft.md`, the "Trademark" section of `packs/gre/facts.md` and `supabase/functions/_shared/brand.js`. I also read the previous reviews (`2026-11-15-examstdy-social-kit.md`, `-recheck.md` and `2026-11-15-rename-tour-release.md`).
- Sources I re-checked today:
  - ETS trademark guidelines, https://www.ets.org/legal/trademarks.html (read with curl).
  - College Board trademark guidelines, https://privacy.collegeboard.org/copyright-trademark/guidelines.
- The live site, https://examstdy.com, checked read-only today. Its `brand.js` now says `NAME = "ExamStdy"`, its meta description is the F1-fixed text, `/gre` returns 404, `privacy.html` still says "Last updated: [date]", and `privacyEmail` and the operator name are still placeholders.
  - **Correction to the brief:** the site no longer shows the pre-rename name. It still offers SAT Suite practice only, and the gate items for privacy, the support email and GRE/CSAT are still open.
- I edited no files apart from this report, and ran no git write operations.

## What the sources say (relevant extracts)

- **ETS:** marks "should never be displayed alone. The trademark should be used as a proper adjective (never a noun) and should be followed by the appropriate registry symbol and generic term." They "should not be emphasized or be more prominent or eye-catching than any other word". Use ® "the first and most prominent time". The notice "should appear on your material(s) in a legible print size". Marks may not be used in a "company or brand name, product name, domain name ... social media username ... or advertising keyword".
- **College Board:** use SAT® as an adjective before a generic noun. Don't use the mark in "company names, taglines, slogans, social media pages, domain names ... or meta tags". For "ads, and promotional material", put the footnote "on the same surface as the mark". On websites, a "terms or legal notice section" does **not** satisfy the footnote rule. "Search engine and online advertising use is not allowed, including ... Facebook ads." The guidelines say nothing specific about social media posts.

**Does a bio count as a "headline"?** Not in the ETS "title" sense, which means the name of a product or publication. A bio is also not a name or a handle, which is where both owners ban the marks outright. But a bio is promotional material on the profile surface. ETS wants the notice on the material, and the College Board wants it on the same surface, and says a separate legal or terms section does not count. A 101- or 150-character bio cannot hold either notice (the ETS sentence alone is 88 characters).

So naming GRE® or SAT® in a bio always carries some leftover risk. A Facebook About section or a pinned post one tap away lowers that risk, but by the College Board's own website analogy it may not remove it. The lowest-risk option is a bio with no marks (the "mark-free" options below). Using the marks in adjective form, with the notice one tap away, is the owner's call (open question 1).

**Does the cover image need the notice nearby?** Yes, if it shows the marks. The cover is promotional material, and the College Board wants the footnote on the same surface. The About tab is a separate tab and, under the College Board's website rule, would not count. ETS wants the notice "on your material(s)". The cleared pre-launch cover (brief 2a) shows no exam names at all, which avoids the question.

---

## Must fix (before the pinned post, and today for the live items)

### M1. Facebook bio claims live practice for six exams and "progress parents can see". BLOCK (live now)
- **Rules:**
  - Truth in advertising: FTC (https://www.ftc.gov/business-guidance/advertising-marketing); India's Consumer Protection Act 2019 and the CCPA misleading-ads and coaching guidelines (https://consumeraffairs.nic.in/); ASCI Chapter I (https://www.ascionline.in/the-asci-code/).
  - DPDP Act 2023 s.9(3), no behavioural monitoring of children (https://www.meity.gov.in/data-protection-framework).
  - `brand-voice.md:53, 61`; `setup-checklist.md:106, 229`.
- **Where:** `live-profiles.md`, Facebook Page bio: "Daily exam practice for JEE, NEET, UPSC, MPSC, GRE® and SAT®, with progress parents can see." (92 characters)
- **Risk:**
  - Only SAT Suite practice exists, and the site isn't linked yet. JEE, NEET, UPSC, MPSC and GRE practice isn't live.
  - Parent progress reports don't exist, because accounts aren't deployed. The first review already flagged this exact claim (finding 2).
  - "Parents can see progress" is the monitoring framing that brand-voice bans for under-18s until the lawyer answers the s.9(3) question.
  - GRE® and SAT® are used as nouns with no generic term, and the notice is not on the same surface.
- **Fix (exact, 101 characters max):**
  - Preferred (adjective form): `Coming soon: daily practice for UPSC & MPSC CSAT, GRE® and SAT® tests, then JEE, NEET, GS.` (90)
  - Lowest risk (mark-free): `Daily exam practice, coming soon. Follow for a daily question. Not affiliated with any exam body.` (97)
  - Keep the full pre-launch notice in About, and confirm it was actually pasted. `live-profiles.md` says "owner to confirm".

### M2. Instagram bio says "Daily adaptive practice", in the present tense, for all six exams. BLOCK (live now)
- **Rules:** the same truth-in-advertising sources as M1; ETS adjective rule; College Board adjective rule; `setup-checklist.md:130, 229`.
- **Where:** `live-profiles.md`, Instagram bio: "Daily adaptive practice for JEE, NEET, UPSC, MPSC, GRE® & SAT®. A question a day, explained. Independent: not affiliated with any exam body." (140)
- **Risk:**
  - "Adaptive" is true only of the SAT Suite demo on the site ("Practice that adapts to you", brand.js tagline). The bio offers adaptive practice for five exams that have nothing live.
  - "A question a day, explained" is presented as if it is already happening, but no posts exist yet.
  - "GRE® & SAT®" are used as nouns.
  - The non-affiliation line is good, but it doesn't replace the ETS and College Board notices.
- **Fix (exact, 150 characters max):**
  - Preferred: `Coming soon: practice for UPSC & MPSC CSAT, GRE® & SAT® tests, then JEE, NEET, GS. Follow for a daily question. Not affiliated with any exam body.` (146)
  - Lowest risk (mark-free): `Daily exam practice, coming soon. Follow for a daily question. Not affiliated with any exam body.` (97)
  - If you use the preferred version, the "Start here" highlight and the pinned post must carry the full pre-launch notice (`setup-checklist.md:133`). Neither exists yet.

### M3. Facebook cover shows bare GRE®/SAT® pills, all six exams as current, and the URL. BLOCK (live now)
- **Rules:** ETS ("never displayed alone", "followed by ... generic term", "not ... more prominent or eye-catching", notice "on your material(s)"). College Board (footnote "on the same surface" for promotional material; legal sections don't count). Truth in advertising. The gate in `setup-checklist.md:20-32` (no URL before the gate). `visual-assets-brief.md:61-64` (2a: "No exam pills, no exam names, no URL").
- **Where:** `assets/fb-cover-1702x630.png` (from `render.js:29`). It shows "Daily practice for the exam you're preparing for", coloured pills JEE · NEET · UPSC · MPSC · GRE® · SAT®, and "examstdy.com".
- **Risk:**
  - Each mark sits alone in its own brightly coloured pill, with no generic term and no notice on the image.
  - The present-tense headline with six pills says all six can be practised now.
  - The URL takes visitors to a SAT-only site whose privacy notice still has "[date]" and placeholder contacts.
- **Fix:** replace it today with the cleared 2a cover. Wordmark "ExamStdy"; under it, "Daily exam practice. Coming soon."; then, smaller, "Follow for a daily question." No pills, no exam names, no URL. Alt text: "ExamStdy cover: Daily exam practice. Coming soon. Follow for a daily question." (`render.js` has no 2a variant yet; one needs adding.)

### M4. Pinned image: bare GRE®/SAT® pills with no notice on the image. Fix before posting
- **Rules:** the same ETS and College Board rules as M3; `visual-assets-brief.md:96-97` (the pre-launch pinned card carries the pre-launch notice as text).
- **Where:** `assets/pinned-post-1080x1350.png` (`render.js:33`). The pill row shows JEE · NEET · UPSC · MPSC · GRE® · SAT®, and there is no notice on the image.
- **Risk:** the caption carries the notice, but in the profile grid, in shares and in "Boost" previews, people see the image without the caption. The marks appear alone, with no generic term.
- **Fix:** remove the pill row, or limit it to JEE · NEET · UPSC · MPSC. Then add the pre-launch notice as text at the foot of the card, which the brief already requires. Use legible size and contrast: at least 24 px is advisable on a 1080-wide card, though the brief's general 40 px minimum can't fit the full notice, so the owner should accept a smaller size just for the notice. Keep "ExamStdy is coming." and "Follow for a daily question".
  - If GRE and SAT stay on the image, write them as text with a generic term ("GRE® General Test and SAT® exam practice"), not as pills, and keep the notice on the same image.

### M5. Pinned caption: "No past papers" before the workflow rule exists. Fix before posting
- **Rules:** truth in advertising; the gate box in `setup-checklist.md:28` ("the 'no past papers' rule is in the content workflow ... before the full notice with its last sentence goes live"); first-review finding 15 and condition B5.
- **Where:** `live-profiles.md`, caption paragraph 2: "... reviewed before it's published. No past papers."
- **Evidence:** the rule is still not written into the workflow. `ops/platform-plan.md:176` even allows "pyq-inspired" metadata. One item, `math-in:hhp0cqz2aj`, carries `provenance.pyq` (JEE Main 2022). It is `retired`, so nothing live is affected today, but nothing enforces the promise either. The originality check in `ops/backlog.md:50` is still a backlog item.
- **Fix:** remove "No past papers." from this post. Put the claim back ("None are taken from past papers.") only once the workflow rule is in place and enforced. That rule is: no item with `provenance.pyq` set, or of kind `pyq-inspired`, ships or is posted.

### M6. Pinned caption: marks used as nouns, and the non-affiliation line leaves out NMC, the IITs and JAB. Fix before posting
- **Rules:** ETS and College Board adjective rules; `brand-voice.md:59-60`; `setup-checklist.md:44-46, 56-58`.
- **Where:** caption line 1, "...UPSC and MPSC Prelims, GRE® and SAT®." Caption footer: "Independent practice; not affiliated with NTA, UPSC or MPSC."
- **Risk:** "GRE® and SAT®" are nouns. The caption names JEE (which covers JEE Advanced, run by the IITs/JAB) and NEET (which involves NMC), but the footer names only NTA, UPSC and MPSC, so the disclaimer is incomplete for the exams it names.
- **Fix (full replacement caption, Instagram and Facebook):**

> ExamStdy is coming: daily practice for JEE, NEET, and UPSC and MPSC Prelims, plus GRE® General Test and SAT® exam practice.
>
> One question a day, with a clear explanation, written for ExamStdy and reviewed before it's published.
>
> Follow to get the first question when we start.
>
> ExamStdy is an independent exam-practice platform, coming soon. It is not affiliated with, endorsed by or approved by the National Testing Agency (NTA), the Ministry of Education, the National Medical Commission, the IITs or the Joint Admission Board, the Union Public Service Commission (UPSC) or the Maharashtra Public Service Commission (MPSC). GRE is a registered trademark of ETS. This product is not endorsed or approved by ETS. SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, this product.
>
> #examstdy #examprep #studyplan

  (The notice is the pre-launch notice from `setup-checklist.md:46`, word for word. The ETS sentence is ETS's required wording, without ®.)

**Is the pinned post safe to publish now (no link)?** Not as drafted. With M4, M5 and M6 done, plus S1 (don't boost it) and the owner's yes, it is acceptable as a "coming soon" post. Leaving out the link is right: the site still offers only SAT Suite practice, and its privacy notice still has "[date]" and placeholder contacts. Also don't add the URL to the image or caption, and don't post it until M1 to M3 are live, so the profile it is pinned to doesn't contradict it.

---

## Should fix (soon)

### S1. Never boost or advertise posts or covers that name SAT® or GRE®. Fix soon
- The College Board bans use of its mark in "online advertising ... including ... Facebook ads". ETS bans its marks as "advertising keyword[s]". Meta shows a "Boost post" button on every Page post.
- **Fix:** add a line to `paid-plan-draft.md` (owner or campaign manager, not me): "No post, Reel or creative naming SAT®, PSAT or GRE® is ever boosted or used in ads." Mark the pinned post "do not boost".

### S2. A rule for DMs and comments from minors (DPDP s.9; COPPA if US under-13s write in). Fix soon, before the first post invites replies
- **Rules:**
  - DPDP Act 2023 s.9(1): verifiable parental consent before processing the personal data of anyone under 18. s.9(3): no tracking, behavioural monitoring or targeted ads directed at children.
  - COPPA (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule): applies to under-13s, including on actual knowledge. Instagram's minimum age is 13, but younger children do get through.
  - The UK AADC and GDPR Art. 8, if UK or EU teens write in.
- **Where:** `live-profiles.md`, Accounts table. The Instagram account is a public Business account, DMs go to the Business Suite inbox, and support@examstdy.com is shown. The Facebook auto-reply is drafted (`setup-checklist.md:118`), but nothing confirms it is switched on, and Instagram has no equivalent.
- **Risk:** a DM is personal data that ExamStdy receives and stores in Meta's inbox. Students aged 13 to 17 (and some under 13 on SAT) will write in, sometimes with their name, school, marks or phone number. Without a rule, an admin might ask for details, move the chat to WhatsApp or phone, keep the threads forever, or export them, and none of that has parental consent.
- **Fix (suggested rule for `brand-voice.md` or `setup-checklist.md`; the owner adds it):**
  1. Turn on the same auto-reply on Instagram and Facebook: "Thanks for writing. We reply within 1 working day. Please don't share your or a student's personal details (phone, school, marks, address) here."
  2. Reply only with general, public information (exam pattern, when practice launches). Never ask for age, phone, school, marks, location or photos. Never move a chat to WhatsApp, phone, Telegram DM or a personal account. Never start a DM yourself.
  3. If someone shares personal details anyway, don't repeat or use them. Reply in general terms, and delete the thread once it's resolved.
  4. If someone says they are under 13, reply once with general information only, collect nothing, and delete the thread.
  5. Parents asking about a child: answer in general terms. Send account or data requests to the support email only once the privacy notice names it and the address is monitored.
  6. Retention: archive and delete DM threads no later than 90 days after the last message (the owner sets the period and writes it in the retention policy). Never export DMs, commenter lists or voter lists, never build audiences from them, and never paste DMs into AI tools or other services.
  7. Leave Meta's automated "Business AI" or AI replies, lead forms, and any third-party inbox or scheduling tool off unless compliance has reviewed them first, because each one gives DM content to another processor.
  8. Never repost, screenshot or quote a student's DM or comment.

### S3. The support email is public, but the privacy notice doesn't name it or cover social channels. Fix soon
- **Where:** Instagram shows support@examstdy.com. The live `privacy.html` still says "Last updated: [date]", and `privacyEmail` is a placeholder (checked today).
- **Fix:** confirm the mailbox exists and is monitored. Before the "Now" stage, the privacy notice should name the support address and say how messages sent through social channels and email are handled and how long they are kept. This was already a gate item, and it is now more urgent because the address is public.

### S4. Confirm the Facebook About notice is actually live. Fix soon
- `live-profiles.md` says "owner to confirm it was pasted". Every surface that uses GRE® or SAT® relies on it.

### S5. Instagram name `ExamStdy · Daily Exam Practice`. Note
- It contains no marks, which is fine. "Daily Exam Practice" is a description of the brand, but it reads as an offer that already exists. That is acceptable as long as the bio makes clear it is "coming soon" (M2). No change needed.

### S6. "Reviewed before it's published". Note
- This is supported by the review statuses in the bank, but it becomes a promise about every social question. Only post items with status `reviewed` or higher. The pre-gate Telegram questions are covered by the same promise.

### S7. Profile picture. No issue
- A white "E" with a gradient arc. No marks, no exam-body logos, and nothing that suggests endorsement.

---

## Other checks (no finding)

- **Names and handles:** "ExamStdy", `@examstdy` and facebook.com/examstdy contain no GRE, SAT, JEE, NEET, UPSC or MPSC. Good.
- **JEE, NEET, UPSC and MPSC:** they are used descriptively, with no emblems and no "official". The pre-launch notice in M6 covers every body named. Whether they are trademarks is still open (open question 4 of the earlier review).
- **Hashtags:** `#examstdy #examprep #studyplan` are within the 3-to-5 rule and on no banned list.
- **Meta setup:** no ad account, Pixel or payment method. That is consistent with `paid-plan-draft.md` (no browser Pixel ever; nothing paid until the preconditions are met).
- **Order of exams:** the bios say "UPSC & MPSC CSAT, GRE®, SAT® first". Confirm this still matches the platform plan after the 2026-11-13 platform-first decision. If it doesn't, drop "first ... then" and use the mark-free bios.

## External requests found

None. This review covered profile copy and images only, and no code changed. The only "requests" are Meta's own platforms (Facebook and Instagram), which receive DMs, comments and follower data under Meta's terms (see S2).

## Open questions for the owner or a lawyer

1. **Bios with marks:** is GRE® or SAT® used as an adjective in a profile bio, with the notice in Facebook About and an Instagram pinned post or highlight one tap away, enough for the ETS rule ("on your material(s)") and the College Board rule ("same surface")? Or should bios stay mark-free (M1 and M2 lowest-risk options)?
2. **Notice size on images:** the minimum legible size for a full notice on a 1080x1350 card (M4).
3. **DM retention:** the period (90 days is suggested), and whether the DPDP Rules 2025 timelines for s.9 (verifiable parental consent) affect replying to minors' DMs at all before the commencement date.
4. **Meta Page Insights** (demographics of followers, including teens): whether looking at them is acceptable, provided they are never used for targeting. For EU and UK followers, Meta's Page Insights Controller Addendum applies.
5. **Carried forward from the earlier reviews:** the trademark status of JEE, NEET, UPSC and MPSC; DPDP s.9(3) and "parent progress reports"; the YouTube made-for-kids declaration. Meta's teen-ads page and the ASCI code were not re-read today.
