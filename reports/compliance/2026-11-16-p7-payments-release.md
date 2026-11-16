# Compliance review: P7 plans and payments (Razorpay)

Date: 2026-11-16. Reviewer: satprep-compliance-reviewer (not a lawyer; nothing here says anything is legally safe).

## Verdict

**PASS WITH CONDITIONS** to merge and deploy as configured today (production `DEMO_MODE: true`, `RAZORPAY_KEY_ID` empty, so no Razorpay script loads, the paywall is off and nothing can be charged).

**Payments must stay off** (no `RAZORPAY_KEY_ID` in PRODUCTION, `FEATURES.paywall` not forced on) until every finding marked **BLOCK (go-live)** is fixed and the items under "Before turning payments on" are true. As written, this would be a **FAIL** for go-live. The main reasons: a parent can't cancel a monthly plan in the app, there are no terms of sale and no grievance officer, payment records are deleted in a way that may conflict with tax-record law, and the copy shown to child profiles tells them to ask their parent to buy.

## Scope

- `git diff origin/merge-supabase-connect...14f8570` (branch `origin/p7-payments`, 34 files, +2897/-38), read with `git show 14f8570:<path>`. The main checkout was not touched.
- Read in full: `supabase/functions/_shared/plans.json`, `plans-core.js`, `payments-core.js`, `razorpay.ts`, `templates.js` (receipt and consent notices), `payments/index.ts`, `razorpay-webhook/index.ts`, `supabase/migrations/20261117000001_payments.sql`, `core/plans.js`, `checkout.html`, `checkout.js`, `config.js`. I also read the changed parts of `backend.js`, `parent.js`, `privacy.html`, `render.yaml` (CSP), `index.html`, `sw.js`, `account.js`, `core/runner.js`, `core/mock.js`, `core/storage-keys.js`, `supabase/config.toml`, `supabase/README.md` ("Payments (Razorpay)"), and `account.js` sign-out (`signOut`, `putAside`).
- I did not run any tests. The findings come from reading the code.

## What is done well (for the record, not a clearance)

- No personal data goes to Razorpay with the order. `notes` holds only `{plan, pack, for}`, there is no `prefill`, and the payer types their own details (`payments-core.js:96-98`). No child data goes to Razorpay.
- Razorpay loads only on `checkout.html`, and only after the user presses "Continue to payment" with a key set (`checkout.js:101`). It is never loaded for under-18s or child profiles: `purchaseProblem` stops them first (`checkout.js:132-133`). The app's own CSP is unchanged. `checkout.html` has its own narrow CSP, `no-referrer`, `noindex` and `no-cache` (`render.yaml`).
- The amount is decided on the server (`plans.json` deployed with the function). `record_payment()` refuses an amount or currency that doesn't match. The Razorpay Plan amount is checked against `plans.json` (`payments-core.js:103-108`). Placeholder prices are refused with a live key (`razorpay.ts:42`).
- Webhook: HMAC-SHA256 over the raw body, compared in constant time (`payments-core.js:52-61`). The Checkout signature is verified with the key secret. Event ids are de-duplicated and grants are idempotent under an advisory lock. Secrets live only in Supabase secrets. `config.js` holds only the public key id. The SQL functions are revoked from `anon` and `authenticated`, and RLS is read-only.
- Under-18s and child profiles can't buy, on both client and server (`purchase_check`, migration `:102-119`). The rule is conservative: someone counts as under 18 for the whole year they turn 18. Parents buy only for their own child profiles.
- The adult-attestation checkbox is not pre-ticked (`checkout.html:32`). Renewal wording appears next to the pay button. There is a cancel-at-cycle-end path for adult students. Receipt emails have no tracking pixels.
- Advertising: "It isn't coaching, and it doesn't guarantee any score, rank or result" plus the "Early practice" coverage disclosure (`core/plans.js:221-224, 244`).
- Data export includes entitlements and payments (`backend.js`).

## Findings

Severity: **BLOCK (go-live)** = must be fixed before payments or the paywall are turned on; **fix soon**; **note**.

### 1. A parent can't cancel a monthly plan in the app (subscription trap). BLOCK (go-live)
- Rules: Dark Patterns Guidelines 2023, Annexure 1 "subscription trap" (https://consumeraffairs.nic.in/sites/default/files/file-uploads/latestnews/Draft%20Guidelines%20for%20Prevention%20and%20Regulation%20of%20Dark%20Patterns%202023.pdf; check the final notified text of 30 Nov 2023); RBI e-mandate framework (the payer must be able to withdraw a mandate; https://www.rbi.org.in, circulars on "Processing of e-mandates for recurring transactions").
- Where: `core/plans.js:302`. Cancel buttons come from `s.rows`, and `s = summary(myRows(rows))`. `myRows` (`:98`) keeps only rows whose `user_id` is the signed-in user, and a parent's rows are their children's, so they are filtered out. `:299` then tells the parent that each child's card on the parent page shows their plan. `parent.js` `planHtml()` shows only a "Plans" / "Choose a plan" button, with no cancel. The payment terms (`plans.json:14`) and the receipt (`templates.js:177`) both promise "Cancel any time in Settings, Plan and billing". For a parent that promise is false.
- Risk: the most likely buyers (parents of minors) can't cancel a recurring charge in the app, despite written terms that say they can.
- Fix: base the cancel buttons on the payer's own `payments` rows (active `rzp_subscription_id` with an entitlement that has `auto_renew`), whoever the beneficiary is. Also show "Cancel" on each child's plan line on the parent page. Add a browser test where a parent cancels a child's monthly plan.

### 2. Deleting an account or removing a child doesn't cancel the Razorpay subscription. BLOCK (go-live)
- Rules: DPDP Act s.8(7) (erasure on withdrawal; https://www.meity.gov.in/data-protection-framework); RBI e-mandate pre-debit notification; Consumer Protection (E-Commerce) Rules 2020 r.4(3) (unfair trade practice).
- Where: `supabase/functions/account/index.ts:108` (delete-account) and the family "remove child" path don't call Razorpay. The migration (`:23-30`) and README rely on "cancelled and refunded the next time Razorpay reports a charge" (`payments-core.js:137-145`).
- Risk: after deleting their account or withdrawing consent for a child, the payer still gets a pre-debit notice, is charged, and is refunded later. That is a charge after the relationship ended. Razorpay also keeps the subscription and the mandate.
- Fix: before deleting the payer, or removing or withdrawing a child, list that person's active subscriptions and call `subscriptions/{id}/cancel` with `cancel_at_cycle_end: 0`. Keep the charge-then-refund path as a fallback. Say in the delete and remove dialogs what happens to a paid plan (any refund or none) [legal review].

### 3. No terms of sale, no grievance officer, no operator address. BLOCK (go-live)
- Rules: Consumer Protection (E-Commerce) Rules 2020, r.4(1)-(5) (legal name, geographic address, customer-care contact, grievance officer's name, designation and contact; acknowledge complaints within 48 hours and resolve within one month) and r.6(5) (pre-purchase information on refund, cancellation, payment methods, grievance redressal) (https://consumeraffairs.nic.in/acts-and-rules/consumer-protection, E-Commerce Rules 2020); DPDP Act s.5 / s.8(10) (contact for grievances); CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector 2024 (fee and refund disclosure; check whether they apply).
- Where: `privacy.html:46` ("[... our Grievance Officer for India is …]"); `brand.js` `OPERATOR.address: ""`; the tree has no terms or terms-of-sale page; `checkout.html` links only to the privacy notice.
- Risk: selling to Indian consumers without the disclosures the rules require. Razorpay's merchant onboarding also checks the website for Terms, Refund/Cancellation, Contact and Privacy pages before it activates live keys.
- Fix: publish a Terms of Sale page (plans, price, renewal, cancellation, refunds, account deletion, governing law, grievance redressal). Fill in the operator's legal name and address. Appoint and publish a grievance officer. Link all of these from `checkout.html` and the Plans dialog. [legal review]

### 4. Payment records are deleted with the account; tax law may require keeping them. BLOCK (go-live)
- Rules: CGST Act 2017 s.35-36 (accounts and records kept for 72 months from the annual-return due date; https://cbic-gst.gov.in); Income-tax Act books-of-account rules; DPDP Act s.8(7) ("unless retention is necessary for compliance with any law").
- Where: migration `:61` (`payer_id ... on delete cascade`) and `:23-30`; `privacy.html:134` ("deleted with it [Legal review: ... GST]"); README open questions.
- Risk: deleting the payment ledger may break record-keeping duties. Keeping it without saying so would make the privacy notice inaccurate.
- Fix (once counsel confirms the period): on account deletion, keep a minimal, de-linked ledger row (Razorpay payment and order ids, amount, currency, date, plan, invoice number). Drop `payer_id` and `beneficiary_id`, or use a separate tax table without the auth link. State the period in `privacy.html` and in the delete-account copy.

### 5. Child profiles are told to ask their parent to buy, and are shown the full price list. BLOCK (go-live)
- Rules: ASCI Code, Chapter III and its guidelines on advertising to children (no direct exhortation to children to buy or to ask parents; https://www.ascionline.in); EU UCPD Annex I No. 28 and UK DMCC Act 2024 Sch. 20 (formerly CPUTR Sch. 1 para 28), "direct exhortation to children" is banned outright; UK Age Appropriate Design Code standard 13, nudge techniques (https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/); DPDP s.9(3) (no targeted advertising at children; [legal review] whether in-app upsell counts).
- Where: `plans-core.js:118` (`child: "... Ask them to choose a plan for you on their parent page."`), used in the upgrade card (`core/plans.js:151-152`) and the Plans dialog (`:227-228`). `plans-core.js:120` ("A parent or guardian can buy one for you"). `core/plans.js:312` shows "See plans" in Settings for every non-parent, including child profiles, so a child sees the whole price table and the "unlock unlimited" pitch. The upgrade card text for children (`:147-150`) still says "unlock unlimited practice and mock tests ... with a plan".
- Fix: for `role === "child"` and under-18s, show a neutral limit message ("You've used today's free questions. More open tomorrow."), with no plan pitch, no prices, no "See plans" and no "ask your parent". Put plan information only on the parent page and in parent emails. Optionally, the parent page could note that a child has hit the free limit, if the parent opts in.

### 6. The consent notices need to change, and CONSENT_NOTICE_VERSION should be bumped. BLOCK (go-live, before the paywall reaches child profiles)
- Rules: DPDP Act s.5-6 and s.9 (an itemised notice; consent tied to stated purposes) and the DPDP Rules 2025 (verifiable consent; check the notified text: https://www.meity.gov.in/data-protection-framework); GDPR Art. 13(3) (inform before a new purpose); COPPA §312.4 (https://www.ecfr.gov/current/title-16/chapter-I/subchapter-C/part-312).
- Where: `templates.js:53` kept at `2026-11-b`. `familyConsentNotice` (`:130`, "What we collect about your child") doesn't list the child's plan or entitlement (what is unlocked, until when, who bought it). `:131` says "We don't ... use your child's data for marketing", but the upgrade cards (finding 5) use the child's usage and exam to promote plans. Nothing tells the parent that the free tier is capped, that plans are bought from their account, or that Razorpay processes the parent's payment.
- Fix: add the child's plan status to the family notice and to `consentNotice()` where relevant. Say that limits apply and that only the parent can buy, and that payments go through Razorpay (parent data only). Then bump to `2026-11-c` in both `templates.js` and `consent.js`. [legal review] Do parents who consented under `2026-11-b` need a fresh notice before the paywall applies to their children?

### 7. Students aged 13 to 17 with their own accounts can be capped but can't be bought for. Fix before go-live
- Rules: misleading statements (Consumer Protection Act 2019 s.2(28) and s.2(47); FTC Act s.5 for US users, https://www.ftc.gov/legal-library/browse/statutes/federal-trade-commission-act).
- Where: outside India, 13 to 17-year-olds can hold their own accounts (`tests/payments-edge-test.js:159`, a 16-year-old in the US). `purchase_check` refuses them, and a parent can buy only for child profiles (`migration :113-114`). Yet `plans-core.js:120` and `core/plans.js:152` tell them a parent can buy for them.
- Fix: either add a parent path for these accounts, or don't apply the paywall to them and drop the false sentence. [owner decision]

### 8. No GST statement on prices; the receipt isn't a tax invoice. Fix before go-live
- Rules: E-Commerce Rules 2020 r.6(5) (total price with a breakup of other charges); Dark Patterns Guidelines 2023, "drip pricing"; Legal Metrology (Packaged Commodities) Rules (MRP inclusive of taxes, by analogy; [legal review] whether they apply to services); CGST Rules r.46-47 (a tax invoice within 30 days if GST-registered; online education services are generally taxable at 18% unless an exemption applies).
- Where: `plans-core.js:82-89` (`priceText` gives "₹2,499" with no tax wording); `checkout.js:137`; `templates.js:180` ("it isn't a tax invoice").
- Fix: decide GST registration. Show "incl. GST" (or the GST line) everywhere a price appears, with no tax added at checkout. If registered, issue a GST invoice for each payment (Razorpay Invoices or your own) and change the receipt wording.

### 9. Refund and cancellation terms: still in draft and hidden in a collapsed section. Fix before go-live
- Rules: E-Commerce Rules r.6(5); CCPA coaching-advertising guidelines 2024 (fee and refund policy shown clearly); EU Consumer Rights Directive Art. 9 and 16(m) and UK CCR 2013 reg. 37 (14-day withdrawal for digital content unless the consumer expressly agrees and acknowledges losing it), relevant because the platform sells worldwide; US state automatic-renewal laws (for example California Bus. & Prof. Code §17600 and following) for US adult buyers.
- Where: `plans.json:14` (refunds only for payment errors, within 7 days, "[legal review]"); `checkout.html:31` (inside `<details>`, collapsed). The checkbox at `:32` covers age only, not the terms.
- Fix: counsel approves the wording and the `[legal review]` marker is removed. Show the key terms (renewal, how to cancel, refund rule) uncollapsed above the pay button, and add an unticked "I agree to the Terms of Sale" checkbox, or combine it with the age checkbox. For EU and UK buyers, either collect the withdrawal-waiver acknowledgement or block sales there until it exists. [legal review: is a refund owed for a deficient service, given "Early practice" coverage?]

### 10. "Unlimited practice and mock tests" against about 10% syllabus coverage; coverage isn't shown at checkout. Fix soon
- Rules: Consumer Protection Act 2019 s.2(28) (misleading advertisement); CCPA Guidelines on Misleading Advertisement in Coaching Sector 2024 (accurate course details); FTC truth in advertising.
- Where: `core/plans.js:149, 241, 243`; `packs/registry.js:13-17` (for example JEE Main covers 7 of 65 chapters). `checkout.js:136-137` doesn't show coverage at all.
- Fix: say "no daily limit" instead of "unlimited", and say how many mock papers exist. Repeat the coverage line ("Early practice: 7 of 65 chapters so far") in the checkout summary. Reconsider "including new ones as they open" (`:243`) as an open-ended promise.

### 11. Recurring-payment details (RBI e-mandates). Fix before go-live
- Rules: RBI "Processing of e-mandates on cards for recurring online transactions" (2019, amended 2021 to 2023): additional factor of authentication at registration, a pre-debit notice at least 24 hours before each debit, opt-out per debit, and a per-debit limit above which AFA is needed (https://www.rbi.org.in, check the current limit); NPCI UPI AutoPay rules.
- Where: `payments-core.js:109` (`total_count: 120`, a 10-year mandate); `checkout.js:143`.
- Fix: confirm with Razorpay that pre-debit notifications are sent for cards and UPI AutoPay on this account. Consider a shorter mandate (for example 12 or 24 cycles) or disclose the validity. Add to the renewal line: "Your bank or UPI app notifies you before each monthly payment; you can cancel here or in your UPI app." A renewal email from us is optional but good practice.

### 12. Turning on the paywall should require live prices and a live key. Fix soon
- Where: `core/plans.js:78` (paywall on whenever there are real accounts and `RAZORPAY_KEY_ID`). A `rzp_test_` key or placeholder prices in PRODUCTION would cap real users with no way to pay, or let test payments unlock plans.
- Fix: in PRODUCTION, turn the paywall on only with an `rzp_live_` key and no placeholder plan. Add a startup assertion or test.

### 13. The privacy notice wording needs tightening. Fix soon
- Rules: DPDP s.5 (an accurate notice); GDPR Art. 13; COPPA §312.4(d).
- Where and fix:
  - `privacy.html:77`: free-tier counts "are removed when you sign out". In fact `xp.pf.usage` is a device-only key, and `account.js:1082-1088` `putAside()` stashes it in the browser for that account rather than deleting it. Correct the text, or wipe the key.
  - `privacy.html:121` "We receive the result and Razorpay's references": the functions fetch the full payment entity (`GET payments/{id}`, `payments-core.js:155`), and webhook payloads also carry the payer's email, phone and VPA or card metadata. They aren't stored or logged, so say "we receive them from Razorpay but don't store them".
  - `privacy.html:116`: name Razorpay's checkout telemetry (`lumberjack.razorpay.com`) and any device fingerprinting for fraud checks. Settle the "[independent controller / processor]" bracket (`:121`).
  - `privacy.html:80` ("We don't collect your name, address, phone number"): still true for us, but say that Razorpay does on its checkout.
  - Bump `PRIVACY_UPDATED` (already 2026-11-16) and keep the hash pinned when these change.

### 14. Default plan choice preselected. Note
- Rule: Dark Patterns Guidelines 2023, "interface interference" (low risk).
- Where: `core/plans.js:226` (`exam-yearly` checked).
- Fix (optional): preselect nothing, or the cheapest option. This is not a consent box, so it is low risk.

### 15. Plans dialog visible in the public demo with "₹—". Note
- Where: `core/plans.js:79` (plans default on in demo); production `DEMO_MODE: true`.
- Risk: the public site shows offers that can't be bought, with "unlimited" claims (finding 10). Low.
- Fix (optional): `FEATURES.plans: false` in PRODUCTION until prices are set, or keep the "Demo: payments are off" line prominent.

### 16. `notes.for = "child"` is sent to Razorpay. Note
- Rules: DPDP s.6(1) (data minimisation).
- Where: `payments-core.js:98`.
- Risk: very low. It tells Razorpay the purchase is for a child. Keep it if support needs it; otherwise drop it. The privacy notice already says "never a child's details", and this field is arguably a detail about the payer.

### 17. Trademark marks in the new copy. Note
- Rule: College Board guidelines (https://privacy.collegeboard.org/copyright-trademark/guidelines). Use the marks as adjectives with ®/™ on first use; write PSAT/NMSQT in full or use the specific PSAT™ 8/9 / PSAT™ 10 names; add the non-affiliation notice.
- Where: `core/plans.js:240` and `:301` ("PSAT and SAT practice stays free"). The dialog sits on `index.html`, which has the footer notice, so the risk is low.
- Fix: write "PSAT™ and SAT® practice" or "SAT® Suite practice".

### 18. A Razorpay error message is passed through to the browser. Note
- Where: `razorpay.ts:56` sets `message` from `out.error.description`, and `payments/index.ts:43` returns it to the client.
- Fix: map it to a generic message and log Razorpay's description on the server, without the request body.

### 19. COPPA, UK and EU children's codes. Note
- No child data goes to Razorpay, the payer is always an adult, and the app's own pages gain no third-party scripts. That fits COPPA's limits on third-party collection. [legal review] Under the amended COPPA Rule, a parent's monetary transaction with notice can be a verifiable-consent method (§312.5(b)(2)(ii)). That is a possible future route, but don't present it as consent unless counsel agrees and the consent flow is built for it.
- Sales outside India are in INR only (`plans.json:5`). For EU and UK adult buyers, see finding 9. Consider limiting sales to India at launch.

## External requests found (new in this release)

| Domain | Where | Purpose | Data it could receive |
|---|---|---|---|
| checkout.razorpay.com | `checkout.js:26` (script, loaded only after "Continue to payment") | Razorpay Checkout | Payer's IP, user agent, the page URL (no referrer; `checkout.html` has `no-referrer`), the order or subscription id and amount, then whatever the payer types (card, UPI, phone, email) |
| api.razorpay.com | CSP `frame-src` / `connect-src` on `checkout.html`; server-side from the Edge Functions (`razorpay.ts:50`) | Checkout frames and API; server creates orders and subscriptions, fetches and captures payments, cancels, refunds | Browser: as above. Server: plan id, pack, `for: child/self`, amount, a receipt string from the timestamp; no user ids, emails or names |
| lumberjack.razorpay.com | CSP `connect-src` on `checkout.html` | Razorpay Checkout telemetry | Device and browser details and checkout events for the payer's session (adults only) |
| *.razorpay.com (images) | CSP `img-src` on `checkout.html` | Checkout logos | IP and user agent |
| (same origin) plans.json | `backend.js` `loadPlans` | Prices | None |
| Resend (existing) | `razorpay.ts:91` receipt | Receipt email | Payer's email, plan, amount, child's display name, Razorpay ids |

No new external requests from `index.html`, `sw.js` or any other app page. `sw.js` precaches only same-origin files, and checkout is not precached.

## Before turning payments on (all must be true)

1. Findings 1 to 6 fixed, and 7 to 11 fixed or signed off by counsel. CONSENT_NOTICE_VERSION bumped, with re-notice handled as counsel advises.
2. Real accounts live (`DEMO_MODE: false`, a production Supabase project) and the family-consent question closed. Under-18 real accounts in India already wait on counsel's view of "verifiable" parental consent under the DPDP Rules (`config.js:64-65`); selling plans for children shouldn't come before that.
3. Terms of Sale, refund and cancellation policy, grievance officer, legal name and address, and contact page all published and linked from checkout. Razorpay KYC and website review passed.
4. GST decision made, prices final (`placeholder: false`) and shown "incl. GST", invoices set up if required, and the retention period for payment records set and reflected in `privacy.html`.
5. Live key (`rzp_live_`) in PRODUCTION; `PAYMENTS_ALLOW_PLACEHOLDER` unset; webhook secret set; Razorpay Plan amounts equal to `plans.json`; the paywall requires a live key (finding 12).
6. A full test-mode run with Razorpay test cards and UPI: adult yearly plan; adult monthly plan, then cancel; parent monthly plan for a child, then cancel **as the parent**; account deletion with an active subscription, checking it is cancelled at Razorpay; refund; webhook replay.
7. Data processing terms with Razorpay confirmed, and its controller or processor role settled in `privacy.html`.

## Open questions for the owner or a lawyer

1. DPDP Rules 2025: is the parent's confirmed email plus a tick box "verifiable" consent, and does a paid purchase by the parent change that (stronger or weaker)? Source: DPDP Rules as notified (MeitY).
2. Is in-app plan promotion seen by a child "targeted advertising" under DPDP s.9(3), even when it isn't personalised? (Finding 5 proposes removing it for children anyway.)
3. Must parents who consented under notice `2026-11-b` get a new notice before plans and limits apply to their child?
4. GST: registration, SAC code and rate, tax invoices, and how long payment records must be kept (CGST s.36, income tax). Can a de-linked ledger satisfy both those duties and DPDP erasure?
5. Refunds: is an errors-only refund policy acceptable under the Consumer Protection Act for a subscription whose content covers about 10% of the syllabus? Is a pro-rata refund owed when an account is deleted mid-period?
6. Do the CCPA Guidelines for Prevention of Misleading Advertisement in Coaching Sector (2024) apply to a self-study practice app, even though the copy says "It isn't coaching"?
7. International sales: sell only in India at launch, or add EU and UK withdrawal-right handling and US auto-renewal compliance?
8. Razorpay's role (independent controller or processor) and its data processing terms.
9. RBI e-mandates: confirm that Razorpay or the issuer sends pre-debit notices on this account, and the right mandate length (`total_count`).
10. Do 13 to 17-year-olds with their own accounts outside India get a parent purchase path, or are they exempt from the paywall?
