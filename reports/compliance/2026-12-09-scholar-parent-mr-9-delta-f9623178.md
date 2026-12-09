# Compliance review: scholar-parent-mr-9 delta 9be9b511..f9623178 (2026-12-09)

**Verdict: PASS WITH NOTES, delta 9be9b511..f9623178.**

**The combined delta caa6e706..f9623178 is passed** (with this report and the 9be9b511 report read together). Nothing blocks the deploy, and none of the notes is a condition for deploying. This is a compliance review, not legal advice. Nothing here declares the product legally safe.

## Scope
- `git diff 9be9b511..f9623178`, which is round 2 (41cb7b7d) and round 3 (f9623178). Files:
  - `core/strings.js`: 16 `mr` strings, plus one comment;
  - `parent.js`: `lockTime()`, error notes that survive a language switch, and `errText(e, again)`;
  - `tests/i18n-test.js`, `tests/scholar-fixes7-test.js`, `tests/scholar-parent-mr9-test.js`;
  - version bumps: `index.html` (`core/strings.js?v=17`, `parent.js?v=20`) and `sw.js` (SHELL 142);
  - `reports/dev/2026-12-09-scholar-parent-mr-9.md` (Round 2 and Round 3 sections).
- Context I read:
  - my 9be9b511 report;
  - `core/strings.js:786` (`ph.err.busy`), `:816-817`;
  - every `.error` use in `parent.js` (577, 581, 609, 639).
- Rules applied: the owner rules (lean compliance; no "official", no promises, no downplaying, no 18+ wording or age prompts), the DPDP Act 2023 and the College Board mark rules. The service is India-only. English is unchanged in this delta.

## Findings

### Blocking
None.

### The Marathi strings: each one says what the English says
I compared every changed `mr` string with its unchanged English. None adds a claim or loses a promise.

| Key | Result |
|---|---|
| ph.removeBody | "लगेच" is gone. Server and device deletion, "withdraws your consent" and "can't be undone" (पूर्ववत) now match the English exactly. Moving the comma keeps "next time it opens" on devices only. |
| ph.acctNote | "जाहिरात किंवा मार्केटिंग" ("advertising or marketing"). This closes my note 3: the promise now covers marketing, as the English does. Naming advertising adds no new commitment, because advertising is marketing. |
| ph.delBody | पूर्ववत = "can't be undone". It matches. |
| ph.removePlans, ph.delPlans | "परत मिळत नाहीत" = "isn't refunded automatically". Unchanged otherwise. "Contact us about refunds" and "nothing is removed and we tell you" are kept. |
| ph.renews, ph.cancelled | "नूतनीकरण होईल" / "नूतनीकरण होणार नाही" = renews / won't renew. This closes my note 3. They are hidden while `FEATURES.plans` is off. |
| ph.removeQ, ph.removeBtn, ph.removeSure, ph.removed | "{name}'s profile (and all progress)". This is the same act as the English "Remove/delete {name}". `ph.removeSure` still names all progress. |
| ph.v.pinRepeat, ph.v.pinRun | These are the same rules. |
| ph.rep.off | बंद ("Off") for "None". It means the same thing. |
| ph.subKids | "whether and when" progress emails come. True: off is a choice (`ph.rep.off`). It is not a new claim. |
| ph.chCaption | "weakest to strongest" = "weakest first". |

No changed string uses अधिकृत/official, हमी/guarantee, score/rank/selection, लवकरच, coverage downplaying, 18+ or an age prompt.

### Non-blocking
1. **The second exemption (`ph.err.busy`) is confirmed. It is narrow (note, no change).**
   - Where: `tests/i18n-test.js` (the `EXEMPT` map), entry `core/strings.js:786`.
   - What it lets through: the exact English sentence "This child is still being added." and nothing else.
     - It is removed with `split(...).join("")`. The rest of the entry ("Check your children in a moment.") is still checked against every banned pattern.
     - Nothing is exempt on the Marathi side.
     - A test shows that "More exams are being added." appended to the entry would still fail.
   - Why it is not downplaying: the sentence is parent.js's released error for a request still in progress. It says nothing about coverage, as I ruled in 9be9b511 note 4.
   - The owner rule bans "more being added" style coverage wording. This sentence is a status message, and it is not false.
2. **The `ph.identity` exemption is now exact-phrase. This closes 9be9b511 note 2 (note).**
   - Only "identifiable adult" and "ओळख पटवता येणारी प्रौढ व्यक्ती" are stripped.
   - Tests check that both phrases are still in the entry, and that "Adults only" or "फक्त प्रौढांसाठी" added to it would still fail.
3. **`tests/scholar-fixes7-test.js` change: acceptable (note).** The regex now accepts `${T("ph.code")}` as well as the literal "Code". Its other checks are unchanged: no "Born", no `k.birthYear`, and the 13-17 box and `ageBand` stay. So the no-birth-year check is not weakened.
4. **Round 3 code: nothing new is collected, stored or sent (note).**
   - `lockTime()` only formats the existing `lockedUntil` locally, as the 24-hour clock in Marathi. English is the released expression.
   - Error text is kept on the form element (`form._phErr`), in page memory only. There is no new `localStorage`/`sessionStorage` key, `fetch`, beacon, URL, script or font.
   - PIN boxes are still not filled back in after a redraw. `formState` reads every named field into memory during a redraw, as it did before this delta. The restore step doesn't write values back into password boxes, and nothing is persisted.
   - `errText(err, true)` stops a redraw from triggering the parent-locked hand-off a second time. This is a behaviour safeguard, not a data change.
   - Error notes are written with `textContent`, so no new HTML-injection path.
5. **Carried, unchanged:**
   - 9be9b511 note 5: the College Board/NMSC footer stays on the parent page until the Exams list is cut to the scholarship packs. Make both changes in one release.
   - 9be9b511 note 1 (optional "संरक्षक" style) is still open, for the Marathi reviewer only.

## External requests found (delta)
None added. The only changed `<script>` tags are local version bumps (`core/strings.js?v=17`, `parent.js?v=20`), plus `SHELL_VERSION 142`. The existing set is unchanged: Supabase, Render, Resend, Google sign-in, Desmos when the calculator opens, and Razorpay on checkout only.

## Conditions
None for this deploy. Follow-ups:
1. Footer and Exams list, in the same release (carried note 5).
2. Optional: the proofreader's suffix joining on Devanagari names. This is style only, not compliance.

## Open questions for the owner or a lawyer (carried, still open)
1. Do any production `child_profiles` rows have a non-null `birth_year`? (`privacy.html` says "We never collect a child's … birth year".)
2. Did any legacy parent add a child with msse-4 or msse-7 selected after 29 November? Those consent records would carry a likely-false `13-17`.
3. For a lawyer, before 13 May 2027 (DPDP Rules, Rule 10): on the scholarship path the child practises on the parent's own account and no child consent record exists. Is that enough as verifiable parental consent?
