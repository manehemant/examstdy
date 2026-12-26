# Compliance review: no-free-line (commit 9d63f7f)

- **Verdict:** CLEAR (PASS)
- **Scope:** `git show 9d63f7f` on branch no-free-line (parent 699ee29, already passed with F1 applied). Files: core/workspace.js (picker sub-line), index.html (How it works step 1, script version), sw.js (SHELL_VERSION 92 to 93), tests/onboarding-test.js. Narrow copy review as requested; no full external-request rescan (the commit adds no scripts, fetches or third-party requests).

## Text checked

1. core/workspace.js:156, guest picker sub-line: "Pick your exam and sign up free. Every set adjusts to how you're doing, and your progress follows you to every device."
2. index.html:431, How it works step 1: "Search for your exam and sign up free."

## Is "sign up free" true?

Yes, in production as configured. config.js production FEATURES has `plans: false` (no Plans page or billing) and `paywall: null`. The paywall defaults to on only with real accounts and RAZORPAY_KEY_ID set, and the production RAZORPAY_KEY_ID is `""`. So no plan, price, limit or upgrade card applies, and sign-up costs nothing. The free-tier limits are also off, so "sign up free" does not leave out any hidden limit.

"Every set adjusts" and "progress follows you to every device" were already approved copy (the previous line said "with an account your progress follows you to every device"). The new line goes with a sign-up call to action, so it describes account holders, which matches the earlier claim.

Taking out "try up to 10 questions without an account" takes out a claim. It adds nothing that could now be false, and it matches the owner's sign-up-first decision (2026-11-21).

## Findings

None that block or need a change.

- Note (not legal, no action needed for this release): the code comment above core/workspace.js:153 ("Only the five Indian exams have free questions without an account") no longer describes the copy. It is housekeeping only.

## Watch item (FTC truth in advertising, https://www.ftc.gov/business-guidance/advertising-marketing)

"Sign up free" stays true only while the plans and paywall are off. When RAZORPAY_KEY_ID is set or `plans` turns on, this copy must be checked again in the same release. "Free" would then need to mean a free tier with its limits stated, or the wording must change.

## External requests found

None added or changed by this commit.

## Open questions for the owner or a lawyer

None.
