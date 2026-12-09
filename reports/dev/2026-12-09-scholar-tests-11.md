# scholar-tests-11: test hygiene for the scholarship-only site (2026-12-09)

Branch `scholar-tests-11` (worktree `.claude/worktrees/tests11`, from `origin/deploy-scholar-parent-mr-9`, production bac38b62). Test files only: no application code changed. Everything is left uncommitted for the operator.

## What changed, per file

### tests/payments-test.js (updated)

Before this change it failed in three places, plus a crash:

1. **Server sellable list.** The check was `razorpay.ts SELLABLE == every practice-ready paid pack in the registry`. msse-4 and msse-7 are open and practice-ready, but they aren't in SELLABLE, so the check failed. I split it into checks that each still apply:
   - SELLABLE holds only practice-ready paid packs from the registry (nothing unknown, free or without practice).
   - Every **paused** practice-ready paid pack is still in SELLABLE, so the flows that use the test switch can buy them.
   - New guard: if an open exam isn't in SELLABLE, or has no `mockPapers` entry in plans.json, then PRODUCTION `FEATURES.plans` must stay `false`. An `info` line names the exams concerned (today msse-4 and msse-7).

   Once Plans is turned on, these checks together require what the old equality required, so nothing is weaker. They just pass today while Plans is off.
2. **mockPapers against core/mock.js.** `core/mock.js` `variantOfPack()` now calls `EXAM_PACKS.activeVariant` without a guard, so the Node check crashed (`Cannot read properties of undefined (reading 'activeVariant')`). The suite now loads `core/exam-packs.js` before `core/mock.js`, as the page does. The check's key set is now "the exams the server sells" (SELLABLE) rather than "every ready pack"; the guard above covers the open exams. With the real `EXAM_PACKS.factValue` loaded, this check now finds a real data bug (see "App bugs" below), so it stays red on purpose.
3. **Plans dialog rows (browser).** The check hard-coded `rows.length === 6`. That browser uses the test switch (tests/lib.js `launch` sets `paused: false`), so the dialog lists every exam in the registry except the free SAT: msse-4, msse-7, the five paused paid packs, and GRE. The check now compares the row ids with that list, taken from the registry. The neet row, the GRE text and the copy checks are unchanged.
4. **New `scholarOnly()` (browser).** This runs the site as it really is, with no test switch, and Plans turned on as it will be once prices are set. The Plans dialog and its buy form must offer only the open exams (msse-4, msse-7) and no paused exam, with no console errors.
5. **demo().** It opened NEET, which is paused, so `openExam` timed out. The demo page now gets the test switch, merged by `Object.assign`. The later "Plans on" hook is also merged now instead of replacing the whole hook object. The demo's checks are about the site, not the pack, so they run unchanged on NEET.

The header comment is updated to match.

### tests/minors-launch-flow-probe.js (updated)

- Line 138, and the same pattern at the old line 203, found the picker's Sign out by its English text (`/sign out/i`). The probe's own diagnostics show the picker **was** on screen. But on the scholarship site the page is in Marathi (`document.documentElement.lang === "mr"`), so the button reads "साइन आउट" and `.find()` returned `undefined`, which gave the `TypeError`. Both places now click `[data-panel="picker"] [data-act="signout"]`. Each also checks first that the picker is showing ("after a reload: Who's practising?", "the picker offers Sign out", "leaving child mode with the parent PIN: Who's practising?"). An `info` line records the label and the page language.
- Fixed the usage line in the header, which named the wrong file.
- Kept, not retired: everything else it checks (Forgot PIN? in all four places, reset links, 30-minute expiry, signed-out reset) still exists.

### tests/p7-release-probe.js (updated, not retired)

Most of what it checks still exists behind `FEATURES.plans`: gating edges, keyboard focus, layout at 360/390/430/1280, the demo, and the parent page's plan lines. So I updated it rather than removing it.
- Every mock page gets the test switch (`paused: false`), because NEET, JEE Main and UPSC are paused. The `wording` and `parent` hooks also get `legacyMinorRules: true`, because the 16-year-old's own account is a pre-picker account, as in payments-test.js.
- `addChild` no longer sends a birth year. The backend dropped that field. Children are now a name, a PIN and `ageBand: "13-17"`, behind a parent PIN, as `tests/lib.js seedFamily` does.
- The child half of `wording` used `be.childSignIn({ code, pin })`. That no longer exists anywhere in the app, and the code-plus-PIN child sign-in is gone. It now enters child mode from the family picker (new helpers `pick`, `parentPage`, `childMode`) and makes the same checks.
- `parent` reaches the parent page through the picker when the picker shows (`parentPage`).
- `demo` used to point a demo host name at BASE. BASE's PRODUCTION profile is now live (DEMO_MODE false), so that would have reached the real Supabase project. It now builds its own demo copy on PORT + 1 with `L.configAsDemo`, as payments-test.js does, and uses the test switch.

### tests/p7-retest-probe.js (updated, not retired)

Its billcancel, race, remove, delete, again and consent parts test parent-page plan code that still exists, so I updated it rather than removing it.
- The mock pages get the test switch and `legacyMinorRules`.
- `setupParent` sets a parent PIN and adds children without a birth year. `openParent` goes through the picker when it shows.
- `minors`: the child signs in through the family picker (child mode), not `childSignIn`.
- `childsignin`: it used to test the code-plus-PIN sign-in screen (`[data-go="child-signin"]`), which is gone. It now tests the same things through the family picker: a wrong PIN is refused, the right PIN opens child mode, the child sees their plan in Settings with no price, and a child with a plan isn't capped.
- `consent`: the old-notice `addChild` no longer sends a birth year.
- `flags`: the Chrome path was hard-coded for macOS (`/Applications/Google Chrome.app/...`), so this part couldn't run on this PC. It now uses `L.CHROME` and `L.requireTool`, and builds a demo copy on BASE's port + 1, so it never sends a demo host name to the live project.

## Results against this tree

Every browser suite was run with `node %TEMP%\f3-scratch\wrap.js <tree> <suite>`. The probes that need BASE_URL used `--serve <port> --env SATPREP_MINOR_ACCOUNTS=on`.

| Suite | Before | After |
|---|---|---|
| tests/payments-test.js (node + edge + browser) | node: 18 passed, 1 failed, then crashed (`activeVariant`); browser-only run: 44 passed, 1 failed, then crashed (demo `openExam` timeout on paused NEET) | **86 passed, 1 failed**. The one failure is real: app bug 1 (plans.json mockPapers for UPSC/MPSC). The edge test inside it: 99 passed, 0 failed. |
| tests/minors-launch-flow-probe.js | 9 passed, 1 failed (TypeError at line 138, the Marathi "Sign out" label) | **33 passed, 0 failed** |
| tests/p7-release-probe.js (`--serve 5711`, minor accounts on) | not run (see notes) | Full run: 104 passed, 1 failed. `wording` timed out while three browser suites ran at once on this PC. `wording` alone: **8 passed, 0 failed**. So every part passes. |
| tests/p7-retest-probe.js (`--serve 5721`, minor accounts on) | not run (see notes) | Full run: 91 passed, 3 failed. `consent childsignin` rerun alone: 8 passed, 2 failed. The `childsignin` timeout in the full run was load; alone it reaches its checks. The 3 failures left are app bug 4 (child checkout copy), app bug 5 (child billing shows prices), and open question 6 (add-child form shown in `consent`). |

Every other check in the two P7 probes passes: gate, edges, again, keys, layout, demo, parent, billcancel, race, remove, delete, minors (except the child checkout copy), and flags. No part made a request to supabase.co or Razorpay.

## App bugs (reported, not fixed)

1. **plans.json `mockPapers` is wrong for UPSC and MPSC (medium; latent).** `core/mock.js papers()` gives **2** mock papers each for upsc-pre and mpsc-pre: GS I and CSAT. These are separate sittings, because `paper.mustAppearInBoth` / `breaks` are fact objects that `EXAM_PACKS.factValue` unwraps. `supabase/functions/_shared/plans.json` says `"upsc-pre": 1, "mpsc-pre": 1`, so the Plans dialog and the upgrade card would say "1 mock test paper" for them. That is a false claim. The old Node check never loaded `EXAM_PACKS`, so it read the raw fact objects and also got 1. That hid the problem since P7. Fix: set both to 2 in plans.json (and check payments-edge-test fixtures). It's latent today because Plans is off in PRODUCTION and both exams are paused. `payments-test.js` keeps this check red until it's fixed.
2. **The open scholarship exams can't be bought, yet the Plans dialog offers them (low; latent while Plans is off).** With Plans on, `core/plans.js sellable()` lists msse-4 and msse-7 with ₹— prices and a buy form. But `razorpay.ts SELLABLE` doesn't include them, so the server would refuse the order. plans.json also has no `mockPapers` for them, so their row says only "Practice questions." even though `core/mock.js` has 2 papers each. Whether scholarship exams are sold at all is an owner decision. Either way, the server list, plans.json and the dialog have to agree before `FEATURES.plans` is turned on. The new guard check fails the moment Plans is turned on without that.
3. **`core/mock.js variantOfPack()` has no guard for `EXAM_PACKS` (low; Node only).** `F()` checks `P()`, but `variantOfPack` calls `P().activeVariant` directly. Every page loads `core/exam-packs.js`, so users are not affected. Any Node script that requires `core/mock.js` alone will crash, as payments-test.js did.

4. **A child in child mode gets an "ask your parent" message on checkout.html (low; latent while Plans is off).** `checkout.js:135`: for a parent session in child mode it shows "Plans are chosen by a parent / Ask your parent or guardian. They choose plans on their parent page." Compliance P7 F5/F7, and `PC.PROBLEM_TEXT.child`, say a child gets no nudge to ask anyone. The old code-signed-in child got the neutral "This account can't buy plans." Found by p7-retest-probe `minors` (child).
5. **In child mode, Settings > Plan and billing shows the parent's payments, with prices (medium; latent while Plans is off).** Child mode is the parent's session, so `core/plans.js renderBilling()` lists `loadPayments()`, which is the parent's payments: "₹— (test payment)", the `pay_mock…` reference, and the confirmations note. Once prices are set, a child would see amounts and payment references. That breaks F5 (no prices to children). Found by p7-retest-probe `childsignin`.
6. **Open question: the add-child form appears in p7-retest-probe `consent` (needs a look; possibly serious).** A parent with no children who signs up through the mock gets a parent page with `#phAdd` and the `ADD_CHILD_OPEN` intro copy ("Add each child here with their name and a 4-digit PIN…"). But `parent.js` in this tree has `ADD_CHILD_OPEN = false`, and the route-server build is a fresh copy of this tree. p4c-final-parent and onboarding make the same absence check, and they passed in earlier reports. I didn't find the cause within the time box. It could be a code path that ignores `ADD_CHILD_OPEN`, or something specific to this probe's harness (`persist`, `legacyMinorRules`, `firstVisit`). The check now records the form's HTML and the intro text, so the tester can see it. Rerun: `node %TEMP%\f3-scratch\wrap.js <tree> p7-retest-probe.js --serve 5721 --env SATPREP_MINOR_ACCOUNTS=on -- consent`.

Not a bug: the scholarship site's pages are in Marathi by default, including the picker. That is why the English-text lookups in the old probes failed.

## Not done / notes

- Time box: about 80 minutes against 60. I stopped at open question 6.
- Concurrency: running three browser suites at once on this PC caused a 30 s timeout (p7-release `wording`) and a 15 s timeout (p7-retest `childsignin`). Run the P7 probes one at a time.
- I didn't run the two P7 probes before editing them. Their old failures follow from the code: `be.childSignIn is not a function` in `wording`, `minors` and `childsignin`; `openExam` timeouts on paused exams in `demo`; and the macOS Chrome path in `flags`.
- I couldn't run `git status` inside the worktree under this PC's shell rules (no `git -C`, and the working directory resets between calls). The operator should check the diff with `git status` in the worktree. The touched files are the four tests above and this report.
