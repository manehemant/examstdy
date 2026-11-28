# Compliance check: Phase 4c after app fix round 6

Reviewer: satprep-compliance-reviewer. Previous review: `reports/compliance/2026-10-26-phase-4c-round5.md` (CLEAR WITH NOTES; R5-1 "fix soon", R5-2 note, N5-1 to N5-3).

This report points out compliance risks. It is not legal advice, and nothing here means any part of the product is "legally safe".

## Verdict: PASS with pre-launch conditions

**No code blocker remains.** Every round-6 claim I was asked to check holds in the code (table below).

- **R5-1 is resolved** for launch purposes. Two layers now cover it: the parent gets a "You approved X" email with a one-press Remove link, and the browser-side guard stops an unpressed link from being reopened in another tab. Some leftover risk remains, listed as note R6-1 below. The email is the real backstop.
- **R5-2 is acceptable** as designed. It still goes to the lawyer under open question 2.
- **Wording and version (the developer's question):** the notice wording does not have to change for compliance, and the notice version does not have to move up from `2026-10-c`. My reasons are under "Developer's question". There are two optional wording improvements in `privacy.html` (N6-1).
- **New device storage:** it is disclosed adequately. It is not sent to us and holds no more than `privacy.html` describes, apart from two small omissions (N6-1). It joins the ePrivacy/PECR "strictly necessary" question for the lawyer.

**Tests:** both non-browser suites pass on the current tree. `tests/phase4c-unit-test.js` gave 232 passed, 0 failed. `tests/phase4c-sql-test.js` gave 130 passed, 0 failed. I did not run the browser suites, because a tester is running them now. The owner's rule still applies: no merge before tester PASS and compliance PASS, and the checklist at the end comes before real keys and before the merge to `master`, which auto-deploys.

## Scope

- **Commit range:** `50ee7d1..d9548ab` (the app commit). `226d056` on top of it holds only content-audit reports. `origin/master` has not moved, and the working tree is clean.
- **Files:** the full diff of these files:
  - `confirm.html`, `backend.js`, `index.html`, `privacy.html`, `render.yaml`, `sw.js`
  - `supabase/functions/links/index.ts`, `_shared/{templates.js,contacts-core.js,util.ts}`
  - `supabase/migrations/20261012000001_schema.sql`, `supabase/README.md`
- **Read in full for context:**
  - `link_state()`, `open_link()` and `link_session()` (`schema.sql:469-559`)
  - the `check` and `open` handlers (`links/index.ts:130-180`)
  - the consent notice items (`templates.js:95-103`)
  - the `sync.js` upload allowlist (`sync.js:60`)
- **External requests:** a URL scan of every added line, and the CSP hashes, which I recomputed.
- **Sources:** I did not re-fetch any. Nothing in this round depends on a new reading of COPPA 312.4, 312.5, 312.6 or 312.8 (https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule), the ICO Children's Code (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/) or the College Board guidelines.

## Round-6 claims checked in code

| Claim | Verified? | Evidence |
| --- | --- | --- |
| "You approved X" email after every approval | **Yes** | The template is at `templates.js:233-249`. It is sent from the approve link (`links/index.ts:258-265`) only when the update actually changed a row (`.select("id")`, `changed.length`), so a repeated press can't send it twice. It is also sent from the manage page's approve (`links/index.ts:284-286`). The mock does the same at `backend.js:816-824,846,1195`. If the send fails, the approval is not undone; the failure is only logged (`:247`). See N6-3. |
| One-press Remove link, purpose `remove` | **Yes** | `remove` was added to `LINK_TTL_DAYS` (7 days), `LINK_PURPOSE` and `SESSION_PURPOSES` (`contacts-core.js:38-45`), to `LinkPurpose` (`util.ts:83`) and to the `link_tokens.purpose` check (`schema.sql:255`). `open_link()` spends it like any non-unsubscribe link (`schema.sql:534`). The handler (`links/index.ts:270-276`) refuses anything except `kind = 'contact'`, so the consenting parent's own row can't be removed. It returns before writing on `preview`, so loading the link spends nothing, and it deletes only that one adult's row. A `remove` session is accepted only for `remove` (`SESSION_PURPOSES`), so an adult's own `contact` session can't call it. An adult who is already gone gives "done" (`goneIsDone`, `:97`). The removal is protective: it only ever stops a disclosure. |
| `opened-links` record: a 53-bit hash, kept 8 days | **Yes** | `confirm.html:124-152`. It applies only to `manage`, `revoke`, `approve`, `decline` and `remove` (`GUARDED`). `fingerprint()` is cyrb53 of the token (`:130-136`). The stored entry is `{ tab, at }` keyed by that hash, and entries older than 8 days are removed when the record is next read (`:145`). It is checked on load after a `ready` check (`:640-641`) and again before every press (`pageSession`, `:433-438`), so a stale tab can't press. |
| Per-tab state in sessionStorage | **Yes** | `satprep:tab` is a random tab id (`:125-128`), and `satprep:ended:<action>` is the last end state, so a reload shows it again (`:91,97,450,582`). Both are cleared when the tab closes, because sessionStorage is per tab. Neither holds personal data. |
| Reopened elsewhere shows "This link was opened before" | **Yes** | `:288-290`, with "Get a new link". A different tab or a closed tab gives `elsewhere`, which becomes `reopened`. |
| Unpressed pages time out after 30 minutes | **Yes** | The same tab more than 30 minutes after the first load gives `timeout` (`:151`), measured from the first load, not from the last use. |
| Consent links not covered (R5-2) | **Yes** | `consent` is not in `GUARDED`. |
| Withdraw opened in a new tab with no session | **Yes** | `withdrawElsewhere()` (`:574-578`) gives clear directions and new links. The parent's right to revoke (312.6) stays reachable. |
| Nothing is sent to the server | **Yes** | `linkHere()` only reads and writes `localStorage`. The `opened-links` and `tab` keys are not in the `sync.js` upload allowlist (`sync.js:60`), and a repo search finds them only in `confirm.html`, the README and the tests. |
| `privacy.html` | **Yes** | `:73`: the age-entry flag survives sign-out and deletion, and clearing the site's data removes it. This closes N5-2's wording point. `:78`: the "You approved" email. `:80`: the opened-links record. See N6-1 for two small accuracy points. |
| Notice version unchanged | **Yes** | `templates.js:48` and `consent.js:25` both say `2026-10-c`. The consent notice items (`templates.js:95-103`) are unchanged in this diff. |
| CSP | **Yes** | I recomputed the hashes. `confirm.html` has `/CvEV3…asY=` and `KgEhG6n…MI=`, which match `render.yaml:82`. The `index.html` and `privacy.html` hashes still match. No host was added. |
| Version bumps | **Yes** | `backend.js?v=9` in `confirm.html` and `index.html`, and `SHELL_VERSION` 17 (`sw.js:16`). This closes N5-3. Deploy the `links` function and `backend.js?v=9` together. |

## Decisions

### R5-1. Resolved (residual is note R6-1)

The round-5 scenario was a parent who loads an approve or manage link on a shared computer, leaves without pressing, and someone else reopens it from history. It is now covered twice:

1. **Prevention (on the device):**
   - Reopening the link from history opens a new tab, which gets a new tab id, so the page shows "This link was opened before".
   - If the parent leaves the tab open, the page dies 30 minutes after it first loaded.
   - "Reopen closed tab" and "Duplicate tab" bring back the same tab id, but the 30-minute limit still applies.
2. **Detection and undo (by email):** every approval, by any route, sends the consenting parent "You approved X" with a one-press Remove link. The parent's daily reports also list everyone else who gets them (`templates.js:97`).

Neither layer writes anything on `check`, so mail scanners still spend nothing. That was the reason for the round-5 design, and it is kept.

### R5-2. Acceptable (unchanged; lawyer question 2)

Reusing the consent link is backed by the card payment (US) or the follow-up email with withdraw (everywhere else, under 312.5(b)(2)(viii)). Sharing is impossible under email plus. My round-5 assessment stands. The optional "I don't agree" button on the consent page is still a nice-to-have, not a condition.

## Developer's question: "works once and for 7 days" versus 30 minutes in the tab

**Wording change: not required. Version bump: not required.**

1. **The statement is still true as a limit.** "Works once and for 7 days" says the most a link can do. The new behaviour only adds limits: an unpressed link stops sooner, or works only in its first tab. The notice doesn't promise more than the product does, about data practices or about anything else.
2. **The right to revoke is still clearly reachable.** The notice "Withdraw" item (`templates.js:101`) says consent can be withdrawn "at any time", that every email brings new links, gives the address where new links can be requested "at any time", and offers email. COPPA 312.4(d) and 312.6 need the parent told how to revoke, and they still are. Any page that refuses a link offers "Get a new link" at once.
3. **The detail is already published where it matters.** `privacy.html:80` now explains the 30-minute, first-tab rule, and every refusal screen explains itself (`confirm.html:286,289`).
4. **Bump the version only when the notice items change.** `CONSENT_NOTICE_VERSION` records which notice a parent agreed to. This round changed no notice item, so `2026-10-c` stays. No real parent has consented yet (production has no real keys), so a later bump costs nothing. If the owner wants clearer wording, put it in with the lawyer's edits (checklist item 3) and bump to `2026-10-d` then, for example: "Each link works once, within 7 days. If you open one and leave without using it, ask for a new one."
5. **The email bodies outside the notice** (`templates.js:149,172,237`) are not versioned. They may be changed at any time, and accuracy doesn't require it.

## Findings

### R6-1. The browser guard can be stepped around on purpose. Severity: note

- **Rule:** COPPA 312.8 (reasonable security) and 312.4/312.5 (approval of disclosures). UK Children's Code, Standard 8.
- **Where:** `confirm.html:141-152`.
- **Risk:** the record lives in one browser profile, and the token stays in the address saved in history. A person who copies the address from history into a private window, another browser or another profile, or who clears the site's data, gets a fresh "here", and the link is live until it is pressed or expires. If `localStorage` is unavailable, the guard always says "here" (`:140`). This takes deliberate effort, and the "You approved" email then reaches the parent. The known "mailbox access" gap (R-B) remains: a person who can read the parent's mail can delete that email.
- **Suggested fix:** none needed for launch. Describe it as a known limit in the security programme (checklist item 4). Add a tester check that the "You approved" email arrives on both approval routes.

### N6-1. Two small accuracy points in `privacy.html:80`. Severity: note (fix soon, wording only)

- **Rule:** FTC Act s.5 (security statements must not overstate). GDPR Art. 13 and the UK Children's Code, Standard 4 (transparency).
- **Where:** `privacy.html:80`.
- **Points:**
  1. "so that nobody else can reopen it later from the browser's history" is an absolute promise, and R6-1 shows it isn't absolute. Suggested: "so that it's much harder for someone else to reopen it later from the browser's history".
  2. The record holds, for each link, the short code plus when it was opened and a random id for the tab. Stale entries are removed the next time such a page loads, not exactly at 8 days. Suggested: "...a short code made from each such link it opened, with when and in which tab (not the link itself; nothing is sent to us), for about 8 days...".
- Changing `privacy.html` does not change the consent notice items, so no version bump is needed.

### N6-2. Is the new device storage personal data? Severity: note (lawyer question 9, extended)

- **Contents:**
  - the `opened-links` cyrb53 hash of a random 192-bit token, with a time and a random tab id
  - the per-tab `satprep:tab` and `satprep:ended:*` values
- **Assessment:**
  - We never receive the hash, and the server holds only SHA-256 hashes of tokens, so the operator can't link it to a person.
  - The token can't be worked back from the hash.
  - On the device it shows only that some parent links were opened at certain times. It records the parent's actions, not the child's.
  - It is close to the minimum this protection needs, and it is disclosed (`privacy.html:80`).
  - ePrivacy Art. 5(3) and PECR reg. 6 apply to storing anything on the device, personal or not. Storage for the security of a service the user asked for is a strong candidate for "strictly necessary", but that is for the lawyer to confirm, together with `age-entry` and the progress storage.
  - The notice says "The app works without cookies" (`privacy.html:70`). Consider "without cookies or tracking; it uses the browser's storage only for the purposes described here".

### N6-3. A failed "You approved" email is only logged. Severity: note

- **Where:** `links/index.ts:247`.
- **Risk:** if Resend fails, the parent gets no warning about that approval. The daily report's list of recipients is a slower backstop.
- **Suggested fix:** route the failure to `OPS_ALERT_EMAIL`, as refund failures are, or cover it in the security programme's weekly checks. Not a launch condition.

### Carried over

- **R-A:** `'unsafe-eval'` and Desmos running in the app origin. The Desmos terms and a written statement of what `calculator.js` collects remain launch conditions.
- **R-B:** gaps that remain:
  - an open tab with a live session
  - mailbox access
  - Safari history (not yet tested)
- **N-1:** `TOKEN_SECRET` handling.
- **N-3:** refund alerts go only through Resend.
- **Closed this round:**
  - R5-1, now residual note R6-1
  - N5-2 wording
  - N5-3

## External requests found (unchanged; round 6 added none)

The added lines contain no new URL (the only match was the existing `https://*.supabase.co` in the CSP).

| Domain | Purpose | What it could receive |
| --- | --- | --- |
| Same origin (Render) | Hosting, self-hosted supabase-js (SRI) | IP address, user agent, paths. Tokens are in the address fragment and are not sent. |
| `<project-ref>.supabase.co` (https, wss) | Auth, database, Edge Functions (`links`, now also `remove`) | Student email, password, birth year, country, grade, time zone, parent and contact emails, allowlisted progress, link tokens, IP address, user agent |
| `accounts.google.com` (redirect, opt-in) | Sign-in | That a sign-in happened. Name and picture are stripped on our side (verify on deploy). |
| `checkout.stripe.com`, `api.stripe.com` (US card check) | USD 0.50 check and refund | Card, name, email, billing details, IP address, device data. Metadata: consent id, share choice, notice version. |
| `www.desmos.com` (app page, when the calculator opens) | Graphing calculator (still the **demo key**) | IP address, user agent, origin. Technically anything the page can read (R-A). |
| `api.resend.com`, `smtp.resend.com` | All emails, now including "You approved X" | Recipient emails, the student's email, the adult's email, report contents, links with tokens |

Not found: analytics, tag managers, Meta Pixel, ad SDKs, error trackers, session replay, external fonts or CDNs other than Desmos, `sendBeacon`, or third-party WebSockets.

## Owner pre-launch checklist (consolidated, in order)

Do these before real keys go into `config.js` and before merging to `master`, which auto-deploys.

1. **Choose a product name and domain with no College Board mark.**
   - Rename `brand.js:41` and `manifest.webmanifest:2-3`.
   - Move off `satprep-hd7s.onrender.com`.
   - Use the new name for social handles, the Google OAuth app name, the Resend sender and domain, the Stripe statement descriptor and the Supabase Auth email templates.
2. **Operator identity and establishment.**
   - Legal name, address, telephone and privacy email (`brand.js:23-28`).
   - Decide where the operator is established.
   - Appoint, where needed, an EU and UK Art. 27 representative, a DPO, and an India grievance officer.
3. **Lawyer review (one engagement):**
   - Remove DRAFT from `privacy.html` and fill in its blanks.
   - The consent notice `2026-10-c`, including the "final choice" sentence. Any wording change here (for example the optional link-lifetime clarification) should bump the version to `2026-10-d`.
   - Consent ages in `consent.js`.
   - The trademark footnote and the ™/® for PSAT™ 10 and PSAT™ 8/9.
   - The EU/UK lawful basis for each purpose.
   - Whether Stripe is a controller or a processor.
   - Whether the refunded USD 0.50 charge is a "transaction" under 312.5(b)(2)(ii), and whether prepaid cards, Link and wallets are acceptable.
   - DPDP: when Rule 10 takes effect, the verified-adult method, and "behavioural monitoring".
   - The reusable consent link (R5-2).
   - "Strictly necessary" under ePrivacy and PECR for `age-entry`, progress storage and **`opened-links`** (N6-2).
4. **Written documents:**
   - A security programme (312.8(b)). It should cover:
     - `TOKEN_SECRET` handling and rotation
     - refund alerts and a weekly `card_refunds` check
     - `rotate_contact_tokens()`
     - the Desmos risk
     - incident response
     - the link model: one-time on press, scanner-safe on load, the reusable consent link, and the first-tab, 30-minute device guard
     - its known limits (R6-1, R5-2, F2 on other devices, mailbox access)
     - the "You approved" email and what happens when it fails (N6-3)
   - A retention and deletion policy (312.10), published in the notice. Include:
     - consent evidence, backups and PITR, and the Resend, Supabase auth and Render logs
     - hosting regions
     - device-side `age-entry`, which survives deletion
     - device-side `opened-links`, about 8 days
     - `remove` links, deleted a day after their 7 days
   - A DPIA (ICO Children's Code, Standard 2).
   - DPAs or written assurances from Supabase, Resend, Render, Stripe, Google and Desmos.
5. **Providers:**
   - **Desmos:** a production key, commercial terms, and a written answer on what `calculator.js` collects. Replace the demo key in `script.js`.
   - **Stripe:** account, statement descriptor, and a test-mode check of the payment methods Checkout offers.
   - **Resend:** verified domain, open and click tracking off.
   - **Supabase:** project and region.
6. **Secrets and configuration:**
   - `TOKEN_SECRET`: 32 random bytes or more.
   - `OPS_ALERT_EMAIL`.
   - The Stripe keys.
   - `SITE_URL` and `SITE_ORIGINS`.
   - Narrow the CSP `connect-src` to the project's own Supabase host.
7. **Deploy checks on staging, in Stripe test mode:**
   - Apply the edited migration: `link_state`, and the `link_tokens.purpose` check now including `remove`. The migration edits an existing file, so on staging make sure the check constraint really is replaced. Otherwise every `remove` link fails to mint.
   - Deploy the `links` function together with `backend.js?v=9`.
   - `strip_auth_profile` removes the Google name and picture.
   - Consent end to end with real mailboxes, including the follow-up email, manage, unsubscribe and resume, and revoke.
   - **New:** the "You approved X" email after an approval from the approve link **and** from the manage page; its Remove button removes only that adult; a second press says "Already removed".
   - **New:** "This link was opened before" from history in a new tab, and the 30-minute unpressed timeout, in Chrome, Firefox, Edge and Safari.
   - Real mail scanners still spend nothing (Outlook or Defender Safe Links, Gmail).
   - A forced refund failure produces the owner alert.
   - Cron jobs run.
   - CSP headers on all four paths, and Desmos works under them.
   - A pressed link reopened from history opens nothing, including in Safari.
8. **Recommended before launch (small, wording only):**
   - The N6-1 edits to `privacy.html:80`.
   - Optional: "I don't agree" on the consent page (R5-2), and the N6-3 alert.
   - (Done: R5-1, N5-2, N5-3, F2, M1, "precise location", the Anthony fix.)
9. **Then:** tester PASS on the round-6 browser suites, a final compliance look at the renamed build, real keys in `config.js`, merge.

Not in this release, but before each one starts:

- Paid plans: the parent is the buyer, easy cancel, clear trial terms, prices with currency.
- Score claims: they need evidence; any guarantee needs clear terms.
- Meta ads: adults and parents only; no College Board marks in ad text, handles or targeting.
- School contracts: a student-data privacy agreement (FERPA and state laws).

## Open questions for the owner or a lawyer

1. Where is the operator established? This decides whether COPPA reaches under-13s outside the US.
2. Is email plus (312.5(b)(2)(viii)) acceptable with a consent link reusable for 7 days, backed by the follow-up email? Is the child-controlled "parent address" risk acceptable for non-US users?
3. Is the refunded USD 0.50 check a "transaction" under 312.5(b)(2)(ii)? Are prepaid cards, Link and wallets acceptable?
4. Is Stripe a controller or a processor?
5. The footnote wording, and whether PSAT 10 and PSAT 8/9 take ™.
6. Is the notice `2026-10-c` clear at the moment of choice? Should the link-lifetime wording be clarified in a `2026-10-d`?
7. Is the R5-1 residual (R6-1: deliberate workarounds; mailbox access) acceptable with the "You approved" email as the backstop?
8. Is the Desmos script in the app origin acceptable under 312.8, or should it move to a sandboxed iframe?
9. Are `age-entry`, progress storage and `opened-links` "strictly necessary" under ePrivacy and PECR? How should each appear in the retention policy?
10. Retention periods: consent records, inactivity deletion, logs and backups.
11. The EU/UK lawful basis per purpose, and consent ages where the default of 16 may be wrong.
12. DPDP: the Rule 10 date, the verified-adult method, and "behavioural monitoring" under s.9(3).
