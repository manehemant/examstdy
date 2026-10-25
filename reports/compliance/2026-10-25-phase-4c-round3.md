# Compliance re-review: Phase 4c after fix round 3 and the bank integration

Date: 2026-10-25. Reviewer: satprep-compliance-reviewer. Previous review: `reports/compliance/2026-10-24-phase-4c-recheck.md` (BLOCK: B4, B6, R1, R2).

This report points out compliance risks. It is not legal advice, and nothing here means any part of the product is "legally safe".

## Verdict: BLOCK (two small code blockers left, plus pre-launch conditions)

Round 3 fixed every code finding from the last review except the trademark notice. R1, R2, R3, R4, R8, R9, F2, F7, F11 and N3 (CORS) are now fixed in code. R5 and R6 are fixed in code but still have lawyer placeholders. I checked each fix against the code, and two test suites pass: `tests/phase4c-unit-test.js` (196 passed) and `tests/phase4c-sql-test.js` on PGlite (110 passed).

**Code blockers (both part of B6, each a one-line fix):**

- **C1.** The non-affiliation footnote leaves out the National Merit Scholarship Corporation disclaimer that the College Board requires for PSAT/NMSQT® (`supabase/functions/_shared/brand.js:47-48`).
- **C2.** College Board marks appear in meta tags: `index.html:9` (`<meta name="description">`) and `manifest.webmanifest:4` (`description`). The guidelines forbid marks in meta tags.

Once C1 and C2 are fixed, the code can move to **PASS with pre-launch conditions**. Those conditions are owner, lawyer and setup items (listed below). Because `master` auto-deploys, they must be met before real keys go into `config.js`. The owner's standing rule also still applies: no merge before tester and compliance PASS and before the real keys are set.

## Scope

- Branch `phase-4c`, uncommitted working tree, compared with `origin/master` (`53e0cc3`). As instructed, I did not review question data (`data/`, `build-*.js`).
- Read in full:
  - `supabase/migrations/20261012000001_schema.sql`, `consent.js`, `confirm.html`, `privacy.html`, `render.yaml`, `manifest.webmanifest`, `config.js`
  - `supabase/functions/_shared/{brand.js,templates.js,stripe.ts,util.ts,consent-mail.ts,contacts-core.js}`
  - `supabase/functions/{links,account,daily-report,stripe-webhook}/index.ts`
  - `vendor/README.md`
- Read in part: `account.js` (age screen, consent panel, report switch, report sign), `backend.js` (backend choice, OAuth, `confirmLink`, supabase-js loading), `sync.js` (allowlist), `sw.js`, `index.html` (head, auth screen, footers, copy with marks), `script.js` diff (retired-question toasts and messages, Desmos), and `supabase/README.md` (setup, name and trademarks, Google, Stripe).
- External-request scan: every shipped `.js`, `.html`, `.css`, the manifest and `render.yaml`, plus `vendor/supabase-js-2.117.2.js`.
  - The vendored file is byte-identical to jsDelivr's `@supabase/supabase-js@2.117.2/dist/umd/supabase.js`.
  - The SRI hash in `backend.js:50` matches the file.
- Source re-checked: College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines), fetched 2026-10-25.
  - The PSAT/NMSQT® footnote must say "...of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product", "without exception".
  - No College Board mark may appear "in whole or in part" in company names, domain names, web addresses or meta tags.
  - Marks are adjectives, never plural or possessive.
  - The page does not cover PSAT™ 10, PSAT™ 8/9 or "PSAT" alone.
- COPPA citations are as quoted in the 2026-10-24 report, from the Cornell LII copy of 16 CFR 312 and the FTC FAQ. I did not re-fetch them today.

## Developer claims checked in code

| Claim | Verified? | Evidence |
| --- | --- | --- |
| Card-consent confirmation email with withdraw and manage links | Yes | Due at once for card (`schema.sql:394`). Sent straight after the card check (`stripe.ts:135`), retried hourly (`daily-report/index.ts:46-49`, `consent-mail.ts:13-38`). Content: `templates.js:131-157`. |
| "Manage your consent" in every parent email | Yes | Daily report (`templates.js:264-277`, `daily-report/index.ts:83-85`), confirmation (`templates.js:148-154`), approval request (`templates.js:188-194`, `account/index.ts:88-89`), links email (`templates.js:164-176`). |
| The student can't stop the parent's reports | Yes | `contacts-core.js:72-74` (the report switch covers `kind = 'contact'` only). `daily-report/index.ts:52-67` doesn't filter on `report_enabled`. UI text: `account.js:793-796`. |
| Resume after "Stop these emails" | Yes | `confirm.html:316-335` re-confirms with the same link (`links/index.ts:174-180` clears `unsubscribed_at`). The manage page also offers "reports-on" (`schema.sql:428-429`). |
| `confirm.html?a=parent` link page: neutral, 3 a day | Yes | `confirm.html:213-236` gives the same answer for every address. `schema.sql:460-477` (3 a day per address hash). `links/index.ts:71-85` always answers `{ok:true,state:"sent"}` and emails only the address on record. |
| US territories treated as the US | Yes | `consent.js:27-31,53-55,61-67`, `schema.sql:241-244`, `20261012000002_consent_ages.sql`. SQL test "R1: US territories get the card check and age 13 on the server" passes. |
| Email plus can never allow sharing | Yes | Check constraints `share_needs_card` (`schema.sql:75`) and `consent_share_needs_card` (`schema.sql:152`). `confirm_consent()` forces it off (`schema.sql:391`). `links/index.ts:106-108`, `contacts-core.js:58-62`. |
| Refund retry through `card_refunds` | Yes | `schema.sql:199-205`, `stripe.ts:86-111`. A webhook refund failure returns 500 (`stripe.ts:143`, `stripe-webhook/index.ts:23-29`). Retried hourly (`daily-report/index.ts:48`). See F-R3 below about alerts. |
| Parent manage page (stop or restart reports, remove an adult, sharing off) | Yes | `schema.sql:419-453`, `links/index.ts:156-162`, `confirm.html:239-306`. Turning sharing off is noted on the consent record (`schema.sql:435-436`). |
| Privacy notice has a Stripe section | Yes, with a placeholder | `privacy.html:67,98,107`. The controller or processor role is "[Legal review]". |
| Consent token out of Stripe `success_url` | Yes | `links/index.ts:116-120`. Lookup by session: `links/index.ts:63-69`. Kept in `sessionStorage` for a retry: `confirm.html:84-88`. |
| Tokens moved from `?t=` to the URL hash | Yes | All email links use `#t=` (`account/index.ts:52,87,89,93`, `links/index.ts:80,150`, `consent-mail.ts:30`, `daily-report/index.ts:77,83-84`). `confirm.html:61-80` reads the hash and still accepts and strips a legacy `?t=`. `sw.js` serves `confirm.html` from cache (`sw.js:133-144`). Exception: the RFC 8058 `List-Unsubscribe` URL keeps the token in the query (`daily-report/index.ts:95`), which goes to Supabase, not Render. |
| Consent preview masks the student's email | Yes | `links/index.ts:102` (`maskEmail`). The parent's email is not returned. A used or expired link returns its state only (`links/index.ts:95-96`). |
| Links expire after 7 days | Yes, for consent requests | `schema.sql:148`. Only a hash of the token is stored (`schema.sql:142`, `account/index.ts:46`). The parent's manage and revoke token doesn't expire, which is right so they can always withdraw. |
| Sync allowlist of 16 keys | Yes | `sync.js:39-41,60-77` and `progress_key_ok()` (`schema.sql:33-40`; 16 keys plus `_digest`). |
| Brand, trademark notice and operator details centralised | Yes | `brand.js:22-74`; pages use `data-brand`, `data-tm-notice` and `data-operator`; emails use `templates.js:21-25,57,71`. The manifest is kept in step by a unit test. |
| Marks on first use, footnote on every page and email | Partly | See C1, C2 and T1 to T3. |
| "Free practice" removed | Yes | No "free" claim left in shipped copy. |
| Birth year doesn't reveal the consent age (F2) | Yes | The form never changes with the year (`index.html:194-198`, `account.js:198-208`). The age is shown only after the year is locked (`account.js:371-379`). |
| supabase-js self-hosted (F7) | Yes | `vendor/`, `backend.js:46-50,173`, `sw.js:23`, `render.yaml:25`. The file matches upstream byte for byte. |
| CORS falls back to the site's own origin | Yes | `util.ts:16-27` (never `*`). |
| README Google scopes are `openid` and `email` only | Yes | `supabase/README.md:118-121`. `backend.js:194` passes no scopes. |

## Status of B1 to B7

| # | Status | Notes |
| --- | --- | --- |
| B1 Consent method | **Resolved in code** | The US and its territories use the card check. Everywhere else uses email plus, and email plus can't share, so it fits 312.5(b)(2)(viii) ("an operator that does not disclose") even if COPPA applies worldwide because the operator is in the US. What's left is for the lawyer (the R7 card and wallet questions, whether a refunded charge counts as a "transaction"). |
| B2 Unapproved adults | Resolved | Unchanged, and the parent can now also remove adults (`schema.sql:437-438`). |
| B3 Direct notice | **Resolved in code; lawyer sign-off pending** | `templates.js:82-101`, version `2026-10-b` (`templates.js:43`, `consent.js:25`). The contact is still a placeholder (`brand.js:27`). |
| B4 Written documents and draft notice | **Open (pre-launch condition, not code)** | Still to do: `privacy.html:41` is still DRAFT, the operator details are placeholders (`brand.js:23-28`), and "Last updated: [date]" (`privacy.html:43`). The notice has no written business need per item (312.10). Blank: the consent-evidence retention (`privacy.html:109`), the backup period (`:110`), the Resend log period (`:92`), the hosting regions (`:91-92`) and the legal basis (`:117`). There is no written information security programme (312.8(b)) and no DPAs on file. |
| B5 Google profile data | Resolved in code; verify on deploy | `schema.sql:258-280`. The README is fixed. |
| B6 Trademarks | **Partly resolved; C1 and C2 block** | Centralised, symbols added, footnote on every page and email. The product name "SAT Prep" (`brand.js:41`, `manifest.webmanifest:2-3`) and the domain `satprep-hd7s.onrender.com` (Render service `satprep`, `render.yaml:18`; `supabase/README.md:106-108,121-125`) are owner decisions and pre-launch conditions. |
| B7 Mock backend in production | Resolved | `backend.js:88-113`. |

## Findings

### C1. The PSAT/NMSQT® footnote leaves out the NMSC non-affiliation statement. Severity: BLOCK (code, one line)

- **Rule:** College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines). PSAT/NMSQT® needs "PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product", "without exception". SATPrep rule 3.
- **Where:** `supabase/functions/_shared/brand.js:47-48`. It says "...owned by the College Board (PSAT/NMSQT® jointly with the National Merit Scholarship Corporation), which is not affiliated with, and does not endorse, this product." Grammatically, only the College Board disclaims affiliation; NMSC never does. This one string is used on every page and in every email.
- **Suggested fix:** use two sentences.
  - "SAT®, PSAT™ 10 and PSAT™ 8/9 are trademarks registered or owned by the College Board, which is not affiliated with, and does not endorse, this product."
  - "PSAT/NMSQT® is a registered trademark of the College Board and the National Merit Scholarship Corporation, which are not affiliated with, and do not endorse, this product."
  - Then have the lawyer confirm the wording and the ™ for PSAT 10 and PSAT 8/9.

### C2. College Board marks in meta tags. Severity: BLOCK (code, one line each)

- **Rule:** The College Board guidelines say not to use any College Board trademark "in whole or in part" in "company names, domain names, web addresses, or meta tags". SATPrep rule 3 also lists meta tags.
- **Where:** `index.html:9` (`<meta name="description" content="Practice for the PSAT™ 8/9, PSAT/NMSQT®, PSAT™ 10 and SAT®: ...">`). `manifest.webmanifest:4` (`description`), which installed-app lists and stores show as metadata.
- **Suggested fix:** describe the product without the marks, for example "Adaptive reading, writing and math practice with instant feedback and timed full-length practice tests." Keep the marks in visible body copy with the footnote. Check the same in any Open Graph or social tags added later. Also check `<title>`: it is currently the brand name alone (see the pre-launch rename).

### T1. Visible first use on the dashboard and test screens has no ® or ™, and the footnote shows only on the dashboard. Severity: fix soon

- **Where:**
  - After sign-in, the auth screen (with the marked `testsLine`, `index.html:37`) is hidden. The first visible uses are then unmarked: `index.html:252` ("PSAT 8/9 · Practice"), `:399`, `:553`, `:633`, the test pickers `:225-227` and `:800-802`, and `script.js:2050-2052` (TESTS names in the UI).
  - The footnote is in `index.html:428`, in the landing section only, so test and result screens that name the marks don't show it.
- **Suggested fix:**
  - Use `SATPREP_BRAND.markTest()` for the first visible use on each screen (the header badge is enough).
  - Move the footnote to a page-level footer, or add it to the test and result screens.

### T2. Marks used as nouns. Severity: fix soon

- **Rule:** marks are adjectives only (guidelines; SATPrep rule 3).
- **Where:**
  - `script.js:162` "The SAT rewards concise, precise wording."
  - `script.js:178` "the SAT usually chooses nice factorings"
  - `index.html:579,725` "how the digital SAT and PSAT are scored". "PSAT" alone isn't a full test name, and PSAT/NMSQT must always be in full.
- **Suggested fix:**
  - "SAT® questions reward concise wording".
  - "the digital SAT® and PSAT™-family tests' scoring", or name each test in full.

### M1. The manage page promises a re-consent route that doesn't exist. Severity: fix soon

- **Rule:** 312.4 (notices must be accurate); FTC truth in advertising.
- **Where:** `confirm.html:273`: "To allow sharing again later, a new consent with a card check is needed." Nothing lets a confirmed account start a new consent. `account/index.ts:35` refuses `request-consent` unless the status is `pending`.
- **Suggested fix:** say "To allow sharing again later, write to [privacy contact]", or build a re-consent flow (a card check that sets `share_allowed` only).

### F-R3. A stuck refund raises no alert. Severity: fix soon (before live Stripe keys)

- **Where:** after 48 failed tries a refund is counted as `stuck` in the `daily-report` JSON response (`stripe.ts:35,106`, `daily-report/index.ts:44,48`). pg_cron discards that response, so nobody sees it. Every screen promises "refunded straight away".
- **Suggested fix:** email the owner, or log to an alerting channel, when `stuck > 0` or `attempts >= 3`. Add a README step to check `card_refunds` weekly.

### H1. The parent's manage and revoke token stays in browser history. Severity: note

- **Where:** `confirm.html:79` rewrites the address to `#t=<token>&o=1`. The token is therefore kept in the address bar and history.
- **Risk:** On a shared family computer, a child could reopen the parent's manage page from history and stop the parent's reports. Revoking still needs the "I'm the parent" tick (`confirm.html:359-366`).
- **Suggested fix:** after reading the token, keep it in memory or `sessionStorage` and replace the address with `?a=manage` alone. A reload can use `sessionStorage`.

### H2. The links request has smaller privacy points. Severity: note

- `parent_access_request()` emails only known addresses, so the response time may differ for known and unknown addresses (a timing side channel). Consider sending the email in the background, or adding a fixed delay.
- `link_requests.email_hash` is an unsalted SHA-256 with a fixed prefix (`schema.sql:467`). It is kept one day, so the risk is low. A server-side secret (HMAC) would make it non-reversible.
- The links email re-sends the same long-lived `revoke_token` rather than a new one. If an old email leaked, that token still works. Consider rotating the token when links are re-sent (this would invalidate old report links, so it's the owner's call).

### N3 (carried over). Tokens stored in plain text. Severity: note

- `parent_contacts.link_token`, `revoke_token` and `approval_token` are stored in plain text (`schema.sql:117-120`). Consent tokens are now hashed (`schema.sql:142`).
- There is no Content-Security-Policy header (`render.yaml:32-57`). A CSP such as `script-src 'self' https://www.desmos.com` would enforce "no third-party scripts" in the browser.

### F2 residual. Starting again with a different birth year. Severity: note

- The form is now neutral. But a student who learns about the consent step can create a second account with a different email and an older birth year. Nothing on the device prevents this.
- The FTC suggests a device flag that blocks a second age entry (FTC COPPA FAQ, age screening; verify the current wording). For example, remember in localStorage that this device submitted an under-age year.

### Retired-question messages (script.js). No issues

- The new toasts and messages (`script.js` diff, around lines 84-86, 357-362, 453-455 and 500-510) are neutral and age-appropriate. They don't pressure the student or use streak-loss language.
- They don't collect anything and they say progress is kept.
- "its result still counts in this test's score" is fine, because the test screens label the score an estimate (`index.html:579`, `script.js:3738-3740`).
- The retired list comes from the same origin (`data/legacy/retired-v4.json`).

## Earlier items (R and F)

| Item | Status |
| --- | --- |
| R1 Email plus with sharing | **Resolved** (see B1). |
| R2 Card parent without a withdraw route | **Resolved** (confirmation email, parent reports can't be silenced, resume, link page). Reports still pause after 7 days without practice (`report-core.js:119-121`), but the confirmation email and the link page cover that gap. |
| R3 Refund retry | **Resolved in code**; alerting is F-R3. |
| R4 Withdrawing sharing separately | **Resolved** (`parent_manage`). Monitoring sign for the child: `account.js:806-819`. |
| R5 Stripe role and retention | **Resolved in code** (`privacy.html:98`, no token in `success_url`). The role is a lawyer placeholder. The statement descriptor is a pre-launch setup item (`supabase/README.md:256-257`). |
| R6 Notice accuracy | **Resolved in code** (`templates.js:86,89`; `privacy.html:76,94-95`). The legal basis is still a placeholder (`privacy.html:117`). Small point: `privacy.html:70` says "we don't collect ... location", but country and time zone are coarse location. Say "precise location". |
| R7 Prepaid cards and wallets | Open for the lawyer. `stripe.ts:62` limits Checkout to `card`. Stripe may still offer Link; check in test mode. |
| R8 Token exposure | **Resolved** (masking, state-only answers, 7-day expiry, hash tokens). |
| R9 Automatic sync of new keys | **Resolved** (allowlist on the client and the server). |
| R10 Email content | Unchanged and good. Every email has the footnote (`templates.js:57,71`) and no tracking. |
| F1 India DPDP | Open, deferred by design (`consent.js:45-50`). India gets no sharing (no card check there), which lowers the s.9(3) risk. Confirm the date Rule 10 takes effect. |
| F2 Age screen | **Resolved**; residual note above. |
| F3, F5, F6 | Partly open: unsubscribed contacts are kept while the account exists, and log, backup and region periods are blank (B4). |
| F4 Consent evidence | Resolved; retention period "[legal to set]". |
| F7 jsDelivr | **Resolved.** |
| F8 Parent review | The parent can see contacts and status on the manage page. Full data review and deletion requests still go by email to a placeholder address. |
| F9 UK Children's Code | Monitoring sign added. Still no DPIA. |
| F10 Desmos | **Open**: the demo key is still in `script.js:3975-3979`. A production key and commercial terms are needed for a paid product. Desmos is now listed in the privacy notice (`privacy.html:95`). Check which requests `calculator.js` makes, because the notice promises "no trackers". |
| F11 "Free practice" | **Resolved.** |
| N3 CORS | **Resolved** (`util.ts:16-27`). Plain-text tokens: note above. |

## External requests found

| Domain | Where | Purpose | What it could receive |
| --- | --- | --- | --- |
| Same origin (Render) | all pages; `vendor/supabase-js-2.117.2.js` (`backend.js:49`) | Hosting, supabase-js | IP address, user agent, paths. Tokens are now in the fragment, so they are not sent (legacy `?t=` links are the exception until they expire). |
| `<project-ref>.supabase.co` | `backend.js` (supabase-js), `backend.js:340` (`/functions/v1/links`) | Auth, database, Edge Functions | Student email, password, birth year, country, grade, time zone, parent and contact emails, progress (16 allowlisted keys plus `_digest`), tokens, IP address, user agent. |
| `accounts.google.com` (redirect, opt-in) | `backend.js:194` | OAuth | Google learns of the sign-in. The name and picture are stripped (verify on deploy). |
| `checkout.stripe.com` (redirect, US and territories only) and `api.stripe.com` (server) | `links/index.ts:116-123`, `stripe.ts:47` | Card check and refund | Parent's card, name, email, billing details, IP address and device data. Metadata: `consent_id`, `share_allowed`, `notice_version`. No consent token. |
| `www.desmos.com` | `script.js:3979`, loaded when the calculator is opened | Graphing calculator (demo key) | IP address, user agent, origin; whatever `calculator.js` itself requests (verify). |
| `api.resend.com` (server) and `smtp.resend.com` (Supabase Auth SMTP) | `util.ts:84`, README step 4 | All emails | Recipient emails, the student's email, report contents, links with tokens. Kept in Resend logs (the period is not yet published). |

Not found in any shipped file: analytics, tag managers, Meta Pixel, error trackers, session replay, external fonts, images or CSS, `sendBeacon`, WebSockets, or any CDN.

## Pre-launch conditions (owner, lawyer, setup: not code)

All of these must be done before real keys go into `config.js`, because `master` auto-deploys.

1. **Product name and domain** (B6). Rename `brand.js:41` and `manifest.webmanifest:2-3`. Move off `satprep-hd7s.onrender.com` (the Render service `satprep`) to a domain with no mark. Then register the Google OAuth app name, the Resend sender and the Stripe statement descriptor under the new name. Supabase Auth email templates and the sender name also need the new name, and the footnote if they mention a test.
2. **Operator identity** (B4): legal name, address, telephone and privacy email (`brand.js:23-28`). EU/UK Art. 27 representative, DPO, and the India grievance officer if needed.
3. **Lawyer review**:
   - Remove DRAFT from `privacy.html`.
   - Wording of the consent notice `2026-10-b`.
   - Consent ages in `consent.js`.
   - Footnote wording and the ™/® for PSAT 10 and PSAT 8/9.
   - EU/UK legal basis.
   - Stripe as controller or processor.
4. **Written documents** (B4): an information security programme (312.8(b)); a data retention policy with a business need per item, published in the notice (312.10); a DPIA (ICO Standard 2); DPAs or written assurances from Supabase, Resend, Render, Stripe and Google.
5. **Periods to fill in**: consent-evidence retention, backups and PITR, Resend logs, Supabase auth logs, Render logs, hosting regions.
6. **Desmos**: production API key and commercial terms (F10).
7. **Deploy checks**, unchanged from the 2026-10-24 report: `strip_auth_profile` on `auth.identities`; Stripe test-mode flows, including a forced refund failure; Resend tracking off; `SITE_URL` and `SITE_ORIGINS` set; cron jobs running; end-to-end consent, manage, links, unsubscribe and resume, and revoke with real mailboxes.

## Open questions for the owner or a lawyer

1. Where is the operator established? This decides whether COPPA covers under-13s outside the US. With email plus no longer allowing sharing, the code is consistent either way.
2. Is a USD 0.50 charge refunded at once a "transaction" under 312.5(b)(2)(ii)? Are prepaid cards, Stripe Link and wallets acceptable?
3. Is Stripe a controller or a processor for the card-check data?
4. The footnote wording, and whether PSAT 10 and PSAT 8/9 take ™ (the College Board page doesn't say). Is "PSAT" alone acceptable anywhere?
5. Is the 24-month inactivity deletion right, and what is the retention period for `consent_records`?
6. The EU/UK lawful basis per purpose.
7. DPDP: when Rule 10 takes effect, the verified-adult method for Indian parents, and whether daily reports to parents count as "behavioural monitoring" under s.9(3).
8. Consent ages where the default of 16 may be wrong (from N1 of the 2026-10-07 report).
9. Should the parent-links email rotate the manage and revoke token (H2)?
