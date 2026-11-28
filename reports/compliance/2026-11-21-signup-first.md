# Compliance review: signup-first (92e95aa)

- **Date:** 2026-11-21
- **Verdict:** **GO WITH CHANGES** for exact commit 92e95aa. The code itself collects less than before and adds no external requests. It must not deploy alone, though: as soon as it ships, the published privacy notice, the live pinned posts (Facebook and Instagram), the Facebook cover and the paused ads' text all become false. Changes C1 to C4 below are conditions of the GO. If any of them can't ship at the same time, treat this as **NO GO**.
- **Scope:** `git diff 8f6633b..92e95aa` (account.js, admin.html, admin.js, core/mock.js, core/runner.js, core/workspace.js, index.html, script.js, sw.js, tests). Full external-request scan of index.html, sw.js, manifest.webmanifest and every non-vendor script at 92e95aa. Public copy at 92e95aa: privacy.html, supabase/functions/_shared/brand.js, supabase/functions/_shared/templates.js (consent notice), marketing/examstdy/ (ads/specs/in-starter-upsc-2612-*.json, ads/2026-11-17-launch-campaign.md, now-stage.md, assets/render-now.js, posts/2026-11-19-pinned-now/*, posts-week1.md, brand-voice.md, calendar-30d.md, setup-checklist.md, live-profiles.md). Deployment state: origin/production is 9b31e0e, so no-easy (c4a33aa, 8f6633b) ships together with this commit. That includes `satprep:weak-levels`, which is why it is covered here.

This is not legal advice, and nothing here declares the release legally safe.

## Conditions of the GO (must ship with, or before, 92e95aa)

| # | What | Owner of the change |
|---|---|---|
| C1 | privacy.html rewritten as in F1, with `PRIVACY_UPDATED` in brand.js set to the deploy date and the pinned hash in tests/phase4c-unit-test.js updated. Same deploy. | developer |
| C2 | The live pinned post on Facebook (1534352046421182_122108243547544918) and on Instagram (17976524706184143) unpinned and archived (Instagram) or deleted / hidden from the Page (Facebook); the Facebook cover `fb-cover-now-1702x630.png` and its alt text replaced; the Instagram bio checked (see F7). Do this just **before** the deploy, using copy that is true both before and after it (F7). | owner (manual), social marketer drafts |
| C3 | The UPSC ad sets (in-starter-upsc-2612-fb / -ig) stay paused until their primary text is changed as in F6 and the "about 90 questions" figure is re-checked against the questions served after the no-easy floor. | campaign manager, owner |
| C4 | The under-18 DM template (now-stage.md:269) replaced as in F8 before the next DM is answered. | owner, social marketer |

## Findings

### F1. privacy.html becomes inaccurate (seven places) and lacks `satprep:weak-levels`. Severity: BLOCK until it ships in the same deploy (C1).
- **Rules:** COPPA published-notice duty (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule); UK GDPR / GDPR Art. 12–13 transparency (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/individual-rights/the-right-to-be-informed/); India DPDP Act s.5 notice (https://www.meity.gov.in/data-protection-framework); FTC Act s.5, accurate statements (https://www.ftc.gov/business-guidance/advertising-marketing).
- **Risk:** the notice promises things the product no longer does: under-18s practising without an account, a 10-question trial, and Settings tools for device-only data that a device guest can no longer reach. It also leaves out a new browser key.
- **Exact replacement wording.** `<span data-brand></span>` is kept as in the file. Replace "21 November 2026" with the real deploy date throughout.

**Line 50** (short version, first bullet). Replace with:
> Accounts are for adults. In India, a parent or guardian can add their children aged 13 to 17 to their own account. Anywhere else, <span data-brand></span> isn't open to under-18s yet: practice needs an account, and we don't make one for someone under 18.

**Line 53.** Replace with:
> If you're under 18 and a parent in India hasn't added you to their account, you can't practise on <span data-brand></span> yet. We don't create an account for you or keep your birth year. If you practised here without an account before 21 November 2026, that progress is still only on your device, was never sent to us, and you can remove it (see "Under 18").

**Line 55.** Replace with:
> Practice needs an account. Without one, you can look at each exam's pattern and syllabus. If answers from our earlier 10-question trial (before 21 November 2026) are still in your browser, they move into your account when you sign up in that browser.

**Line 68** (practice progress row, add `satprep:weak-levels`). Replace the "What" cell with:
> Practice progress: answers to questions, scores and score estimates, weak spots, questions seen, practice tests, study time, streaks, goals and app settings. In your browser only, two working lists that are never sent to us: which question patterns and answer choices you were shown recently (satprep:variety, with no answers), and the difficulty level of the questions behind your weak spots (satprep:weak-levels, holding only those questions' IDs and their level). Both are removed from the browser when you sign out or delete your account.

and append to its "Why" cell:
> The levels let practice and reviews leave out questions below our difficulty floor.

If F4's fix (clearing the key when a child's practice ends) ships, add "or, for a child, when their practice ends" after "delete your account".

**Line 79** (practice before signing up). Replace the row with:
> **What:** Before you sign up: the exam you open (satprep:guest-exam) and, if you use it, the exam names you request (satprep:exam-requests), kept only in your browser. If you used our earlier 10-question trial (before 21 November 2026), up to 10 answers from it (which question, whether it was right, whether you used a hint) and the exam may still be in your browser (satprep:guest). None of these holds your name, email or birth year.
> **Why:** To open the exam you chose once you sign up, and to remember the exams you asked for. If an account then opens the app in the same browser (a student, or a child on a parent's account; never the parent's own account), the trial answers and the exam become part of that account's progress and are removed from the browser's separate list. A request is also counted by name on our server. Clearing the site's data in your browser removes all of these.

(Problem reports from someone not signed in can no longer happen, because they can't see a question. Row 72 already covers the demo case. In row 72 you may change "In the demo, or when you aren't signed in," to "In the demo,", but it is not required.)

**Line 80** (practising without an account). Replace the row with:
> **What:** Practising without an account (under 18, until 21 November 2026): the practice progress, mock tests and settings saved in that browser at the time, and a note that the browser was used that way (satprep:device-guest), kept only in that browser.
> **Why:** None of it was ever sent to us, and nothing new is added, because practice now needs an account. It stays on the device so it isn't lost without warning. If someone with an account signs in on that browser, it is set aside on the device and never added to their account. To remove it, choose "Remove it from this device" on the screen that browser shows, or clear the site's data in the browser's settings.

If F3's button isn't built, delete the words `choose "Remove it from this device" on the screen that browser shows, or` so that only the browser route remains. Don't publish a button that doesn't exist.

**Line 87** (visit counts, anonymous). Optional but recommended: replace "and when someone picks an exam, answers a first question or reaches the free-question limit, we count it with" with "and when someone picks an exam, we count it with". From this release, a first question or a free-plan limit can only happen once we know you're an adult. If you make that edit, add "answering a first question, reaching a free-plan limit," to the list in line 88, after "signing in,".

**Line 93** ("Not counted"). Replace "(practising without an account, an under-18 birth year entered in that browser" with:
> (a browser where someone practised without an account before 21 November 2026 (satprep:device-guest), an under-18 birth year entered in that browser

The rest of the line is unchanged. track.js:100 still treats `satprep:device-guest` as a minor's browser, so this stays true.

**Line 101** ("Under 18" list). Replace with:
> **Anywhere else, or under 13 in India:** <span data-brand></span> isn't open to you yet. Practice needs an account and accounts are for adults, so we don't create one, and we don't ask for your email or keep your birth year. You can still read each exam's pattern and syllabus. In India, from 13, a parent or guardian can add you to their account. If you practised here without an account before 21 November 2026, that progress stays only in your browser (we never received it); see the row "Practising without an account" for how to remove it.

- **Notice version and date.** The privacy notice's "Last updated" (`PRIVACY_UPDATED`, brand.js:42, now 2026-11-20) **must** change to the deploy date. The test that pins the notice's hash enforces this. `CONSENT_NOTICE_VERSION` (consent.js:31, templates.js:69, "2026-12-a") **does not need to change**: the family consent notice (templates.js familyConsentNotice) has no wording about guest or device-only practice (checked by search), and what is collected for a child profile is unchanged. Existing consent records stay valid.
- **Notice to existing users.** As far as I can see, no individual notice is required. The change removes a way to use the product and stops new device-only data being created. It adds no purpose, recipient or server-side data category (`satprep:weak-levels` stays on the device). The updated date on the notice is the expected step. The only people affected adversely are under-18 device guests, and we have no contact details for them. The "kept" panel (F3) is their notice. A lawyer should confirm this (Q1).

### F2. Copy shown to minors: kind, accurate, asks for nothing. Severity: note (one fix soon item).
- **Rules:** COPPA (link above); UK Age Appropriate Design Code, standards 4 transparency and 13 nudge techniques (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/); DPDP Act s.9 (link above).
- **Reviewed:** account.js:61–62 (ADULT_ONLY_SUB, YOUNG_SUB), index.html:598–602 (adult-only panel), core/runner.js:422–424 (under18Line), core/workspace.js:493, :530, :553, index.html:638.
- **Assessment:**
  - Nothing is collected. The panel asks for no email, parent contact or plan. It offers only "Sign in", and an under-18 birth year still never makes an account (the started Google or email-link sign-in is deleted first).
  - The tone is kind, and there is no countdown, guilt wording or repeated prompt. "we'd love to see you when you're 18" is a gentle invitation, not a nudge to give data or lower privacy. Acceptable.
  - The text is accurate. Production has `minorAccounts: true` (config.js:107), so "From 13, a parent or guardian in India can add you" (YOUNG_SUB) and the India 13–17 line in under18Line describe a route that is live. YOUNG_SUB only shows when the flag is on and the country is India (account.js:80), so no one outside India is told about a route that doesn't apply to them.
  - The static HTML sub (index.html:599) differs slightly from the JS text that replaces it on show. That's harmless, but the developer may want to align them so a no-JS or failed-script view says the same thing.
- **Fix soon: the incentive to give a false birth year has gone up.** Before this commit, an under-18 had an honest way in (practise on the device without an account). Now the only way to practise is to enter an adult birth year. The age question can always be answered again (account.js:591, owner decision 2026-11-19), and the pages before the age question say "accounts are for students aged 18 and over" (under18Line, homeCtaNote). The age screen itself (index.html:102–103) is neutral, which is good. The FTC's COPPA guidance asks that an age screen not encourage falsification, and the ICO expects age assurance to be proportionate to the risk. Possible mitigations, for the owner (Q2): (a) on a browser holding `satprep:minor-seen`, ask an adult birth year that follows an under-18 entry to be confirmed once ("Please check your birth year"), without blocking; (b) keep the 18+ line on public pages, since ads gate G3 needs it, but don't repeat it next to the Sign up button on the age-question step; (c) record this risk in the DPIA or risk log the lawyer reviews.

### F3. Device-only data from former device guests has no in-app way to see or remove it. Severity: fix soon (and the notice must say how to remove it, C1).
- **Rules:** UK AADC standard 15, online tools (link above); GDPR Art. 12 (link above); our own notice (privacy.html:80, which says "In Settings you can download it or remove it").
- **Where:** account.js:1106 (`device-guest === "1"` → `showAdultOnly({ kept: true })`), account.js:153–155 (startDeviceGuest now only shows the panel), index.html:602 ("The practice you did on this device before is still kept on it.").
- **Risk:** a former device guest (under 18) can no longer reach Settings, so the download and remove tools the notice promised are gone. Their data stays on a possibly shared device with no end date. It never reached us, so the regulatory exposure is low, but the promise in the notice is broken and AADC expects children to have accessible tools.
- **Fix:** on the adult-only panel when `kept` is true, add "Remove it from this device" (with a confirm), which clears the DEVICE_OWNER progress keys and `satprep:device-guest`. Optionally add "Download it first". Until then, publish the browser-only wording given in F1 for line 80.
- **Related functional note (for the tester, not compliance):** on a browser with `satprep:device-guest`, every boot now shows the adult-only panel, which offers only "Sign in". An adult, or an Indian parent wanting the parent route, can't reach Sign up on that device without clearing site data. The fix above (removing the note) also solves this. A "Back to the exams" link would too.

### F4. `satprep:weak-levels` isn't cleared when a child's practice ends on a parent's device. Severity: fix soon.
- **Rule:** COPPA data minimisation and DPDP s.9 (links above); privacy.html:116 ("A child's data is shown only to their parent").
- **Where:** account.js:1331–1340 (`leaveChild` releases data but doesn't remove `satprep:weak-levels`; the key is removed only at :1744 sign-out and :2133 delete). `satprep:variety` has the same gap, which is older.
- **Risk:** low. The key lists the IDs of the questions behind one child's weak spots. After the parent PIN ends that child's practice, the key stays in localStorage while a sibling practises on the same device, and the lists merge.
- **Fix:** remove both keys in `leaveChild` (and wherever an account's data is put aside for another), then use the "or, for a child, when their practice ends" wording in F1 line 68.

### F5. The sign-up wall itself. Severity: note.
- **Rules:** GDPR Art. 5(1)(c) data minimisation (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/data-protection-principles/a-guide-to-the-data-protection-principles/data-minimisation/); FTC guidance on "free" (https://www.ecfr.gov/current/title-16/chapter-I/subchapter-B/part-251); India DPDP s.6 (link above).
- **What sign-up collects:** email and password (or Google: email and ID), birth year, country, plus the profile fields already covered by the notice. There is no phone, name or marketing tick. Requiring an account for a service whose core is saved, synced progress is a proportionate design, and the per-account data is unchanged. For minors this is a net reduction: no new device-only data is created.
- **"Free":** "Sign up free", "Start practising free" and "Practice starts with a free account" are true while `plans: false` and nothing is on sale. When the paywall turns on, the free tier's daily and monthly limits become material terms and must sit next to every "free" claim (existing rule G13).
- **Card claims** (core/runner.js:441–443): "Adaptive practice sets, a daily plan, your level per subject, a progress chart and timed mock tests in the exam's pattern". The coverage note is printed directly below (pfCoverage), which satisfies P5 F1. "Adaptive" is acceptable given no-easy F2 (it adapts upwards from medium). The ads gate G3 feature check (plan and chart confirmed in a new 18+ account on each path) still applies to this card. The tester should re-confirm it on /upsc-pre/, /mpsc-pre/, /jee-main/ and /neet/.
- **Stale but not false:** core/workspace.js:546, the SAT card heading "Sign up to save your progress." It now reads as though practice without saving were possible. Suggest "Sign up or sign in to practise." to match the other cards. Internal only: admin.html:384, "Practice without an account stays on the device and isn't in this chart."

### F6. Ad text becomes misleading. Severity: BLOCK on resuming the ads until fixed (C3).
- **Rules:** FTC truth in advertising (link above); Meta Advertising Standards, misleading claims (https://transparency.meta.com/policies/ad-standards/).
- **Where:** marketing/examstdy/ads/specs/in-starter-upsc-2612-fb.json:5 and -ig.json:5; launch-campaign.md:232 (UPSC), :248 (MPSC), :263 (JEE Main), :276 (NEET-UG).
- **Risk:** "With an account you also get a study plan and a progress chart" implies the practice set is available without an account. After 92e95aa the landing page shows a sign-up card and no questions.
- **Required replacement** (UPSC, both specs and launch-campaign.md:232):
  > For students 18 and over: one short practice set a day for UPSC Prelims, with a hint and an explanation for every question, a study plan and a progress chart. Practice is with a free account, no card needed. Early practice: about [N] questions so far, on modern Indian history, polity and CSAT. Geography, economy, environment, science and current affairs aren't covered yet. Independent practice, not affiliated with or endorsed by UPSC.

  Make the same sentence change in :248, :263 and :276 (drop "With an account you also get", merge the plan and chart into the first sentence, and use "Practice is with a free account, no card needed." in place of "[Free account, no card needed.]").
- **"About 90 questions":** the figure comes from a 99-item bank (launch-campaign.md:21, :27) counted before the no-easy floor, which ships in this same deploy. Count the UPSC and MPSC items actually served at medium and hard after the floor, and put that figure in [N]. If it falls well below 90, "one short practice set a day" over the 13-day flight also needs re-checking (now-stage N1). I couldn't count it: content-dist isn't in this checkout.
- The ads are paused (842f5a6). Editing the primary text sends the ad back to Meta review, which is expected.
- **Elsewhere in launch-campaign.md (notes):** :52 "guest mode is built for under-18s" is now out of date. The conclusion (no Pixel, ever) stands; reword to "Any page can be opened by a teen, and children aged 13 to 17 in India practise through parent accounts." :335 Q2 (is guest mode "directed at children"?): device guest mode for minors is gone, which weakens that concern, but India child profiles remain. Keep the question open for the lawyer, reworded.

### F7. Live social copy and artwork become false the moment this ships. Severity: BLOCK (C2).
- **Rules:** FTC truth in advertising; Meta Advertising Standards (links above).
- **Live items (published 2026-11-19, posts/2026-11-19-pinned-now/post.json):**
  - Pinned image (both platforms), from render-now.js:38: "Try 10 questions free, no account needed." This is burned into the image, and Instagram can't swap the image on a published post.
  - Captions, caption-facebook.txt:5 and caption-instagram.txt:5: "Try 10 questions free without an account."
  - Alt text, alt-text.txt / now-stage.md:93: "Try 10 questions free, no account needed."
  - Facebook cover, render-now.js:20: "Try 10 questions free · Not affiliated with any exam body", and cover alt text (now-stage.md:88): "Try 10 questions free."
  - Instagram bio: live-profiles.md (2026-11-19 screenshot) says it still read "… Try 10 questions free. Accounts 18+ …" and was due to be replaced. Confirm it now shows the Now bio (now-stage.md step 3), which has no trial claim. If not, replace it.
- **What must happen at ship time** (in this order, just before deploy, because the new wording is true in both states):
  1. Instagram: on post 17976524706184143, Unpin, then Archive. Facebook: on post 1534352046421182_122108243547544918, Unpin, then delete it or hide it from the Page. Editing only the captions isn't enough, because the image keeps the claim.
  2. Replace the Facebook cover with a re-render, and update the cover alt text.
  3. Publish and pin a replacement post: the same captions and alt text with the trial sentence changed, and a re-rendered image. That needs a compliance re-check of the new image and captions before posting.
- **Required text changes:**
  - render-now.js:38 `Try 10 questions free, no account needed.` → `Practise with a free account. No card needed.`
  - render-now.js:20 `Try 10 questions free · Not affiliated with any exam body` → `Free account, no card needed · Not affiliated with any exam body` (re-run the safe-area guard; the line is longer).
  - Captions (both, line 5) and now-stage.md:101, :117: `Try 10 questions free without an account.` → `Practice is free with an account, no card needed.`
  - Pinned alt text (now-stage.md:93, alt-text.txt): `Try 10 questions free, no account needed.` → `Practice is free with an account, no card needed.`
  - Cover alt text (now-stage.md:88): `Try 10 questions free.` → `Free account, no card needed.`
  - now-stage.md:69 (About paragraph 1, not pasted live per live-profiles.md, but keep it true): `Try 10 questions free without an account.` → `Practice is free with an account, no card needed.`
  - now-stage.md:146, :173, :215, :223: update the records and specs ("serve a guest set of 10", "Try 10 free questions", both art specs) to match.
- **Note:** the owner removed the 18+ line from the pinned post and cover (63b97eb, e8c8104). With the Page now Public and JEE/NEET drawing 16–17-year-olds, the owner may want it back (Q3). It isn't required for this release.

### F8. The under-18 DM template is now false and points minors to a path that no longer exists. Severity: BLOCK on use (C4).
- **Rules:** DPDP s.9; Meta Advertising Standards (links above); now-stage.md section 3 ("Never invite them to sign up").
- **Where:** now-stage.md:269: "you can still try practice questions on our website without an account."
- **Required replacement** (exactly, no link):
  > `Thanks for writing. ExamStdy accounts are for students aged 18 and over for now.`
- Mentioning the India parent route in a DM to a minor would come close to inviting sign-up. Leave it out unless the owner and a lawyer decide otherwise (Q4). The comment rule at :256 ("Accounts are for students aged 18 and over") stays as it is.

### F9. Organic "free practice set" CTAs and the brand-voice rule. Severity: fix soon (before any of these drafts is posted).
- **Rule:** FTC guidance on "free" (link in F5): a material condition (an account) must be disclosed clearly.
- **brand-voice.md:50:** replace the row with:
  > | "Sign up free at examstdy.com", "Practise with a free account", "Free account, no card needed", "Follow for a daily question" | "Try … without an account", "no account needed", "no sign-up", "Join now", "Enroll", "Limited seats", "Buy" | Practice needs a free account (since 21 Nov 2026). Accounts are for 18 and over (in India, 13 to 17 through a parent). No paid plans are on sale yet. Never invite someone who seems under 18 to sign up |
- **posts-week1.md:** :37 "Try a free practice set at examstdy.com" → "Practise with a free account at examstdy.com". :44 "Try a free practice set: [link]" → "Practise with a free account: [link]". Also :44: "Parent progress reports are coming with accounts" is stale now that accounts exist. Drop it or re-check it. :52, :234, :417, :435, :445: change "Try a free practice set" to "Practise with a free account", and re-word the claims-table notes at :435 and :445.
- **calendar-30d.md:** the CTAs at :108, :110, :112, :120, :121, :124, :132, :136, :145, :147, :148 and the rule at :173 need the same change. **setup-checklist.md:236:** the same.
- Older SATPrep-era drafts ("free, no sign-up" for the on-track check: marketing/2026-10-25-guide-is-my-child-on-track.md, 2026-10-26-february-push-plan.md) are about an ungated printable check, not practice. They are unaffected.

## External requests found

The diff adds none. The only new URL is `http://127.0.0.1`, in tests. Full scan at 92e95aa:

| Domain | Purpose | What it could receive |
|---|---|---|
| gdxzhhdagixpdydhqqtz.supabase.co / oegcdncigoicbfofmocl.supabase.co | Database, sign-in, sync, our own visit counts (track.js:225 sendBeacon) | IP address and User-Agent in Supabase logs. Account data. Visit counts as described in the notice (none from minors' browsers, track.js:100) |
| accounts.google.com | Google sign-in button on the sign-in and sign-up screens (not loaded where `satprep:minor-seen` or a child is known) | IP address, browser details, Google cookies |
| www.desmos.com | Graphing calculator, only when opened (math questions) | IP address, browser details |
| checkout.razorpay.com (and api / lumberjack.razorpay.com) | Payments, only at checkout (plans not on sale) | IP address, device and checkout details, payer details on Razorpay's form |
| examstdy.com (Render) | Hosting | IP address, page addresses in logs |
| upsc.gov.in, mpsc.gov.in, jeeadv.ac.in, cdnbbsr.s3waas.gov.in, ncert.nic.in, ets.org, indiatodayne.in | Source links inside pack files (pack.js), opened only if clicked | Nothing unless clicked |

index.html, sw.js and manifest.webmanifest load nothing from another origin. sw.js passes cross-origin requests to the network and doesn't cache them (unchanged).

## Open questions for the owner or a lawyer

1. **Lawyer:** is updating "Last updated" on privacy.html enough notice for this change, or do existing adult users need an email or in-app note? (My view is that it's enough: the change adds no data, purpose or recipient.)
2. **Owner, then lawyer:** with no honest way in for under-18s outside India, is a light re-check of an adult birth year entered after an under-18 one on the same browser (F2 option a) acceptable to you? Should the age-falsification risk go into the risk record the lawyer reviews (COPPA neutral age screen, AADC age assurance, DPDP s.9 for India 13–17 who might claim 18)?
3. **Owner:** do you want "Accounts are for students aged 18 and over" back on the replacement pinned post and cover, now that the Page is Public?
4. **Owner and lawyer:** should the under-18 DM reply mention that in India a parent or guardian can add students aged 13 to 17, or stay as the single neutral line in F8?
5. **Content or developer:** how many UPSC and MPSC questions are served after the no-easy floor? This decides [N] in the ad text and whether "one short practice set a day" still holds for the flight (F6).
6. **Owner:** confirm the live Instagram bio no longer contains "Try 10 questions free" (F7).
