# Compliance check: Phase 4c after app fix round 5

Reviewer: satprep-compliance-reviewer. Previous review: `reports/compliance/2026-10-26-phase-4c-final.md` (PASS with pre-launch conditions; residuals R-A, R-B/H1, R-C/F2, M1, N-1 to N-3).

This report points out compliance risks. It is not legal advice, and nothing here means any part of the product is "legally safe".

## Verdict: CLEAR WITH NOTES (code), pre-launch conditions unchanged

**No code blocker.** Every round-5 claim I was asked to verify holds in the code (table below). Both non-browser suites pass on the current tree: `tests/phase4c-unit-test.js` 219 passed, 0 failed, and `tests/phase4c-sql-test.js` 130 passed, 0 failed. I did not run the browser suites, because a tester is running them.

The four "recommended before launch" code items from my last checklist are done: F2, M1, "precise location" and the Anthony paraphrase.

Round 5 adds one new residual risk, **R5-1**. It is the trade-off for making links safe against mail scanners: a link that a parent *loaded* but never *pressed* stays live in that browser's history for up to 7 days. For the approve link, that could let a child on a shared device approve an adult. I rate it **fix soon** (recommended before launch), not a blocker. A small mitigation is suggested below.

The owner's standing rule still applies: no merge before tester PASS and compliance PASS. Because `master` auto-deploys, the owner checklist at the end must be finished before real keys go into `config.js` and before the merge.

## Scope

- **Commit range:** `59f6c43..36850dd`. At the start of this review, round 5 was uncommitted on `phase-4c`. While I was reviewing, the operator committed it as checkpoint `36850dd` ("Phase 4c fix round 5 (checkpoint)"). Nothing was pushed: `origin/master` is still `53e0cc3`. After that commit, the working tree has no changes to tracked files.
- **Files reviewed:**
  - the full diff of `confirm.html`, `backend.js`, `index.html`, `privacy.html`, `render.yaml` and `sw.js`
  - the full diff of `supabase/functions/links/index.ts`, `_shared/{templates.js,contacts-core.js,util.ts}` and `supabase/migrations/20261012000001_schema.sql`
  - all of `links/index.ts`
  - `account.js:198-228,315-341` (F2)
  - `templates.js` (the notice, request email and follow-up email)
  - `daily-report/index.ts:110-111` (List-Unsubscribe)
- **Question bank:** `data/v4/{math,reading,writing}.json`, compared structurally with `59f6c43` (every string, passage, kit and code value that is new). Also `data/legacy/retired-v4.json`. Checked for trademark and claim issues only.
- **External requests:** every URL in the shipped `.js` and `.html`, the manifest, `render.yaml` and `vendor/`, plus a tracker pattern search.
- **Developer report:** `reports/testing/2026-10-26-app-fix-round5-dev.md`.
- **Sources:**
  - COPPA 16 CFR 312.5(b)(2) re-read today on LII (https://www.law.cornell.edu/cfr/text/16/312.5). eCFR redirected to a bot-block page. In the amended rule, email plus is **(b)(2)(viii)**: "sending a confirmatory email to the parent following receipt of consent", and the operator "must provide notice that the parent can revoke any consent". The card method is (b)(2)(ii).
  - College Board guidelines and the FTC COPPA FAQ were not re-fetched. Nothing in this round depends on a new reading of them.

## Round-5 claims checked in code

| Claim | Verified? | Evidence |
| --- | --- | --- |
| Manage, withdraw, approve and decline links are one-time | **Yes** | `open_link()` sets `used_at` on every `link_tokens` link except unsubscribe links. `link_state()` answers `used` once `used_at` is set (`schema.sql`, the new function after line 460). `LINK_PURPOSE` maps decline to approve (`contacts-core.js:39`), so one press of approve or decline spends the pair's single link. |
| Loading the page never spends a token | **Yes** | On load, `confirm.html` calls only `confirmLink("check", …)`. The only `open` call is in `pageSession()`, which runs only from button handlers: the main button, "Open my settings" and "Turn the reports back on". One exception: the legacy `a=consent&card=…` return opens on load. It can only open a consent link, which is reusable and changes no state. |
| `check` writes nothing | **Yes** | `link_state()` is `stable`, `security definer`, `search_path = ''`, and has no insert or update. In `links/index.ts:130-141`, `check` sets `preview = true` and only reaches purposes in `LINK_PURPOSE`. Those are consent, manage, revoke, approve, decline, contact and unsubscribe; no card action is reachable, so `check` can't start a Stripe session. Manage returns only `{state:"ready"}` (`:136`). The consent, approve, decline, contact, unsubscribe and revoke handlers all return before writing when `preview` is true (`:185-188,238,265,271,278`). The JSON check never reaches the form-POST unsubscribe branch (`:155`). |
| `link_state()` is service-role only | **Yes** | It is revoked from `public, anon, authenticated` and granted to `service_role` (`schema.sql:855,866`). `p4c-sql-attack-test` covers it (per the developer report; I did not run that suite). |
| The consent link is reusable until confirmed or the 7-day expiry | **Yes** | In `open_link()`, the `token_used_at → used` refusal is removed, and the first open is recorded with `coalesce(token_used_at, now())`. `done` is checked before `expired`. Assessment under R5-2. |
| M1 "final choice" sentence | **Yes** | It appears in three places: `confirm.html:41` (`#cfShareNote`), the notice at `templates.js:97` ("Your choice about sharing", card consents only) and `privacy.html:78`. `CONSENT_NOTICE_VERSION = "2026-10-c"` in both `consent.js:25` and `templates.js:46`. In this round the notice items are unchanged; only the request-email line outside the notice changed, so not bumping the version is correct. |
| "precise location" | **Yes** | `privacy.html:70`. N-2 is closed. |
| F2 device flag | **Yes** | `account.js:210-228`: `age-entry` stores only `{y, c}`. It is checked before sign-up (`:321`) and before profile completion (`:338`), which is the step Google and magic-link accounts go through, and written after each (`:324,341`). The refusal message is neutral and doesn't say which year would work, consistent with the FTC's age-screen guidance. It is disclosed at `privacy.html:73`. See note N5-2. |
| List-Unsubscribe one-click unchanged | **Yes** | The `daily-report/index.ts:110-111` headers are untouched. The form-POST branch at `links/index.ts:153-162` is not in the diff. It only sets `unsubscribed_at`, and the unsubscribe link stays reusable for 60 days. |
| Consent email wording | **Yes, accurate** | `templates.js:117`: "The link below works for 7 days, until you've confirmed. Opening it changes nothing: the page waits for you to press its buttons." Both statements match the code. |
| privacy.html wording | **Yes, accurate** | `privacy.html:80` now says that links are used on the button press, not on load, and that the consent link works for 7 days until confirmed. Both match the code. The card-cancelled message (`confirm.html`, card-return) now says to reopen the email link, which is accurate now that the link is reusable. |
| CSP hash in `render.yaml` | **Yes** | I computed the hashes myself. `confirm.html` has two inline scripts, `sha256-/CvEV3wTrDi0TMgkeEC+xZpyXccoT3hZXoCIL4TwasY=` and `sha256-CaiYHCw9Q5vL+jNLA2so4SA4npLte/+UzWYW41f9rco=`. Both match `render.yaml:82`. The `index.html` and `privacy.html` hashes also still match. No new host was added to any policy. |
| Production bug: `purpose` not sent | **Fixed** | `backend.js:344` now sends `purpose`. This matters for compliance: without it, no withdraw link would have worked against the real server (COPPA 312.6, the right to revoke). Deploy the links function and `backend.js?v=8` together (checklist item 7). |

## Question bank (trademark and claims only)

- **Anthony fix: done.**
  - `reading.json`, items `rab2abb89b3` and `r24ed46599a` (renamed from `r7b7feafd1f`): "In an 1896 newspaper interview, suffrage leader Susan B. Anthony said that bicycling had done "more to emancipate women than anything else in the world.""
  - The old "a machine that had done" wording is gone from the bank.
  - The source (her 1896 interview with Nellie Bly in the *New York World*) is public domain, and the quoted fragment matches the commonly cited wording.
  - Closed, unless satprep-content-reviewer finds a problem with the source.
- **Text new in this round:** 14 math, 211 reading and 1,600 writing values.
  - None contains SAT, PSAT, NMSQT, College Board, Bluebook, National Merit, "official question/test/score", "real test" or "guarantee".
  - The math changes are the "fictional town" library stems.
  - The new names are generated and fictional (for example "Lake Orrin" and invented first and last name pairs). Anthony is the only real person.
- **Whole bank and retired-v4:** no mark use. A case-insensitive scan for "SAT" matches only "Sat" (Saturday, in bar-graph items) and "sat down" in prose. These are not mark uses.
- No score or improvement claims in the new text.

## Findings

### R5-1. Links loaded but not pressed stay live in history (approve is the material case). Severity: fix soon (recommended before launch)

- **Rule:**
  - COPPA 312.4 and 312.5: the parent approves each disclosure to a third party.
  - 312.8: reasonable security.
  - UK Children's Code, Standard 8 (data sharing) and Standard 7 (default settings).
  - Sources: https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule and https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/
- **Where:** `confirm.html` (the load path now calls `check`) and `links/index.ts:130-141`.
- **Risk:**
  - The earlier H1 design meant that "the address in history opens nothing later". That now holds only once a button has been pressed.
  - Suppose a parent opens an approve link on a shared family computer, reads it, and leaves without deciding. For 7 days, anyone at that browser can reopen the link from history and press **Approve**.
  - The approved adult then gets the child's email address and daily progress, without the parent's real approval.
  - The other link types matter less:
    - Withdraw still needs the "I'm the parent" tick, and its worst effect is deleting the child's own account.
    - An unpressed manage link only lets someone stop the parent's own reports or turn sharing off, which is the protective direction.
    - Decline only protects.
    - Unsubscribe links were already reusable.
- **Mitigating factors:**
  - Approve only works if the parent turned sharing on at a card consent.
  - The adult must still confirm their own address.
  - The parent's daily reports list everyone else who gets them (`templates.js:95`), and the parent can remove anyone from the manage page.
  - The trade-off itself is sound. Before round 5, a mail scanner that ran the page's script would have spent every link, including withdraw links. That would have undermined the parent's right to revoke, a worse outcome.
- **Suggested fix (small, choose one):**
  - (a) When an adult is approved, email the consenting parent at once: "You approved X to get reports. If this wasn't you, remove them here", with a fresh manage link.
  - (b) Put both Approve and Decline on the approve page, so a parent finishes in one visit.
  - Also tell the tester to check that a link loaded without a press, then reopened from history, behaves as described.
  - Do not record anything on `check` (for example a "first viewed" clock). That would bring back the scanner problem.

### R5-2. The consent link is reusable until confirmed or the 7-day expiry. Severity: note (acceptable)

- **Rule:**
  - 16 CFR 312.5(b)(2)(viii), email plus: a confirmatory email after consent, plus notice that the parent can revoke. Allowed only where the child's data is not disclosed.
  - 312.5(b)(2)(ii): the card method.
- **Assessment:**
  - Reuse adds no new kind of exposure. Anyone who could reach the link before (the mailbox, a forwarded email) could already use it once. Reuse adds the shared-device history case: the parent opens the link, doesn't decide, and someone else reopens it and confirms.
  - The backstops are in place:
    - **Card (US):** confirming needs a successful card payment. The refund and the card-issuer notice go to the cardholder.
    - **Email plus (elsewhere):** sharing is impossible (`links/index.ts:192-194`; `confirm_consent()` refuses it). About a day later, `consentFollowUpEmail` goes to the parent's address with the withdraw button and "If it wasn't you … you can revoke the consent" (`templates.js:150`). This matches (b)(2)(viii).
  - The link dies on confirmation (`done`) and after 7 days (`expired`). An unconfirmed account is deleted after 30 days (`privacy.html:79`).
  - The larger, known weakness of email plus (a child entering an address they control as the parent's) doesn't change. It belongs with the lawyer's review of the method (open question 2).
- **Optional:** add "I don't agree" or "This isn't my child" to the consent page. It would spend the link and delete the pending account at once, so a parent who says no doesn't leave a live link behind.

### N5-1. `check` previews show data to whoever holds an unused link. Severity: note

- A check shows the same data the page showed before:
  - consent: the masked student email
  - approve and decline: the student's and the adult's emails
  - withdraw: the student's email
- A mail scanner belongs to the recipient's mail provider, which already holds the email containing those addresses. No new recipient. No action needed.

### N5-2. F2 flag: deletion wording and shared family devices. Severity: note

- **Retention wording:**
  - `account.js:214-215`: the `age-entry` year and country stay on the device after sign-out and after account deletion.
  - `privacy.html:73` discloses that the device remembers them, but not that this survives deletion.
  - The withdraw text says that withdrawing "deletes the account and its progress".
  - Suggest adding to `privacy.html:73`: "This stays in the browser after sign-out or account deletion; clearing the site's data in the browser removes it."
  - Put it in the retention policy too (checklist item 4).
- **Lawyer question (UK and EU):**
  - ePrivacy Art. 5(3) and PECR reg. 6 cover local storage as well as cookies.
  - Confirm that `age-entry` (and the progress storage) count as "strictly necessary". The notice says "The app works without cookies"; consider "without cookies or tracking".
- **Product note (not compliance):**
  - An older sibling or a parent signing up on the same browser is refused, and has no route except another browser or device.
  - Acceptable, but a support answer is worth having.

### N5-3. Installed copies and SHELL_VERSION. Severity: note (tester or deploy)

- `sw.js` `SHELL_VERSION` is still "15". Render stamps it at build, so production is fine.
- A locally installed copy could serve the old `confirm.html`, which spent links on load, until its service worker updates.
- No action for launch. Bump the version on the next `sw.js` edit, as the developer suggests.

### Carried over, unchanged

- **R-A:** `'unsafe-eval'` and Desmos's script running in the app origin. Note: the Desmos terms and a written statement of what `calculator.js` collects remain launch conditions.
- **R-B (H1):** now partly replaced by R5-1. Gaps that remain:
  - an open tab with a live session (30 minutes after last use)
  - mailbox access
  - Safari history (not tested)
- **N-1:** `TOKEN_SECRET` handling.
- **N-3:** refund alerts go only through Resend.
- **Closed this round:** R-C/F2, M1 (code), N-2, and the Anthony paraphrase.

## External requests found (unchanged; round 5 added none)

| Domain | Where | Purpose | What it could receive |
| --- | --- | --- | --- |
| Same origin (Render) | all pages; `vendor/supabase-js-2.117.2.js` | Hosting, supabase-js (self-hosted, SRI) | IP address, user agent, paths. Tokens are in the fragment, then `sessionStorage`, so they are not sent. |
| `<project-ref>.supabase.co` (https, wss) | `backend.js` (supabase-js); `backend.js:341` (`/functions/v1/links`, now also `check` with `purpose`) | Auth, database, Edge Functions | Student email, password, birth year, country, grade, time zone, parent and contact emails, progress (allowlisted keys), link tokens, IP address, user agent |
| `accounts.google.com` (redirect, opt-in) | `backend.js` OAuth | Sign-in | That a sign-in happened. Name and picture are stripped on our side (verify on deploy). |
| `checkout.stripe.com` (redirect, US and territories only), `api.stripe.com` (server) | `links/index.ts`, `stripe.ts` | USD 0.50 card check and refund | Parent's card, name, email, billing details, IP address, device data. Metadata: consent id, share choice, notice version. |
| `www.desmos.com` (script, styles, images, fonts, XHR) | `script.js`, loaded when the calculator is opened; app page only | Graphing calculator (still the **demo key**) | IP address, user agent, origin. Running in our origin, technically anything the page can read (R-A). |
| `api.resend.com` (server), `smtp.resend.com` (Supabase Auth) | `util.ts`, README | All emails | Recipient emails, the student's email, report contents, links with tokens |

Not found: analytics, tag managers, Meta Pixel, ad SDKs, error trackers, session replay, external fonts or CDNs other than Desmos, `sendBeacon`, or third-party WebSockets. Other URLs in the code are comments or dev-only (`github.com`, `developer.mozilla.org`, `localhost`).

## Owner pre-launch checklist (updated, in order)

Do these before real keys go into `config.js` and before merging to `master`, which auto-deploys.

1. **Choose a product name and domain with no College Board mark.**
   - Rename `brand.js:41` and `manifest.webmanifest:2-3`. This also clears `<title>` and `apple-mobile-web-app-title`.
   - Move off `satprep-hd7s.onrender.com`.
   - Use the new name for social handles, the Google OAuth app name, the Resend sender and domain, the Stripe statement descriptor and the Supabase Auth email templates. Do this first.
2. **Operator identity and establishment.**
   - Legal name, postal address, telephone and privacy email (`brand.js:23-28`).
   - Decide where the operator is established.
   - Appoint, where needed, an EU and UK Art. 27 representative, a DPO, and an India grievance officer.
3. **Lawyer review** (one engagement):
   - Remove DRAFT from `privacy.html` and fill in its blanks.
   - **The consent notice at version `2026-10-c`, including the M1 "final choice" sentence** (now in the code).
   - Consent ages in `consent.js`.
   - The trademark footnote and the ™/® for PSAT™ 10 and PSAT™ 8/9.
   - The EU/UK lawful basis for each purpose.
   - Whether Stripe is a controller or a processor.
   - Whether the refunded USD 0.50 charge is a "transaction" under 312.5(b)(2)(ii), and whether prepaid cards, Link and wallets are acceptable.
   - DPDP: when Rule 10 takes effect, the verified-adult method, and whether parent reports count as "behavioural monitoring".
   - New this round:
     - the reusable-consent-link design (R5-2)
     - whether the device-stored `age-entry` is "strictly necessary" under ePrivacy and PECR (N5-2)
4. **Written documents:**
   - A security programme (312.8(b)). It should cover:
     - `TOKEN_SECRET` handling and rotation
     - the refund alert and a weekly `card_refunds` check
     - `rotate_contact_tokens()`
     - the Desmos script risk
     - incident response
     - new: the link model (one-time on press, scanner-safe on load, the consent link reusable until confirmed) and its known limits (R5-1, R5-2, F2 on other devices)
   - A retention and deletion policy (312.10), published in the notice. Include:
     - consent evidence, backups and PITR, and Resend, Supabase auth and Render logs
     - hosting regions
     - new: that the device-side `age-entry` survives deletion
   - A DPIA (ICO Children's Code, Standard 2).
   - DPAs or written assurances from Supabase, Resend, Render, Stripe, Google and Desmos.
5. **Providers:**
   - **Desmos:** a production key, commercial terms for a paid product, and a written answer on what `calculator.js` collects. Replace the demo key in `script.js`.
   - **Stripe:** account, statement descriptor, and a test-mode check of which payment methods Checkout offers.
   - **Resend:** verified domain, open and click tracking off.
   - **Supabase:** project and region.
6. **Secrets and configuration:**
   - `TOKEN_SECRET`: 32 random bytes or more, before any email goes out.
   - `OPS_ALERT_EMAIL`.
   - `STRIPE_SECRET_KEY` and `STRIPE_WEBHOOK_SECRET`.
   - `SITE_URL` and `SITE_ORIGINS`.
   - Narrow the CSP `connect-src` from `*.supabase.co` to the project's own host.
7. **Deploy checks on staging, in Stripe test mode:**
   - Apply the edited migration, so that `link_state` exists with its revoke and grant lines.
   - **Deploy the `links` function together with `backend.js?v=8`.** The old client sent no `purpose`, so withdraw links would fail.
   - `strip_auth_profile` removes the Google name and picture.
   - Consent end to end with real mailboxes: request, card check and refund, email plus, the follow-up email, manage, links (including timing), unsubscribe and resume, revoke.
   - **New:** check with real scanners that they don't spend links, for example Outlook or Defender Safe Links, Gmail, and a corporate gateway if available. The developer tested only a simulated scanner.
   - A forced refund failure produces the owner alert.
   - Cron jobs run.
   - The CSP headers are served on `/`, `/index.html`, `/confirm.html` and `/privacy.html`, and Desmos works under them.
   - H1 history: a pressed link reopened from history opens nothing in Chrome, Firefox, Edge and **Safari** (Safari not yet tested).
8. **Recommended before launch (code, small):**
   - R5-1 mitigation: the parent's "you approved X" email, or Approve and Decline together on one page.
   - The N5-2 sentence in `privacy.html:73`.
   - Optional: "I don't agree" on the consent page (R5-2).
   - (Done this round: F2, M1, "precise location", the Anthony fix.)
9. **Then:** tester PASS on the round-5 browser suites, a final compliance look at the renamed build, real keys in `config.js`, merge.

Not in this release, but before each one starts:

- Paid plans: the parent is the buyer, easy cancel, clear trial terms, prices with currency.
- Score-improvement or guarantee claims: they need evidence and clear terms.
- Meta ads: adults and parents only; no College Board marks in ad text, handles or targeting.
- School contracts: a student-data privacy agreement (FERPA and state laws).

## Open questions for the owner or a lawyer

1. Where is the operator established? This decides whether COPPA reaches under-13s outside the US.
2. Email plus (312.5(b)(2)(viii)) with a consent link reusable for 7 days, backed by the follow-up email: is that acceptable as designed? And is the inherent risk of a child-controlled "parent" address acceptable for non-US users?
3. Is the refunded USD 0.50 card check a "transaction" under 312.5(b)(2)(ii)? Are prepaid cards, Link and wallets acceptable?
4. Is Stripe a controller or a processor for card-check data?
5. The footnote wording, and whether PSAT 10 and PSAT 8/9 take ™.
6. Is the final notice text (version `2026-10-c`, including "This choice is final for this account") clear enough at the moment of choice?
7. Is the R5-1 residual acceptable with a confirmation email to the parent, or should approval need more (for example a manage session only)?
8. Is the Desmos script running in the app origin acceptable under 312.8, or should it move to a sandboxed iframe before launch?
9. Is the device-side `age-entry` "strictly necessary" under ePrivacy and PECR? How should it appear in the retention policy, given that it survives deletion?
10. Retention periods: consent records, the 24-month inactivity deletion, logs and backups.
11. The EU/UK lawful basis per purpose, and consent ages where the default of 16 may be wrong.
12. DPDP: the Rule 10 date, the verified-adult method for Indian parents, and whether parent reports are "behavioural monitoring" under s.9(3).
