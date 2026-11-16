# Release test: P7 plans, entitlements and Razorpay payments (origin/p7-payments @ 14f8570)

- Commit: **14f8570**, "Merge origin/merge-supabase-connect (3f5c364: Supabase profiles + p2-compliance) into p7-payments". P7 itself is 01246e5.
- Date: 2026-11-16, tester agent.
- Tree: this worktree, detached at 14f8570. Nothing was pushed, committed or changed in the app code.
- Servers, all `tests/route-server.js` (a Render-like build of this tree):
  - :5690 `--compat`, used by the suites (`BASE_URL=http://127.0.0.1:5690/`).
  - :5691 strict, used by my probe. The demo was reached as `demo.examstdy.test:5691` (host-resolver mapping). This build's PRODUCTION profile has `DEMO_MODE: true`.
  - The suites' own ports were 5701-5714.
  - Port 5500 and `localhost` were not used, so config.js's DEVELOPMENT profile (the real Supabase dev project) never loaded.
- Tools: `SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests`, Chrome via puppeteer-core.
- New probe: `tests/p7-release-probe.js` (parts `signout gate edges again wording keys layout demo parent`).
- No request went to `*.supabase.co` or Razorpay: 0 across every probe page. The suites run on the mock backend and stubbed Razorpay.

## Verdict: FAIL

Every suite passes, and so does most of the probe. Gating, the SAT exemption, demo unlock, the preview flag, layout, CSP and the under-18/child rules all work. It fails on one High bug:

1. **High:** a parent who buys a monthly (auto-renewing) plan for a child has no way to cancel it in the app.

There are two Medium bugs and one Low bug as well (see Bugs).

## Tested

### Static checks
- `node --check` on all 106 changed `.js`/`.mjs` files between 361e6b5 and 14f8570: no errors.

### Suites
| Suite | Result |
|---|---|
| payments-test (node checks, edge test, browser, demo) | **60 / 0** |
| payments-edge-test | **76 / 0** |
| platform-practice-test | **180 / 0** |
| mock-test | **251 / 0** |
| onboarding-test | **188 / 0** |
| exam-routing-test | **158 / 0** |
| phase4c-unit-test | **269 / 0** |
| phase4c-sql-test | **175 / 0** |
| p4c-sql-attack-test | **89 / 0** |
| family-sql-test | **90 / 0** |
| content-reports-sql-test | **48 / 0** |
| p4c-edge-test | **96 / 0** |
| csp-test | **45 / 0** |
| ops-test | **46 / 0** |
| golden check at `/` (not re-recorded) | **33 / 0**: data checksums, 4 sessions with identical answers, 28 identical screenshots |

### Probe beyond the suites (`tests/p7-release-probe.js`, BASE_URL :5691)
Full run: **105 passed, 4 failed**. The 4 failures are Bugs 1 (two checks), 2 and 3 below.

The test hook turns plans and the paywall on, standing in for real accounts with RAZORPAY_KEY_ID. The demo part uses the default flags.

- **Gating edges (gate):**
  - 19 of 20 used: a 10-question set is trimmed to 1 question, and answering it brings the count to 20.
  - At the cap, the upgrade card shows instead of a set. It is visible, scrolled into view and focused. This holds for an Auto set, a chapter set (`data-pf-start`) and a plan task (`data-pf-task`). Repeated clicks keep a single card.
  - New day: yesterday's 20 don't count. A full 5-question set starts, and the count restarts at 1 with today's date.
  - Leaving mid-set counts only the answered questions.
  - Switching exams: 17 used on NEET leaves UPSC with a 3-question set. The daily allowance is shared across exams, as plans.json and the copy say ("20 a day across your exams"). Mocks are counted separately per exam.
  - Mocks: NEET's used mock doesn't block UPSC's. Opening a start screen and going back counts nothing. NEET's second mock this month gets the card ("…the next one opens on 1 December…"). Last month's mock doesn't count. Double-clicking Start counts one mock. Resuming an already-started mock isn't blocked at the cap.
  - SAT, with the free tier used up (`q: 20`, `mocks.sat.n: 9`): a SAT question is answered with no card and nothing counted. `gatePractice("sat")` and `gateMock("sat")` return full length / ok, uncounted.
- **Edges (edges):**
  - Double-clicking Start gives one set of the 5 left, and 5 answers bring the count to exactly 20.
  - A double Submit (plus Enter) counts one answer.
  - Corrupted `xp.pf.usage` values (`{not json`, a string, an array, a negative q, a string q, `mocks: null`, `q: 1e9`): the page loads and gates every time. Bad values are treated as zero used; 1e9 shows the card. No console errors.
- **Sign-out (signout + a scratch two-account check):** `xp.pf.usage` follows the account through the per-account device stash.
  - A1 uses 20, then signs out: the key is cleared.
  - A2 on the same device starts at 0.
  - A1 signing in again gets the 20 back.
  - It is never synced: the suite confirms `describe("xp.pf.usage").sync === false`.
- **Upgrade card wording (wording):**
  - Adult: "That's today's free practice … Come back tomorrow for 20 more, or unlock unlimited practice and mock tests for NEET-UG with a plan." It has "See plans" and "Not now".
  - Under-18 (16, US): the same text plus "Plans are bought by a parent or guardian, from their own account." No "See plans".
  - Child profile: the same text plus "Plans are bought by a parent or guardian. Ask them to choose a plan for you on their parent page." No "See plans". The Plans dialog has no buy form.
- **Keyboard and focus (keys):**
  - Focus moves to the card, and Tab reaches "See plans". Enter opens the modal dialog (`:modal`, `aria-labelledby="plansTitle"`) with focus on its title, and NEET preselected.
  - Tab order: Close, plan radios, exam select, Continue to payment, Cancelling and refunds. Focus never lands on page content outside the dialog.
  - Arrow keys change the plan, and a bundle hides the exam select.
  - Esc closes the dialog and focus returns to "See plans". The ✕ button works by keyboard. A backdrop click closes the dialog.
  - From Settings, Esc closes only Plans and focus returns to Settings' "See plans".
  - Fails: after "Not now", focus drops to `<body>` (Bug 3).
- **Layout (layout) at 360x640, 390x844, 430x900 and 1280x800:**
  - The upgrade card, the Plans dialog, Plan and billing, and checkout.html have no horizontal scroll and no element outside the viewport or dialog. No dialog text is clipped.
  - Screenshots: `tests/screenshots/p7r-{card,plans,plans-*-bottom,billing,checkout}-{360,390,430,1280}.png`.
- **Demo (demo), default flags on demo.examstdy.test:**
  - Flags are `{demo, plans: true, paywall: false}`.
  - JEE Main: a full set past `q: 99`, with nothing counted. A mock past `n: 3` opens.
  - Billing says "In this demo every exam stays unlocked".
- **`?paywall=preview` / `?paywall=off`:**
  - The preview stays on in the tab across navigation and reload.
  - A new tab is not in preview (sessionStorage only).
  - In preview, the card shows at the cap. The buy form says "Demo: payments are off…", and Continue shows "Payments are off in this demo" and stays on the page.
  - `?paywall=off` ends the preview, and it stays off after navigating.
  - `/neet/?paywall=preview` works too.
- **checkout.html in the demo:** `plan=exam-yearly&pack=neet`, `plan=all-monthly`, no query and `plan=bogus` all show "Payments are off in this demo". There is no pay button and no Razorpay script. Screenshot: `tests/screenshots/p7r-demo-checkout-360.png`.
- **Parent page (parent):**
  - Three children each get a line:
    - "Plan: One exam, yearly · NEET-UG · until 16 Nov 2027" with a "Plans" button
    - "Plan: One exam, monthly · JEE Main · renews 17 Dec 2026"
    - "Plan: Free" with "Choose a plan"
  - "Plans" opens "Plans for Meera Rao" with its buy form.
  - The parent's Plan and billing lists both payments and has no "See plans" of its own.
  - No horizontal scroll at 360 or 1280. Screenshots: `tests/screenshots/p7r-parent-{360,1280}.png`.
  - Fails: there is no Cancel button for the monthly plan (Bug 1).
  - After an API cancel the line reads "· until 17 Dec 2026", as it should.
- **Headers:** `checkout.html` is served with `Cache-Control: no-cache` and its own CSP. Only that page allows `checkout.razorpay.com` / `api.razorpay.com`. `/` allows no Razorpay host.
- **Console errors and CSP violations:** none in any probe part, with a `securitypolicyviolation` listener and console watch on every page.

## Bugs

### 1. High: a parent can't cancel a monthly plan bought for a child (no Cancel anywhere in the app)
- **Steps:**
  1. Mock backend with plans and paywall on.
  2. A parent (IN, 42) adds a child, then buys "One exam, monthly" (JEE Main) for that child.
  3. Open the parent page. Look under "Plan and billing", and at the child's view.
- **Expected:** the payer can cancel the renewal from Plan and billing. parent.js's header says Plan and billing covers "payments, cancel a monthly plan". The refund terms say "you can cancel a monthly plan at any time in Settings, under Plan and billing". The server allows it: `cancelSubscription` only requires `subscription_payer_ok(payer)`.
- **Actual:**
  - The parent's billing lists the ₹299.00 payment but has **no Cancel button** (`cancel: 0`).
  - The child's billing has none either: the child sees no payments, so `mySubs` is empty.
  - Calling `SATPREP_ACCOUNT.backend.cancelSubscription(sub)` as the parent succeeds (`{"ok":true}`), so only the UI is missing.
- **Cause:** in `core/plans.js` `billingHtml()`, the cancel list comes from `PC.summary(myRows(rows))`. `myRows` keeps only rows whose `user_id` is the signed-in user, and a parent's own entitlement rows are always empty. The rows bought for children never reach the cancel list.
- **Evidence:** `tests/p7-release-probe.js parent`, FAIL "parent billing: a Cancel button for the monthly plan bought for a child (the API allows the payer to cancel)", with the billing text in the log.
- **Severity:** High. A recurring charge with no in-app way to stop it, contrary to the published terms. The tests didn't catch it because payments-test only cancels as an adult student buying for themselves.

### 2. Medium: "New set like this" on the results screen does nothing at the cap
- **Steps:**
  1. NEET, with 17 of 20 used. Start a 10-question set: it is trimmed to 3.
  2. Answer all three.
  3. On the results screen, click "New set like this" (`#pfAgain`).
- **Expected:** the upgrade card, or a return to the exam home with the card.
- **Actual:**
  - Nothing visible happens.
  - `gatePractice` puts the card into `#ehPractice`, which is hidden while `#pfResults` is on screen. The state is `{"results":true,"ehPractice":false,"card":true,"cardVisible":false}`.
  - Focus stays on the button, and no message is announced.
  - The card only appears later, after "Back to the exam".
- **Evidence:** `tests/screenshots/p7r-practice-again-at-cap-1280.png`, and the probe's `again` FAIL.
- **Severity:** Medium. A dead button at exactly the moment the limit is reached.

### 3. Low (accessibility): "Not now" drops keyboard focus to `<body>`
- **Steps:** reach the cap, Tab to "Not now" and press Enter.
- **Expected:** focus moves to a sensible place, such as the practice home's first control or the button that started the set.
- **Actual:** `hideUpgrade()` removes the focused card, so `document.activeElement` becomes `BODY`. Keyboard and screen-reader users lose their place.
- **Evidence:** probe `keys`, "after 'Not now' focus is on BODY#.".
- **Severity:** Low.

### Notes (not counted as bugs)
- **Mock payment amounts vs placeholders:** billing lists mock payments with their placeholder amounts ("₹299.00", "₹2,499.00"), while every other price reads "₹—". This is expected in test mode with placeholder amounts, but the owner should know the two can differ until prices are set.
- **Midnight reset:** the free tier's day and month use the device's local clock (`core/plans.js` `today()`), so the daily reset is at local midnight, not IST midnight. For students in India these are the same.
- **Soft limit:** the cap is client-side, as the code comment says. A second account on the same device starts at 0, and clearing site data resets it.
- **Stale cache-busters:** confirm.html and admin.html still load older ones (`config.js?v=3` / `v=4`, `backend.js?v=16`), while index.html uses `config.js?v=7` / `backend.js?v=17`. config.js is served `no-cache`, so the effect is small. This predates P7's pages.

## Not tested
- **Real Razorpay** (test or live) and the real Supabase dev project: forbidden by the brief. The Edge Functions ran against stubbed Razorpay and PGlite in payments-edge-test, and checkout ran against the mock's test checkout.
- **A real deployment with real accounts and RAZORPAY_KEY_ID set:** the paywall's default-on path. I simulated it with the test hook's `features: { plans, paywall }`.
- **Clock-pinned midnight / month-end rollover in the browser:** the day and month switch was tested by writing yesterday's and last month's usage, not by moving the clock across midnight.
- **Mobile Safari and real touch devices:** Chrome only, at emulated widths.
