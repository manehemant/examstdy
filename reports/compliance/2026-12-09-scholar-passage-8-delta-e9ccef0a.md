# Compliance review: scholar-passage-8 delta (2026-12-09)

**Verdict: PASS delta 2f850f6d..e9ccef0a**

This is a compliance review, not legal advice. Nothing here declares the product legally safe. Uncertain points are listed as open questions.

## Scope
- `git diff 35111c60 e9ccef0a` (production 2f850f6d is 35111c60 plus one compliance report). Branch `scholar-passage-8`.
- Read in full: `parent.js`, `privacy.html`, `account.js`, `backend.js`, `core/pyq.js`, `core/strings.js`, `core/runner.js`, `tools/build-content.js`, `packs/registry.js`, the pack manifest/pack `units` additions, `index.html`, `admin.html`, `auth/confirm/index.html`, `checkout.html`, `confirm.html`, `trademarks/index.html`, `sw.js`. Tests were checked only for what they say about the add-child gate.
- Context: `supabase/functions/_shared/brand.js:42` (PRIVACY_UPDATED), `supabase/functions/_shared/templates.js:161`, my ruling `reports/compliance/2026-12-09-scholar-fixes-7-delta-35111c60.md` (in 2f850f6d), and the dev report `reports/dev/2026-12-09-scholar-passage-8.md`.
- Rules applied: the owner rules from the brief and the DPDP Act 2023. The service is India-only, so COPPA, GDPR and the AADC don't apply.

## Findings

### Blocking
None.

### Non-blocking
1. **Option (d) is implemented as ruled (note).** `parent.js:59` `ADD_CHILD_OPEN = false` gates all four paths: auto-open with zero children (:178), the button (:239), the `add-open` click (:443) and the `add` submit (:501). With no children the intro reads "There are no child profiles on this account." (:232) and the DigiLocker note is hidden, which is accurate because there are no children to pause. With children, the intro drops "Add each child here…". No age prompt is reachable in the UI. Residual: the `family` edge function and `add_family_child` still accept an add with `p_age_band = '13-17'` from a legacy parent who calls the API directly. That isn't a consumer flow, and option (c) closes it. No action needed now.
2. **PRIVACY_UPDATED kept at 2026-12-09: acceptable, with one condition (note).** The new sentence at `privacy.html:118` is a material change (a feature withdrawn). "Last updated" must show the date the changed text goes live. `brand.js:42` already says 2026-12-09, so the date is true **if the deploy lands on 2026-12-09 IST**. If it slips past midnight IST, set PRIVACY_UPDATED to the actual deploy date in the same deploy. No notice to users is needed: no collection, purpose or recipient is added.
3. **The 13–17 rows are accurate for existing records, not untrue (note).** Your line numbers are pre-shift. The CSS comment added one line, so in e9ccef0a they are `:66`, `:67` and `:127`.
   - `:66` (child profiles: "that the parent confirmed the child is aged 13 to 17") and `:67` (consent records: "the age range the parent confirmed (13 to 17)") describe data that is stored for every existing profile. As descriptions of what we hold, they stay true whether or not new adds are possible.
   - `:127` ("A child profile is for ages 13 to 17") is the rule under which those profiles were made. It's still the product rule for them.
   - `:118` says in the present tense "For each child they give … confirm the child is between 13 and 17". It sits between "families that set one up before 29 November 2026 keep using it as described here" and the new "Parents can't add new child profiles at present". Read as a whole, it describes how the existing profiles were made, and no sentence in it is literally false.
   - `:65` (parent accounts: "to let a parent … add and manage their children's profiles … add or remove a child") is a purpose and server-gating description. The server still enforces the parent PIN on add, so it isn't false. It is a little stale, though.
   - The same caveat as before applies: if a legacy parent ticked 13–17 for a Class 4/7 child, that *record* is inaccurate, but the notice still accurately describes it (open question 2).
   - All five lines get reworded under option (c), and the backlog item already lists them. No change is needed in this delta.
4. **Unreachable add-child copy (note).** `index.html:149` and `:163`, `account.js:886` and `core/strings.js:139` ("then you can add your children") are on the parent sign-up panel, which has no entry point (my 35111c60 ruling, section 1). No user can see them now. Fold them into option (c) before parent sign-up ever reopens.
5. **Passage-set levels: no claims risk; titles are more honest (note).** A passage with any hard or medium-hard question is now served, counted and titled Hard (`core/runner.js:206` `unitBucket`, `unitBy`, `servedDiff`, `taskServes`). So a "Medium" title or plan line never holds a hard question, and the counts match what's served. Two chapters losing "Medium" leaves their Hard and Mixed offers. The registry's `coverage 42/42` still holds, because the chapters still have practice. No level is labelled Easy (the floor at :104 and :1116 is unchanged). The delta adds no score, rank, selection or "official" wording, and no "coming soon" wording. The new manifest `units` data carries the existing year-and-paper source tags. They aren't new user-facing text.
   - Non-compliance remark for the tester: without a hard question, `unitBucket` takes the first question's level. A passage that starts easy and contains medium would be bucketed easy, and the floor wouldn't serve it. No such passage exists in the msse units in this build.
6. **Lows have no compliance effect (note).** These are: the `&nbsp;` in "Back to ExamStdy" (`privacy.html:41`, `trademarks/index.html:39`), the no-break spaces in `mk.noNeg` and `core/pyq.js:231` (the text is unchanged in both languages), script version alignment, comment fixes, and the test refactor (`tests/lib.js` `seedFamily`). The comments in `account.js` and `backend.js` now say correctly that no screen calls `updateMyBirthYear`.

## External requests found (delta)
None added. Every changed `<script>` tag is a local version bump (`config.js?v=15`, `backend.js?v=54`, `core/strings.js?v=15`, `core/runner.js?v=34`, `core/pyq.js?v=17`, `packs/registry.js?v=22`, `parent.js?v=18`, pack hashes), plus `SHELL_VERSION 139`. The existing set is unchanged: Supabase, Render, Resend, Google sign-in, Desmos when the calculator opens, and Razorpay on checkout only.

## Open questions for the owner or a lawyer (carried from the 35111c60 ruling, still open)
1. Do any production `child_profiles` rows have a non-null `birth_year`? If so, "We never collect a child's … birth year" (`privacy.html:55`, `:66`) is false. Check with a read-only count.
2. Did any legacy parent add a child with msse-4 or msse-7 selected after 29 November? Those consent records would carry a likely-false `13-17`. This decides whether existing records need a correction step under option (c).
3. For a lawyer, before 13 May 2027 (DPDP Rules, Rule 10): on the scholarship path the child practises on the parent's own account and no child consent record exists. Is that enough as verifiable parental consent?
