# Compliance review: parent accounts, "Who's practising?" family picker (ExamStdy)

- **Date:** 2026-11-19
- **Reviewer:** satprep-compliance-reviewer. This review finds risks. It is not legal advice and does not say any design is legally safe. Items marked **lawyer** need a qualified Indian data-protection lawyer.
- **Status of this file:** untracked; not committed to any branch.

## Verdict

- **Switching parent accounts ON in production: BLOCK.** Five items must be fixed first (B1 to B5 below).
- **Merging `minors-phase0` and `minors-picker` with the feature OFF: PASS WITH CHANGES.** `config.js` has `minorAccounts: false` (lines 105, 130). `app_settings.minor_accounts` defaults to false, and nothing in either migration sets it. Every new RPC and the `family` function return `feature-off` while it is off. The behaviour changes that apply while the feature is off are safe: under-18s are refused in either switch position, and children are excluded from counters, admin stats and the content agents. One condition: run the migration on prod only after checking the prod migration timestamps (memory rule).

Per item:

| # | Topic | Result |
|---|---|---|
| 1 | Tick-box consent and the law in force today | PASS WITH CHANGES (conditions C1 to C4) |
| 2 | Data minimisation and the age band | PASS WITH CHANGES (record a 13-to-17 attestation) |
| 3 | Tracking and ads for children | PASS WITH CHANGES (child content reports are filed under the parent: B3) |
| 4 | Child mode is a page-only lock | **BLOCK** (B1, B2) |
| 5 | Notice and privacy drafts | **BLOCK** until rewritten and published (B4) |
| 6 | Marketing consistency | PASS for today; list of changes needed at switch-on (B5) |

## Scope

- `git diff b33b4a6..minors-picker` (commits 81553f5, 4186ea8, c10c48c, 30ada85, c94fcca; 47 files), read in a detached worktree. The main tree stayed on phase-4c.
- Read in full: `supabase/migrations/20261124000001_minors_phase0.sql`, `supabase/migrations/20261125000001_family_picker.sql`, `supabase/functions/family/index.ts`, `track.js`, the family, PIN, acquisition and sign-up parts of `backend.js`, the child-mode, picker, GIS and minorHere parts of `account.js`, the add-child form in `parent.js`, `familyConsentNotice()` and `childAddedEmail()` in `_shared/templates.js`, `checkout.js` guards, `core/report.js` and `backend.submitReport`, `docs/parked/privacy-minor-accounts.html`, `docs/parked/family-consent-notice-draft.md`.
- Public copy on phase-4c: `privacy.html`, `index.html`, `core/runner.js`, `core/workspace.js`, `marketing/examstdy/now-stage.md`.
- Earlier brief: `reports/compliance/2026-11-19-parent-accounts-requirements.md`.

## Commencement date (verified)

**Primary source, read today:** DPDP Rules 2025, Gazette of India Extraordinary, Part II Sec. 3(i), No. 760, Thursday 13 November 2025, MeitY notification **G.S.R. 846(E)** (MeitY PDF `https://www.meity.gov.in/static/uploads/2025/11/53450e6e5dc0bfa85ebd78686cadad39.pdf`). Rule 1, verbatim:

> "(2) Rules 1, 2 and 17 to 21 shall come into force on the date of their publication in the Official Gazette.
> (3) Rule 4 shall come into force one year after the date of publication of this Gazette.
> (4) Rules 3, 5 to 16, 22 and 23 shall come into force eighteen months after the date of publication of this Gazette."

- Eighteen months after 13 Nov 2025 is **13 May 2027**. That covers **Rule 10 (verifiable parental consent)**, Rule 3 (notice), Rule 6 (security), Rule 8 (retention and logs) and Rule 12 (child exemptions). One computational caveat: some readers may count it as 14 May. Plan for the earlier date.
- **Act s.9 itself:** secondary sources (dpdprules.org; DLA Piper, read on 2026-11-19) say the Act's own commencement notification is **G.S.R. 843(E) of 13 Nov 2025**, which brings ss.3 to 17, including s.9, into force on the same 18-month date. **I could not open G.S.R. 843(E) itself** (MeitY, India Code and eGazette return 403 or render only by script). I also could not rule out a later notification that changes either date. **Lawyer to confirm** both points (Q1).
- The owner's understanding (13 May 2027) matches the primary text of the Rules.

---

## Findings

### BLOCK before switch-on

**B1. A child can give the "parental" consent and act as the parent.**
- **Rule:** DPDP Act s.9(1): consent of the parent (`https://www.meity.gov.in/static/uploads/2024/06/2bf1f0e9f04e6fb4f8fef35e82c42aa5.pdf`). Act s.8(5): reasonable security safeguards. Act s.6(10): the burden of proving consent is ours. IT Act s.43A and the SPDI Rules 2011, Rule 8: reasonable security practices, in force now.
- **Where:**
  - `account.js:1191-1195`: the parent unlock is the sessionStorage key `satprep:parent-unlocked` = parent id, and child mode is the localStorage `active-profile` key.
  - `supabase/functions/family/index.ts:77-128`: add-child checks the parent's JWT and confirmed email, but **not the parent PIN**.
  - `reset_child_pin`, `update_child` and `remove-child` don't check it either. Nor does account deletion.
  - `checkout.js:134-138` has no child-mode guard. Typing `checkout.html?plan=…&child=<own id>` in child mode opens the parent's checkout.
- **Risk:** no API knowledge is needed. In child mode, two storage edits in the browser console open the full parent page. From there a 13 to 17-year-old can:
  - add a profile and tick "I'm this child's parent", which records consent given by a child;
  - turn off the parent's report emails;
  - reset a sibling's PIN and read the sibling's progress;
  - delete the parent's account;
  - reach checkout.
- The consent record would then be false evidence. That defeats the one safeguard the tick-box method has (the parent's own session), and it matters again under Rule 10's "due diligence".
- **Fix:** a server-side parent-elevation check before switch-on.
  - `check_parent_pin()` writes a short-lived elevation (for example 15 minutes) bound to the session, using `auth.jwt() ->> 'session_id'`.
  - `check_child_pin()` clears it and records the active child for that session.
  - Require elevation in `add_family_child` and the `family` add-child and remove-child actions, `reset_child_pin`, `update_child`, `set_parent_pin`, account deletion, data export, report settings, `create-order`/checkout, and the parent's profile updates.
  - While a child is active on a session, refuse those calls outright.
  - Add a test that drives each call with a parent token in child mode and expects refusal.
- **Severity:** BLOCK.

**B2. Child-mode writes use the parent's identity, so the child's data lands on the parent's account.**
- **Rule:** DPDP s.6(1) and s.8(7) (purpose limitation, erasure). Accuracy of the notice: Act s.5 and Rule 3 from May 2027; Consumer Protection Act 2019 (misleading statements) now.
- **Where:** `core/report.js` (around line 150) calls `backend.submitReport`. In `backend.js:907-915` the row's `user_id` defaults to `auth.uid()`, and in child mode that is the **parent**. Other writes that go through the main `backend` in child mode (for example a chosen-exam profile update, if any) need the same audit.
- **Risk:**
  - A child's problem report, including the optional comment of up to 500 characters, is stored as the parent's.
  - It is **not deleted when the child is removed**.
  - It **is read by `agent_priority_signals()`** (`open_reports`), because the exclusion in `20261124000001_minors_phase0.sql:303-307` keys on `role = 'child'`, not on the parent.
  - That contradicts the drafts ("their data never feeds our content planning", "their reports out of open_reports").
- **Fix:**
  - In child mode, send reports through a child-scoped RPC that stores the child's `user_id` (for example `child_submit_report(p_child, …)`, checking `parent_id = auth.uid()`).
  - Better still, allow only the fixed reasons for children, with no free text.
  - Audit every other write in child mode for the same problem.
- **Severity:** BLOCK, because the published notice would be inaccurate otherwise.

**B3. Under 13 is not excluded anywhere.**
- **Rule:** the owner's decision (13 to 17). COPPA, 16 CFR 312 (`https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule`), if a US parent picks "India". DPDP s.9(2) (well-being).
- **Where:**
  - `parent.js:340` says "For your children under 18".
  - The consent box (`parent.js:348`) attests parenthood only.
  - `add_family_child` stores `age_band null` (`20261125000001_family_picker.sql:261-263`).
- **Risk:** the 13-to-17 scope is not enforced or evidenced. A parent can add an 8-year-old.
- **Fix:** see item 2. Add a required attestation, "My child is between 13 and 17", stored as `age_band = '13-17'` with `attested` as the method. Change the line to "For your children aged 13 to 17".
- **Severity:** BLOCK (the owner's scope; cheap to do).

**B4. The consent notice and privacy notice aren't ready.** See item 5. In short:
- the live `familyConsentNotice()` (version 2026-11-e) still describes child codes and birth years;
- the drafts have legal placeholders, a section that should be dropped, and several inaccuracies;
- `CONSENT_NOTICE_VERSION` and `PRIVACY_UPDATED` aren't bumped.

**Severity:** BLOCK.

**B5. "18+" public copy must change on the same day, India-qualified.** See item 6. **Severity:** BLOCK at switch-on (not today).

### Item 1: tick-box consent and the law in force today

**DPDP s.9 and Rule 10.** On the primary text of the Rules and the secondary reports of G.S.R. 843(E), neither s.9 nor Rule 10 is in force today. They start on 13 May 2027.
- A confirmed email plus a per-child tick plus a confirmation email ("email_plus") is therefore **not barred by DPDP today**.
- It is **not "verifiable consent"** within Rule 10: it shows neither that the parent is an adult nor that they are identifiable (Rule 10(1), and Illustration cases 2 and 4 for a new parent).
- It is defensible only as a **time-limited, pre-commencement measure**, and only if the copy never calls it "verified" or "verifiable".

**Conditions before switch-on:**
- **C1. A hard cut-off in code, not only in the backlog.** The draft says every parent will be re-verified by March 2027. Add a server-side date setting, for example `app_settings.parent_verify_by = 2027-03-31`. After that date, `can_sync()` for a child returns false (held, read-only, no reports) unless the parent has a recorded Rule 10 method, and an unverified family is deleted after notice by, for example, 2027-04-30.
  - This removes the risk that the switch to DigiLocker slips past 13 May 2027 with children's data still held under email_plus.
  - **Two months is tight.** DigiLocker Requester onboarding or an aggregator contract, plus TRAI DLT if OTP is used, can take weeks to months (**verify** with providers). Start that work now.
- **C2. Tell parents now that a verification step is coming,** and what happens if they don't complete it (the profile is paused and then deleted). This goes in the consent notice.
- **C3. Wording.** No "verified" or "verifiable" anywhere in public copy or emails until Rule 10 is met.
- **C4. Keep the earlier brief's checklist for May 2027:** Rule 10 method, standalone notice, Rule 6 security programme, breach plan, Rule 8 logs.

**Other law that applies now (summary; lawyer to confirm):**
- **IT Act s.43A and the SPDI Rules 2011.** They are in force until DPDP s.44(2) commences (reportedly May 2027, same group).
  - Passwords count as "sensitive personal data", so a reasonable reading includes the hashed parent and child PINs.
  - Rule 4 requires a published privacy policy.
  - Rule 5 requires consent "in writing", which in practice includes electronic consent, before collecting SPDI. It also requires a **Grievance Officer whose name and contact details are published** (Rule 5(9)).
  - Rule 8 requires reasonable security practices (for example IS/ISO/IEC 27001 or an approved code).
  - This conflicts with the owner-anonymity rule (`privacy@` only). **Lawyer** (Q3).
- **Consumer Protection Act 2019.**
  - CCPA *Guidelines for Prevention of Misleading Advertisement in Coaching Sector, 2024*: they very likely reach online test-prep sold to students and parents (**verify** the definition of "coaching"). No success, rank or selection claims, and no "guaranteed" results.
  - Consumer Protection (E-Commerce) Rules 2020: these require the seller's legal name, address and grievance officer once plans are sold online. That is another anonymity conflict.
  - Dark Patterns Guidelines 2023: subscription traps and drip pricing.
  - These apply to parent-facing ads and checkout, not to the picker itself.
- **Indian Contract Act s.11.** A minor can't contract. The parent is the buyer (built), and terms should be accepted by the parent for the child.
- **IT (Intermediary Guidelines) Rules 2021.** Low relevance: there is no user-generated publishing. Content reports are private.
- **COPPA, UK and EU exposure.** "India only" is enforced only by the **self-declared country** at parent sign-up:
  - `backend.js:792-806` (`PARENT_COUNTRY = "IN"`);
  - `handle_new_user()` in `20261125000001_family_picker.sql:120`;
  - `add_family_child` at line 235.
  - There is no corroborating signal, such as the browser time zone `Asia/Kolkata` or a +91 number, which the earlier brief recommended.
  - Exposure is low: no birth year and no age data means no "actual knowledge" under COPPA, and the site isn't child-directed. Still, a US parent could pick "India" and add an under-13.
  - **Fix soon:** add a 13-to-17 attestation (B3) and a time-zone check at parent sign-up. If the time zone isn't Asia/Kolkata, ask the parent to confirm they live in India, or refuse. Record the signal.
  - Note: DPDP s.3(a) likely applies to all data processed in Mumbai anyway (earlier brief Q6), so "India only" is a scoping choice, not a legal boundary.

### Item 2: data minimisation, and the age band

- **Child = name + 4-digit PIN (bcrypt), exams, report choice, practice progress. No email, phone, photo or birth year.** That is good and consistent with DPDP s.6(1).
  - The linked auth user has a synthetic `@children.invalid` address and no metadata (`family/index.ts:106-111`).
  - `profiles` for the child sets `birth_year = null, grade = null` and takes the country and time zone from the parent (`family_picker.sql:257-260`).
  - Advise "nickname" over a full name in the field label. "Name or nickname" is acceptable.
- **No age band on the consent record: not acceptable as it stands. Record the parent's attestation.** Reasons:
  1. Consent evidence (s.6(10)) should show *why* parental consent was taken, namely that the data principal is a child.
  2. The owner's 13-to-17 scope is otherwise neither enforced nor evidenced (B3).
  3. It adds no new data item about the child beyond a range, and it is far less than a birth year.

  Store `age_band = '13-17'` with `age_source = 'parent-attested'` in `consent_records` and on `child_profiles`. Show it in the notice ("you confirm your child is 13 to 17").
- **Turning 18.** With no birth year we can't know when parental consent stops being the right basis.
  - Least-data option: once a year, the parent re-confirms "X is still under 18", or chooses to hand over or delete. Profiles not re-confirmed are held.
  - Alternative: the parent picks the child's school class (8 to 12), which predicts the 18th year without a birth year.
  - **Lawyer** (Q5). Fix soon (before the first anniversary), not a blocker.
- **Free text from children:** the content-report comment (up to 500 characters) is the only free text. Recommend fixed reasons only for child mode (B2).
- **Retention:** the drafts give 24 months of inactivity for child profiles. The earlier brief suggested 12 months for children. **Note** (owner choice).

### Item 3: tracking and ads (s.9(3))

Confirmed in code:
- **Visit counting (`track.js:96-101`, `account.js:277-285`).**
  - Nothing is sent once `satprep:known-minor` = 1. It is set on the first child PIN success (`account.js` picker and `enterChild`) and kept after the child leaves.
  - `minorHere()` also covers `role === "child"`.
  - Child mode itself sends nothing.
  - **Note:** on a device where no child has yet practised, the "Who's practising?" screen counts as the adult parent's (full events: session id, heartbeat) even if a child is at the keyboard. This is minor and fails open only until the first child sign-in. Suggest treating the picker screen as bare or nothing.
  - **Note:** the comment at `track.js:44` still says "signed in here with their code". Stale wording only.
- **Google script.** GIS loads only on the sign-in and sign-up panels, and never for a known minor (`account.js:252-283`). The parent page and child mode don't load it. OK.
- **utm and acq tags.**
  - `signUpParent` sends no ad tags (`backend.js:799-803`, `siteUrl()` not `returnUrl()`).
  - `save_acquisition` requires `role = 'student'`, adult, `consent_status = 'not_required'` (`20261123000001_acquisition.sql:107-110`). Parents and children are excluded.
  - Under-18 student sign-ups send no acq (`backend.js` `minorYear` check).
  - `enterChild` runs `location.replace(location.pathname)`, which drops the query.
  - OK.
- **Content agents.** `agent_priority_signals()` excludes `role = 'child'` and minor years from `struggle` and `open_reports` (`minors_phase0.sql:289-307`). Exception: B2 (child reports filed under the parent). `exam_traffic` comes from site stats, which children never send.
- **Admin stats.** Children are excluded from `admin_learning_stats`, and from sign-up and deletion counters (`count_signup`, `count_account_deleted`). `admin_account_stats` shows only counts of parents and children. OK.
- **Behavioural monitoring and targeted ads.** None found. There are no ads or third-party pixels, and no new external requests in this diff.
  - Adaptive practice and parent reports remain the s.9(3) grey area from the earlier brief (Q3 there). They are disclosed in the draft.
  - Reports default to weekly (`parent.js`). Daily is still offered. Suggest weekly or off only for children (ICO Standard 7 as a benchmark). **Note.**

### Item 4: child mode is a page-only lock

**Not acceptable for launch.** See B1 for the risk and the fix.
- The developer's framing ("a child with dev tools could call parent APIs") understates it. Editing two storage keys opens the parent page with no API calls, and `checkout.html` is reachable by typing a URL.
- The minimum before switch-on: server-side elevation for the consent-giving and account-control actions (add child, remove child, reset PIN, update child, delete account, payments, report settings, export).
- Two lower-severity gaps can follow soon after:
  - Read-only access: a child reading a sibling's progress through `progress_read_children`.
  - Token exposure: a child copying the parent's refresh token from localStorage to another device. Mitigate by keeping session lifetimes short and showing an "active sessions" list on the parent page.

### Item 5: the drafts

**`docs/parked/family-consent-notice-draft.md`**

| Line or item | Issue | Change |
|---|---|---|
| 1 "Students under 18 in India" | Doesn't state the 13 to 17 scope | "Children aged 13 to 17 in India…" plus the attestation (B3) |
| 2 "optional short comment" | Free text from a child, filed under the parent today (B2) | Drop the comment for children, or say it is kept with the child's profile and deleted with it |
| 3 "On that device we don't count visits…" | True only from the first child sign-in on that device | "…from the first time a child practises on that device, and from then on" (as the privacy draft says) |
| 4 "or use it to plan our content" | False until B2 is fixed | Keep, after B2 is fixed |
| 5 "(as 2026-11-e)" | The old text says the child "is never shown prices or plan offers". `checkout.html` is reachable in child mode | Fix B1, then keep |
| 6 "Our hosting and email providers also log IP addresses" | Incomplete | Name Supabase (database, Mumbai), Render, Resend. Also Desmos, which sees the child's IP when the calculator opens |
| 7 "download your data" | The export of each child's data is unverified (earlier F4) | Confirm by test, or say "email us for your child's data". Add correction (rename) and how long the consent record is kept |
| 8 "How you consent" | Says nothing about the coming verification. The bracketed owner note must not be published | Remove the bracket. Add: "Before May 2027 we'll ask you to confirm your identity and age (for example with DigiLocker). If you don't, your child's profile is paused and then deleted." Never use "verified" |
| missing | No rights or complaint route | Add: access, correction, erasure, grievance to privacy@ within 30 days, and complaint to the Data Protection Board of India (Act s.5(1); Rule 3(c) from May 2027) |
| missing | Language | Offer Hindi (Act s.5(3), on request; good practice now) |
| versions | Not bumped | New `CONSENT_NOTICE_VERSION` in `consent.js:29` **and** `_shared/templates.js:67`. Replace `familyConsentNotice()` (`templates.js:140-158`). Bump `PRIVACY_UPDATED` |

**`docs/parked/privacy-minor-accounts.html`**

| Where | Issue | Change |
|---|---|---|
| line 118 "Who we are" | Operator, address, phone and Grievance Officer are placeholders | Fill them in, or get the lawyer's view on anonymity (SPDI Rule 5(9), E-Commerce Rules). BLOCK until resolved |
| "The short version", 3rd bullet | Describes the old student-consent path ("progress stays on your device until a parent … agrees") | Replace: "Accounts are for adults. In India, a parent or guardian can add children aged 13 to 17. Elsewhere, under-18s practise on their device without an account." |
| Data table: "Birth year and country … whether a parent needs to agree" | Outdated | "…to check you're 18 or over (parents: and in India)" |
| Data table: parent/tutor emails, consent requests, the **US card check** (Stripe) | Legacy paths, and US is excluded | Drop them (no such accounts exist in production) or mark them clearly as legacy |
| Data table: "Consent evidence … age band" | Now null | "the age range you confirmed (13 to 17)" after B3 |
| Data table: "Parent accounts … to check that the parent is an adult" | A self-declared birth year doesn't "check" | "…because you told us you are 18 or over" |
| Section "Children and parental consent (accounts made before …)" | Describes US card checks and tutor sharing for minors, which contradicts India-only | **Delete the whole section** (the switch was never on in production) |
| "Parents and child profiles", bracketed legal note | Must not be published | Remove it. Add the verification-coming sentence (as in the consent notice) |
| "no tracking runs on our pages" | Adult visit counts do run (`track.js`) | "No tracking of children: nothing is counted on a device once a child practises there" |
| Processors | Supabase region and Resend region/log period are placeholders | Supabase: Mumbai (ap-south-1). Fill in Resend. Note that Supabase Auth and Render logs hold the child's IP (the parent's session) |
| Retention | Child profiles 24 months; consent evidence "[legal to set]"; backups "[period]" | Fill these in. Consider 12 months for children |
| Security | "Each student can only read and change their own records" | Not true in child mode (the parent's session writes the child's rows). Rewrite after B1 |
| Daily progress reports | Tutor and teacher text | Add: "Child profiles: reports go only to the parent; a child can't add contacts" (the UI hides contacts for children, `account.js:1690-1697`) |
| Trademarks | Line 115 names the PSAT and SAT marks as adjectives with ®/™, and the `data-tm-notice` footnote is present | OK (an India-only release doesn't need SAT copy) |

### Item 6: marketing consistency

**Today** (adult-only site, Page age restriction 18+, bios and Facebook cover without "Accounts 18+"): **PASS.** Removing "18+" from the bios and cover doesn't claim anything false. The site, About text and pinned post still state the rule.

**Must change on the day the feature goes live (B5), all at once:**
- **Site:**
  - `privacy.html:50, 94` (replace with the reviewed draft);
  - `index.html:130, 411, 1271`;
  - `core/runner.js:1081` and `core/workspace.js:352, 508` (the branch already has `minorAccounts` variants with "In India…". Check that they also say 13 to 17).
- **Marketing** (`marketing/examstdy/now-stage.md`):
  - About and pinned post (lines 101, 117: "Accounts are for students aged 18 and over");
  - the image/end card (line 223);
  - the old cover text (line 215, if reused);
  - the DM reply to under-18s (line 269).
  - Suggested wording: "Accounts are for adults. Students 13 to 17 in India: a parent or guardian signs up and adds you." Outside India, keep "practise without an account".
  - Never use unqualified "for all ages" or "for students under 18": the bios are global and the feature is India-only.
- **Ads:**
  - Keep targeting adults. For parent creative, target parents (for example 30 to 55, India).
  - Never target 13 to 17-year-olds (s.9(3); Meta's teen limits, **verify** at `https://www.facebook.com/business/help/229435355723442`).
  - No lookalikes or custom audiences from parent emails.
  - Pause or replace any running creative that says "For students 18+" before the switch.
  - Coaching-ad guidelines apply to parent-facing claims.
- **Facebook Page age restriction 18+:** keep it. The Page talks to parents and adult aspirants, and that keeps children's comments and DMs down.
- **DM rule:** the earlier brief's §3.4 still applies. One reply to an under-18 ("Ask a parent to sign up at examstdy.com", no UTM), and never ask a child for a parent's contact details in a DM.

---

## External requests found

No new external domains in this diff. In child mode the page talks only to:

| Domain | Purpose | What it could receive |
|---|---|---|
| `gdxzhhdagixpdydhqqtz.supabase.co` / `oegcdncigoicbfofmocl.supabase.co` (our project) | Database, auth, Edge Functions (`family`, `track`) | Parent's JWT, child's progress, PINs (hashed on the server), IP, user agent |
| `www.desmos.com` | Graphing calculator, only when opened | Child's IP, browser details |
| `checkout.razorpay.com` (+ `api.razorpay.com`, `lumberjack.razorpay.com`) | Parent checkout | Payer's details. Reachable in child mode today (B1) |
| `accounts.google.com` | GIS on the sign-in and sign-up panels only | Not loaded for a known minor or in child mode |

## Open questions for the lawyer

1. **Commencement:** confirm that G.S.R. 843(E) of 13 Nov 2025 commences Act s.9 (and ss.3 to 17) eighteen months after publication, and whether that is 13 or 14 May 2027. Confirm that no later notification has changed it.
2. **Pre-commencement exposure:** is holding Indian children's data under an email-plus tick-box between launch and May 2027 a risk under any law in force now (IT Act s.43A, the SPDI Rules, consumer law)? Must children's data collected before May 2027 be re-consented under Rule 10, or does it carry over?
3. **SPDI Rules 2011 and anonymity:** are hashed PINs and passwords SPDI? Must a named Grievance Officer be published now (Rule 5(9))? Is `privacy@` enough? Do the Consumer Protection (E-Commerce) Rules 2020 require the seller's legal name and address once plans are sold? Does the operator need to be a registered entity first?
4. **Parenthood attestation:** is a tick-box declaration of parent or guardian status, plus a 13-to-17 attestation, adequate evidence pending Rule 10?
5. **Turning 18:** with no birth year, what is acceptable: annual parent re-confirmation, or a school-class field? What must happen when the child turns 18?
6. **s.9(3):** are adaptive practice, weekly parent reports and the option of daily reports "tracking or behavioural monitoring of children"? (Carried over from the earlier brief, Q3.)
7. **Territorial scope:** with all data in Mumbai, does DPDP's under-18 rule apply to a non-Indian child whose parent self-declares "India"? Is a time-zone check adequate due diligence for India-only gating?
8. **CCPA coaching-advertising guidelines 2024:** do they cover ExamStdy's online practice and parent-facing ads? Which claims are restricted?
9. **Rule 8(3) and Rule 6(1)(e) (from May 2027):** after a child is removed, what must be kept for one year (logs only, or data)? (Carried over.)

## Conditions to clear before switch-on (checklist)

1. B1: server-side parent elevation, with tests for each parent-only call in child mode.
2. B2: child writes stored under the child's id, with no free text for children (or deleted with the child), and the content-agent exclusion confirmed by test.
3. B3: 13-to-17 attestation in the form, the consent record and the notice.
4. B4: both drafts rewritten as above, versions bumped, and published **before** the code goes live. The lawyer's view on Q1 to Q4 at minimum.
5. B5: all "18+" copy changed in one release, India-qualified. 18+ ads paused or replaced first.
6. C1: the server-side re-verification cut-off date coded. DigiLocker or aggregator onboarding started now.
7. Fix soon: time-zone corroboration at parent sign-up; weekly or off only for child reports; 12-month child retention; the annual under-18 re-confirmation; and the earlier brief's §6 items (written security programme, DPIA, DPAs, breach plan).
8. Tester PASS, then compliance PASS on the final release, then a live end-to-end test with test families that are deleted afterwards.
