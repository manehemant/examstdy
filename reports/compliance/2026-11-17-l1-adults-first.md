# Compliance review: l1-adults-first (HEAD e05e156) vs origin/phase-4c

Date: 2026-11-17. Reviewer: compliance agent (not a lawyer; this flags risks only and makes no finding that anything is legally safe).

**Verdict: BLOCK** (one item, F1; cheap to fix. Everything else is CLEAR WITH NOTES. The owner may choose to accept F1, but the College Board's guidelines say outright that this approach does not comply.)

## Scope
- `git diff origin/phase-4c...l1-adults-first` (57 files): account.js, backend.js, config.js, consent.js, core/{exam-router,plans,report,runner,workspace}.js, index.html, confirm.html, checkout.html, admin.html, privacy.html, trademarks/index.html, brand.js, templates.js, functions account/family, migration 20261118000001_adults_first.sql, render.yaml, sw.js, styles.css.
- A scan for external URLs in index.html, sw.js, manifest.webmanifest, config.js, backend.js, account.js, checkout.*, confirm.html, privacy.html, trademarks/, core/*.js, script.js.
- Every public HTML page: index.html (and the copies for /jee-main etc.), confirm.html, checkout.html, privacy.html, trademarks/index.html, redirects/*/index.html (meta refresh only, no marks), admin.html (internal).

## Findings

### F1. The College Board footnote is now only on a separate page. BLOCK
- Rule: College Board trademark guidelines, https://privacy.collegeboard.org/copyright-trademark/guidelines (re-checked 2026-11-17). For websites, the footnote "must appear on the web site home page and on all internal web pages that include College Board marks", at the bottom of each page. Putting it in a "Terms and Conditions" or "Legal Notice" section "does not satisfy the guidelines". The PSAT/NMSQT® footnote is required "without exception".
- Where: the footer line on every page (index.html:273, 336, 370, 427, 440, 503, 549, 728, 916, 944, 1045, 1060; privacy.html:126; confirm.html:51; checkout.html:44). Text: brand.js `TM_LINE`. Pages that show College Board marks but now carry only the short line: index.html sign-in tagline ([data-tagline], with PSAT/NMSQT®), the exam picker ("PSAT™ and SAT® practice"), the SAT test intros and score reports (markTest, "PSAT/NMSQT® & PSAT™ 10"), and privacy.html:43 (which names PSAT/NMSQT®).
- Risk: a /trademarks/ page is the kind of separate legal notice the guidelines reject. The short line does not name the College Board or NMSC and does not say "do not endorse". This raises the risk of a complaint or cease-and-desist from the College Board or NMSC, or a claim of implied affiliation.
- Fix: keep the short line for the other exam bodies. On every page or screen that shows a College Board mark, add the two College Board sentences under it (brand.js trademarkNotice, sentences 1 to 4: SAT®/PSAT™, then PSAT/NMSQT® with NMSC). The simplest way is to add them to the footer of index.html and privacy.html. confirm.html and checkout.html need them only if they show a mark. The rest of the notice can stay on /trademarks/.

### F2. The trademarks page is complete for the exam names shown. Note
- trademarks/index.html:43 shows brand.js trademarkNotice. It covers SAT®, PSAT™ 10, PSAT™ 8/9, PSAT/NMSQT® (with NMSC), GRE® (ETS), JEE (Main)/NEET (UG) (NTA), JEE (Advanced) (IITs/JAB), UPSC and MPSC (CSAT is a UPSC/MPSC paper, so it is covered), and the NMC. I found no other exam marks in user-facing text ("Bluebook" appears only in code comments: index.html:793, core/qtypes.js:167). The page is a direct child of /trademarks/ with its own CSP (render.yaml). It has no short footer line of its own, which is fine because it holds the full notice. Still owner/lawyer to confirm the wording and the ™/® status of each mark.

### F3. Privacy notice compared with the code. Mostly accurate; non-blockers
- Accurate: accounts are 18+ (privacy.html:52, 58). The under-18 device-only mode matches account.js startDeviceGuest (no sync engine, write guard, export, clear) and the server's checks (profiles_adults_only trigger, can_sync, family returns 403 feature-off, account refuses consent requests). The Google/email-link deletion matches account.js submitComplete. Hold, export and delete match showHold and the account function. The processors (Supabase, Resend, Google, Render, Desmos, Razorpay) match the external requests found. Stripe was correctly removed: the stripe-webhook function still exists, but nothing on the client calls it with the feature off.
- (a) "Last updated" still shows 2026-11-16 (brand.js PRIVACY_UPDATED), but the notice was materially rewritten in 0929eb0 (authored 2026-11-17). Set it to the release date. Non-blocker.
- (b) privacy.html:53 and 82 say "nothing about you is sent to us". Render's logs still record IP addresses and page URLs (privacy.html, Render bullet), and opening the calculator sends the IP to desmos.com. Exam requests are also sent by name. Suggest: "nothing about you is stored on our servers (our host keeps standard technical logs; see below)". Non-blocker.
- (c) If deleting the half-made Google/email-link account fails, account.js only signs out (`catch (_) { await backend.signOut() }`, around line 611). That leaves an auth user holding an email with no profile, while the notice says it "is deleted straight away". Suggest a server-side purge of auth users with no profile after N hours, or retry the deletion. Non-blocker while DEMO_MODE is true.
- (d) Placeholders are still in brackets (operator, EU/UK representative, Grievance Officer, Supabase/Resend region, backup period), and the page says DRAFT. This is acceptable only while production stays DEMO_MODE true. It must be completed before real accounts open. Non-blocker now.

### F4. Remaining invitations to parents or minors. Non-blockers
- confirm.html:50: "Parents: get your links again" is still shown. It is harmless for an adult's report contacts, but it reads like parent accounts exist. Hide it when minorAccounts is false, or reword it to "Report recipients: get your links again".
- index.html:45: "Optional daily progress emails for a parent or tutor". This is fine for 18+ students. Note only.
- core/runner.js:1022 and core/workspace.js:272: "Accounts are for students aged 18 and over. Under 18? Choose 'Sign up free' and enter your birth year". Stating the cut-off before the age question works against a neutral age screen (FTC COPPA FAQ; UK AADC age assurance), because it signals the age to enter. The risk is low because under-18s lose nothing (device mode is complete). Suggest "Under 18? You can keep practising on this device without an account", with no instruction to enter a birth year. Non-blocker.
- account.js:883 (hold panel for a parent) promises "download your data, including your children's". listChildren and childProgress throw feature-off with the flag off. Check that exportMyData (read through RLS) really includes the children's rows, or change the wording. Non-blocker (no real accounts).
- The parked panels (index.html:98-211, parent-signup etc.) are still in the markup. They are hidden and refused on both client and server. OK.

### F5. Data handling: daily reports for held accounts. Non-blocker
- supabase/functions/daily-report/index.ts:63-64 selects profiles by consent_status only. It does not check minor_accounts_enabled() or can_sync. With the flag off, held under-18 accounts and child profiles keep getting reports emailed to contacts until they pause after 7 days of inactivity. This partly contradicts "on hold". Suggest skipping held profiles there. It matters only once real accounts exist (prod is DEMO_MODE).

### F6. Advertising claims. Note
- No new score or result claims in the diff. Score estimates are still labelled "Estimated" (templates.js:450). The tagline is unchanged. No issues.

## External requests found (unchanged by this release)
| Domain | Purpose | Data it could receive |
|---|---|---|
| *.supabase.co (gdxzhhdagixpdydhqqtz) | DB/auth (unused while DEMO_MODE true) | account email, profile, progress, IP |
| www.desmos.com | graphing calculator, on open | IP, user agent, referrer |
| checkout.razorpay.com (+ api/lumberjack.razorpay.com) | payments, checkout.html only (plans off) | IP, device data, payer contact |
| examstdy.com | own site (email links, trademarks URL) | none (first party) |
| Render (host) | static hosting | IP, URL path in logs |
No new third-party scripts, pixels, fonts or CDNs were added. /trademarks/ CSP: script-src 'self' plus one hash, connect-src 'self' plus supabase.

## Open questions for the owner or a lawyer
1. Accept F1 or fix it? The guidelines explicitly reject a separate legal-notice page. Ask a lawyer whether a short footer line plus a link can ever satisfy the College Board/NMSC.
2. Is a self-declared birth year enough of an age gate for an 18+ service under DPDP (no VPC duty if no minors' accounts) and under UK AADC age-assurance expectations?
3. DPDP and GDPR: does processing device-only guest data, where nothing reaches the server, fall outside "processing" by the operator? Confirm with counsel before marketing to under-18s in India.
4. What should happen to the existing held under-18, child and parent accounts in the dev/prod databases? Keep them indefinitely, or delete them after notice?
