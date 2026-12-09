# Compliance review: scholar-lows-4 (backlog 0e), delta 77854823..1dec4f95

**Verdict: PASS** for exactly 77854823..1dec4f95 (branch `scholar-lows-4`). Nothing blocks and no code change is required. On the reviewer's own scale this is CLEAR WITH NOTES (three notes).

- **Reviewer:** satprep-compliance-reviewer
- **Date:** 2026-12-09
- **Base:** production 77854823 (scholar-fixes-3, passed in `reports/compliance/2026-12-09-scholar-fixes-3-delta-7f28f370.md`)
- **Rules applied:** the ExamStdy owner rules of 2026-11-21 (lean compliance, no disclaimers, no downplaying, never "official" about ExamStdy, no score, rank or selection promises under the CCPA coaching-ad guidelines 2024, no age prompts, founder anonymous), plus the College Board, ETS and GRE mark rules.

This review points out compliance risks. It is not legal advice.

## Scope
- `git diff 77854823 1dec4f95` for the shipped files: `core/report.js`, `core/strings.js`, `styles.css`, `index.html`, `admin.html`, `sw.js`.
- Read for intent only: `reports/dev/2026-12-09-scholar-lows-4.md`, `tests/scholar-lows4-test.js`, and `reports/deploy/2026-12-09-scholar-fixes-3-production.md` (also in the range, not shipped copy).
- For context at 1dec4f95: the dialog markup and `open()`/`submit()` in `core/report.js:205-320`, the global `[hidden]` rule (`styles.css:3`), the home nav markup (`index.html:342-344`).
- Not touched by the delta: `privacy.html`, `consent.js`, `account.js`, `brand.js`, `supabase/`, pack and question data, the trademarks page.

## Focus checks

### 1. Report dialog: nothing a user needs is removed
- After a successful or rate-limited send, the reasons the user didn't pick are now hidden as well (`core/report.js:310`). What stays: the title and X, the legend, the picked reason (disabled), the status line (thanks, or the rate-limit message, `role="status"`) and Close.
- The hidden reasons are unselected choices for a form that can no longer be submitted. They carry no notice, consent, privacy or legal text. The status message, which is the only new information after Send, stays visible.
- On a failed send (not rate-limited), nothing is hidden, so the user can still retry with the full form.
- `open()` unhides every reason (`core/report.js:264`), so each new report shows the full form, with the privacy line wherever free text is allowed. Child practice is unchanged (reason only, no comment box).
- This is consistent with the previous review, which accepted hiding the privacy line after Send.

### 2. New Marathi strings: accurate, and within the owner rules
| Key | Marathi | Meaning | Check |
|---|---|---|---|
| `update.ready` | "{brand} ची नवी आवृत्ती तयार आहे." | "A new version of {brand} is ready." | Accurate |
| `update.reload` | "पुन्हा उघडा" | "Open again" (reload) | Accurate enough for the action; a UI wording choice, not a legal issue |
| `update.dismiss` | "बंद करा" | "Close" | Accurate |
| CSS label | "प्रश्न: " (`\092A\094D\0930\0936\094D\0928`) | "Question(s): " | The escapes decode to प ् र श ् न, which is correct |
| `plan.new` / `plan.newN` | "अजून फारसा सराव न झालेला घटक: {name}." (+ " ({n} सोडवले)") | "A chapter you haven't practised much yet: {name}." | Accurate |
| `plan.weak` | "अलीकडचा सर्वात कच्चा भाग: {name}. शेवटच्या {n} प्रश्नांपैकी {pct} बरोबर." | "Weakest area lately: {name}. {pct} right out of your last {n} questions." | Accurate; same facts as the English |
| `plan.sharp` | "तयारी टिकवा: {name}. शेवटच्या {n} प्रश्नांपैकी {pct} बरोबर." | "Keep it sharp: {name}. {pct} right out of your last {n} questions." | Accurate |

- No "official" (अधिकृत) wording anywhere in the added strings.
- No score, rank, selection or result promise. `{pct}` is the student's own past accuracy, not a predicted score.
- No downplaying. "अजून फारसा सराव न झालेला" describes the student's own practice, not how much of the syllabus the product covers, so the owner's downplaying rule doesn't apply.
- No age or birth-year prompt, and no personal or founder name.

### 3. CSS: no effect on legal links or notices
- `.home-nav-link` gets `min-width: 44px; justify-content: center` (`styles.css:3910`). The class is used only by the three in-page jump links (Exams, How it works, Why {brand}; `index.html:342-344`). The Privacy and Trademarks links are not in this nav, and their styles are unchanged. The change only enlarges a target, and it hides nothing.
- The stacked-table label moved to a variable (`styles.css:4125-4130`). This is text only, inside data tables, and no legal or notice text is involved. The `.mk-table`/`.pl-table` opt-outs are unchanged.
- No rule hides, shrinks or recolours any footer, footnote, privacy, consent or trademark element.

### 4. Trademarks
- No changed or added copy uses SAT, PSAT, PSAT/NMSQT, College Board, ETS or GRE marks. The SAT pack script tag in `index.html` is unchanged, apart from the version bumps of other files.

### 5. External requests
None new (see below).

## Findings

1. **N1 (note): the report dialog's post-Send state is acceptable.** Hiding the unpicked reasons removes no information a user needs, and no notice or legal text is involved. No action. Rule: none applies. This is a UI-only change.
2. **N2 (note, pre-existing, product accuracy and not legal): the stacked-table label on non-question columns.** The developer reports that on the runner results table the first cell is the "Right" column, so it reads "प्रश्न: ५ / १०" ("Questions: 5 / 10"), and on the pyq year table it prefixes a "Take timed paper" link. That was already the case in English, and this delta only translates it. It's an in-app label. It makes no advertising claim and it isn't literally false about the product, so it isn't a legal problem. The developer's suggested opt-out (like `.mk-table`) is an optional follow-up.
3. **N3 (note): carried items.** N1, N2 and N4 of the 7f28f370 review (`estimated: false` validator, the pattern line staying true, passage-set bucketing) are unaffected by this delta and stay as backlog notes. N3 there (keep `parent.js:221`, `index.html:163` and `privacy.html:119` in step) is unaffected too, because none of those lines changed.

## External requests found
None new. The delta adds no external origin, script, font, stylesheet, `url()`, pixel, beacon or `fetch`.
- `index.html`: same-origin `?v=` bumps only (strings.js v12, report.js v8, styles.css v77).
- `admin.html`: report.js v8 and styles.css v77.
- `sw.js`: SHELL_VERSION 133. Its comment still states that cross-origin requests go to the network.
- The test file uses only `http://127.0.0.1:<port>` and is not shipped.

The inventory is unchanged from earlier reviews: Supabase (Mumbai) for auth, sync and first-party counts, and Desmos for the paused SAT/JEE practice only.

## Open questions for the owner
None blocking.
1. Optional (N2): should the stacked-table "Questions: " / "प्रश्न: " label be switched off on tables whose first column isn't a question count (runner results, pyq year table)? This is product polish, not a legal requirement.
