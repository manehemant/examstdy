# Parent accounts, round 3 (minors-picker a9e7fc2; "Forgot PIN?"): FAIL, one medium bug (2026-11-19)

Tester: satprep-tester. Earlier rounds: 2026-11-19-minors-picker.md (FAIL) and
-r2.md (PASS with residual risks). This round: origin/minors-picker at a9e7fc2
(migration 20261127000001_parent_pin_reset.sql). My worktree is
`../SATPrep-test-mpk`, and branch `test-minors-picker-report` was rebased onto
a9e7fc2. The main tree stayed on phase-4c. Local only (mock backend in Chrome;
the Edge Functions run in Node against PGlite). No Supabase CLI, no hosted
project, no push, no merge, no deploy.

**Verdict: FAIL**, on one medium bug in the new code: the hourly limits on
"Forgot PIN?" don't hold when requests run in parallel (B1). Without the limit,
a child in child mode can guess the parent's account password in bulk.
Everything else on the checklist passes. Production stays off
(`FEATURES.minorAccounts: false`; `app_settings.minor_accounts` isn't touched).

## Tested

`node --check` passes on every changed .js file. The developer didn't touch my
scripts this round.

| Suite / probe | Result |
|---|---|
| family-pin-reset-edge (developer) | 27/0 |
| family-pin-reset (developer, Chrome 1280/360) | 48/0 |
| **minors-picker-r3-edge (new: real functions in Node + PGlite)** | 16/2 (B1) |
| **minors-picker-r3-probe (new, Chrome)** | 29/0 |
| minors-picker-probe / flagoff-probe / r2-probe (rerun) | 23/0, 10/0, 22/0 |
| minors-picker-r2-sql / escalation-sql (rerun) | 49/0, 12/0 |
| family-picker-sql, family-sql, phase4c-sql, p4c-sql-attack | 90/0, 109/0, 189/0, 89/0 |
| payments-edge, p4c-edge, content-agents-sql, content-reports-sql, site-stats, phase4c-unit | 99/0, 96/0, 54/0, 48/0, 140/0, 275/0 |
| onboarding, adults-first, acquisition, csp, exam-routing, payments | 212/0, 167/0, 96/0, 49/0, 158/0, 83/0 |

Checklist:
- **Where the link shows:** "Forgot PIN?" is on the picker's parent tile, in
  the parent-PIN dialog when leaving child mode, in the picker's Sign out
  dialog, and in Change parent PIN. With a child's tile selected, no "forgot"
  text appears anywhere on the picker.
- **Route (a), the account password:**
  - A wrong password is refused and logged. After 5 tries in an hour it is
    refused even with the right password. This holds only for requests sent one
    at a time (see B1).
  - A new PIN equal to a child's PIN is refused.
  - Success clears the lockout, unlocks the session, ends child mode on it and
    opens the parent page.
  - The old PIN fails afterwards (in both the edge harness and Chrome), and the
    parent gets a "parent PIN was changed" email.
- **Route (b), the emailed link, requested from child mode through the mock inbox:**
  - The child's practice stays on until the link is used, including across a
    reload.
  - A link works once.
  - It stops working after 30 minutes. In Chrome I checked this in a page whose
    clock ran 31 minutes ahead; the harness checks it too.
  - A newer link cancels the older one (checked in Chrome and in the harness).
  - The token leaves the address bar at once.
  - Opened while signed out, the link sets the PIN and nobody is signed in.
    Signing in again lands on the locked picker, the old PIN fails and the new
    one works.
  - A valid link opened in another parent's session sets the owner's PIN,
    unlocks nothing anywhere, and the owner's child mode stays on.
  - The "PIN changed" email is sent after each reset.
- **Google-only parent:** with the provider set to google, the reset panel
  shows only "email me a link", with no password field
  (mpk-r3-pin-reset-google-1280.png). On the server, route (a) for an account
  with no password is refused.
- **Child mode in the console:** all refused.
  - Account `change-password`, even with the right current password (403
    parent-locked).
  - `set-contacts` (403).
  - `pin-reset-password` with no password (401), and `pin-reset-redeem` with no
    token or a made-up token (400).
  - The reset functions and the tokens table can't be reached with the session's
    own role.
  - Child mode stays on through all of these.
- **Daily report:** a child's report goes to the parent only. A confirmed
  contact on the parent's account gets nothing (developer edge test; code read).
- **Layout:** the password reset panel and the "Set a new parent PIN" link panel
  (both its working and its error state) at 1280 and 360 have no horizontal
  scroll and nothing off-screen. Screenshots in
  `/Users/anuppatil/Projects/SATPrep-test-mpk/tests/screenshots/`:
  mpk-r3-pin-reset-1280.png, mpk-r3-pin-reset-360.png,
  mpk-r3-pin-reset-link-1280.png, mpk-r3-pin-reset-link-360.png,
  mpk-r3-pin-reset-link-error-1280.png, mpk-r3-pin-reset-link-error-360.png.
- **Switch off:** the flag-off probe gives 10/0, and all three reset actions
  answer 403 feature-off.

## Bugs

### B1 (medium): the "Forgot PIN?" limits can be bypassed with parallel requests
- Steps: `node tests/minors-picker-r3-edge.js`. The session is in child mode.
  The probe sends 20 `pin-reset-password` requests at once with wrong
  passwords, then 10 `pin-reset-email` requests at once.
- Expected: at most 5 password checks and 3 emails in the hour.
- Actual:
  `20 parallel wrong-password requests: 20 checked the password (401), 0 refused (429); wrong-password rows logged: 20`
  and `10 parallel pin-reset-email requests: statuses [200 x10]; emails sent: 10`.
  Sent one at a time, both limits work.
- Cause: in `family/index.ts`, `parent_pin_reset_allowed()` is read first, and
  the attempt is logged only after the password check (or the email), so every
  request already in flight passes the check. On hosted, each request is a
  separate function call, so the race is easier to hit, not harder.
- Impact: a child with the parent's session can try many account-password
  guesses an hour, capped only by GoTrue's own sign-in rate limit. That limit is
  counted per IP, and here the IP is the Edge Function's. A correct guess gives
  the parent's password, which is more than the parent PIN. Mailbox flooding
  through route (b) is a nuisance.
- Fix: claim the attempt atomically before checking. For example, one RPC that
  takes `pg_advisory_xact_lock(hashtext(parent||route))`, counts the attempts
  including pending ones, inserts a 'pending' row and returns allowed; the row
  is then updated to its outcome. Retest with tests/minors-picker-r3-edge.js.

### Notes (no action needed for this round)
- R1 from round 2 is partly handled: the page's password change now goes
  through the account function (locked, needs the current password). Supabase
  Auth's own `updateUser` is still callable with the session token; the README
  and backlog record the hosted setting and a live test.
- Route (b) is only as strong as the parent's mailbox. If the parent's webmail
  is open on the family computer, a child can finish it. That is by design;
  maybe say so in the parent notice.
- The reset panel trusts the provider stored on the device to hide route (a). A
  child changing it only changes which form shows; the server still needs the
  password or the link.

## Not tested
- Hosted Supabase:
  - GoTrue's real sign-in rate limits and how they interact with B1;
  - real JWT session ids;
  - Resend delivery;
  - the pg_cron purge job (`examstdy-parent-pin-resets`).
- A real Google sign-in for a parent: the UI branch was forced through the
  provider stored on the device.
