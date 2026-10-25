# Compliance re-review: Phase 4c after fix rounds 1 and 2

Date: 2026-10-24. Reviewer: satprep-compliance-reviewer. Previous review: `reports/compliance/2026-10-07-phase-4c.md` (BLOCK, B1 to B7).

This report points out compliance risks. It is not legal advice, and nothing in it means any part of the product is "legally safe". Items marked "verify" were not checked against an official text during this review.

## Verdict: BLOCK

Since the last review, four of the seven blockers are fixed in code: B2 (parent approves every adult), B5 (Google name and photo are stripped), B7 (no mock backend on a deployed host), and most of B3 (consent notice content). B1 is fixed for the country code "US" only.

Three things still block a merge to `master`, which auto-deploys:

- **B4:** the privacy notice is still a draft with no operator identity, and the written security programme and retention policy don't exist yet.
- **B6:** the College Board trademark problems are unchanged in every page, email and setup instruction.
- **Two new blockers** (R1, R2) in the consent flow added in round 2.

The owner's standing rule also still applies: no merge before the real Supabase, Resend, Google and Stripe keys are set, and before tester and compliance PASS. With `config.js` empty, a deployed copy now shows "not set up" (`backend.js:87-88`). Because sign-in is required, the whole live app would be unavailable.

## Scope

- Branch `phase-4c`, uncommitted working tree, compared with `master` / `origin/master` (`53e0cc3`).
- Read in full: `consent.js`, `config.js`, `confirm.html`, `privacy.html`, `render.yaml`, `supabase/migrations/*.sql`, all of `supabase/functions/**`, and the setup, Card check, Email plus, Approving, Consent records and Mock sections of `supabase/README.md`.
- Read in part: `backend.js` (backend choice, Supabase auth, export, links), `account.js` (age screen, consent panel, Settings, contacts, report toggle).
- Read as diffs: `index.html`, `sw.js`, `script.js`.
- Full scan for external requests: `index.html`, `sw.js`, `manifest.webmanifest`, `confirm.html`, `privacy.html`, `styles.css` and every shipped script.
- Sources checked this time:
  - 16 CFR 312.2 and 312.5 (Cornell LII copy of the current text): https://www.law.cornell.edu/cfr/text/16/312.2 and https://www.law.cornell.edu/cfr/text/16/312.5
  - FTC COPPA FAQ B.7 and I.4: https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions
  - The College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines) and the amended Rule (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule) were used as quoted in the 2026-10-07 report. The eCFR page redirected to a bot check.
- Real keys are not configured, so nothing could be checked against live Supabase, Resend, Google or Stripe. Those checks are listed under "Pre-launch verification".

## Status of B1 to B7

| # | Status | Evidence |
| --- | --- | --- |
| B1 Consent method (COPPA) | **Partly resolved** | Country "US" now needs the Stripe card check: `consent.js:41-43`, `schema.sql:188-191`, `links/index.ts:58-79`, `_shared/stripe.ts:43-83`. A button press alone can't confirm a card consent (`links/index.ts:60`). Email plus has a real second step: a confirmatory email 24 h later with the revocation notice (`schema.sql:334`, `daily-report/index.ts:38-55`, `templates.js:102-116`). **Gap:** US territories, and possibly every under-13 if the operator is US-based, still get email plus while sharing can be allowed. See **R1**. |
| B2 Unapproved adults; parent can be removed | **Resolved** | Sharing is a separate choice, unticked by default (`confirm.html:32-33,185-186`; `schema.sql:48`). Adults a child asks for are stored as `requested` and nothing is sent to them (`contacts-core.js:49-53`, `account/index.ts:80-87`). Only the consenting parent gets approve/decline links (`links/index.ts:83-100`). The parent contact can't be deleted or changed, and the database enforces this (`schema.sql:425-438`, `account/index.ts:74`). Requests expire in 14 days (`schema.sql:470-472`). Remaining gap (parent can't stop sharing later): see **R4**. |
| B3 Direct-notice content | **Mostly resolved** | A structured notice (`templates.js:59-74`) is used in the email and on `confirm.html` (`links/index.ts:53-56`). It covers collection, purpose, recipients, the option to consent without sharing, review/delete, withdrawal, non-consent deletion, method and a link to the privacy notice. Versioned (`consent.js:25`, `templates.js:29`). **Still open:** the contact is a placeholder (`templates.js:26`). The withdrawal line is wrong for card consents (**R2**). Time zone is missing from "What we collect" (**R6**). A lawyer has not approved the text. |
| B4 Required written documents; draft notice | **Open** | `privacy.html:40` is still marked DRAFT. `privacy.html:45` still has the name, address and email in brackets, and there is no telephone number (312.4(d)(1)). There is no written information security programme (312.8(b)) and no written retention policy with a business need per item (312.10) anywhere in the repo. Retention periods are now listed (`privacy.html:96-105`), but consent evidence is "[legal to set]" (`privacy.html:103`; `schema.sql:132`) and the backup period is blank (`privacy.html:104`). No DPAs are on record. |
| B5 Google name and photo before the age screen | **Resolved in code; verify on deploy** | The trigger `strip_auth_profile` runs before insert/update on `auth.users` and `auth.identities` (`schema.sql:205-227`). The privacy notice now matches (`privacy.html:58,69`). Not yet confirmed: whether Supabase allows the trigger on `auth.identities` and whether it actually strips the data (README steps at `supabase/README.md:107-118`). Also, `supabase/README.md:98` still tells the owner to request the `profile` scope, while lines 116-118 say not to. `backend.js:183` passes no `scopes`. |
| B6 College Board trademarks | **Open, unchanged** | Brand "SAT Prep": `templates.js:24` (every subject, header and footer), `confirm.html:8,26`, `privacy.html:6,39`, `index.html:6,34,249`. Tagline "PSAT and SAT practice that adapts to you." (`index.html:35`). "Free practice for the PSAT 8/9, PSAT and SAT." (`index.html:72`). "a practice app for the PSAT 8/9, PSAT and SAT tests" (`templates.js:83`, `confirm.html:59`). "Estimated PSAT 8/9 score" (`templates.js:189`, via `report-core.js:105`). No ® or ™ anywhere and no non-affiliation footnote on any page or email. `supabase/README.md:76,98` still tells the owner to register "SAT Prep" as the Resend sender and the Google OAuth app name. The owner decided on 2026-10-06 to rename, but the rename hasn't happened. |
| B7 Mock backend in production | **Resolved** | The mock and `autologin` run only on localhost or `file:` (`backend.js:77,87-91`). Otherwise an empty config gives `unconfigured` and a "not set up" screen (`backend.js:105-115`, `confirm.html:141`). The optional build check in `render.yaml` was not added (note only). |

## New findings (round 2 additions)

### R1. Under-13 children outside country code "US" still get email plus, which COPPA doesn't allow once sharing is possible. Severity: BLOCK

- **Rule:**
  - 16 CFR 312.2: "Operator" covers commerce "in any territory of the United States".
  - 312.5(b)(2)(viii): only "an operator that does not 'disclose' ... children's personal information, may use an email coupled with additional steps".
  - FTC FAQ B.7: "U.S.-based sites and services that collect information from foreign children also are subject to COPPA."
- **Where:** `consent.js:41-43` and `schema.sql:188-191` return `card` only for `p_country = 'US'`. `consent.js:46-82` has no row for PR, GU, VI, AS, MP or UM, so they fall back to age 16 with email plus. `contacts-core.js:49-53` lets a parent who confirmed by email plus allow sharing.
- **Risk:** A 12-year-old in Puerto Rico or Guam is a US child under COPPA. They get email plus, and their parent can tick sharing. That is disclosure, and disclosure rules out email plus. If the operator is US-based, the same applies to every under-13 worldwide (for example a 12-year-old in the UK whose parent allows sharing). Country is also self-declared, so a US child can pick another country (F2 is still open).
- **Suggested fix:**
  1. Treat the US territories as "US" in both `consentMethod()` and `consent_method_for()`, and in the age table.
  2. For any student in the under-13 band (any country), either require the card check, or hide and refuse the sharing option when the method is email plus. Enforce this on the server in `confirm_consent()` and `planContacts()`, not only in the UI.
  3. Ask the lawyer where the operator is established (see the open questions).

### R2. Parents who consent by card get no confirmation email, and the child can switch off the parent's reports, so the parent may never get a withdraw link. Severity: BLOCK

- **Rule:**
  - 312.6(a)(2): the parent can "at any time ... refuse to permit the operator's further use or future online collection ... and to direct the operator to delete".
  - 312.4(c)(1): the direct notice must be accurate.
  - FTC truth in advertising: statements must not be misleading.
- **Where:**
  - `finishCardCheck` (`_shared/stripe.ts:67-83`) sends no email. The confirmatory email exists only for `email_plus` (`daily-report/index.ts:40-41`).
  - The notice promises the withdraw link is "in every report and in the confirmation email we send you" (`templates.js:69`). `privacy.html:79` and `:84` say "The parent who gave consent always gets the reports".
  - But the child can turn reports off for a confirmed account: `account.js:804-805` (`acct.report.disabled = !allowed`), the grant at `schema.sql:503`, and the filter at `daily-report/index.ts:58`.
  - Reports also stop after 7 days without practice (`report-core.js:121`).
  - Once the parent presses "Stop these emails" (`links/index.ts:118-122`), there is no way back: `planContacts` treats the parent's address as "keep" (`contacts-core.js:41`). Yet `confirm.html:99` tells them "The student can add you again".
  - The only other route is the privacy contact, which is still a placeholder.
- **Risk:** A card-verified US parent can be left with no working way to withdraw consent or delete the data. The notice and privacy page also promise something the code doesn't do.
- **Suggested fix:**
  1. Send every confirming parent an immediate "consent recorded" email with the revoke link, whatever the method. For card consents this can replace the delayed email.
  2. Don't let `report_enabled` silence the `kind = 'parent'` contact, or let only the parent control their own reports.
  3. Give a parent who unsubscribed a way to resubscribe, and fix `confirm.html:99` for parents.
  4. Put the revoke link in every email the parent receives (for example the tutor approval email, `templates.js:123-136`).
  5. Fix "You can turn reports off or remove an email" (`privacy.html:84`) so it matches.

### R3. A failed refund is never retried. Severity: fix soon (before live Stripe keys)

- **Rule:** SATPrep rule 6 (clear terms) and FTC truth in advertising. Every screen says "USD 0.50, refunded straight away" (`templates.js:61`, `confirm.html:60,63`).
- **Where:** `_shared/stripe.ts:77-80`. The result of the refund call is ignored, and the webhook still returns 200 (`stripe-webhook/index.ts:22-23`), so Stripe won't retry. If the parent's return check runs first and the refund fails, nothing tries again later.
- **Suggested fix:**
  - Check the refund result. On failure, throw (so Stripe retries the webhook) or record it in a `card_refunds` table that a job retries and alerts on.
  - Also refund sessions that are paid after the consent expired or was already confirmed. This already happens because the refund is unconditional; keep it that way.

### R4. A parent can't withdraw the separate sharing consent, or remove an approved adult, without deleting the whole account. Severity: fix soon

- **Rule:** 312.5(a)(2): "separate verifiable parental consent to such disclosure". A separate consent should be separately revocable. 312.6(a)(2). ICO Children's Code Standard 11 (transparency of monitoring).
- **Where:** No parent-facing link changes `share_allowed` or removes an approved contact. The parent's daily report doesn't list who else gets reports (`templates.js:168-212`). Only the child can remove contacts (`account.js:790`).
- **Suggested fix:**
  - In each parent report and in the R2 confirmation email, list the current recipients.
  - Add "Stop sharing with X" and "Turn off sharing" links, protected by the parent's own token.
  - Add the monitoring sign for the child from F9 (for example "Your daily report goes to 2 people" on the dashboard). It is still missing.

### R5. Stripe's role and retention aren't described, and the parent's withdrawal doesn't reach Stripe. Severity: fix soon

- **Rule:** COPPA 312.4(d) (the notice must be complete). GDPR Art. 13. The owner's decision that withdrawal deletes everything except the pseudonymised consent record.
- **Where:**
  - `privacy.html:66,91` says "we receive only whether the check succeeded" and "we keep only Stripe's reference".
  - In fact Stripe keeps the payer's name, email, card details, billing country or postcode, IP address and the transaction history. It does so for years, as a payment provider under its own legal obligations.
  - It also keeps our metadata `consent_id` (`stripe.ts:52-53`) and the `success_url`, which contains the consent token (`links/index.ts:67-68`).
  - Withdrawal deletes the database rows (`links/index.ts:128-129`) but doesn't touch Stripe.
- **Suggested fix:**
  - Say in the notice that Stripe acts as an independent controller (or a processor, whichever the Stripe agreement says) for the parent's payment data, and keeps it under Stripe's own retention rules.
  - Say that SATPrep's own copy (`card_session_id`) is deleted with the account.
  - Don't put the raw consent token in `success_url`. Use a short-lived nonce, or look the consent up by session id.
  - Make sure the Stripe statement descriptor doesn't use "SAT" (B6; `supabase/README.md:215`).

### R6. Smaller accuracy points in the consent notice and privacy page. Severity: fix soon (with B3/B4 sign-off)

- `templates.js:64`: add time zone and the parent's email to "What we collect". `privacy.html:78` lists only "email, birth year and country" for unconfirmed accounts; add grade, time zone and the parent's email.
- `templates.js:61`: "as US law (COPPA) requires" overstates it. COPPA requires a verifiable method, and a card check is one of several. Suggested wording: "to meet US law (COPPA) for children under 13, we use a USD 0.50 card payment ...".
- `privacy.html:92-94`: still says jsDelivr works "under data processing agreements" (F7). Desmos is still not listed (F6/F10).
- `privacy.html:111`: the legal basis is still "[Legal review]". The choice decides whether GDPR Art. 8 ages apply at all.
- Wording note: the code comments and README cite "in connection with a monetary transaction" (`stripe.ts:2-3`, `supabase/README.md:188-189`). The current CFR text on Cornell LII reads "in connection with a transaction"; the FTC FAQ I.4 still says "monetary". A refunded charge fits either reading. Ask the lawyer to confirm.

### R7. Card check: prepaid cards and wallets. Severity: note (for the lawyer)

- **Where:** `stripe.ts:46` (`payment_method_types[0]=card`). Stripe Checkout may also offer Link, Apple Pay or Google Pay on top of a card. Prepaid and gift cards may not "provide notification ... to the primary account holder" (312.5(b)(2)(ii)).
- **Suggested fix:** Ask whether to reject `card.funding = prepaid`. Stripe Radar rules or a check after payment can do this, with a refund if declined. Also decide whether wallets and Link are acceptable.

### R8. Token exposure on the consent page. Severity: note

- `links/index.ts:53-56`: a preview returns the student's and the parent's email to anyone holding the consent token. The token also sits in Stripe (R5) and in Render access logs (`confirm.html?a=consent&t=...`).
- Suggested fix: after confirmation or expiry, return only the state. Shorten the 14-day expiry (`schema.sql:120`) if practical.

### R9. New progress keys sync automatically. Severity: note

- `sync.js:77`: "Unknown future sat-prep-* keys sync too". A future feature (for example free-text notes) would start uploading children's data without a review, a change to the notice version, or (if material) new parental consent (312.5(a)(1)).
- Suggested fix: use an allowlist, so that new keys stay on the device until they are added to the list, the notice and `CONSENT_NOTICE_VERSION`.

### R10. Email unsubscribe and content. Severity: note

- **Good:**
  - Every report has a visible unsubscribe link and RFC 8058 one-click `List-Unsubscribe` (`daily-report/index.ts:91-97`, handled at `links/index.ts:20-34,118-122`).
  - The revoke link has its own token and needs an explicit tick (`schema.sql:93`, `confirm.html:188-195`).
  - The templates use no images, pixels or link tracking (`templates.js:8-10`).
  - Scores are labelled "estimates ... not official College Board scores" (`templates.js:196`).
  - The invite subject line no longer names the student (F12 fixed, `templates.js:146`).
- **To keep in mind:** if reports ever carry upgrade or marketing content, CAN-SPAM requires a postal address and the commercial-message rules apply. Keep Resend open and click tracking off.

## Earlier fix-soon items (F1 to F12, N3)

| Item | Status |
| --- | --- |
| F1 India DPDP verifiable consent | Open, deferred by design (`consent.js:33-38`, README "India"). Indian parents use email plus until a Rule 10 method exists. Confirm the commencement date in the Gazette. |
| F2 Age screen not neutral; country can be gamed | **Open.** `account.js:194-206` still shows "students under N need a parent" as soon as a year is picked, before submitting. There is no time-zone or language cross-check. Now more important because of R1. |
| F3 Pending accounts send grade and time zone | Open (`backend.js:170`, `schema.sql:248-249`). Partly disclosed now (R6). |
| F4 Consent evidence | **Resolved** (`schema.sql:134-146,300-303,343-369`). Retention period is still "[legal to set]". The subject hash is an unsalted SHA-256 of the user id. That counts as pseudonymised, not anonymous, as long as the id survives anywhere (for example the Supabase audit log). |
| F5 Retention gaps | Partly resolved. Invites and requests expire after 14 days. Still open: unsubscribed contacts are kept for as long as the account exists. Resend logs, the Supabase auth audit log and Render logs are not in the notice. The backup period is blank. The 24-month inactivity period has no written business need. |
| F6 Privacy notice gaps | Partly resolved (Stripe, consent evidence, approvals and retention added). Still open: see B4 and R5/R6. |
| F7 jsDelivr | **Open** (`backend.js:46`, `sw.js:23`). Self-host `supabase.js`. |
| F8 Export | **Resolved** for the student (`backend.js:300-323`, auth record included). Parent review is still email-only, through a placeholder address. |
| F9 UK Children's Code | Open: no DPIA, no monitoring sign (R4), no French joint consent. |
| F10 Desmos demo key | **Open** (`script.js:3832-3833`). Check the Google button branding before launch. |
| F11 "Free practice" | Open (`index.html:72`). Must change before the paid launch (Feb 2027). |
| F12 Student email in the subject line | **Resolved.** |
| N3 Security notes | Revoke is now separated and needs a tick (resolved). CORS still falls back to `*` (`util.ts:18`). `link_token` and `approval_token` are stored in plain text (`schema.sql:92-95`). |

## External requests found

| Domain | Where | Purpose | What it could receive |
| --- | --- | --- | --- |
| `cdn.jsdelivr.net` | `backend.js:46`, `sw.js:23` | supabase-js library (SRI-pinned, cached by the service worker) | IP address, user agent, origin, time of visit. No DPA (F7). |
| `<project-ref>.supabase.co` | `backend.js` (supabase-js), `backend.js:328` (`/functions/v1/links`), pg_net (`schedule.sql:18-26`) | Auth, database, Edge Functions | Student email, password, birth year, country, grade, time zone, parent and contact emails, full progress and `_digest`, consent and link tokens, IP address, user agent. |
| `accounts.google.com` (redirect, only if chosen) | `backend.js:183` | OAuth sign-in | Google learns of the sign-in. Name and picture reach Supabase and are stripped (B5, verify). |
| `checkout.stripe.com` (redirect, US parents only) and `api.stripe.com` (server side) | `links/index.ts:66-72`, `stripe.ts:32` | Card check and refund | The parent's card details, name, email, billing details, IP address and device data. Our `consent_id` metadata and the `success_url` containing the consent token (R5). |
| `www.desmos.com` | `script.js:3833` | Calculator (demo key) | IP address, user agent, origin. |
| `api.resend.com` (server side) and `smtp.resend.com` (Supabase Auth SMTP) | `util.ts:82`, `supabase/README.md:73-76` | All emails | Recipient emails, the student's email, report contents, links containing tokens. Kept in Resend's logs. |
| Render (same origin) | `render.yaml` | Static hosting | IP address, user agent, paths including `confirm.html?a=…&t=<token>` (`Referrer-Policy: no-referrer` is set on confirm.html, which is good). |

Not found in any shipped file: analytics, tag managers, Meta Pixel, error trackers, session replay, external fonts or images, `sendBeacon`, WebSockets. No Stripe.js is loaded on our pages (`config.js:19-25`).

## Pre-launch verification (needs the real keys and deployment)

1. The `strip_auth_profile` trigger is accepted on `auth.identities`, and after a real Google sign-in no `name`, `full_name`, `picture` or `avatar_url` remains in `auth.users`, `auth.identities` or `auth.audit_log_entries`.
2. The Google OAuth consent screen has the new (non-"SAT") app name and only the `openid email` scopes. Brand verification has passed.
3. Stripe in test mode: payment, then confirm, then refund, by both the webhook and the return path. A failed refund is handled (R3). The statement descriptor has no College Board mark. A decision has been made on Link, wallets and prepaid cards (R7).
4. Resend: the sender name and domain are renamed, open and click tracking are off, and the log retention period is known and published.
5. `SITE_ORIGINS` and `SITE_URL` are set (no CORS `*`). `CRON_SECRET` and the Vault secrets are set, and both cron jobs run.
6. The Supabase project region, backup and PITR period, and auth log retention are filled into `privacy.html`.
7. The DPAs or written assurances (312.8(c)) from Supabase, Resend, Render, Stripe and Google are filed.
8. An end-to-end test with real mailboxes: consent email, email-plus follow-up, approve/decline, contact confirm, one-click unsubscribe from Gmail and Outlook, revoke deletes the user and leaves a `consent_records` row with `withdrawn_at` and `deleted_at`.

## Open questions for the owner or a lawyer

1. Where is the operator established? If it is in the US, COPPA covers under-13s in every country, which decides how far R1 goes.
2. Is a USD 0.50 charge that is refunded at once a "transaction" under 312.5(b)(2)(ii)? Check the current CFR wording ("transaction" or "monetary transaction"). Are prepaid cards, wallets and Stripe Link acceptable?
3. Is Stripe an independent controller or a processor for the card-check data, and what must the notice say about its retention after withdrawal?
4. The new product name and domain (B6). They must be settled before registering Google OAuth, the Resend sender and domain, and the Stripe statement descriptor. Also: the correct ® or ™ for each mark, and the footnote wording.
5. The operator's legal name, address, telephone number and privacy email. EU/UK Art. 27 representatives and a DPO if needed. An India grievance contact.
6. The retention period for `consent_records`, and the backup, log and Resend periods to publish. A written business need for the 24-month inactivity period.
7. The EU/UK lawful basis per purpose (contract or consent), which decides where Art. 8 ages apply.
8. DPDP: the Rule 10 commencement date, the verified-adult method for Indian parents, and whether daily reports to parents count as "behavioural monitoring" under s.9(3).
9. Consent ages where the default of 16 may be too low (South Africa, Indonesia, Nigeria, Kenya, Egypt, Sri Lanka and others, per N1 of the earlier report).
10. Who writes the information security programme (312.8(b)) and the DPIA (ICO Standard 2), and by when?
