# Compliance review: parent accounts launch release (`origin/minors-launch` @ 217853c)

- **Date:** 2026-11-19
- **Reviewer:** satprep-compliance-reviewer. This finds risks; it isn't legal advice, and it doesn't say anything is legally safe.
- **Builds on:** `2026-11-19-parent-accounts-requirements.md`, `2026-11-19-minors-picker.md` (r1) and `2026-11-19-minors-picker-r2.md` (r2).
- **Status:** untracked; not committed. I read the release in a temporary worktree. phase-4c was not touched.

## Verdict: GO WITH CHANGES

Three changes before the switch goes on. Each takes minutes.

1. **G1. Turn on "Require current password when updating" in hosted Auth,** then run one password-reset test and one Forgot-PIN test.
   - Why: `privacy.html` ("Parent accounts" row) and consent notice 2026-12-a (section 3) both say the server refuses a password change from a session that isn't unlocked with the parent PIN.
   - With only "Secure password change" on, that isn't true. My understanding of Supabase's documented behaviour is that a session signed in within the last 24 hours can call `updateUser({ password })` with no further check. The parent's session on a family device usually qualifies.
   - `supabase/README.md:535-541` says the setting is OFF today and that our code works with it ON. The family change-password and the `recovery-password` fallback both use the admin API.
   - Alternative if the owner won't change the setting: delete "change the password" from that privacy row. That turns the notice from inaccurate to accurate, but the lock-out risk stays.
2. **G2. Fix the one false line on the site:** the home page's call-to-action note when the switch is on (`core/workspace.js:350-351`).
   - Current text: "Sign up when you're ready to save your progress. Under 18? A parent or guardian signs up and adds you."
   - It's false for every visitor outside India and for under-13s.
   - Use the wording already in `core/runner.js:1080` and `core/workspace.js:508`: "Sign up when you're ready to save your progress. Under 18? In India, a parent or guardian signs up and adds you; elsewhere, keep practising on this device without an account." Adding "(ages 13 to 17)" after "In India" would be better.
3. **G3. Deploy order, and a check of prod migrations.**
   - Before `db push`, check the prod migration timestamps (memory rule). Four migrations go together: 20261127 (PIN reset), 20261128 (limits), 20261129 (consent-record retention) and 20261130 (switch-on).
   - Push the server migrations first, with the switch-on file last. Then merge and deploy the page, `config.js` v14.
   - If the page is on while the server is off, parent sign-up breaks. The reverse order is harmless.
   - Rollback: `update public.app_settings set minor_accounts = false`. Profiles are held, and no data is lost.

Accepted by the owner and still open (not mine to clear):
- **S1, legal review set aside.** The legal questions in r1 and r2 remain unanswered. In particular: the SPDI Rules r.5(9) named Grievance Officer versus "founder, privacy@", the 3-year consent-record period, and the tick-box method before the DPDP Rules commence.
- **S4, public "18+" copy left as it is.** See section 2: as worded, it is not false.

## Scope

- `git log origin/minors-picker..origin/minors-launch`, including the merge of minors-picker (a7ba557).
- 1edf3bc: published `privacy.html`; consent notice 2026-12-a in `consent.js:31` and `_shared/templates.js:69`; `familyConsentNotice()`; `20261129000001_consent_record_retention.sql`.
- 0f1e73f: password-reset fallback; README notes on Auth settings.
- 217853c: `config.js` production `minorAccounts: true`, and `20261130000001_switch_on_minor_accounts.sql`.
- Public copy on the branch: `index.html`, `core/runner.js`, `core/workspace.js`, `account.js` (under-18 routing).
- Marketing: `marketing/examstdy/now-stage.md`, `live-profiles.md`, and `ads/specs/in-starter-upsc-2612-{fb,ig}.json`.

---

## 1. The published privacy notice and consent notice 2026-12-a

### Accuracy against the code

| Statement | Code | Result |
|---|---|---|
| Parents in India, 18 or over | `handle_new_user()` (`20261125000001:120`) and `add_family_child` (`20261126000001:292`) require IN and an adult birth year | Accurate. Country is self-declared; there is a soft time-zone warning |
| Children 13 to 17, attested; no email, phone, photo or birth year | `add_family_child` requires `p_age_band = '13-17'` and stores `age_source 'parent-attested'` | Accurate |
| The server refuses parent actions without the parent PIN | `require_parent_unlocked()`, `parentLocked()` in the family, account and payments functions, and the `progress_read_children` policy | Accurate, **except "change the password"** (G1) |
| Child reports: reason only, on the child, deleted with the child, not used for content planning | `child_submit_report()`, `content_report_limit()`, `agent_priority_signals()` excludes `role = 'child'` | Accurate |
| No visit counting, Google script or ad-tag reading on a device once a child has practised there; before that, the parent's visits count as an adult's | `track.js` `minor()`, `account.js` `KNOWN_MINOR_KEY` | Accurate. The notice discloses the window before the first child sign-in |
| Identity check: held after 31 Mar 2027; deleted after 30 Apr 2027 and at least 14 days after an email | `child_past_cutoff()`, `purge_unverified_families()`, `families_to_notify()` | Accurate |
| Forgot PIN: password, or a one-time 30-minute link; parent emailed after any change | `20261127000001_parent_pin_reset.sql` (tester r3 and r4 cover it) | Accurate per the tester. I did not re-read the migration |
| Consent records kept 3 years after deletion or withdrawal | `run_retention()` (`20261129000001`) | Accurate |
| "Changing a password needs a recent sign-in" (Security) | Hosted "Secure password change" ON (S5) | Accurate as worded |
| Supabase in Mumbai; Resend through Tokyo, 30-day log; Desmos sees the child's IP | Earlier reviews | Accurate as far as I know |

### Completeness for DPDP s.9 as in force today

- s.9 and Rule 10 commence on 13 May 2027. The Rules' G.S.R. 846(E) r.1(4) is primary; the Act's G.S.R. 843(E) is confirmed only by secondary sources. So s.9 creates no statutory duty today.
- The notice and the code already meet the s.9(3) intent: no tracking or behavioural monitoring for ads, no targeted ads at children, and children excluded from analytics and content agents.
- The consent notice has the elements Rule 3 will require: an itemised list of data, the purposes, how to withdraw (as easily as consent was given, now that Forgot PIN exists), rights, how to complain to the Board, and contact.
- It never says "verified" or "verifiable". Good.
- **Note:** an English-only notice is acceptable today. The planned Hindi version, written by a person, is advisable before May 2027 (Act s.5(3)).

### Founder and privacy@ only

- No person's name appears. `brand.js` `OPERATOR` is `name: "ExamStdy"` with an empty address and phone, plus `privacyEmail`. The notice says "run from India by its founder, as an individual, while the company is being registered". It names a Grievance Officer as "write to privacy@examstdy.com".
- This meets the owner's anonymity rule.
- The legal risk is the one S1 left open: SPDI Rules 2011 r.5(9) asks for the Grievance Officer's **name** and contact details, and it is in force now. The E-Commerce Rules apply once plans are sold.
- **Severity: note**, accepted by the owner. Revisit when the company is registered.

### 3-year consent-record retention

- Records are pseudonymous: a one-way code, country, age band, method, notice version and dates. No names or emails.
- Three years is plausible as a period for proving consent if a dispute is raised. It roughly matches the general 3-year limitation period under the Limitation Act 1963 (**verify**), and the burden of proof sits on us (DPDP s.6(10)).
- It is also consistent with s.8(7), which requires erasure when the purpose ends.
- No legal review was done. **Note:** keep it, and add it to the lawyer list when S1 is taken up.

### Supabase free-plan backups sentence

- Supabase's backup docs, read today (`https://supabase.com/docs/guides/platform/backups`), say: "We automatically back up all Pro, Team, and Enterprise Plan projects on a daily basis". They recommend that free-plan projects "regularly export their data using the Supabase CLI db dump command".
- The notice says "the plan we use ... (Supabase's free plan) doesn't include backups we can restore". That is consistent with the docs, and the wording is careful: it doesn't claim Supabase holds no copies anywhere.
- **Note:**
  - If the project moves to Pro, daily backups start, and the notice must change first (it already promises this).
  - If the founder ever runs `db dump` to a laptop, that is a backup. The sentence "We don't make backups of our database" would then become false. Keep it true, or reword it.

## 2. The owner's S4 choice: "18+" copy while parent accounts exist

**How serious: low. As worded, nothing in the public copy is false, with one exception (G2).**

- The site, the notice and the marketing all say "Accounts are for students aged 18 and over" or "Accounts are for adults". With the switch on, that stays literally true:
  - children never get an account of their own;
  - they get a profile under a parent's account;
  - the published notice uses exactly that framing ("Students under 18 never have an account of their own").
- The in-app lines that matter already switch with the flag:
  - `core/runner.js:1080`;
  - `core/workspace.js:508`;
  - the under-18 path in `account.js:559-566`: India goes to "Ask a parent or guardian", everywhere else gets the adult-only panel ("Accounts are for students aged 18 and over. You can keep practising here"). Both are true.
- Ads: the UPSC starter ads (`in-starter-upsc-2612-*.json`) say "For students 18 and over" and target 21 to 35. That is true, and the targeting stays adult. Fine.
- Facebook About ("Accounts are for students aged 18 and over") and the Page age restriction 18+: true. Keep them.

**The one false statement: G2** (`core/workspace.js:350-351`, the home note when the switch is on). It says a parent can add any under-18, anywhere. That is not the case outside India or under 13. Fixing it is a one-line change, and it doesn't touch the 18+ copy the owner chose to keep.

**Misleading by omission, not false (owner may leave these as they are):**
- The DM reply to under-18s (`now-stage.md:269`) tells an Indian 15-year-old there is no account path. Minimal optional addition: "In India, a parent or guardian can sign up and add you at examstdy.com." Plain domain only: no tag, no follow-up, and no request for the parent's details.
- The Facebook bio ("…with progress parents can see"; `live-profiles.md:29`) is global, but only parents in India can do this. It is an aspirational claim, not false for the intended audience. Optionally add "(India)".
- The "Ask a parent or guardian" panel tells an Indian under-13 that students under 18 practise through a parent. The parent then has to attest 13 to 17. Optionally change it to "Students aged 13 to 17 practise…".

## 3. The switch-on commit 217853c and migration 20261130000001

- **The migration** only runs `update public.app_settings set minor_accounts = true, updated_at = now();`. Good. The commit message and README say "for everyone", but that means server-wide. Parent sign-up stays India-only, enforced by the database, and children stay 13 to 17.
- **`config.js`:** production `minorAccounts: true`, development off. Cache-busters were bumped (`config.js?v=14`, `SHELL_VERSION 74`). Good.
- **Hold-back and rollback** are documented and lose no data. For order, see G3.
- **Timestamp:** 20261130000001 is after today's date. That is fine for ordering, but check the prod list first (memory rule).

## 4. What else blocks go-live, and what can follow

**Blocks (as above):** G1, G2, G3.

**Can follow (fix soon):**
- **R2 (r2):** a child-mode session can read the siblings' names and exams and copy the parent's refresh token. Fix by limiting `child_profiles` reads in child mode, shortening sessions, and adding "sign out everywhere" (backlog line 115).
- **R4 (r2):** `purge_unverified_families()` doesn't cancel Razorpay subscriptions. Plans aren't on sale; fix before children's plans go on sale.
- Daily reports are still offered for children (suggest weekly or none). Child profiles are kept 24 months (suggest 12). Both are owner choices.
- The Hindi consent notice.
- The optional wording in section 2.
- When S1 is taken up: the questions in r1 and r2, plus the 3-year period and the backups sentence.

**Already fixed since r2:** R3 (set-contacts refused for every parent account, `account/index.ts`). Forgot PIN (S2) is in place: password or one-time link, with tester r3 and r4 passing.

## External requests

No change from r1 and r2. In child mode the page talks to our Supabase project (database, auth, functions), and to `www.desmos.com` only when the calculator opens. It does not load Google's sign-in script or Razorpay.

## Open questions (carried; owner set S1 aside)

1. SPDI Rules r.5(9): is a role-based Grievance Officer (privacy@) acceptable before the company is registered?
2. Is 3 years an appropriate period for keeping pseudonymous consent records after deletion?
3. What is the exposure from tick-box parental consent between launch and 13 May 2027? And confirm the Act's commencement notification, G.S.R. 843(E).
4. s.9(3): are adaptive practice and parent progress reports "behavioural monitoring" of children?
