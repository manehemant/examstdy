# Testing: hide the two-step sign-in reminder (branch admin-no-mfa-banner, 9784931)

**Verdict: PASS** for 9784931.

Diff `cb222c2..9784931`: admin.js `renderMfa()` now always sets `#admMfa` hidden (the card
stays in admin.html); admin.html loads `admin.js?v=12`; sw.js `SHELL_VERSION` 86. Nothing
else changed. The sign-in code prompt for an enrolled admin (`showSignIn` with `pendingMfa`)
is untouched.

## Static checks

`node --check admin.js` and `node --check sw.js`: both OK.

## Suites (separate worktree at 9784931, real Chrome, PGlite)

| Suite | Result |
|---|---|
| admin-dashboard-test | 95 passed, 0 failed |
| csp-test | 49 / 0 |
| phase4c-unit-test | 276 / 0 |
| p4c-sql-attack-test | 89 / 0 |
| dashboard-v2-browser-probe (from the previous round, re-run) | 33 / 0 |

## New tester probes (untracked, under tests/)

### tests/admin-no-mfa-probe.js: 46 / 0 at 9784931

The mock backend has no MFA, so the probe fakes server mode. It wraps `SATPREP_BACKEND` so that
`choose()` reports `supabase` and `createAdmin()` returns the mock admin backend with a fake
session, `isAdmin`, `signIn`, `signOut`, `mfaStatus` and `mfaVerify`. The dashboard numbers come
from the existing admin fixtures.

**Control run on base cb222c2** (`--expect-card`): 2 / 0. A server-mode admin with no factor
enrolled **sees** the card at 1280 and at 360, so the fake reaches the old code path.

**At 9784931**, each of these was run at 1280x800 and at 360x740:
- **Server mode, signed in, no factor enrolled:** the dashboard opens and the card is hidden.
  "Set up two-step sign-in" appears nowhere in the page text. Sign out shows, the who-line reads
  "...in this tab only.", and there is no sideways scroll.
- **All 9 tabs in server mode** (traffic, money, campaigns, practice, feedback, accounts,
  content, approvals, deploys): each renders, with no NaN, undefined or `[object` text, the
  card hidden and no sideways scroll.
- **Sign out:** shows the email/password form with "Signed out. ..." and the card hidden.
- **Signing back in:**
  - A wrong password shows "That email and password didn't work."
  - The right password, with no factor enrolled, opens the dashboard with the card hidden.
- **Admin with an enrolled factor, aal1 session:**
  - Only the code prompt shows (no email or password fields), focused on the code field, with
    "Enter the 6-digit code...".
  - A wrong code shows "That code didn't work..." and stays on the prompt.
  - The right code, submitted with a double click, opens the dashboard. The who-line reads
    "...with two-step sign-in." and the card is hidden.
  - A reload on aal2 goes straight into the dashboard.
- **`mfaStatus` throws, or is missing:** the dashboard opens and the card is hidden.
- **Signed-in user who is not an admin:** the gate message shows, with no dashboard and no card.
- **Signed out on load:** the sign-in form shows and the card is hidden.
- **Mock (device) mode:** the "Local view" gate shows, the card is hidden and there is no
  sign-out button.
- **Console:** no console errors, page errors or failed requests at either width.

Screenshots: `tests/screenshots/admin-no-mfa/`
- server-unenrolled
- server-traffic, server-money, server-approvals
- signed-out
- code-prompt
- mock

Each is saved as `-1280x800` and `-360x740`.

### tests/admin-no-mfa-sw-probe.js: 6 / 0 (service-worker update from cb222c2 to 9784931)

The probe uses Render-like builds. The build stamps a checksum shell version, so the cache
names are `shell-1019946466` and then `shell-4208381293`, not literally 85 and 86.
- **Base build:** the service worker controls the app with one shell cache, and admin.html
  loads `admin.js?v=11`.
- **Head deployed, old worker still in control:** admin.html already loads `admin.js?v=12`,
  which contains the new `renderMfa`. Neither admin.html nor admin.js is in `SHELL_FILES`, so
  both come from the network. The owner gets the change on the next load, even before the
  worker updates.
- **New worker:** it installs and waits. After skipWaiting only the new shell cache is left,
  and the page is controlled.
- **admin.html under the new worker:** loads `admin.js?v=12`.
- **Console:** no page errors.

(My first run of this probe failed because the old test server kept serving over keep-alive
connections after `close()`. This was a probe bug and is fixed with `closeAllConnections()`.)

## Bugs

None.

## Notes (not defects)

- The enrolment code is still in admin.js, unreachable while the card is hidden:
  `admMfaStart`, `admMfaForm` and `mfaEnroll`. This is intended, so the card can come back. The
  `m` argument of `renderMfa` is now unused.
- The `SHELL_VERSION` bump is harmless but not strictly needed, because admin.js and admin.html
  are not shell files.

## Not tested

- The real Supabase project. There was no live admin sign-in, no real TOTP factor, and no
  aal1-to-aal2 step-up against GoTrue; the MFA flow was exercised only through the fake
  backend described above.
- The production deploy on Render. The checksum shell version was checked only on local
  Render-like builds.
