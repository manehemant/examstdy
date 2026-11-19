# Parent accounts, round 4 (minors-picker b838d2e; atomic limits): PASS; ready to merge into phase-4c with the switches off (2026-11-19)

Tester: satprep-tester. Earlier rounds: -minors-picker.md (FAIL),
-r2.md (PASS with residual risks), -r3.md (FAIL, B1: the "Forgot PIN?" limits
could be bypassed by sending requests in parallel). This round:
origin/minors-picker at b838d2e (migration
20261128000001_family_limits_atomic.sql), in my worktree `../SATPrep-test-mpk`.
I rebased branch `test-minors-picker-report` onto b838d2e.

I also built a trial merge into phase-4c as a detached commit (f8f0c12, no
branch), in a separate worktree `../SATPrep-test-merge`. The main tree stayed on
phase-4c. Local only (PGlite, the Edge Functions in Node, the mock backend in
Chrome). No Supabase CLI, no hosted project, no push, no real merge, no deploy.

**Verdict: PASS.** r3 B1 is fixed. My r3 edge probe is byte-identical to my
round-3 commit (`git diff` gives 0 lines) and now passes 18/0:
- `20 parallel wrong-password requests: 5 checked the password (401), 15 refused (429)`
- `10 parallel pin-reset-email requests: statuses [200,200,200,429 x7]; emails sent: 3`

## Tested

`node --check` passes on every changed .js file.

| Suite / probe | Result |
|---|---|
| minors-picker-r3-edge (mine, unedited) | 18/0 (round 3: 16/2) |
| **minors-picker-r4-sql (new)** | 10/0 |
| minors-picker-r2-sql, escalation-sql | 49/0, 12/0 |
| minors-picker-probe, flagoff-probe, r2-probe, r3-probe (Chrome) | 23/0, 10/0, 22/0, 29/0 |
| family-pin-reset-edge, family-pin-reset (Chrome) | 27/0, 48/0 |
| family-picker-sql, family-sql, phase4c-sql, p4c-sql-attack | 96/0, 110/0, 190/0, 89/0 |
| payments-edge, p4c-edge, exam-builder, content-agents-sql, content-reports-sql, site-stats, phase4c-unit | 99/0, 96/0, 147/0, 54/0, 48/0, 140/0, 275/0 |
| onboarding, adults-first, acquisition, csp, exam-routing, payments | 212/0, 167/0, 96/0, 49/0, 158/0, 83/0 |

**Pending claims can't lock a parent out for good** (minors-picker-r4-sql):
- 5 password claims are allowed, then refusals. Claims left pending (a function
  that died part-way) stop counting after an hour.
- 50 refused tries during the hour don't extend the lock, because
  'rate-limited' rows aren't counted.
- The password and email routes have separate limits.
- `parent_pin_reset_finish` changes only a pending row, so it can't turn a
  counted attempt back into an uncounted one.
- Claim, finish and the log can't be reached by a signed-in user. The 'link'
  route can't be claimed, a student can't claim, and nothing can be claimed with
  the switch off.
- Remaining by design: a child who keeps using up both routes every hour can
  keep the parent off "Forgot PIN?" while they keep at it. The parent's account
  password and sign-in still work. Low.

**Other limits that read a count and then log** (I read every count-based limit
in the migrations and Edge Functions):
- Locked, so safe:
  - `request_exam_build` (new per-caller lock): 5 a day, then limited (r4-sql).
  - `parent_access_request` (advisory lock).
  - `content_report_limit` (advisory lock).
  - PIN checks (`for update` on the PIN row).
  - `add_family_child`'s limit of 6 children (`for update` on the parent's profile).
  - The visit counts (row lock).
  - add-child request ids (primary key).
- Unlocked, but all from before this branch and none touch families:
  - the `account` function's `request-consent`, 5 a day: count, then insert. It
    is the old under-18 student-consent path, which nobody can reach any more
    because under-18s can't have accounts.
  - the `parent_contacts` limit of 3 per student and the per-account
    progress-key limits of 64/200 (triggers that count, then insert);
  - the global caps of 2,000 names in `request_exam` and `request_exam_build`.
  - At worst, parallel calls go a few over a soft cap. Info only; not a merge
    blocker.

**Switch off:** the flag-off probe gives 10/0. All the reset actions answer
feature-off, and the claim returns null with the switch off. `config.js` has
`minorAccounts: false` on both the branch and the trial merge.

**Trial merge into phase-4c:**
- `git merge-tree phase-4c b838d2e` reports no conflicts. phase-4c has 15
  commits since the branch point; none of them touch app code or migrations.
- On the trial merge, the SQL and unit suites pass: family-picker-sql 96/0,
  phase4c-sql 190/0, p4c-sql-attack 89/0, family-pin-reset-edge 27/0,
  phase4c-unit 275/0, site-stats 140/0, content-agents-sql 54/0.
- On the trial merge in Chrome:
  - my flag-off probe 10/0 and picker probe 23/0;
  - adults-first 167/0, acquisition 96/0, csp 49/0, onboarding 212/0.
  - (I copied my two probe files in as temporary, untracked files.)

## Bugs
None new.

Still open from earlier rounds. These are for the owner before switching minor
accounts on, not for merging:
- **R1:** Supabase Auth's own `updateUser` can still be called with the session
  token. Fix: turn on the hosted "Secure password change" setting and do the
  live test (backlog).
- **R2:** the lock belongs to the session, so a copied token counts as the same
  session.
- **R4:** child mode can still read the parent's profile row, the children's
  names and the parent's payment rows.
- **Mailbox:** the emailed link is only as safe as the parent's mailbox.
- **Switch-on blockers from compliance:** S1-S6.

## Ready to merge?
Yes. With `FEATURES.minorAccounts: false` and `app_settings.minor_accounts` off,
the branch is ready to merge into phase-4c from the testing side:
- it merges cleanly;
- every suite and probe I ran passes on the branch and on the trial merge;
- with the switch off, nothing family-related shows, and every new server path
  answers feature-off.

Two conditions:
1. Deploy the migrations in order: 20261124…, 25…, 26…, 27…, 28…. They have
   to follow 20261123000001_acquisition.sql.
2. Switching minor accounts on stays blocked until the open items above (and
   compliance S1-S6) are dealt with.

## Not tested
- Hosted Supabase:
  - real Postgres concurrency under the advisory lock (PGlite runs one
    connection; the edge probe interleaves at the JS level, which is where r3
    B1 showed);
  - GoTrue rate limits;
  - real JWT session ids;
  - Resend delivery;
  - pg_cron.
