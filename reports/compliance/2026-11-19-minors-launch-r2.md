# Compliance delta re-check (r2): parent accounts launch, `origin/minors-launch` @ 6dc6c04

- **Date:** 2026-11-19. This is an addendum to `reports/compliance/2026-11-19-minors-launch.md`, which reviewed 217853c.
- **Reviewer:** satprep-compliance-reviewer. This is not legal advice.
- **Scope:** `git diff 217853c..6dc6c04`.
  - 0a4eef5: the G2 wording and the README go-live order.
  - 5ec0f4e: migration `20261129000002_parent_no_pin_account.sql`, plus `util.ts`, `account/index.ts`, `payments/index.ts` and `backend.js`.
  - 60917bc: under-13 routing in `account.js`.
  - fe24006 and d920dab: tests and README.
  - 6dc6c04: switch-on. Its content is the same as 217853c (`config.js` production `minorAccounts: true`; the migration that only sets `app_settings.minor_accounts = true`).
  - `privacy.html`, `consent.js`, `_shared/templates.js` and the consent notice text are **unchanged** since 217853c.
  - The tester's PASS is recorded in `reports/testing/2026-11-19-minors-launch-r2.md` (not re-run here).
- **Status:** untracked; not committed. I read the commit in a temporary worktree and didn't touch phase-4c.

## Verdict for 6dc6c04: GO WITH CHANGES

**Required before or at switch-on (unchanged from the first review):**
- **G1. Turn ON hosted Auth's "Require current password when updating"** and run the live password-reset and Forgot-PIN checks.
  - The README go-live order now lists this as a step after the functions deploy. The GO depends on that step actually being done.
  - Until it is, a child-mode session signed in within the last 24 hours can change the parent's password directly through Supabase Auth. That makes the notice's "our server refuses … change the password" untrue for parents with a PIN.
- **G3. Deploy order:** check the prod migration timestamps, then push migrations 20261127 to 20261130 with the switch-on last (20261129000002 is now included). Then deploy the page (`config.js` v14), then the functions. The README's go-live order now matches this.

**Recommended in this release (note; not a blocker):**
- **N1.** Reconcile the password-change wording with 5ec0f4e. See below.
- **N2.** One phrase in the "Under 18" section. See below.

**G2: done.** The flag-on lines now say: "Under 18? In India, students aged 13 to 17 can be added by a parent or guardian; elsewhere, keep practising on this device without an account."
- They are in `core/runner.js:1080` and `core/workspace.js` (the home note and the guest card).
- The text is accurate and removes the only false statement found in the first review.

## The changes

### 5ec0f4e: a parent with no PIN and no child counts as unlocked for their own account actions

- **Code:** `parent_account_unlocked_for()` returns true only when all three hold:
  1. no `family_pins` row;
  2. no `child_profiles` row;
  3. the session is not in child mode.
- It is used only for the parent's own actions, with `ownAccount: true`:
  - `account` delete-account and change-password;
  - `payments` cancel;
  - the data export (`requireParentUnlocked(true)`).
- Every child action keeps the strict `parent_unlocked_for()`: add, update, reset PIN, remove, reading children's progress, and create-order.
- Creating the first child requires the parent PIN (`add_family_child`: `parent-pin`). From then on the strict lock applies, and it isn't relaxed again later.
- Execute rights on the new function are service role only.
- **Compliance view: acceptable, and better than before.** An account with no PIN and no child holds no child's data, and no child can be practising on it. Before this change, such a parent couldn't delete their account or download their data. That blocked basic rights and the easy withdrawal the notice promises.
- **Effect on the notice (N1).** The published `privacy.html` "Parent accounts" row says, in summary, that only the parent can do these things on a shared device: change the password, delete the account, download data, buy a plan. It adds that "our server refuses those from a session that isn't unlocked with the parent PIN".
  - Read literally, that is now too broad for a parent who hasn't set a PIN yet, and so has no children. Such a parent can delete, export, change the password and cancel without a PIN.
  - It isn't misleading about anyone's child, because no child exists on that account. But it is a factual statement in the notice that the code no longer matches.
  - The consent notice 2026-12-a section 3 ("While they practise, … need your parent PIN, and our server refuses them without it") **remains accurate**. It only describes the state once a child exists, and a child requires the PIN.
  - **Minimal wording for `privacy.html`:** after "…delete the account on a shared device:", replace "our server refuses those from a session that isn't unlocked with the parent PIN" with: "once the parent PIN is set (with the first child), our server refuses those from a session that isn't unlocked with it."
  - Bump `PRIVACY_UPDATED` and `PRIVACY_PIN` if the text changes.
  - The password part of this sentence is fully true only once G1 is done.
- **Severity:** note. Fix in this release if cheap; otherwise in the next notice update.

### 60917bc: Indian under-13s practise without an account

- **Rule in code:** in India with the switch on, the birth-year difference decides the route.
  - 12 or less: "Keep practising on this device without an account." No mention of the 18+ rule, no parent route, and nothing sent to us. This is the device-guest path.
  - 13 to 17: "In India, students aged 13 to 17 practise on ExamStdy through a parent or guardian's account."
- **Compliance view: good.** This enforces the owner's 13-to-17 scope before a parent is even involved. The parent's 13-to-17 tick remains the second check.
- **Edge cases:**
  - A child born in a year that gives a difference of 13 may still be 12 for part of the year. The parent's attestation covers that.
  - A difference of 18 counts as under 18, the conservative choice, consistent with `is_minor_year()`.
- **Effect on the notice (N2).** The `privacy.html` "Under 18" section has two bullets: "In India, aged 13 to 17: a parent … adds you" and "Elsewhere, or until a parent adds you: you can use ExamStdy without an account". An Indian under-13 is covered only by implication.
  - Optional wording for the second bullet: "Elsewhere, under 13 in India, or until a parent adds you: …".
  - **Severity:** note. Nothing in the notice is false.

### 6dc6c04: switch-on

The content is identical to 217853c: `config.js` production on, and the migration only flips `app_settings.minor_accounts`. My first-review findings on it stand. Rollback is still `update public.app_settings set minor_accounts = false`.

## Notice and consent text: still accurate?

| Text | Result |
|---|---|
| Consent notice 2026-12-a, all sections | Accurate. Section 3 assumes a child exists, so the PIN exists |
| `privacy.html` "Parent accounts" row: the server refuses own-account actions without the PIN | Too broad for parents with no PIN or child yet (N1). The password part depends on G1 |
| `privacy.html` "Under 18" | Accurate. Indian under-13s are covered only by implication (N2) |
| `privacy.html` "Security": "changing a password needs a recent sign-in" | Accurate ("Secure password change" ON). Stricter once G1 is on |
| Site under-18 lines (G2) | Accurate |

## External requests

No change. The delta adds no new domains.

## Open items carried (owner set S1 aside)

These are unchanged from the first review:
- a role-based Grievance Officer (SPDI r.5(9));
- the 3-year consent-record period;
- exposure from tick-box consent before 13 May 2027, and confirming G.S.R. 843(E);
- whether s.9(3) covers adaptive practice and parent reports.

Also carried from earlier reviews (fix soon): R2 (sibling names and the parent's refresh token in child mode) and R4 (the purge doesn't cancel subscriptions; plans aren't on sale yet).
