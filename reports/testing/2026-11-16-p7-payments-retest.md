# Re-test: P7 plans and payments (origin/p7-payments @ fd870fc)

- Commit: **fd870fc**, "P7 compliance and tester fixes: parent cancel, cancel on removal, no offers to minors, consent 2026-11-c". Previous test: 14f8570, FAIL (`reports/testing/2026-11-16-p7-payments-release.md`).
- Date: 2026-11-16, tester agent. This worktree is detached at fd870fc. Nothing was pushed or committed, and no app code was changed.
- Servers: `tests/route-server.js` builds of this tree on 127.0.0.1.
  - :5790 `--compat`, used by the suites and the golden check.
  - :5791 strict, used by both probes. The demo host `demo.examstdy.test:5791` was mapped by host-resolver rule.
  - The suites' own ports were 5801-5810.
  - Port 5500 and `localhost` were never used.
- Tools: `SATPREP_TOOLS=/Users/anuppatil/Projects/SATPrep/tests`, Chrome via puppeteer-core.
- New tester probe: `tests/p7-retest-probe.js`, kept apart from the developer-updated `tests/p7-release-probe.js`. Its parts are `billcancel race remove delete minors again consent childsignin flags`.
- No request reached `*.supabase.co` or Razorpay. Every page of both probes was watched, and the count was 0.

## Verdict: PASS (with 4 Low issues)

All three bugs from the previous test are fixed, and I checked each one independently in Chrome. The compliance changes behave as described, and every suite passes. I found no High or Medium problems. Four Low issues are listed below.

## Tested

### Static checks
- `node --check` on every changed `.js` file between 14f8570 and fd870fc: no errors.

### The developer's probe: were its expectations weakened?
I diffed `tests/p7-release-probe.js` against the previous tester's original copy, which is still in worktree agent-a5e240a69104912aa.

- **Changed checks.** Each one follows the new compliance requirements:
  - Under-18s and children now expect the neutral message only. The check is a regex that also forbids plan, parent, guardian and ₹.
  - A child's Plans dialog must not open at all, where before it had to open without a buy form.
  - The PRODUCTION demo expects `plans: false` and no billing section.
- **Added checks:** under-18 billing has no See plans and no ₹, and each child's plan line has a Cancel.
- **Kept unchanged:** the "again" (`#pfAgain`) check, the "Not now" focus check, and the parent billing check (`bill.cancel === 1`).
- **Verdict on the probe:** it was not weakened.
- **Run:** `BASE_URL=http://127.0.0.1:5791/ node tests/p7-release-probe.js` gave **110 passed, 0 failed**.

### Suites
| Suite | Result |
|---|---|
| payments-test | **69 / 0** |
| payments-edge-test | **82 / 0** |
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
| golden check at `/` (not re-recorded) | **33 / 0** |

### Independent probe (`tests/p7-retest-probe.js`)
Final full run: 94 passed, 3 failed.
- Two failures are Low issues 1 and 2.
- The third was my own harness ticking a checkbox during the parent page's load-time redraw (Low issue 4). After a 1.5 s settle, that part passes 8 / 0.

**Previous bug 1 (High), a parent can't cancel a child's monthly plan: FIXED**
- A parent with two monthly plans (Asha: JEE Main, Dev: NEET) sees a Cancel on each child's plan line.
- Plan and billing also lists "Cancel One exam, monthly · JEE Main for Asha" and "… for Dev".
- Cancelling from **billing**, with the button clicked twice:
  - one confirm dialog
  - the note "Cancelled. It won't renew; access lasts until the end of the period paid for." survives the redraw
  - only Dev's Cancel is left
  - Asha's line reads "· until 17 Dec 2026" and Dev's still "renews"
  - the server has exactly one renewing plan left
- Dismissing the confirm leaves the plan renewing.
- After a reload, the cancelled plan still reads "until".
- Layout with Cancel and Plans on each line: no horizontal scroll and no clipped buttons at 360x640, 390x844, 430x900 and 1280x800 (`tests/screenshots/p7rt-parent-lines-*.png`).

**Previous bug 2 (Medium), "New set like this" did nothing at the cap: FIXED**
- Adult, JEE Main, with 18 of 20 used: answering 2 questions and clicking `#pfAgain` puts the card on the results screen, above its buttons.
- The card is visible, in view, focused and shown once, at both 1280 and 360, with no horizontal scroll (`p7rt-again-1280.png`, `p7rt-again-360.png`).
- A later results screen (the next day) carries no stale card.
- For an under-18 and a child, the results screen shows the neutral "You've reached today's practice limit. More tomorrow." with an OK button only.

**Previous bug 3 (Low), "Not now" dropped focus: FIXED**
"Not now" now returns focus to the button that asked:
- **Results screen:** "Not now" by mouse or keyboard returns focus to `#pfAgain`.
- **Practice home:** focus returns to `[data-pf-auto]`.
- **Mock card:** focus returns to `[data-mk-open]`.
- **OK on a minor's card:** focus doesn't drop to body.

**Removing a child or deleting an account cancels at Razorpay first**
- **Removing a child:**
  - Removing Om (no plan) cancels nothing.
  - Removing Ira (monthly plan), with the button double-submitted, cancels only Ira's subscription, at once (`atCycleEnd 0`). There is no error.
  - Tara's plan is untouched, and the parent keeps Ira's payment row.
  - Billing has no stale Cancel.
- **Deleting an account:**
  - An adult student deleting their account from Settings has their own subscription cancelled at once.
  - A parent deleting from the parent page has both children's subscriptions cancelled at once.
- **Wording, plans on:** the remove step, the parent's delete step and Settings' delete dialog all say "cancelled straight away…".
- **Wording, plans off:** none of them mention plans, and removing a child still works.
- **Server path:** payments-edge-test covers family `remove-child` (including another family's child, which gets 400) and `account delete-account` against PGlite with stubbed Razorpay.

**No offers to under-18s or children.** Tested with an under-18 (17, GB) and a child signed in by code and PIN.
- **Practice cap and mock cap:** both show neutral messages, for example "You've reached this month's mock test limit for NEET-UG. More on 1 December." There is no plan, parent, guardian, ₹, price, buy or upgrade wording.
- **`PLANS.openPricing()`:** does nothing.
- **Settings billing:** shows only "Current plan: Free (…)", with no See plans and no ₹.
- **`checkout.html?plan=exam-yearly&pack=neet`:** shows "This plan can't be bought here / This account can't buy plans.", with no pay button, no price and no Razorpay script.
- **Under-18 in India (17, IN):** can't get in without parental consent. That is expected under DPDP, so I used GB.

**Consent 2026-11-c**
- The parent page's add-child form shows "notice 2026-11-c". The family notice has the "Plans and limits" item, which names Razorpay and says the child "is never shown prices or plan offers".
- A new child added through the form succeeds, and the confirmation email is sent.
- `addChild` with the old version "2026-11-b" is refused.
- consent.js and templates.js agree; the phase4c unit test checks this.

**Child code and PIN sign-in.** Tested through the sign-in screen from the guest exam picker.
- A wrong PIN gets "don't match".
- The right PIN signs in as `role: child`.
- A child with a parent-bought yearly plan sees "Current plan: One exam, yearly. Access until 16 Nov 2027." with no price, and a full set past the cap isn't capped.

**Flags and the paywall switch**
- `paywallReady` is true only for `rzp_live_<id>` with every price set. It is false for:
  - a test key
  - a live key with placeholder prices, or with only one price set
  - an empty or null key
  - the bare `rzp_live_`
  - a prefixed `xrzp_live_…`
  - a null plans object
- plans.json still ships placeholder prices.
- `noOffers` is true for under-18s, children and accounts with no birth year. It is false for adults and parents.
- PRODUCTION profile on the demo host: `FEATURES.plans === false`, and the flags are `{plans: false, paywall: false, demo: true}`. The delete dialog's plan note is hidden. There are no console errors and no external requests.
- **Generic Razorpay errors:** the code was read in `razorpay.ts` and `cancel()` in `core/plans.js`. It is covered by payments-edge-test.

**The cancel-then-Plans race the developer mentioned.** I measured it; it is not a JavaScript race.
- The Plans dialog is never closed by the redraw (a MutationObserver on `#plansDialog[open]` saw no close events).
- Clicking "Plans" wherever it is now, 40-200 ms after Cancel, always opened the right child's dialog.
- What loses the click is a layout shift: removing "Cancel monthly plan" moves the line's "Plans" button about 185 px left. That is Low issue 2.

## Bugs

### 1. Low (accessibility): cancelling a monthly plan drops keyboard focus to `<body>`
- **Steps:**
  1. Parent page, with a child on a monthly plan.
  2. Tab to "Cancel monthly plan" on the child's line, press Enter and accept the confirm.
- **Expected:** focus lands on something sensible, such as the line's "Plans" button or the "won't renew" note.
- **Actual:** the redraw removes the focused button, so `document.activeElement` is `BODY`. Keyboard and screen-reader users lose their place. This is the same class of problem as the old bug 3. The scroll position is kept.
- **Evidence:** `tests/p7-retest-probe.js race`, FAIL "cancel (keyboard): focus isn't dropped to <body> after the line redraws", with "BODY#.".

### 2. Low (UX): after Cancel, the line's "Plans" button jumps about 185 px, so a click aimed at it is lost
- **Steps:**
  1. Parent page, with a child on a monthly plan.
  2. Click "Cancel monthly plan", accept, then at once click where "Plans" was.
- **Expected:** the Plans dialog opens.
- **Actual:** "Cancel monthly plan" disappears and "Plans" moves left into its place. After about 60 ms the old position is empty (`elementFromPoint` gives `DIV.ph-plan`), so nothing opens. Clicking the button where it is now always works.
- **Evidence:** probe `race` info lines, for example `{"mode":"aim","delay":60,"under":"DIV.ph-plan","open":false}` and `{"mode":"fresh","delay":200,"moved":-185,"open":true,"title":"Plans for Kid5"}`.

### 3. Low (compliance consistency): an under-18 student sees plan-payment wording in the Delete account dialog
- **Steps:** sign in as an under-18 (for example 15, US), with plans on. Open Settings, then "Delete my account".
- **Expected:** with "children/under-18s never see prices or plans", the delete dialog's plan note (`#deletePlanNote`) is hidden for minors, as the See plans button is.
- **Actual:** the dialog shows "If you pay for a monthly plan, it is cancelled straight away and you won't be charged again. [legal review: …]".
  - `showPlanNotes()` in `core/plans.js` reveals every `[data-plans-only]` element whenever `flags().plans` is on, without checking `minor()`.
  - Children aren't affected, because `#acctDelete` is hidden for them.
  - It is not an offer or a price, but it is the only place a minor reads about paying for a plan.
- **Evidence:** `tests/screenshots/p7rt-under18-delete-dialog-1280.png`. The probe `minors` logs `deletePlanNote: {"hidden":false,…}` for the under-18 and child accounts.

### 4. Low: the parent page redraws about three times on load, and a tick made in that window is lost
- **Steps:**
  1. Load the parent page.
  2. As soon as "Plan and billing" appears, open "Delete my account" (or Remove) and tick "I understand".
- **Expected:** the tick stays.
- **Actual:** `#parentHome` is rebuilt three times in the first ~300 ms, for example at 113, 260 and 296 ms. A tick made before the last rebuild is lost: the form comes back unticked and the submit button disabled. This happened in 2 of 5 automated runs. A person is unlikely to hit it, but it is the same redraw behaviour behind the developer's race note. It may predate P7; I didn't compare with 14f8570.
- **Evidence:** this scratch run's output, `run 1 … {"ticked":false,"disabled":true,"redraws":[113,260,296]}`. The first full probe run failed "delete (parent)" with `submit button: {"disabled":true}` for this reason.

### Notes (not counted as bugs)
- **Preview on the PRODUCTION demo:** `?paywall=preview` gives `{plans: false, paywall: true}`, and the card's "See plans" still opens the Plans dialog with "₹—". The compliance item F15 is about not showing unbuyable plans on the public demo; this needs the URL parameter, so it is a note only.
- **`remove_child` RPC still granted to `authenticated`:** a client could call it directly and skip the cancel-first step. The webhook's charge-then-refund fallback would catch the next charge. Consider revoking it now that the app uses the family function.
- **A failed Razorpay cancel doesn't stop a removal:** this is by design and documented in `cancelForRemoval`. Only the success path is tested.
- **`templates.js` has no cache-buster and no `Cache-Control: no-cache`:** it is imported as `supabase/functions/_shared/templates.js`, and it is also not in the service worker's SHELL_VERSION list. A browser's heuristic cache could show an older notice text next to the "2026-11-c" label from consent.js. This predates P7 but matters on every notice-version bump.
- **The consent notice says there are limits even when they are off:** both notices now say "Free practice has daily and monthly limits", while PRODUCTION has the paywall off until prices are set. The owner should know the notice is ahead of the product.
- **Child billing label:** a child's billing says "One exam, yearly." with no exam name, while the parent's line says "· NEET-UG". This is cosmetic.

## Not tested
- **Real Razorpay (test or live) and the real Supabase project:** forbidden by the brief. The Edge Functions ran in payments-edge-test against PGlite and stubbed Razorpay.
- **A real deployment with an `rzp_live_` key and set prices**, the only path where the paywall turns on by default. The logic was unit-checked with `paywallReady`, and the UI with the test hook.
- **The live-key preload of plans.json in `core/plans.js`:** it needs `choose().kind === "supabase"`, so it was not exercised.
- **Clock-driven midnight or month rollover:** the browser was not moved across midnight. Usage was written with past dates instead.
- **Mobile Safari and real touch devices:** tested in Chrome at emulated widths only.
