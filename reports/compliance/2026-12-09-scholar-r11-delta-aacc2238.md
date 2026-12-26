Verdict: PASS WITH NOTES

# Compliance review: ExamStdy release 11, delta f77561ad..aacc2238 (scholar-r11)

- Date: 2026-12-09. Reviewer: satprep-compliance-reviewer. This is not legal advice.
- Base: f77561ad (release 10, passed with notes in `reports/compliance/2026-12-09-scholar-r10-delta-f77561ad.md`). Production after the release 10 deploy = release 10 plus its reports.
- Commits: 3bd14217 (scholar-tests-11), a65d79f1 (scholar-acceptsets-12), 5ab43689 and 0961d177 (merges), b5ccd845, aacc2238.
- Rules applied: ExamStdy owner rules 2026-11-21 (lean compliance, no disclaimers, no downplaying, past papers allowed with year and paper, India-only with 13-17 through a parent, no age or 18+ prompts, never "official", no score/rank/selection promises (CCPA coaching-ad guidelines 2024), founder anonymous).

## Scope

- `git diff f77561ad aacc2238`, 28 files. Shipped code and copy read line by line: `core/strings.js`, `core/qtypes.js`, `core/pyq.js`, `core/loader.js`, `supabase/functions/_shared/plans.json`, `backend.js`, `index.html`, `admin.html`, `checkout.html`, `confirm.html`, `auth/confirm/index.html`, `sw.js`, `content/PYQ.md`, `content/SCHEMA.md`, `tools/validate-content.js`, `tools/content-schema.js`, `tools/build-content.js`.
- Tests (`tests/accept-sets-*.js`, `tests/scholar-r11-test.js`, `tests/payments-test.js`, `tests/p7-*.js`, `tests/minors-launch-flow-probe.js`): checked for user-facing effect only (none).
- Reports read: `reports/dev/2026-12-09-scholar-r11.md`, `reports/dev/2026-12-09-scholar-acceptsets-12.md`, `reports/dev/2026-12-09-scholar-tests-11.md`, `reports/content/2026-12-09-scholar-r11-marathi-proofread.md`.
- For the scholar-tests-11 question: `checkout.js:124-160`, `core/plans.js:79-96, 345-388`, `config.js:57, 100-112`, `supabase/functions/_shared/plans-core.js:123`.

## Owner-rule checks (all pass)

- No age or birth-year prompt and no 18+ wording added. The test changes remove birth years from `addChild` calls; nothing shipped changes.
- No "official" / "अधिकृत" in any new string (`core/strings.js:314-315`). The proofread confirms the Marathi doesn't sound official.
- No promise of scores, ranks or selection. No coverage claim and no downplaying.
- Founder not named anywhere in the delta.
- No new disclaimers required, and none added.

## Findings

### Blocking

None.

### Notes

1. **N1 (note): the accepted-pairs note is true and doesn't sound official. Keep it tied to MSCE's printed key.** `core/strings.js:314` "{body} accepted any of these answers: {sets}." / "{body} पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: {sets}." with {body} = `pyq.byMsce` "MSCE" / "परीक्षा परिषदेने" (`core/strings.js:607`, `core/pyq.js:150-158`).
   - It states a past fact about MSCE's published answer key, attributed to MSCE. It doesn't say "official", doesn't speak for MSCE, and claims nothing about the current exam. Today it is literally true by construction: `tools/validate-content.js:289-303` makes `key.correct` + `acceptSets` match the key file's `printed` entry exactly, and an item of ours names nobody (`q.acceptSetsAny`). No content item uses it yet.
   - Two gaps to close when the first item gets `acceptSets` (content review, not code now):
     - (a) When the key file has no `printed` entry, the validator only warns (`tools/validate-content.js:298`). The note would then name MSCE for sets nobody has checked against MSCE's key. Suggest the content reviewer treats that warning as a stop for any past-paper item, or the developer makes it an error.
     - (b) Provisional keys: the Feb 2020 Class 8 keys are `key_source: "official-provisional"` (`content/PYQ.md:86`). "MSCE accepted" fits a final key. On a provisional-key item it overstates things, and the overstatement is the literally-false case the lean rule still flags. Use `acceptSets` only where MSCE's final key prints the sets, as the acceptsets-12 report already assumes ("MSCE's final key accepts several pairs").
   - Cost: none now. A content-review check later.

2. **N2 (note): naming "MSCE" in the note raises no trademark or affiliation issue.** This is consistent with earlier rulings: Q0 in `2026-12-08-scholarship-only-delta-69a6c1b6.md`, `2026-12-09-scholar-pyq-mr-6-delta-76a03484.md` (the "परीक्षा परिषदेने रद्द केला" note), `2026-12-09-scholar-tables-5-delta-c0a7654b.md` (MSCE exam tags), and the existing `msse.pub.*` strings (`core/strings.js:774-778`).
   - MSCE is named only as the body that set the paper and its key. There is no logo, seal or emblem, no "Government of Maharashtra", and nothing that suggests endorsement. So the Emblems and Names (Prevention of Improper Use) Act 1950 and the State Emblem of India (Prohibition of Improper Use) Act 2005 aren't engaged.
   - MSCE and its exam names aren't College Board/ETS marks.
   - No disclaimer needed (owner rule).

3. **N3 (note): the plans.json change shows users nothing today, and it makes a future claim true.** `supabase/functions/_shared/plans.json:13` sets upsc-pre and mpsc-pre `mockPapers` from 1 to 2, which matches `core/mock.js papers()` (GS I and CSAT; checked by `tests/scholar-r11-test.js` and payments-test 87/0).
   - The count is shown only in the Plans dialog, the upgrade card, the parent plan lines (all gated by `flags().plans`, `core/plans.js:79-96`; PRODUCTION `FEATURES.plans: false`, `config.js:106`, and the preview is forced off, `core/plans.js:90`) and on checkout (`checkout.js:151`). On production, checkout stops first at `checkout.js:138`, because `RAZORPAY_KEY_ID` is empty (`config.js:57`). Both exams are paused as well.
   - The file is publicly fetchable at `/supabase/functions/_shared/plans.json`, but that is data, not a claim shown to users. It holds no price change.
   - The edge functions aren't redeployed by this release. When the owner's pending functions deploy builds from `production`, the server copy gets the same truthful number. No price or product claim is made.

4. **N4 (note): `ph.err.locked1` English singular** (`core/strings.js:794`). Grammar only, with no compliance effect. The Marathi is unchanged.

5. **N5 (note): scholar-tests-11 finding 5 (child-mode Settings > Plan and billing shows the parent's payments with prices) is not reachable on production today.** `core/plans.js:350` hides `#acctBilling` when `!F.plans`, and on PRODUCTION `plans` is false with the paywall preview forced off (`core/plans.js:90`). No payment can exist either, because no checkout can complete (`checkout.js:138`).
   - **Fix before Plans is ever turned on: yes.** Prior rulings P7 F5 and F7 say a child sees no prices. Once prices are set, child mode would list amounts and Razorpay payment references from the parent's account (`core/plans.js:378-381`). That breaks the earlier ruling, and it also shows a child the parent's financial records on a shared device (DPDP Act 2023: personal data of the parent shown beyond its purpose).
   - Suggested fix: in child mode, `billingHtml` shows only the child's own plan line (as p7-retest `childsignin` expects) and no payments list.
   - Add it as a go-live gate for `FEATURES.plans`, next to scholar-tests-11 bug 2 (msse-4/7 not in SELLABLE).

6. **N6 (note): scholar-tests-11 finding 4 (child mode, checkout.html says "Ask your parent or guardian") is reachable on production today, but only by typing the address.**
   - Nothing in the app links to `checkout.html` while Plans is off: the only link is `core/plans.js:322`, behind the Plans dialog. But `checkout.html` is published (render.yaml, `tests/payments-test.js:109`), and `checkout.js` never checks `FEATURES.plans`. In child mode it reaches `checkout.js:135` before the `RAZORPAY_KEY_ID` stop at line 138, and shows "Plans are chosen by a parent / Ask your parent or guardian. They choose plans on their parent page."
   - Risk today: very low. The page names no price, plan or product, and a child would have to type the URL. I don't treat it as a legal problem on production now.
   - **Fix before Plans is turned on: yes, and cheaply.** With Plans on, the same screen is reached from real Buy links. Telling a child to ask a parent about paid plans is the "direct exhortation to ask parents to buy" pattern that the ASCI Code (Chapter III, advertisements addressed to minors) and the CCPA Guidelines for Prevention of Misleading Advertisements 2022 (section 8, advertisements targeting children) address. It also contradicts the earlier ruling P7 F5/F7.
   - Suggested fix: use the neutral `PC.PROBLEM_TEXT.child` "This account can't buy plans." (`plans-core.js:123`) for the `st.child` case at `checkout.js:135`. Optionally have checkout.js stop with "Payments aren't set up yet" when `FEATURES.plans` is false.
   - Cost: about one line plus a test update (p7-retest `minors` already expects it).

## External requests found

No new external requests in the shipped delta. The changed shipped files only bump version strings (`?v=`) and fetch same-origin files (`plans.json?v=4` at `backend.js:170`, `sw.js` SHELL_VERSION 144). No new scripts, fonts, pixels, beacons or CDN calls. The external URLs in the diff are in test files only, and tests aren't part of the site (checked in r10). The existing inventory in `2026-12-09-scholar-r10-delta-f77561ad.md` stands unchanged: Supabase, Google sign-in, Desmos, and Razorpay on checkout.html only (not loaded while `RAZORPAY_KEY_ID` is empty).

## Open questions for the owner or a lawyer

1. Before `FEATURES.plans` is turned on: confirm N5 and N6 are on the go-live list, with scholar-tests-11 bugs 2 (scholarship exams not sellable while the dialog offers them) and 6 (add-child form in p7-retest `consent`, still unexplained; it could matter for the parent-only add-child rule). Source to check: `reports/dev/2026-12-09-scholar-tests-11.md:62-70`.
2. For a lawyer, when Plans goes live: whether the ASCI Code Chapter III (https://www.ascionline.in/the-asci-code/) and the CCPA 2022 misleading-advertisement guidelines, section 8 (https://consumeraffairs.nic.in/), apply to an in-app purchase screen shown to a child. The neutral wording in N6 sidesteps the question either way.
3. Content: when the first `acceptSets` item is proposed (2022 PSS Paper 2 Q50 `72pcyavnwk`, 2021 Q38), confirm the source is MSCE's final key, not a provisional one (N1 b).
