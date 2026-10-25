# SATPrep backlog

The operator works top to bottom, skipping `[owner]` and `[stuck]` items. The owner can reorder, add or remove items at any time (commit and push). Each item names its gate: the checks that must pass before it moves to Done.

Rollout plan (from the business plan): accounts and question audit by Dec 18, 2026; payments Dec to Jan; paid launch Feb 1, 2027; teacher view Feb to Apr; Phase 4b SAT-level content Apr to Jul; AI explanations Jun to Aug.

## Now
2. **Close Phase 4c fix round 5.** Read the latest reports in `reports/testing/`, `reports/compliance/` and `reports/content/` (newest dates). Fix anything still open from app fix round 5 and content re-audit 4 (`reports/content/2026-10-27-reaudit4.md`: FAIL on one critical template, the "planned every step carefully" contrast frame in `TRANSITION_TEXTS.contrast[0]`, 34 items with a defensible cause answer plus 9 weak-concessive; majors: the undetermined library percent question at `build-replacements.js:2134`, the Shape B "guessed/heard" distractor, w448b4f4999 tagged hard), Also from app fix round 5's risks (stricter-but-usable defaults, decide and record): (a) a mail scanner that runs JavaScript could use up a one-time link before the parent clicks; make the page spend the token only when the parent presses a button, not on page load; (b) let the consent link stay reusable until consent is confirmed or it expires, since it can only lead to the consent step itself. Then run a final tester pass (focus: used links from history, timed-out pages, manage → Withdraw → Back/Reload, Approve/Decline on the manage page, card Thank-you reload, one-click unsubscribe), compliance check (notice version `2026-10-c`) and content audit. Gate: tester PASS, compliance "PASS with pre-launch conditions" and no code blocker, content audit with zero known critical faults.
3. **Prepare the release PR (don't merge).** When item 2 passes, write `reports/ops/release-phase-4c.md`: what changed since master, the effect on live users' saved progress, the deploy steps from `supabase/README.md`, and the owner's pre-launch checklist from the latest compliance report. Gate: none (document only); then add an `[owner]` item for the owner to review and merge.

## Next
4. **Payments (Family Plus) against the mock.** Free tier plus Family Plus USD 9.99/mo and 59/yr (owner hasn't confirmed 59 vs the 39 season pass: build both as config), regional prices, Stripe Checkout and webhooks, entitlement checks, in the mock and in Supabase. No real keys. Gate: tester and compliance (payments, children's data, advertising claims).
5. **Low-priority app items.** Sliding level window flips about 1 in 25 sets for between-level students (consider non-overlapping 40-answer windows); progress chart doesn't fill its card at 1920 px; screen readers read superscripts as plain digits ("x 2"); keep study-passage scenarios from repeating within a practice set; exposure caps; the degenerate sum-of-roots item. Gate: tester; content reviewer for bank changes.
5a. **Test-harness follow-ups (low).** From `reports/testing/2026-10-26-windows-suites-recheck.md`: `tests/seen-test.js:31` use `seed.slice(-(3000 - 10))` (rare false failure); `p4c-sql-attack-test` reports every PGlite import error as "not found" (show the real error when the module exists); add a sync-sim case for a page write landing while a save is in flight (`sync.js:546-550`, not caught by either version); optional `tests/setup-servers.js` for the 5510/5600/5730 servers; add PGlite to the `satprep-ops-deployer` tool list. Gate: tester.
6. **Marketing drafts (no publishing).** In progress: the lead magnet, guide and held email were drafted on 2026-10-25 (`marketing/2026-10-25-*`); compliance re-check `reports/compliance/2026-10-25-marketing-lead-magnet-recheck.md` is CLEAR WITH NOTES, with text fixes N1 and N2 still to apply. Remaining: `satprep-growth-writer`: N1/N2, then more guide pages; `satprep-campaign-manager`: plan for the February pre-test push. Use the placeholder product name from `supabase/functions/_shared/brand.js` (the owner is renaming the product; never use "SAT" in a name, domain or ad). Gate: compliance review of every draft.

## Later
7. **Teacher view** (class codes, class progress). Gate: tester and compliance.
8. **Phase 4b: PSAT/NMSQT- and SAT-level content.** SAT-hard (toughness 4 to 5) items in every reading and writing topic, plus deeper hard pools. Gate: content reviewer every batch.
9. **AI explanations** (needs a backend endpoint and API budget: add an `[owner]` item for the budget decision before building).

## Owner (blocked on a third party; see reports/ops/needs-owner.md)
- [owner] New product name and domain without "SAT"; then Google OAuth app, Resend sender and Stripe statement descriptor under it.
- [owner] Operator identity, address, phone, privacy email, and where the operator is established.
- [owner] Lawyer review of the privacy and consent notices, consent ages, trademark footnote, EU/UK lawful basis, Stripe's role, DPDP, retention periods.
- [owner] Written security programme, retention policy, DPIA, and DPAs with Supabase, Resend, Stripe, Render and Desmos.
- [owner] Keys and secrets: Supabase project and keys, Resend key and verified domain, Google OAuth client, Stripe keys and webhook, `TOKEN_SECRET`, `OPS_ALERT_EMAIL`, Desmos production key and terms.
- [owner] Human spot check of the questions the content reviewer set aside (ids in `reports/content/queue.md`).

## Done
- 2026-10-26: Every test suite runs on Windows (item 1). Harness fixes in `tests/`, PGlite in the PC's tools folder. Tester PASS: `reports/testing/2026-10-26-windows-suites-recheck.md` (first run: `reports/testing/2026-10-25-windows-suites.md`).
- 2026-10-25/26: Phase 4c fix rounds 3 and 4, bank integration (release 4, schema 6), bank fix rounds 1 to 3. Reports in `reports/testing/`, `reports/compliance/`, `reports/content/`.
