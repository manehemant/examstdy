# Compliance review: scholar-fixes-7 delta (2026-12-09)

**Verdict: PASS delta 8e30a6f3..35111c60**

This is a compliance review, not legal advice. Nothing here declares the product legally safe. Uncertain points are listed as open questions.

## Scope
- `git diff 8dc68cb4 35111c60`. 8dc68cb4 is production 8e30a6f3 plus only the deploy report. Files: `parent.js`, `privacy.html`, `styles.css`, `core/strings.js`, `sw.js`, `index.html`, `admin.html`, `auth/confirm/index.html`, `checkout.html`, `confirm.html`, `trademarks/index.html`, and the tests and dev report.
- Context I read to make the ruling: `config.js` (FEATURES), `account.js` (panel routing, parent entry), `parent.js` add-child form, `packs/registry.js`, `supabase/migrations/20261126000001_family_lock.sql`, `supabase/functions/family/index.ts`, `supabase/functions/_shared/templates.js` (notice 2026-12-a), `consent.js`, `supabase/functions/_shared/brand.js` (PRIVACY_UPDATED).
- Rules applied: the owner rules from the brief, and the DPDP Act 2023 (India-only service; COPPA, GDPR and the AADC don't apply to an India-only sign-up).

## Findings

### Blocking
None.

### Non-blocking
1. **The privacy notice edit is accurate, and keeping the date is fine (note).** `privacy.html:63` drops "(on a parent account you can also change it on the parent page)". After this delta that sentence would have been false. Correction is still offered through privacy@examstdy.com. The DPDP Act s.12 right to correction doesn't require a self-service control, so the right is still described truthfully. `PRIVACY_UPDATED` (`supabase/functions/_shared/brand.js:42`) is already 2026-12-09, today, so the "Last updated" date stays true. The change removes a description of a control that no longer exists. It adds no new collection, purpose or recipient, so I don't treat it as a material change that needs a new date or a notice to users. Nothing else in the repo outside code comments still says the birth year can be changed on the parent page. The stale comments are at `account.js:2012` and `backend.js:1214-1216`; they aren't user-facing, so they're not a compliance issue.
2. **Removing "Born YYYY" from child cards (`parent.js:263`) makes the page match the notice better (note).** `privacy.html:54` and `:65` say "We never collect a child's … birth year". Showing a stored child birth year contradicted that on screen. The data side is still an open question (Q1 below).
3. **Removing the parent's birth-year row and Edit (`parent.js` `birthHtml`, the `birth` submit branch, `minor-year`) (note).** This fits the owner's no-birth-year-prompt rule. The parent's year stays in their data download, and correction is via privacy@, as the notice now says. No issue.
4. **External requests (note).** The delta adds no external script, fetch, beacon, font or CDN request. Only local version strings changed (`styles.css?v=80`, `core/strings.js?v=14`, `parent.js?v=17`, `SHELL_VERSION 137`). The CSS and duplicate-string changes have no compliance effect.

## External requests found (delta)
None added. The existing set (Supabase, Render, Resend, Desmos on calculator use, Google sign-in, Razorpay on checkout only) is unchanged by this delta.

## Ruling: the "My child is between 13 and 17 years old." checkbox

### 1. Is it reachable on production today?
Yes, but only for **parent accounts created before 29 November 2026**.
- `config.js:111` has `minorAccounts: true`, and the server switch is on (migration `20261130000001_switch_on_minor_accounts.sql`). `config.js` isn't in this delta, so production matches.
- New parent accounts can't be created from the UI. No `data-go="parent-signup"` link exists in `index.html`, so the `parent-signup` panel can't be reached.
- The path is: an existing parent signs in → `account.js:1351` (`u.role === "parent"` → `enterFamily`) → "Who's practising?" picker → parent tile plus parent PIN → parent page → "Add a child" button (`parent.js:223`) → `addFormHtml()` with the box (`parent.js:352`). The only exception is a parent who already has 6 children.
- `add_family_child` still accepts the request: feature on, role parent, country IN, session unlocked, `p_age_band = '13-17'`.
- The add-child exam list (`parent.js:85-86`) includes **msse-4 and msse-7**: `minorsExpected: true`, featured, `practice: "ready"` in `packs/registry.js:13-14`. So a legacy parent can add a Class 4 or Class 7 child only by ticking "between 13 and 17".
- I can't see how many legacy parent accounts exist in production (Q2).

### 2. Does the "13 to 17" framing create a legal problem for a Class 4/7 audience?
- **It doesn't breach DPDP s.9 in itself.** s.9(1) requires verifiable parental consent for every child under 18. There is no 13-year threshold, so a 9-year-old needs the same consent as a 15-year-old. Limiting profiles to 13 to 17 is a product choice, not a legal requirement. Dropping it doesn't weaken the consent.
- **The real problem is accuracy.** The form offers Class 4 (roughly 9 to 10) and Class 7 (roughly 12 to 13) exams. The only way to add such a child is to tick a statement that is false for most of that audience. The stored record (`age_band '13-17'`, `age_source 'parent-attested'` on `child_profiles` and `consent_records`) would then be inaccurate. It is the record you keep to show consent was given (DPDP s.6(10): the Data Fiduciary must prove notice and consent), and part of its content is likely untrue. You would also be designing a flow that pushes parents to make a false declaration.
- The notice's "Who this is for" ("Children aged 13 to 17 in India use ExamStdy…", `templates.js:161`) would also misdescribe the people actually covered.
- Severity: **fix soon, not a blocker for this delta.** The exposure is limited to legacy parents who add a new child. The consent itself (notice, ticked consent, confirmation email) is otherwise the same for any under-18.

### 3. Options

| Option | Legally sound? | Fits the owner's rule? | What it requires |
|---|---|---|---|
| **(a) Keep the box until May 2027** | Only if no under-13 child is ever added. Because the form offers msse-4/7, false attestations are likely. | No: it is an age prompt. | Nothing. |
| **(b) Fold it into the consent sentence** | Same false-statement problem as (a). It also bundles a factual claim into the consent tick, which makes the "specific and unambiguous" consent (s.6(1)) less clean. | No: still age wording, just less visible. | `parent.js` only. The notice still says "confirming each time", so no version bump. |
| **(c) Drop the age claim entirely** | **Yes. This is the recommended durable fix.** Consent then covers any under-18, as s.9 does, and records only what the parent actually said. | Yes. | (1) **SQL migration**: `add_family_child` stops requiring `p_age_band = '13-17'` and writes `age_band`/`age_source` as NULL. The current checks (`child_profiles` `age_band in ('13-17')`, `age_source in ('parent-attested')`, `family_lock.sql:272-276`) allow NULL. A new value such as `under-18` would need altered checks on both tables. Keep accepting the old argument during rollout. Existing rows stay as recorded. (2) **Edge-function deploy**: `family/index.ts:198` stops passing or requiring `age_band`. (3) **New notice version 2026-12-b** in `templates.js:78` and `consent.js:31`, with "Who this is for" and "What we collect" reworded to "children under 18" and "that you confirmed they're 13 to 17" deleted. Deploy every function that renders it, including `childAddedEmail`. (4) **`parent.js`**: remove the box (:352), its check (:497), "For your children aged 13 to 17" (:344) and `ageBand`. (5) **privacy.html**: `:65`, `:66`, `:117`, and `:126` ("A child profile is for ages 13 to 17"). This is a material change, so update `PRIVACY_UPDATED`. (6) Update the pinned tests (adults-first, onboarding, payments, phase4c). Order: migration, then edge functions, then static. |
| **(d) Stop new child profiles until May 2027** (hide "Add a child"; existing children unaffected) | Yes. No new attestations are made, so none can be false. It matches privacy.html's "new [family accounts] aren't open for now". | Yes: no age prompt remains in reach. | `parent.js` (hide the add form), plus one privacy sentence at `:117` saying existing families can't add children for now. That is a small material change, so bump the date. No SQL, no edge-function deploy, no notice version. The cost: legacy parents lose add-child. Class 4/7 families are already served by the parent's own scholarship account. |

**My ruling:** (c) is the legally sound end state, and (d) is a static-only stopgap that can ship first. Don't take (a) or (b), because both keep a likely-false attestation for a Class 4/7 audience. Don't remove the box on its own: the developer was right to stop, because that would make the stored `parent-attested` value, notice 2026-12-a and privacy.html untrue.

## Open questions for the owner or a lawyer
1. Do any production `child_profiles` rows (legacy code children from before the family picker) have a non-null `birth_year`? `CHILD_COLS` still selects it, and the removed "Born" display shows the UI expected some. If any do, the privacy line "We never collect a child's … birth year" (`privacy.html:54`, `:65`) is false. Either null those values or reword the line. Check with a read-only count query.
2. How many parent accounts exist, and have any added children since 29 November? Have any added a child with msse-4 or msse-7 selected? Those consent records would carry a likely-false `13-17`.
3. For a lawyer, before 13 May 2027 (DPDP Rules, Rule 10): the scholarship path has the child practise on the parent's own account, and no consent record is kept for the child. Is the parent creating and holding the account enough as verifiable consent for processing the child's practice data, or is a recorded consent step needed? This is outside this delta, but it is the larger exposure for a Class 4/7 audience.
