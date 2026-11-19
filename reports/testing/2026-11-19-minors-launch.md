# Parent accounts launch release (minors-launch 71ff29e): FAIL, one go-live blocker (2026-11-19)

Tester: satprep-tester.

**What I tested:** origin/minors-launch, rebased by the developer.
- Head 71ff29e, on phase-4c 13c62ab.
- Commits:
  - 1edf3bc: privacy notice, consent notice 2026-12-a, 3-year consent-record retention.
  - 0f1e73f: recovery-password.
  - d49783d: test updates.
  - 0a4eef5: the G2 under-18 line.
  - 71ff29e: the switch-on: production `FEATURES.minorAccounts: true` plus
    `20261130000001_switch_on_minor_accounts.sql`.

I started on 217853c. The verdict is based on 71ff29e; everything listed below
was rerun there.

**Rules followed:**
- My own worktree `../SATPrep-test-launch` (detached). The report is on branch
  `test-minors-picker-report` (worktree `../SATPrep-test-mpk`).
- Main tree on phase-4c. Local only: the mock backend in Chrome, the Edge
  Functions in Node, PGlite.
- No Supabase CLI, no hosted project, no push, no merge, no deploy.

**Verdict: FAIL.**
- With the switch on, the owner's workflow works end to end at 1280 and
  360 px, and everything else on the checklist passes.
- **The blocker (B1):** a parent who has signed up but not yet added a child (so
  has no parent PIN) cannot delete their account or download their data. The
  server refuses both with "Enter your parent PIN first", and nothing on the
  page lets them set a PIN without adding a child. Deletion is a legal right,
  and while the switch was off nobody could reach this state. The switch-on
  makes it reachable for every new parent, so it should be fixed before go-live.
- **Also for the owner/compliance before go-live (B2):** an under-13 in India
  is sent to "ask a parent", but the parent can only add children aged 13 to 17.

## Tested

### (1) The owner's workflow with the production config on (Chrome, config.js as committed)

On 127.0.0.1 the page uses the PRODUCTION profile with the mock backend, and the
probe checks that `FEATURES.minorAccounts` is `true`.

`tests/minors-launch-flow-probe.js` gives **30/0 at 1280 and 30/0 at 360**:
- parent sign-up, India, 18+;
- add a child with the 13-17 tick (plus the parent PIN);
- the picker, with "Forgot PIN?" on the parent tile and never on a child's;
- the child's PIN, then leaving child mode with the parent PIN;
- Forgot PIN route (a), the account password;
- Forgot PIN route (b), the emailed link:
  - a newer link cancels the older one;
  - a link stops working after 30 minutes;
  - opened while signed out, it sets the PIN and unlocks nothing;
  - the old PIN fails afterwards;
  - the "PIN changed" email arrives;
- the Google-only branch;
- no horizontal scroll at either width;
- no console errors.

Also on 71ff29e:

| Run | Result |
|---|---|
| minors-picker-probe (picker at 1280/430/360; child mode; console escalations refused; checkout refuses) | 23/0 |
| minors-picker-flagoff-probe (forces config OFF: the way back still works) | 10/0 |
| minors-launch-under18-probe, minors-launch-privacy-probe, minors-launch-adtags-probe, minors-launch-g2-probe | 8/0, 10/0, 6/0, 9/1 (B2) |
| minors-launch-nopin-probe | 1/2 (B1) |
| SQL and edge on 71ff29e: minors-launch-edge, r2-sql, r4-sql, r3-edge, escalation-sql, family-pin-reset-edge, exam-builder | 14/1 (B1), 49/0, 10/0, 18/0, 12/0, 28/0, 149/0 |
| minors-picker-r2-probe (time-zone warning, 13-17 tick, picker Sign out PIN, double submits, second tab, offline) | 22/0 |
| family-pin-reset (developer) | 48/0 |
| p4c-final-parent (Chrome, Firefox, WebKit, including the picker flow and a practice set in child mode) | 359/1: the miss was "[chrome card] Desmos calculator loads" (an external desmos.com load); a rerun of chrome card gave 80/0 |
| onboarding (includes the child's progress syncing to her profile and resuming on a new device) | 212/0 |

Screenshots (gitignored) are in
`/Users/anuppatil/Projects/SATPrep-test-launch/tests/screenshots/`, e.g.
mpk-launch-1280-pin-reset-1280.png, mpk-launch-360-pin-reset-link-360.png,
mpk-picker-1280.png, mpk-picker-360.png.

### (2) Adult flows unchanged

| Run | Result |
|---|---|
| acquisition | 96/0 |
| adults-first (includes the production host examstdy.test) | 167/0 |
| m0-signup-flow | 76/1 (stale, see below) |
| csp | 49/0 |
| exam-routing | 158/0 |
| payments | 83/0 |
| browser (SAT app, on 5500) | 107/1: "flows crashed: Execution context was destroyed"; reran flows twice, 25/0 and 25/0 |
| phase4c-unit | 276/0 |

- The sign-in pitch is still the neutral one ("Daily exam practice,
  explained.", UPSC/MPSC/JEE Main/NEET-UG, the one-line non-affiliation notice;
  see the screenshot above). The phase4c-unit pitch check passes.
- Guest practice: the onboarding guest scenario and the G2 probe's guest card.
- **m0-signup-flow's one failure is a stale expectation, not a leak.** Its
  under-18 check was written for the switch-off path. With the switch on, an
  Indian under-18 lands on "ask a parent", and the ad address stays in the bar.
  `tests/minors-launch-adtags-probe.js` (6/0) follows that path:
  - no tags in localStorage or sessionStorage;
  - the parent's confirmation link and email carry no tags;
  - the parent's profile has no acquisition tags;
  - no request (track, auth, rest) sends them.
  - The test needs updating for the switch-on.

### (3) Under-18s can't register themselves anywhere

`tests/minors-launch-under18-probe.js`, config as committed: 8/0.
- India goes to "ask a parent"; the US goes to practice without an account.
- The mock refuses:
  - an under-18 email sign-up, including someone turning 18 this year, with adults-only;
  - an under-18 finishing a Google sign-up, with adults-only;
  - a parent aged 17, and a parent outside India.
- On the server, family-picker-sql (99/0) refuses an under-18 sign-up in either
  switch position.
- The G2 probe: aged 11, 12, 14 and 17 in India get "ask a parent"; 11 in
  GB and 15 in the US practise without an account. See B2 for the under-13s.

### (4) privacy.html and the version strings

`tests/minors-launch-privacy-probe.js`: 10/0.
- It renders at 1280 and 360: the date and brand fill in, with no horizontal
  scroll, console errors or failed requests.
- It covers 13 to 17, the parent PIN, Forgot PIN, India and 3-year consent
  records.
- Every same-site link answers 200, every #anchor has a target, and the mailto
  links are well formed.
- The external Meta Page Insights link wasn't fetched.

Versions, across the app's html, js and ts files:
- `consent.js?v=12` on all 4 pages that load it (index, admin, checkout, confirm).
- `brand.js?v=14` on all 6 pages that load it (also privacy and trademarks).
- `CONSENT_NOTICE_VERSION = "2026-12-a"` in both consent.js and templates.js.
  The add-child form shows "notice 2026-12-a".
- `templates.js?v=10` in both account.js and backend.js.
- "2026-11-e" survives only in history comments.
- Stale references to the deleted docs/parked/privacy-minor-accounts.html
  remain in ops/backlog.md and a templates.js comment (cosmetic).

### (5) The switch-skipping in the suites hides nothing

Every suite that skips `*_switch_on_*` migrations, run as committed and again
from a copy with the filter removed:

| Suite | Switch migration skipped | Switch migration included |
|---|---|---|
| family-picker-sql | 99/0 | 99/0 |
| family-sql | 111/0 | 112/0 (+1: "migration runs: 20261130000001…") |
| phase4c-sql | 191/0 | 191/1 |
| p4c-sql-attack | 89/0 | 89/0 |
| content-agents-sql | 54/0 | 54/0 |
| content-reports-sql | 48/0 | 48/0 |
| site-stats | 140/0 | 140/0 |
| p4c-edge | 96/0 | 96/0 |
| payments-edge | 99/0 | 99/0 |
| family-pin-reset-edge | 28/0 | 28/0 |
| minors-picker-escalation-sql | 12/0 | 12/0 |
| minors-picker-r3-edge | 18/0 | 18/0 |
| exam-builder (on 217853c) | 149/0 | 149/0 |
| acquisition (on 217853c) | 96/0 | 96/0 |

- phase4c-sql's one failure with the switch included is only its exact list of
  24 migration files.
- These suites already turn the setting on after the migrations, so the ON state
  is what they test either way.
- The switch migration only runs an `update` of the setting (family-picker-sql
  checks that).
- r5-edge-links-test crashes in both modes, and also on phase-4c 13c62ab: it
  makes an under-18 US account, which the family picker refuses. It is a stale
  test from before this release and doesn't hide anything here, but the
  student-consent links suite no longer runs.

### (6) recovery-password

`tests/minors-launch-edge.js` runs the real account function with real-shaped
JWTs (`tests/edge-jwt/`: a stand-in that resolves a JWT's `sub`; checking the
signature is the hosted Auth server's job).

Refused (403 use-reset-link):
- no amr;
- amr password, just now;
- amr otp (magic link), just now;
- amr recovery 61 minutes ago;
- recovery with no timestamp;
- amr as strings (`["recovery"]`);
- a string timestamp.

Accepted:
- amr recovery 10 minutes ago, also alongside an older password entry; the
  password changes.
- It works the same for an adult student.
- A short password is refused (400).

Notes:
- A recovery entry timestamped in the future is accepted. Only a forged token
  could carry one, since the hosted Auth server signs amr.
- The page uses this fallback only on a reset-link page, and only when Auth's
  error mentions the current password.

### (7) Consent-record retention

- `run_retention()` deletes a record only when deleted_at or withdrawn_at is
  over 3 years old, with the deletion date taking priority:
  - deleted 3 years 1 day ago: deleted;
  - withdrawn 3 years 1 day ago: deleted;
  - deleted 1 day short of 3 years: kept;
  - withdrawn 4 years ago but deleted 1 year ago: kept;
  - a live record given 10 years ago: kept.
- The developer's check passes too.
- `run_retention` is still scheduled daily ('satprep-retention', 20261012000003).

## Bugs

### B1 (high, go-live blocker): a parent without a parent PIN can't delete their account or download their data

Who is affected: any parent who has signed up but not added a child. The parent
PIN is set only with the first child.

Steps (Chrome, config as committed): `node tests/minors-launch-nopin-probe.js`.
1. Sign up as a parent in India and confirm the email.
2. On the parent page, use "Download my data", then "Delete my account" (tick, then "Delete everything").

Expected: the data downloads, and the account is deleted.

Actual:
- `exportMyData` answers `parent-locked: Enter your parent PIN first`.
- Delete leaves the parent signed in. The page says "Your parent PIN is needed
  again. Opening 'Who's practising?'…" and reloads to the same parent page,
  because with no PIN there is no picker.
- Screenshot: mpk-launch-nopin-delete-1280.png.

Server, through the real account function (minors-launch-edge.js):
- `delete-account` gives `403 parent-locked` and the account stays.
- `change-password` gives `403 parent-locked` as well.

Cause: `parentLocked()` (util.ts) and the page's family-lock checks need a
session unlocked with the parent PIN. A parent with no `family_pins` row can't
unlock at all, except by adding a child.

Fix: treat a parent with no parent PIN (and no children) as unlocked for their
own account actions, both in `parentLocked()` and `parent_unlocked*()` and in
the page and mock checks. Or let the parent page set a parent PIN on its own.

On me: this has been there since the family lock (round 2), and my r2-r4 probes
always added a child first, so I didn't catch it earlier.

### B2 (medium; owner/compliance): under-13s in India are sent to "ask a parent", but parents may only add 13-17

Steps: on the age step, birth year this year minus 12 (aged 11 or 12), country
India. The probe is `tests/minors-launch-g2-probe.js`.

Expected:
- the same treatment as the product rule ("In India, students aged 13 to 17"),
  i.e. practise on this device without an account;
- or at least a panel that says 13 to 17.

Actual: the "Ask a parent or guardian" panel ("Students under 18 practise on
ExamStdy through a parent or guardian's account…"). The parent then has to tick
"My child is between 13 and 17 years old" to add them, so they either attest
something false or get stuck.

Note: born-this-year-minus-13 can be 12 or 13, so the cut-off needs a decision.

### B3 (low): tests out of date for the switch-on
- m0-signup-flow's under-18 check, explained in (2).
- r5-edge-links-test crashes; this predates the release, see (5).
- The onboarding demo scenario failed once with "detached Frame" while other
  suites ran alongside it, then passed 10/0 twice alone.
- adults-first crashed once with a navigation timeout while I was running
  another suite in parallel. Its result on its own: 167/0 on 71ff29e.

## The G2 line (0a4eef5)

"Under 18? In India, students aged 13 to 17 can be added by a parent or
guardian; elsewhere, keep practising on this device without an account."
- It shows on the exam picker and on the guest card (NEET) at 1280 and 360.
- `core/runner.js` uses the same string for the guest prompt while minor
  accounts are on (G2 probe 9/1; the 1 is B2).
- For India versus elsewhere and under-13, the line itself is the same text for
  everyone. The routing behind it is right for India 13-17 (ask a parent) and
  for elsewhere (no account). For an Indian under-13 it disagrees with the line:
  see B2.

## Not tested
- Hosted Supabase:
  - GoTrue's real amr on a reset-link session;
  - "Require current password when updating";
  - real session_id;
  - Resend;
  - pg_cron;
  - the live switch migration.
- The external Meta link in privacy.html.
