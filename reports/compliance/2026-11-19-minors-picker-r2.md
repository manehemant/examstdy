# Compliance re-check (r2): parent accounts, family picker, after the fix round

- **Date:** 2026-11-19 (addendum to `reports/compliance/2026-11-19-minors-picker.md`)
- **Reviewer:** satprep-compliance-reviewer. This is not legal advice and doesn't say anything is legally safe.
- **Scope:** `git diff c94fcca..origin/minors-picker`: commits 1cb8658, 277ac6e, 30b3cd3 and 3787456, across 41 files. I read them in a temporary worktree and didn't touch phase-4c.
  - Read in full: `supabase/migrations/20261126000001_family_lock.sql` (535 lines) and `docs/parked/family-consent-notice-draft.md`.
  - Read the diffs of: `_shared/util.ts` (`sessionKeyOf`, `parentLocked`), `family/index.ts`, `account/index.ts`, `payments/index.ts`, `daily-report/index.ts`, `checkout.js`, `core/report.js`, `track.js`, `parent.js`, and the export path in `backend.js`.
  - Read the key sections of `docs/parked/privacy-minor-accounts.html` and the `supabase/README.md` family section.
- **Status:** untracked; not committed.

## Updated verdict

| | Verdict |
|---|---|
| **(a) Merge `minors-phase0` and `minors-picker` with the switch OFF** | **PASS WITH CHANGES.** Nothing changes for anyone while `app_settings.minor_accounts` is off: every new RPC and gate checks `minor_accounts_enabled()`, and `config.js` still has `minorAccounts: false`. Two conditions: (1) check the prod migration timestamps before `db push` (memory rule); (2) the daily cron `examstdy-unverified-families` is scheduled even with the switch off. That is harmless (it returns 0 until 2027-04-30, and no child profiles exist), but note it in the deploy log. |
| **(b) Switch parent accounts ON in production** | **BLOCK.** The code blockers B1 to B4 are fixed. Six items still block switch-on (S1 to S6 below), and most of them are not code. |

## Status of the earlier BLOCK items

| Item | Status | Notes |
|---|---|---|
| **B1: the child can act as the parent** | **Resolved for consent and account control.** One residual issue remains (password change, R1). | See below. |
| **B2: child writes are filed under the parent** | **Resolved** | See below. |
| **B3: no 13-to-17 floor** | **Resolved** | See below. |
| **B4: drafts** | **Resolved as drafts.** Publishing them is S3, and S1 still needs the lawyer. | See below. |
| **B5: "18+" copy** | **Open by design.** It is a launch-day item (S4). | |
| **C1: re-verification cut-off** | **Resolved** | See below. |
| **C2: tell parents an identity check is coming** | **Resolved** | See below. |
| **C3: no "verified" or "verifiable" in copy** | **Resolved** | See below. |

**B1: the child can act as the parent.**
- `family_sessions` is keyed by the JWT's `session_id`.
  - `check_parent_pin()` unlocks the session for 30 minutes.
  - `check_child_pin()` puts the session into child mode and ends any unlock. Only the parent PIN ends child mode.
  - `check_child_pin()` refuses another child while the session is in child mode.
- These calls require the unlock on the server:
  - `update_child` and `reset_child_pin` (via `require_parent_unlocked()`);
  - `add_family_child` (`p_session`, from the JWT);
  - the `family` function's add-child and remove-child;
  - the `account` function's delete-account;
  - the `payments` function's create-order and cancel;
  - reading children's progress (the `progress_read_children` policy).
- The export (`backend.exportMyData`) asks for the unlock, and the server refuses the children's rows anyway.
- `checkout.js` refuses in child mode.
- A child's PIN can never equal the parent PIN, in either direction.
- The parent-PIN lockout (5 tries, then 15 minutes, doubling to a day) makes brute-forcing the 4-digit PIN impractical.

**B2: child writes are filed under the parent.**
- `child_submit_report()` stores the report on the session's own child, with the reason only.
- `content_report_limit()` blanks the comment for those reports.
- The page hides the comment field in child mode.
- The child's reports are deleted with the child, and the content agents leave them out (`role = 'child'`).
- Progress writes are limited to the session's active child.

**B3: no 13-to-17 floor.**
- The add-child form has a required tick: "My child is between 13 and 17 years old."
- The server requires `p_age_band = '13-17'`.
- It is stored as `age_band '13-17'` and `age_source 'parent-attested'` on `child_profiles` and on `consent_records`.
- The form line now says "aged 13 to 17".

**B4: drafts.**
- The consent notice draft fixes every row of my earlier table:
  - 13 to 17, the attestation, and no free text;
  - "from the first time a child practises on a device";
  - processors named: Supabase in Mumbai, Render, Resend and Desmos;
  - rights, 30 days, and how to complain to the Data Protection Board;
  - the identity check to come, with its dates;
  - "run from India by its founder", privacy@, and no names.
- The privacy draft:
  - drops the old student-consent section, the US card check, and tutor sharing for minors;
  - rewrites the short version;
  - gives Supabase's region;
  - states "No tracking of children";
  - corrects the security paragraph.
- `FAMILY_NOTICE_NEXT_VERSION = "2026-12-a"` is prepared. The live version is still 2026-11-e, which is correct until the switch.

**C1: re-verification cut-off.**
- `parent_verify_by` is 2027-03-31. After it, `child_past_cutoff()` makes `can_sync` false and `account_held` true, so the child is held with no reports.
- `parent_delete_after` is 2027-04-30. After it, `purge_unverified_families()` deletes a child only if its parent was emailed at least 14 days earlier.
- Notices go out from 45 days before the cut-off.
- `identity_checked_at` can be set by the service role only.
- The consent notice draft states these dates. They match the code.

**C2: tell parents an identity check is coming.**
- A note on the parent page, item 8 of the notice, and the notice email.

**C3: no "verified" or "verifiable" in copy.**
- I found none in the public copy (`index.html`, `privacy.html`, `parent.js`, templates). The word appears only in code comments that say "never say verified".

**Optional India time-zone warning:** present at `account.js:769`. It is a soft warning only, which is acceptable for release 1.

## What still blocks switch-on

- **S1. Lawyer's written view, at least on these four:**
  1. **Operator identity and Grievance Officer.**
     - The drafts say "run by its founder, as an individual, while the company is being registered", and give a role-based Grievance Officer (privacy@).
     - Questions: does that satisfy SPDI Rules 2011 r.5(9) (a name and contact details), and the E-Commerce Rules once plans are sold? Does the operator need to be a registered entity before holding children's data? (Earlier brief Q8; r1 Q3.)
  2. **How long consent records are kept after deletion.** The draft promises to state it before parent accounts open. Code: `run_retention()` has nothing for this yet.
  3. **Pre-commencement exposure of the tick-box method** (r1 Q2), and confirmation of G.S.R. 843(E) and the 13 May 2027 date (r1 Q1).
  4. **s.9(3):** adaptive practice and parent reports (r1 Q6).
- **S2. A way back from a forgotten parent PIN.**
  - With no reset flow, a parent who forgets the PIN can't remove a child, download data or delete the account from the page. Their only route is emailing privacy@.
  - That works against the promise that withdrawing is as easy as giving consent (notice item 7; DPDP s.6(4) from May 2027), and the support load lands on an anonymous founder.
  - Fix: let the parent reset the PIN from an emailed one-time link, or after signing in again with their password. Log the reset and email the parent afterwards.
  - Severity: BLOCK (small).
- **S3. Publish the notices with the release.**
  - Swap `privacy.html` for the draft.
  - Set `CONSENT_NOTICE_VERSION` to `FAMILY_NOTICE_NEXT_VERSION` in `consent.js` and `templates.js`.
  - Make `familyConsentNotice()` return the new text.
  - Set `PRIVACY_UPDATED` and `PRIVACY_PIN`.
  - Fill in S1's answers first.
  - Verify one factual claim before publishing: the draft says "Our database provider keeps no backups of it on our current plan". Check this against the Supabase plan. Supabase may keep platform backups even when the customer can't download them.
- **S4. B5, the "18+" copy, on launch day.** The list is in r1 item 6. All of it changes in one release, with India and 13-to-17 qualifiers. Pause or replace any "18+" ads first. Ads stay aimed at adults.
- **S5. Hosted Auth settings, confirmed with a live test** (owner task). "Secure password change" ON, and "Secure email change" ON. See R1 for why this guard is only partial.
- **S6. Tester PASS and compliance PASS on the final release candidate, then a live end-to-end test.** The live test uses test families that are deleted afterwards. It must include a child-mode escalation attempt with a real hosted JWT, to confirm that `session_id` is present and that each gated call is refused.

## Residual risks (fix soon; not blockers unless noted)

- **R1. Password change from child mode.**
  - Supabase's "Secure password change" only asks for reauthentication when the session is **more than 24 hours old**. My understanding is that a session created within the last 24 hours can change the password without a nonce (**verify** in the Supabase Auth docs and with a live test).
  - On a family device the parent will often have signed in that day. A child could then change the parent's password from the console.
  - The parent PIN still gates every parent action server-side, in any new session too. So this is **lock-out and nuisance, not a consent bypass**.
  - Mitigation: route password changes through an Edge Function that checks `parent_unlocked_for` and uses `admin.updateUserById`, and tell parents the page path is the only supported one. Or, if the project supports it, require the current password for `updateUser` (**verify**).
  - Severity: fix soon. It becomes S5 if the live test shows no reauthentication at all.
- **R2. What a child-mode session can still read:** the parent's own profile row, the siblings' names, exams and report choice (`child_profiles_parent_read`), and the parent's refresh token in localStorage. There is no sibling progress and no consent action. Mitigations:
  - a `child_profiles` policy that, in child mode, returns only the session's child;
  - shorter refresh lifetimes;
  - an "active sessions / sign out everywhere" option on the parent page.
- **R3. Contacts from child mode.** `account` set-contacts doesn't refuse a parent-role account, and it isn't gated by the unlock. A child-mode session could therefore add a "report contact" email to the parent's account. The parent has no progress of their own, so probably nothing is sent, but **verify** that `daily-report` never sends child data to a parent account's contacts. Fix: refuse set-contacts for `role = 'parent'`, or gate it with `parentLocked`.
- **R4. The purge and paid plans.**
  - `purge_unverified_families()` deletes child users directly. Unlike the `family` remove-child path, it doesn't cancel Razorpay subscriptions first.
  - Plans aren't on sale, so the impact is nil today. Before children's plans go on sale, cancel the subscriptions in the purge (via an Edge Function), or don't let unverified families buy renewing plans.
- **R5. Daily reports are still offered for children.** Suggest weekly or off only (ICO Standard 7 benchmark; caution under s.9(3)). Owner choice.
- **R6. Child-profile retention is 24 months of inactivity.** Suggest 12 for children. Owner choice.
- **R7. The Hindi notice** is planned, written by a person. Good. It isn't required before switch-on but is advisable for the India audience (Act s.5(3) from May 2027).
- **R8. One cosmetic point in the consent notice:** item 8 says the deletion happens "after 30 April 2027". The code also requires a notice email 14 days earlier. Suggest "after 30 April 2027, and at least 14 days after we email you".

## External requests

No new external domains in this round. The table in r1 stands. `checkout.razorpay.com` is no longer reachable from child mode, because `checkout.js` refuses there and `create-order` is gated on the server.

## Open questions for the lawyer (r1's list stands; additions)

10. Is "run from India by its founder, as an individual, while the company is being registered", with a role-based Grievance Officer at privacy@, acceptable under the SPDI Rules 2011 r.5(9) and the Consumer Protection (E-Commerce) Rules 2020? Is it acceptable for a children's release?
11. How long should the pseudonymous consent records be kept after a child is removed, given s.6(10), the burden of proof on the Data Fiduciary, and Rule 8(3)?
12. Is it acceptable to delete held children's profiles after 30 April 2027, with 14 days' email notice, without the parent's action? Or must the data be returned or exported first?
