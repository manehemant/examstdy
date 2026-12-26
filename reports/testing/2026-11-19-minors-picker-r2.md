# Parent accounts, fix round (minors-picker 3787456; family_lock): PASS, with residual risks for the owner (2026-11-19)

Tester: satprep-tester. Round 1: reports/testing/2026-11-19-minors-picker.md
(FAIL, B1-B4). This round: origin/minors-picker at 3787456 (1cb8658, 277ac6e,
30b3cd3, 3787456; migration 20261126000001_family_lock.sql), in my worktree
`../SATPrep-test-mpk`, branch `test-minors-picker-report`. Main tree left on
phase-4c. Local only (mock backend in Chrome, PGlite). No Supabase CLI, no
hosted project, no push, no merge, no deploy.

**Verdict: PASS.** All four round-1 bugs are fixed and the server now refuses
every parent action from child mode. The checks that matter are new probes
that set a real `session_id` claim for each device (the developer's suites only
use the `uid:` fallback key). Production stays off: `FEATURES.minorAccounts:
false`, and `app_settings.minor_accounts` isn't touched. What is left (R1-R5
below) is design risk that only the owner can accept or fix (plus one small
test note). None of it blocks keeping this branch with the switch off.

## Developer edits to my scripts

- `tests/minors-picker-escalation-sql.js`: the setup now calls the new
  `add_family_child` signature with the parent's session (unlocked by
  `set_parent_pin`) and `'13-17'`. It then puts Asha in child mode with
  `check_child_pin`, the same way the page does. Before that edit the round-1
  script never entered child mode, so this edit makes the test stricter. No SAFE
  expectation changed.
- `tests/minors-picker-probe.js`: it ticks the new 13-17 box. After the storage
  bypass, it leaves child mode the real way (Settings, then the parent PIN), so
  the probe can carry on. No SAFE expectation changed.
- Two weaknesses I found in my own round-1 script: the sibling progress read
  passed only because the sibling had no rows, and the "lockout cleared"
  check never really locked the profile. The new `tests/minors-picker-r2-sql.js`
  seeds the sibling's progress and checks the lock state for real.

## Tested

Static checks: `node --check` passes on every changed .js file.

| Suite / probe | Result |
|---|---|
| minors-picker-escalation-sql (developer-edited) | 12/0 (round 1: 5 FAIL) |
| minors-picker-probe (developer-edited), Chrome 1280/360/430 | 23/0 (round 1: 9 FAIL) |
| minors-picker-flagoff-probe | 10/0 |
| **minors-picker-r2-sql (new)** | 49/0 (2 of them confirm R5 below) |
| **minors-picker-r2-probe (new)**, Chrome | 22/0 |
| family-picker-sql | 76/0 |
| family-sql | 108/0 |
| phase4c-sql | 188/0 |
| p4c-sql-attack | 89/0 |
| content-agents-sql | 54/0 |
| content-reports-sql | 48/0 |
| site-stats | 140/0 |
| phase4c-unit | 275/0 |
| acquisition | 96/0 |
| adults-first | 167/0 |
| onboarding | 212/0 (no timeouts) |
| csp | 49/0 |
| exam-routing | 158/0 |
| payments, payments-edge | 83/0, 99/0 |
| exam-builder | 147/0 |
| p4c-edge | 96/0 |
| admin-dashboard | 64/0 |
| p4c-final-parent (Chrome, Firefox, WebKit) | 360/0 |

Checks the coordinator asked for (server side in PGlite with a real session_id
claim; page side in Chrome on the mock):

- **Parent actions from child mode are refused by the server:**
  - `update_child` (on the sibling), `reset_child_pin` (on the sibling and on
    herself), `child_save_progress` and `child_submit_report` for the sibling:
    all refused.
  - Reading the sibling's progress returns 0 rows; the sibling had a seeded row.
    Her own row is still readable.
  - Switching to the sibling, even with his right PIN, gives `parent-locked`,
    and no failure is counted against him.
  - `require_parent_unlocked`, `family_session_set` and the `family_sessions`
    table can't be reached from the page. `lock_family_session` doesn't end
    child mode.
  - Console calls in Chrome all answer `parent-locked`: deleteMyAccount,
    updateChild, resetChildPin, childProgress, exportMyData, createOrder,
    updatePassword. childSaveProgress for the sibling answers `child-locked`.
  - Edge Functions: delete-account, add-child, remove-child, create-order and
    cancel each call `parentLocked()`, which fails closed on any error.
    payments-edge runs the real functions in Node (TypeScript stripped, stub
    Deno, PGlite) and gets 403 `parent-locked` for all five from a child-mode
    session. That harness passes the user id as the bearer, so the `uid:`
    fallback key is what it exercises; reading `session_id` from a real JWT
    (`sessionKeyOf`) is checked from the code only.
- **checkout.html:** in child mode it shows "Plans are chosen by a parent".
  From a locked parent session (the picker state) it shows "Enter your parent
  PIN first". Screenshot: mpk-r2-checkout-locked-1280.png.
- **Two-line storage bypass:** after reload the page stays in child mode. A
  second tab with the family keys cleared from localStorage and sessionStorage
  stays in child mode too, because the page asks the server
  (`family_session_state`).
- **Picker Sign out:** it asks for the parent PIN. The child's PIN doesn't
  work, and Cancel keeps the parent signed in.
- **30-minute unlock:**
  - SQL: 29:59 remain after a parent action, so each action renews it. Once it
    has run out, update_child is refused, the state reads locked, and children's
    progress can't be read.
  - Page: with the clock 31 minutes ahead, updateChild answers
    `parent-locked`. A rename shows "Your parent PIN is needed again. Opening
    'Who's practising?'…" and the page reloads.
  - (My clock shift doesn't survive the reload, so in the mock the parent page
    opens again. I judged the check on the refusal plus the reload.)
- **Child PIN is never the parent PIN:**
  - add_family_child refuses it (`pin-parent`) and reset_child_pin refuses it.
  - set_parent_pin refuses a PIN equal to any child's (`pin-child`).
  - In the UI, both the second child and Reset PIN are refused (round-1 B3
    fixed).
- **Child reports:**
  - `child_submit_report` stores the report under the child's user, and the
    comment is always empty.
  - A direct insert with free text is refused, whether it claims to be from the
    child or from the parent.
  - `agent_priority_signals().open_reports` leaves the child's report out.
  - In the page, child mode hides the comment box and the privacy line in the
    report dialog (core/report.js; read from the code).
- **13-17 tick:** add_family_child refuses a missing age band and any band other
  than '13-17' (`age`). The tick is required on the page.
  `age_band '13-17'` and `age_source 'parent-attested'` are stored on both the
  child profile and the consent record.
- **Identity-check cut-off:**
  - Before parent_verify_by the child syncs; after it the child is held
    (can_sync false, account_held true). Recording identity_checked_at lifts
    the hold, and a parent can't set it themselves.
  - families_to_notify lists the parent.
  - purge_unverified_families deletes nothing in each of these cases: before
    parent_delete_after; after it but never notified; notified today; notified
    13 days 23 hours ago.
  - At 14 days and 1 minute after the notice it deletes both children and keeps
    the parent.
  - The cut-off functions can't be called by a signed-in user.
- **India time-zone warning:** with the Europe/London time zone, parent sign-up
  shows "This device's time zone isn't India's…" once and doesn't submit. The
  second press goes on. Screenshot: mpk-r2-tz-warning-1280.png.
- **Switch off, unchanged:** flag-off probe 10/0 (no family wording;
  under-18s in IN and US go to guest practice; parent sign-up and the PIN
  check answer feature-off; under-18 sign-up answers adults-only).
  `check_parent_pin` answers feature-off in SQL.
- **Double-submitted PINs:** a real double click on Continue with a wrong
  child PIN counts once, and Enter pressed twice counts once. A double click
  with the right PIN opens child mode once, with no console errors.
- **Second tab:** a tab opened during child mode is in child mode too. When the
  parent ends child mode in tab 2 with the parent PIN, tab 1 (the child's) shows
  a notice, and its console `updateChild` answers `parent-locked` (leaving locks
  the session again).
- **Offline with an edited active-profile:** in child mode as Asha, I set
  `satprep:active-profile` to Ravi, went offline and reloaded. The page showed
  "You're offline… Connect to the internet to see your children's progress"
  and did not open Ravi's practice (mpk-r2-offline-sibling-1280.png). The
  wording is written for the parent although a child is at the keyboard (cosmetic).
- Layout: the picker at 1280, 430 and 360 has no horizontal scroll and nothing
  clipped. The probe screenshots are in
  `/Users/anuppatil/Projects/SATPrep-test-mpk/tests/screenshots/` (mpk-*.png,
  gitignored).

## Bugs

No new functional bugs. Residual risks for the owner to decide on (R1, R2, R5) and
low items (R3, R4, R6):

### R1 (medium; owner decision): password change from child mode within 24 hours of the parent's sign-in
On hosted Supabase the page loads supabase-js as `window.supabase`
(backend.js loads the UMD build), and the parent's session is in localStorage.
So a child in child mode can run
`supabase.createClient(SATPREP_CONFIG.SUPABASE_URL, SATPREP_CONFIG.SUPABASE_ANON_KEY).auth.updateUser({ password })`
and skip the page's refusal. The README asks for Auth "Secure password change"
ON. That setting only asks to re-authenticate when the last sign-in was more
than 24 hours ago, so a child at the family computer within 24 hours of the
parent signing in can still change the parent's password.

- Effect: the parent is locked out until they reset by email. The child can
  then sign in on their own device and practise there, which breaks "only on
  the parent's device".
- Not an effect: parent actions. A new sign-in is a new, locked session, so they
  still need the parent PIN.
- Email change still needs both addresses confirmed ("Secure email change").
- Not run on hosted. In the mock run `window.supabase` isn't loaded, and the
  mock's updatePassword answers `parent-locked`.
- Options: accept it; ask for the current password before a password change (an
  Auth hook or a server-side function); or don't expose a client the child can
  reuse.

### R2 (low-medium): the lock follows the session, and a copied token is the same session
The unlock and child mode live on the session's `session_id`. Any copy of the
tokens carries the same `session_id`: devtools, localStorage, or the
refresh token taken to the child's own phone.

- In SQL: a second "device" using device 1's session_id is unlocked the moment
  the parent unlocks device 1. update_child from the copy answered OK.
- So a child who copies the tokens has parent rights on their own phone for each
  30-minute window the parent unlocks on the family device. The window renews
  while the parent keeps acting.
- On the same device (another tab) this is inherent and short.
- Refresh-token rotation and reuse detection on hosted may cut a copy off (or
  sign the parent out). Not verified on hosted.
- Option: tie the unlock to a per-page secret, e.g. a random nonce returned by
  check_parent_pin, kept in memory or sessionStorage and sent with parent
  actions. A copied token alone would then not be enough.

### R3 (low, test note): the PIN form's busy state with scripted double submits
Calling `requestSubmit()` twice in one tick runs both checks, so 2 failures are
counted. The two `busy()` calls also restore each other's button state, which
leaves Continue disabled until reload. Mouse and keyboard can't do this (shown
above), so it is only a note. The probe no longer does it.

### R4 (low, info): what child mode can still read or do with the parent's session
- Through REST under RLS: the parent's profile row (birth year, country), the
  children's names, lock state and report settings, and the parent's payment
  rows. The parent's email is in the session.
- Outside the lock: the account function's `set-contacts`, which makes
  ExamStdy email an invite to any address the child types, and
  `setReportEnabled`.
- Neither touches a child's data or money, but set-contacts could be put behind
  the lock with one line.

### R5 (medium, known: backlog): no way to recover a forgotten parent PIN, and a child can lock it on purpose
- The parent PIN is now the only thing that ends child mode, signs out from the
  picker, or allows any parent action. There is no "forgot your parent PIN"
  (backlog item).
- A child can also type 5 wrong parent PINs on purpose (in the Leave dialog or
  on the parent tile). That locks the parent PIN for 15 minutes, doubling up to
  a day, and while locked even the right PIN is refused (SQL: check_parent_pin
  locked state).
- Result: the device stays in child mode, and the parent can't add or remove
  children or change plans, until the lock runs out.
- Signing in again on another device gives a fresh, locked session, but the
  parent tile still needs the same (locked) PIN.
- Recovery should come before switch-on: an emailed reset link, or password
  re-entry that resets the parent PIN and its lock.

### R6 (cosmetic, from before this round)
The parent sign-up's notice summary reads "(notice2026-11-e)" with no space
(mpk-r2-tz-warning-1280.png). The source has a space before the
`<span data-notice-version>`, but it collapses in the `<summary>`. The same
markup was there at c94fcca.

## Not tested
- Hosted Supabase, GoTrue and Edge Functions (no CLI by instruction, no Deno
  here). Not checked there:
  - the `parentLocked()` path end to end;
  - whether hosted tokens always carry `session_id`;
  - "Secure password change" and the 24-hour rule;
  - refresh-token rotation for a copied token;
  - the pg_cron purge job.
- A real Razorpay cancel from child mode (code read: refused while locked).
- Real two-device resume (mock and SQL only).
- Child mode starting while offline (unsupported by design; ACTIVE_KEY is used
  only for that).
