# Compliance review: scholar-parent-mr-9 delta (2026-12-09)

**Verdict: PASS WITH NOTES, delta caa6e706..9be9b511**

No blocking findings. The notes are optional wording improvements, and none of them is a condition for deploying. This is a compliance review, not legal advice. Nothing here declares the product legally safe.

## Scope
- `git diff caa6e706..9be9b511` on branch `scholar-parent-mr-9`. The code delta is e9ccef0a..9be9b511. The candidate also drops the e9ccef0a gate reports, because the branch was cut before they were committed. The operator should make sure they survive the merge.
- Files changed: `parent.js`, `core/strings.js` (111 `ph.*` entries, lines 774-905), `tests/i18n-test.js`, `tests/scholar-parent-mr9-test.js`, `styles.css`, `sw.js`, and the version bumps in `index.html`, `admin.html`, `auth/confirm/index.html`, `checkout.html`, `confirm.html`, `privacy.html` and `trademarks/index.html`.
- Context I read:
  - the dev report `reports/dev/2026-12-09-scholar-parent-mr-9.md`;
  - my rulings 35111c60 and e9ccef0a (read from caa6e706);
  - `backend.js:2704` (removeChild);
  - `supabase/functions/family/index.ts:218-234`;
  - `privacy.html:175`;
  - `packs/registry.js`;
  - `config.js:106`;
  - `index.html:1238-1249`.
- Rules applied: the owner rules from the brief, the DPDP Act 2023 and the College Board mark rules. The service is India-only.

## Findings

### Blocking
None.

### Non-blocking
1. **`ph.identity` Marathi is accurate and stays within the no-18+ rule (note, no change).** `core/strings.js:812`, drawn at `parent.js:282`.
   - The Marathi says the same as the approved English (`parent.js:283`), clause for clause:
     - "भारतीय कायद्यानुसार … याची खात्री आम्हाला करावी लागेल" carries the same future obligation as "Indian law will ask us to confirm".
     - "ओळख पटवता येणारी प्रौढ व्यक्ती" is "identifiable adult". That matches the wording of DPDP Rules, Rule 10.
     - "तुमची ओळख आणि वय निश्चित करायला सांगू" is "we'll ask you to confirm your identity and age".
     - "मे २०२७ पूर्वी", "डिजिलॉकरद्वारे" and "थांबवल्या जातील आणि नंतर हटवल्या जातील" match the English.
   - Like the English, it describes a future legal check on the parent. It doesn't say the product is adults-only, and it asks nothing now. So it is not 18+ wording and not an age prompt.
   - Optional style point for the Marathi reviewer: "संरक्षक" for guardian is understood. Statutory Marathi more often uses "पालक" or "कायदेशीर पालक". This is not a compliance issue.
2. **The `tests/i18n-test.js` exemption is acceptable, but the Marathi side is broader than the English side (note, optional tightening).** `tests/i18n-test.js:73-76`.
   - The exemption is keyed to `ph.identity` only, and every other banned pattern (18+, "eighteen", the downplaying words, सोपे) still runs on that entry.
   - On the English side, `\badult\b` strips only the singular "adult", so "adults" (as in "adults only") would still be caught.
   - On the Marathi side, `प्रौढ` is stripped as a substring. A future edit such as "फक्त प्रौढांसाठी" ("adults only") in this entry would pass unnoticed.
   - `tests/scholar-parent-mr9-test.js` pins the entry's English to parent.js, but it doesn't pin the Marathi.
   - Suggested tightening: strip the exact phrases "identifiable adult" and "ओळख पटवता येणारी प्रौढ व्यक्ती" instead of the bare words. Not required for this release.
3. **The remove and delete wording: the meaning matches, with two small differences (note).**
   - `ph.removeBody` (`core/strings.js:860`, `parent.js:392`): the Marathi adds "लगेच" (at once) for deletion on our servers.
     - That is more than the English says, but it is true. The family function deletes the child's auth user synchronously (`supabase/functions/family/index.ts:231`, mock `backend.js:2704`), and `privacy.html:175` already says data goes "straight away" with no backups.
     - The Marathi also makes clear that "next time it opens" applies to devices only, which is how the English reads too. No change needed.
     - "It withdraws your consent for them" and "It can't be undone" are translated exactly.
   - `ph.removePlans` (`:862`), `ph.delBody` (`:882`) and `ph.delPlans` (`:883`) say exactly what the English says, no more and no less. That covers the monthly plan cancelled now and not renewing, the yearly plan ending with the profile or account, no automatic refund with "contact us", and nothing removed if a cancel fails, with the parent told. The plan paragraphs only show with `FEATURES.plans` on, and it is `false` (`config.js:106`), so parents can't see them today.
   - `ph.acctNote` (`:873`): "जाहिरातींसाठी" means "for advertising", which is a little narrower than "marketing". That would cover, for example, promotional emails to the parent that use the child's data. The Marathi promise is weaker, not false, so no rule requires a change. If you want an exact match, use "जाहिरात किंवा विपणनासाठी".
   - `ph.renews` / `ph.cancelled` (`:846`, `:851`): "पुढे सुरू राहील" / "पुढे सुरू राहणार नाही" ("will continue" / "won't continue") is softer than "renews". It could be read as access ending at once on "Cancelled", although the "until {t}" date is shown next to it. These lines are hidden while plans are off. Before plans go live, consider "{t} रोजी नूतनीकरण होईल" / "नूतनीकरण होणार नाही".
4. **No "official", no promises, no downplaying, no age prompts (note).**
   - The scan found no "official"/"अधिकृत", "guarantee"/"हमी", "coming soon"/"लवकरच", score, rank or selection wording in any `ph.*` entry. The new test enforces the first two (`tests/scholar-parent-mr9-test.js:80`).
   - `ph.noExams`, `ph.noPractice` and `ph.vNone` describe the child's own state ("अजून … नाही"), not product coverage, so they don't break the downplaying rule.
   - `ph.err.busy` ("नोंद अजून होत आहे") describes a request in progress.
5. **The College Board/NMSC footer on the parent page stays for now; it is not a finding (note).** `index.html:1248`.
   - The owner rule keeps the footnote on pages that use SAT/PSAT marks. The parent page still can.
   - The Exams form and child cards list every catalog pack with `minorsExpected: true`. That includes `sat` ("PSAT and SAT practice", described with PSAT/NMSQT®, PSAT™ 10 and SAT®; `packs/registry.js:15`), which is `paused` but not filtered out by `catalog()`. Any child who already has `sat` selected shows that name on the card.
   - So removing the footer now would leave a page that shows the marks without the notice. Removing it is only right together with the product change the dev flagged: stop offering paused/non-scholarship packs on the parent page. Do both in the same follow-up release.
6. **Privacy: no new data, storage or requests (note).**
   - parent.js only reads `I18N.lang()` and redraws on `I18N.onChange`. The switch is core/i18n.js's existing `switchHtml`, with its existing language preference storage, and `core/i18n.js` is not in this delta.
   - The diff adds no `localStorage`/`sessionStorage` key, `fetch`, beacon, URL, script or font. Saved data and keys are unchanged.
   - Names and email go through `esc()` before `T()`. The one exception, `ph.removed`, uses `textContent`.
   - The CSS header wrap has no compliance effect.

## External requests found (delta)
None added. The only changed `<script>`/`<link>` tags are local version bumps (`core/strings.js?v=16`, `parent.js?v=19`, `styles.css?v=81`), plus `SHELL_VERSION 140`. The existing set is unchanged: Supabase, Render, Resend, Google sign-in, Desmos when the calculator opens, and Razorpay on checkout only.

## Conditions
None for this deploy. Follow-ups, in priority order:
1. Before plans go live, consider the `ph.renews` / `ph.cancelled` wording in note 3.
2. When the parent page's Exams list is cut to the scholarship packs, remove the College Board footer in the same release (note 5).
3. Optional: the `ph.acctNote` exact-match wording (note 3) and the exemption tightening (note 2).

## Open questions for the owner or a lawyer (carried, still open)
1. Do any production `child_profiles` rows have a non-null `birth_year` (`privacy.html` "We never collect a child's … birth year")?
2. Did any legacy parent add a child with msse-4 or msse-7 selected after 29 November? Those consent records would carry a likely-false `13-17`.
3. For a lawyer, before 13 May 2027 (DPDP Rules, Rule 10): on the scholarship path the child practises on the parent's own account and no child consent record exists. Is that enough as verifiable parental consent?
