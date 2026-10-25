# Compliance final check: Phase 4c after fix round 4

Reviewer: satprep-compliance-reviewer. Previous review: `reports/compliance/2026-10-25-phase-4c-round3.md` (BLOCK on C1 and C2; fix-soon T1, T2, M1, F-R3; notes H1, H2, N3, no CSP).

This report points out compliance risks. It is not legal advice, and nothing here means any part of the product is "legally safe".

## Verdict: PASS with pre-launch conditions

**No code blocker remains.** I checked each claim from fix round 4 in the code (evidence below). The two non-browser suites pass on the current tree: `tests/phase4c-unit-test.js` (203 passed, 0 failed) and `tests/phase4c-sql-test.js` (113 passed, 0 failed). I did not run the browser suites, because a tester is running them at the same time.

What's left is owner, lawyer, provider and setup work (the checklist at the end), plus a few notes and fix-soon items. None of them blocks the code. Because `master` auto-deploys, every pre-launch condition must be met before real keys go into `config.js` and before the merge. The owner's standing rule also still applies: no merge before tester PASS and compliance PASS.

## Scope

- Branch `phase-4c`, uncommitted working tree, compared with `origin/master` (`53e0cc3`).
- Files re-read for the round-4 claims:
  - `supabase/functions/_shared/{brand.js,stripe.ts,templates.js,util.ts}`
  - `supabase/functions/links/index.ts` and `supabase/functions/daily-report/index.ts`
  - `supabase/migrations/20261012000001_schema.sql`
  - `confirm.html`, `index.html`, `manifest.webmanifest`, `render.yaml`, `sw.js`, `privacy.html`
  - the `script.js` lines that display test names
- External-request scan: every shipped `.js` and `.html`, `sw.js`, the manifest and `render.yaml`.
- Question bank `data/v4/{math,reading,writing}.json` (15,306 math questions; all strings, passages, kits and codes), checked only for trademark and claim issues:
  - College Board marks
  - "official" or "real test" claims
  - Bluebook
  - real-person quotes
  - "adapted from" and "excerpt from" sources
- Sources: the College Board guideline wording as quoted in the round-3 report (fetched 2026-10-25). I did not re-fetch it today. The COPPA citations are as in the 2026-10-24 report.

## Round-4 claims checked in code

| Claim | Verified? | Evidence |
| --- | --- | --- |
| C1: two-sentence trademark notice with the NMSC disclaimer | **Yes** | `brand.js:54-57`. The second sentence matches the College Board's required PSAT/NMSQT® wording. It is used on every page (`[data-tm-notice]`, `brand.js:71`) and in every email (`templates.js:57,71`). |
| C2: no mark in meta tags | **Yes** | The description at `brand.js:47` has no mark. It is copied word for word at `index.html:9` and `manifest.webmanifest:4`. `confirm.html` and `privacy.html` have no description tags. There are no Open Graph or Twitter tags. The remaining exception is the brand name in `<title>`, `apple-mobile-web-app-title` (`brand.js:80-81`) and the manifest `name`/`short_name` (`manifest.webmanifest:2-3`). This is the product-name issue, closed by the rename (pre-launch item 1). |
| T1: `markedName()` for first visible uses, and the footnote on the test screens | **Yes** | `script.js:2060-2063` is used for `heroBadge` (`:4586`), `psatTitle` (`:2818`), `tiLabel` (`:3255`) and `trTitle` (`:3738`). The static defaults are marked (`index.html:253,554,635`), and so are the pickers (`:225-227,804-806`). The footnote sits in a footer on onboarding, landing, results, testIntro and testReport (`index.html:246,429,628,656,757`) and on the auth screen (`:175`). Later unmarked uses on the same screen (for example `script.js:4587` chartTitle) come after a marked first use, which is acceptable. The quiz, break and module-review screens name no test. |
| T2: marks as adjectives | **Yes** | Both "the SAT" noun uses are gone from `script.js` tips. `index.html:580,728` now say "the digital SAT®, PSAT/NMSQT®, PSAT™ 10 and PSAT™ 8/9 tests". The remaining uses are adjectives: "official SAT score" (`script.js:3747-3749,2828`), "the PSAT 8/9 test" (`:4489`), "Target SAT score" (`:4422`). |
| M1: wording changed to "can't be turned back on" | **Yes** | `confirm.html:281`, shown in a two-step confirm before "Yes, turn sharing off" (`:279-284`). The server agrees: `share_allowed` becomes true only in `confirm_consent()` (`schema.sql:407,411`), and `parent_manage` only sets it false (`schema.sql:448`). See the M1 assessment below. |
| F-R3: stuck-refund owner alert | **Yes** | `stripe.ts:39-42,126-145`: from 3 failed tries, the owner gets an email at most once a day per row. `card_refunds.alerted_at` (`schema.sql:215,217`). Called hourly from `daily-report/index.ts:51`. The email holds payment-intent IDs only (`templates.js:179-197`). If `OPS_ALERT_EMAIL` is missing, it logs an error and returns `error` (`stripe.ts:133-135`). README: `supabase/README.md:35-36,175,263-272`. |
| H1: tokens out of the address bar and history | **Yes** | `confirm.html:60-90`: the token goes to `sessionStorage` for each action, `history.replaceState` drops `#t=`/`?t=`, and `here()` never puts a token in the URL. The card-return paths also use `here()` (`:406-431`). Residual below. |
| H2: minimum response time, HMAC link requests, owner-only rotation | **Yes** | `links/index.ts:38,90-106`: the email is sent through `EdgeRuntime.waitUntil` (`:42-46`), and the answer waits until at least 1500 ms. `p_email_hash = hmacHex("access:"+email)` with `TOKEN_SECRET` (`util.ts:64-71`), checked in `schema.sql:470-498`. `rotate_contact_tokens()` (`schema.sql:505-515`) is granted to `service_role` only (`schema.sql:713,721`). It is not rotated automatically on a links request, which is a reasonable choice (explained at `schema.sql:500-504`). |
| N3: contact tokens stored as SHA-256 hashes, HMAC-derived | **Yes** | `schema.sql:101-108,124-128`: only `*_token_hash` columns, random until first use. The token is `HMAC(TOKEN_SECRET, purpose:id:version)` truncated to 48 hex characters, and only its SHA-256 is stored (`util.ts:76-104`). The lookup hashes the presented token (`schema.sql:441`). |
| CSP in `render.yaml` | **Yes** | `render.yaml:58-82`. The app page (`/` and `/index.html`) allows `'self'`, one inline hash and `https://www.desmos.com`, plus `'unsafe-eval'` and `worker-src blob:`. `confirm.html` and `privacy.html` allow neither, and neither allows Desmos. Every page has `object-src 'none'`, `frame-ancestors 'none'`, `base-uri 'self'` and `form-action 'self'`. |

## Question bank v4 (trademark and claim check only)

- **No College Board mark, "College Board", Bluebook, NMSQT or "official question" wording anywhere** in `data/v4` (strings, passages, kits, codes) or in `data/legacy/retired-v4.json`. No question claims to be an official or real test item.
- **One real-person quote** (note):
  - Where: `data/v4/reading.json` passage 31 (question `r7b7feafd1f`). It reads: Susan B. Anthony "went so far as to call the bicycle a machine that had done 'more to emancipate women than anything else in the world.'"
  - Assessment: the source is her 1896 interview with Nellie Bly in the *New York World*, which is public domain. The quoted fragment matches the commonly cited wording. But she was speaking of "bicycling", not calling it "a machine", so the paraphrase around the quote is slightly off.
  - Risk: low. Suggest "said that bicycling had done 'more to emancipate women than anything else in the world'", with the source checked by satprep-content-reviewer.
- Other named real people appear only in factual grammar sentences, for example the Marie Curie items in `writing.json`. They contain no quotes. "The critic Desmond Ardent" (`reading.json` passage 6785) appears to be fictional.
- No score claims in the bank. "Actual test score" appears only in a scatterplot word problem, which is fine.

## Residual risks

### R-A. `'unsafe-eval'` and third-party code on the app page (Desmos). Severity: note (accept for launch, revisit)

- **Rule:** COPPA 312.8 (reasonable security) and 16 CFR 312.2 (third parties collecting via the site); SATPrep rule 1 (third-party scripts); rule 9 (Desmos terms).
- **Where:** `render.yaml:73,76`; `script.js:3984-3988`.
- **Assessment:**
  - `'unsafe-eval'` only matters once an attacker can already run script in the page. `script-src` still blocks foreign scripts, and the app's own code has no `eval`, `new Function` or string timers. (I found one in `build-bank.js:135`, which is a build tool and isn't shipped.) The added risk is small.
  - The larger, inherent risk is Desmos's `calculator.js` itself. It runs in the app's origin, so technically it can read everything the page can, including `localStorage` (progress and the Supabase session). It is loaded unpinned (no SRI possible on Desmos's URL) and only when a student opens the calculator.
  - This makes the Desmos commercial terms, plus a written statement of what `calculator.js` collects, part of the launch conditions (item 5), not a nice-to-have.
- **Later option:** host the calculator in a sandboxed iframe on a separate origin, so it can't reach the app's storage.
- **Related note:** `connect-src https://*.supabase.co wss://*.supabase.co` allows any Supabase project. Narrow it to `https://<project-ref>.supabase.co` (and `wss://`) once the project exists (setup item 6).

### R-B. H1 residual. Severity: note

- The token now lives only in the tab's `sessionStorage` and the email itself. Three gaps remain:
  - A tab left open on a shared computer still works until it is closed.
  - Some browsers may keep the first-visited URL, with `#t=`, in their global history database even after `replaceState`. This is not verified; it is a tester check in item 7.
  - Anyone with access to the parent's mailbox can open the link.
- Withdrawing still needs the "I'm the parent" tick, and the worst a child can do from the manage page is stop the parent's own reports. The parent then sees no reports and can turn them back on from the confirmation email. I consider this acceptable.

### R-C. F2 residual: a second account with an older birth year. Severity: fix soon (recommended before launch, not a blocker)

- **Where:** no device-level memory of an under-age entry (`account.js` has none).
- **Rule:** the FTC's COPPA FAQ on age screening suggests (it does not require) preventing a child from going back and changing their age, for example with a cookie. Verify the current FAQ wording at https://www.ftc.gov/business-guidance/resources/complying-coppa-frequently-asked-questions. A neutral age screen is the requirement, and that is met.
- **Risk:** a student who learns about the consent step can make a second account with another email and an older year. Nothing stops it on the device.
- **Suggested fix (small):**
  - After an under-age year is submitted, set a `localStorage` flag. While it is set, show the parent-consent path for later sign-ups from that device.
  - Optionally flag a grade that doesn't fit the birth year (for example, grade 8 with an age of 18 or more) for the same path.
  - Mention the limit in the privacy notice or security programme as a known limit.

### M1 assessment: sharing is permanently off once turned off. Acceptable, with one disclosure gap. Severity: fix soon (before the lawyer signs off the notice)

- **Acceptable:**
  - One-way off is the privacy-protective direction (COPPA data minimisation; the UK Children's Code, high privacy by default).
  - It is enforced on the server.
  - It is stated plainly at the moment of the decision, in a two-step confirm (`confirm.html:281`).
  - It no longer promises a route that doesn't exist.
- **Gap:**
  - At the original consent choice, the parent is told only "you can turn it off again later" (`confirm.html:40`; notice `templates.js:94`; `privacy.html:78`).
  - A parent who leaves sharing unticked isn't told that they can't turn it on later.
  - A parent deciding whether to tick should know both facts.
- **Suggested fix:** one sentence in `cfShareNote`, the notice text and `privacy.html:78`: "This choice is final for this account: if you leave sharing off, or turn it off later, it can't be turned on again." This changes the direct notice, so bump `CONSENT_NOTICE_VERSION` (now `2026-10-b`) and have the lawyer review the final text.

### Smaller notes

- **N-1:** `TOKEN_SECRET` is now one key behind every parent and tutor link and the link-request hashes.
  - It must be long and random (the README uses `openssl rand -hex 32`, `supabase/README.md:163`), set before the first email, and never logged.
  - Changing it invalidates every link ever sent, including parents' withdraw links. Record that in the security programme, with a procedure: re-send links after any change.
- **N-2 (carried over):** `privacy.html:70` says "we don't collect ... location", but country and time zone are coarse location. Say "precise location".
- **N-3:** The refund-alert email goes through Resend, like everything else. If Resend is the failing piece, the error is visible only in function logs. Add a weekly look at `card_refunds` to the security programme.

## External requests found (unchanged since round 3, now also enforced by the CSP)

| Domain | Where | Purpose | What it could receive |
| --- | --- | --- | --- |
| Same origin (Render) | all pages; `vendor/supabase-js-2.117.2.js` | Hosting, supabase-js (self-hosted, SRI) | IP address, user agent, paths. Tokens are in the fragment, then in `sessionStorage`, so they are not sent. |
| `<project-ref>.supabase.co` (https, wss) | `backend.js` (supabase-js), `backend.js:340` (`/functions/v1/links`) | Auth, database, Edge Functions | Student email, password, birth year, country, grade, time zone, parent and contact emails, progress (allowlisted keys), tokens, IP address, user agent. |
| `accounts.google.com` (redirect, opt-in) | `backend.js` OAuth | Sign-in | That a sign-in happened. Name and picture are stripped on our side (verify on deploy). |
| `checkout.stripe.com` (redirect, US and territories only), `api.stripe.com` (server) | `links/index.ts`, `stripe.ts` | USD 0.50 card check and refund | Parent's card, name, email, billing details, IP address, device data. Metadata: consent id, share choice, notice version. |
| `www.desmos.com` (script, styles, images, fonts, XHR) | `script.js:3988`, loaded when the calculator is opened; allowed only on the app page by the CSP | Graphing calculator (still the **demo key**) | IP address, user agent, origin. Because it runs in our origin, technically anything the page can read (see R-A). |
| `api.resend.com` (server), `smtp.resend.com` (Supabase Auth) | `util.ts`, README | All emails, including the owner's refund alerts | Recipient emails, the student's email, report contents, links with tokens. Kept in Resend logs (period not yet published). |

Not found: analytics, tag managers, Meta Pixel, ad SDKs, error trackers, session replay, external fonts or CDNs (other than Desmos's own assets), `sendBeacon`, or third-party WebSockets. `sw.js` passes cross-origin requests straight to the network and caches only same-origin files (`sw.js:104-121`).

## Consolidated pre-launch checklist for the owner (in order)

Do these before real keys go into `config.js` and before merging to `master`, which auto-deploys.

1. **Choose a product name and domain with no College Board mark.**
   - Rename `brand.js:41` and `manifest.webmanifest:2-3`. This also clears the name from `<title>` and `apple-mobile-web-app-title`.
   - Move off `satprep-hd7s.onrender.com` (Render service `satprep`) to the new domain.
   - Use the new name for social handles, the Google OAuth app name, the Resend sender and domain, the Stripe statement descriptor and the Supabase Auth email templates.
   - Do this first, because every provider registration below uses the name.
2. **Settle the operator identity and establishment.**
   - Legal name, postal address, telephone and privacy email (`brand.js:23-28`).
   - Decide where the operator is established.
   - Appoint, where needed, an EU and UK Art. 27 representative, a DPO, and an India grievance officer.
3. **Lawyer review** (one engagement):
   - Remove DRAFT from `privacy.html` and fill in its blanks.
   - The consent notice text, including the M1 "final choice" sentence and a new notice version.
   - Consent ages in `consent.js`.
   - The trademark footnote wording and the ™/® for PSAT™ 10 and PSAT™ 8/9.
   - The EU/UK lawful basis for each purpose.
   - Whether Stripe is a controller or a processor.
   - Whether a refunded USD 0.50 charge is a "transaction" under 312.5(b)(2)(ii), and whether prepaid cards, Link and wallets are acceptable.
   - DPDP: when Rule 10 takes effect, the verified-adult method, and whether parent reports count as "behavioural monitoring".
   - The retention periods (item 4).
4. **Written documents:**
   - A written information security programme (312.8(b)). It should cover:
     - `TOKEN_SECRET` handling and rotation
     - the refund alert procedure and a weekly `card_refunds` check
     - token rotation with `rotate_contact_tokens()`
     - the Desmos third-party script risk
     - incident response
   - A data retention and deletion policy with a business need per data item (312.10), published in the notice. It should set periods for consent evidence, backups and PITR, Resend logs, Supabase auth logs and Render logs, and name the hosting regions.
   - A DPIA (ICO Children's Code, Standard 2).
   - DPAs or written assurances from Supabase, Resend, Render, Stripe, Google and Desmos.
5. **Providers:**
   - **Desmos:** a production API key and commercial terms for a paid product, plus a written answer on what `calculator.js` collects or sends. Replace the demo key at `script.js:3987`.
   - **Stripe:** account, statement descriptor, and a test-mode check of which payment methods Checkout offers.
   - **Resend:** verified domain, open and click tracking off.
   - **Supabase:** project and region chosen.
6. **Secrets and configuration:**
   - `TOKEN_SECRET`: 32 random bytes or more, set before any email goes out.
   - `OPS_ALERT_EMAIL`.
   - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
   - `SITE_URL` and `SITE_ORIGINS`.
   - Narrow the CSP `connect-src` in `render.yaml` from `*.supabase.co` to the project's own host.
7. **Deploy checks on a staging setup in Stripe test mode:**
   - `strip_auth_profile` removes the Google name and picture.
   - Consent end to end with real mailboxes: request, card check and refund, email plus, manage, links (including timing), unsubscribe and resume, revoke.
   - A forced refund failure produces the owner alert email.
   - Cron jobs run.
   - The CSP headers are served by Render on `/`, `/index.html`, `/confirm.html` and `/privacy.html`, and Desmos still works under them.
   - H1: after opening a manage link, the browser's history shows no `#t=` URL (Chrome, Safari, Firefox, Edge).
8. **Recommended before launch (code, small):**
   - The F2 device flag (R-C).
   - The M1 sentence (lands with item 3).
   - The `privacy.html:70` "precise location" wording.
   - The Anthony paraphrase fix in the bank.
9. **Then:** tester PASS, a final compliance look at the renamed build, real keys in `config.js`, merge.

Not in this release, but before each one starts:

- Paid plans: the parent is the buyer, easy cancel, clear trial terms, prices with currency.
- Any score-improvement or guarantee claims: they need evidence and clear terms.
- Meta ads: target adults and parents only; no College Board marks in ad text, handles or targeting keywords.
- Any school contract: a student-data privacy agreement (FERPA and state laws).

## Open questions for the owner or a lawyer

1. Where is the operator established? This decides whether COPPA reaches under-13s outside the US. The code is consistent either way.
2. Is the refunded USD 0.50 card check a "transaction" under 312.5(b)(2)(ii)? Are prepaid cards, Link and wallets acceptable?
3. Is Stripe a controller or a processor for card-check data?
4. The footnote wording, and whether PSAT 10 and PSAT 8/9 take ™ (the College Board page doesn't say).
5. Is the "sharing off is final" design acceptable as worded, and is it disclosed early enough once the M1 sentence is added?
6. Is the risk of Desmos's script running in the app origin acceptable under 312.8, or should the calculator move to a sandboxed iframe before launch?
7. Should the F2 device flag be required before launch?
8. Retention periods: consent records, the 24-month inactivity deletion, logs and backups.
9. The EU/UK lawful basis per purpose; consent ages where the default of 16 may be wrong.
10. DPDP: the Rule 10 date, the verified-adult method for Indian parents, and whether parent reports are "behavioural monitoring" under s.9(3).
