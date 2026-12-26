# Parent accounts launch release, recheck (minors-launch 6dc6c04): PASS; ready for go-live (2026-11-19)

Tester: satprep-tester. The first check was 2026-11-19-minors-launch.md: FAIL
on 71ff29e, with B1 (a parent without a PIN couldn't delete or export) and B2
(Indian under-13s were sent to "ask a parent").

This recheck is origin/minors-launch at 6dc6c04 (force-pushed; the switch-on is
the last commit):
- 5ec0f4e: B1, with migration `20261129000002_parent_no_pin_account.sql`.
- 60917bc: B2.
- d920dab: tests and README.
- fe24006: my probes, cherry-picked.

How I ran it:
- My worktree `../SATPrep-test-launch`, detached at 6dc6c04. The report is on
  branch `test-minors-picker-report`.
- The main tree stayed on phase-4c.
- Local only: the mock backend in Chrome, the real Edge Functions in Node,
  PGlite.
- No Supabase CLI, no hosted project, no push, no merge, no deploy.

**Verdict: PASS. From the testing side, the release is ready for go-live**,
following the README's go-live order: the migrations with the switch last, then
the page, then the functions, then "Require current password" and the live
checks. Both bugs are fixed, and nothing regressed.

## My probes as cherry-picked (fe24006)

- **Five probes match my 5b0b81d copies exactly:** minors-launch-edge, flow,
  privacy, adtags and g2.
- **minors-launch-nopin-probe:** the delete tick changed from setting
  `checked = true` to `f.elements.sure.click()`. **That is fair, and it
  corrects my probe.**
  - The page enables "Delete everything" only on the checkbox's change event.
    My version never fired that event, so its submit click landed on a disabled
    button.
  - So my first report's page-level delete evidence for B1 was weaker than I
    said: the button was never actually pressed.
  - The B1 finding still stood on three things my probe measured directly:
    - the export refusal;
    - the real account function's `403 parent-locked` to delete-account;
    - the same 403 to change-password.
- **minors-launch-under18-probe:** the India under-18 case changed from age 12
  to 15. That is fair: under the B2 decision a 12-year-old in India now gets the
  no-account panel, not "ask a parent".
- **Nothing was loosened:** every SAFE and expectation line is otherwise
  unchanged.

## B1, both ways

**Server:** a new probe, `tests/minors-launch-r2-edge.js`, gives **29/0**. It
runs the real family, account and payments functions with JWT-shaped tokens
that carry a session_id per device.

*No PIN, no child: the parent's own account actions work.*
- `family_session_state` shows `account_unlocked: true` and `unlocked: false`.
- change-password with a wrong current password is still refused (401). With
  the right one it works.
- Cancelling a plan is not parent-locked.
- **delete-account works, and the account is gone.**

*No PIN, no child: child actions stay locked.*
- Buying a plan stays parent-locked.
- add-child is refused, and no child is created.

*PIN set, no child.*
- On another session: delete-account, change-password and cancel are all
  parent-locked, and `account_unlocked` is false.
- After the parent PIN is entered on that session, change-password works.

*With a child.*
- On a locked session, delete-account is parent-locked.
- **In child mode:** delete-account, change-password, cancel, create-order,
  add-child and remove-child are each parent-locked, and `account_unlocked` is
  false.
- After the child is removed the PIN still exists, so the strict lock still
  applies on another session.

*Not reachable from the page:* `parent_account_unlocked_for()` can't be called
by a signed-in user.

**Page:**
- minors-launch-nopin-probe gives 3/0: export OK; delete from the parent page
  OK, and the parent is signed out.
- The developer's parent-nopin-mock-probe gives 5/0: once the PIN is set and
  the session locked, export, change password, cancel and delete are refused;
  the parent PIN unlocks them again.
- The developer's parent-nopin-edge-test gives 18/0.

**Can a child abuse it?** I can't see a way:
- the exemption needs no `family_pins` row, no child and no child mode;
- a child can only exist after the parent PIN has been set (`add_family_child`
  requires it);
- PINs are never deleted.

## B2 at 1280 and 360

`tests/minors-launch-b2-probe.js` gives **18/0**. Each case uses a fresh browser
context, and none has horizontal scroll.

| Case | 1280 and 360 |
|---|---|
| India, year difference 10 or 12 | "Practise without an account" ("Keep practising on this device without an account.") |
| India, year difference 13, 15 or 18 | "Ask a parent" (18 kept on purpose, as decided) |
| India, year difference 19 | adult sign-up |
| US 12 or GB 15 | no account |
| US 19 | adult sign-up |

Screenshots: mpk-launch-b2-IN-12-1280.png and mpk-launch-b2-*-360.png.

The developer's minors-launch-g2-probe gives 10/0: the G2 line shows on the exam
picker and the guest card at 1280 and 360, and an Indian 11-year-old is no
longer sent to a parent.

## Reruns on 6dc6c04

`node --check` passes on every changed .js file.

| Run | Result |
|---|---|
| minors-launch-flow-probe (owner workflow, production config ON) 1280 / 360 | 30/0, 30/0 |
| minors-launch-under18, privacy, adtags, g2, nopin | 8/0, 10/0, 6/0, 10/0, 3/0 |
| minors-picker-probe, r2-probe, r3-probe (config as committed), flagoff-probe (forced off) | 23/0, 22/0, 29/0, 10/0 |
| family-pin-reset (Chrome), parent-nopin-mock-probe | 48/0, 5/0 |
| onboarding, adults-first, acquisition, **m0-signup-flow** | 212/0, 167/0, 96/0, **83/0** (the stale under-18 check is now covered both ways) |
| csp, exam-routing, payments, browser (SAT app on 5500) | 49/0, 158/0 (rerun on port 5592: something else held 5562), 83/0, 113/0 |
| p4c-final-parent, Chrome + Firefox + WebKit | 300 passed, then a WebKit crash in the old card-consent flow (`#cfGo` wait); WebKit alone 120/0 twice |
| SQL/edge: minors-launch-edge, minors-launch-r2-edge, parent-nopin-edge, r2-sql, r4-sql, r3-edge, escalation-sql, family-pin-reset-edge | 15/0, 29/0, 18/0, 49/0, 10/0, 18/0, 12/0, 28/0 |
| family-picker-sql, family-sql, phase4c-sql, p4c-sql-attack, payments-edge, p4c-edge, content-agents, content-reports, site-stats, phase4c-unit | 99, 112, 192, 89, 99, 96, 54, 48, 140, 276 (all 0 failed) |
| The same SQL suites with the switch migration included | identical, except phase4c-sql's fixed migration-file list (as before) |

## Still open (not blockers for go-live as the owner decided)

**On the go-live checklist:**
- The hosted Auth settings (Secure password change / Require current password,
  Secure email change) and the live checks in the README.
- Round 2's R2 (a copied token is the same session) and R4 (the parent's
  own rows can be read in child mode).
- Compliance S1-S6 as the owner set them aside.

**Low:**
- r5-edge-links-test still crashes. That is from before this release (the old
  under-18 student-consent links suite).
- Stale references to the deleted parked privacy draft remain in
  ops/backlog.md and a templates.js comment.

## Not tested

Hosted Supabase:
- GoTrue's real amr and session_id;
- the Auth settings above;
- Resend;
- pg_cron;
- the live switch migration.
