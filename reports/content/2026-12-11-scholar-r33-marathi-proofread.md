# Marathi proofread: release 33 (`mk.rule.end`, mini mock count, printed-number header)

**Date:** 2026-12-11
**Source:** `origin/scholar-r33` at 2388fe2f (read-only). Diff read: `git diff a1e69086 -- core/strings.js core/mock.js`. Also read: `reports/dev/2026-12-11-scholar-r33.md`.
**Standard:** the same as `reports/content/2026-12-10-scholar-r31-marathi-proofread.md`. Each string is checked in the place it shows, for consistency with the string table, natural parent-facing register, and saying no more and no less than the English. The owner rule also applies: nothing that downplays (no "coming soon", "early" or "so far").

## Verdict: FAIL. Change one string: `mk.miniTag`.

| Key | en | mr (as built) | Result | **mr (replacement)** |
|---|---|---|---|---|
| `mk.rule.end` (changed) | When time runs out, the paper is submitted with your saved answers. You can submit earlier with | वेळ संपल्यावर जतन केलेल्या उत्तरांसह उत्तरपत्रिका जमा होते. त्याआधी जमा करायची असल्यास: | PASS | (no change) |
| `mk.miniCount` (new) | Mini mock: {n} questions | छोटी सराव परीक्षा: {n} प्रश्न | PASS | (no change) |
| `mk.miniCountLead` (new) | Mini mock: {n} questions. | छोटी सराव परीक्षा: {n} प्रश्न. | PASS | (no change) |
| `mk.miniTag` (new) | Mini · {n} questions | छोटी · {n} प्रश्न | **FAIL** | **छोटी सराव परीक्षा · {n} प्रश्न** |
| `q.of` header ("प्रश्न ७१ / ७५") | Question 71 of 75 | प्रश्न {n} / {total} | PASS | (no change) |

## Findings

### 1. `mk.rule.end`: PASS
- **Where it shows:** the last rule on a paper's start screen (`core/mock.js` line 504). The English is "… You can submit earlier with **Submit**." The bold button name is translated by `mk.submit` ("उत्तरपत्रिका जमा करा"), and the full stop after it stays. In Marathi the line reads:
  > वेळ संपल्यावर जतन केलेल्या उत्तरांसह उत्तरपत्रिका जमा होते. त्याआधी जमा करायची असल्यास: **उत्तरपत्रिका जमा करा**.
- **Reads right before the button:** "If you want to submit before that: [Submit the answer sheet]." The colon introduces the button name cleanly. The repeated जमा (जमा करायची … जमा करा) is the natural way to point at a button that has the same verb. It is not clumsy. The trailing full stop after the bold label is acceptable, and it matches how `mk.rule.choose` / `mk.rule.save` end around their bold button names.
- **Grammar:** जमा करायची is feminine and agrees with the implied उत्तरपत्रिका. होते (habitual present) fits a rule statement, the same as the English "is submitted".
- **Consistency:** उत्तरपत्रिका जमा now matches `mk.submit`, `mk.submitQ` and `mk.res.auto`. This closes the r31 advisory. प्रश्नपत्रिका is no longer paired with जमा anywhere in the table.
- **Scope:** it says no more than the English. Both mention the saved answers, automatic submission at time-up, and the option to submit earlier.

### 2. `mk.miniCount`, `mk.miniCountLead`: PASS
- **Where they show:** the paper's tag during the test (`mkMiniTag`), one " · " part of the results meta line, and the start screen's bold lead (with a full stop, then the English second sentence the dev report notes).
- **Term consistency:** "छोटी सराव परीक्षा" is exactly `mk.mini` and `mk.startMini`. "सराव परीक्षा" is the app's single word for a mock everywhere the student sees one: `mk.cardTitle`, `mk.mockTest`, `mk.yourMocks`, `mk.start`, `nav.tests`, `chart.mock`, `eh.mock`. "नमुना" appears only in `ph.inbox` (a dev-only, `dom: false` string), and it must not be brought in here. The strings are consistent.
- **Number:** "{n} प्रश्न" is right for any n. प्रश्न doesn't change in the plural, so no singular entry is needed.
- **In context:** the results line reads "<date> · छोटी सराव परीक्षा: १२ प्रश्न · वेळ संपल्यावर उत्तरपत्रिका आपोआप जमा झाली" (the r33 test pins this). It reads naturally. The colon-then-count pattern is normal Marathi UI style.
- **No downplaying:** छोटी here describes size (fewer questions, with the time scaled to match), as "mini" does. It does not suggest the paper is a preview, provisional or unfinished. No "लवकरच", "सुरुवातीचे" or "आतापर्यंत" wording appears.

### 3. `mk.miniTag`: FAIL. Replace with **छोटी सराव परीक्षा · {n} प्रश्न**
- **Where it shows:** a tag after the paper label in the "तुमच्या सराव परीक्षा" history list (`core/mock.js` line 426). It looks like: `<date> <paper label> [छोटी · १२ प्रश्न]`.
- **Problem:** "छोटी" is a feminine adjective with no noun after it. English "Mini" works alone as a clipped prefix that people know ("mini mock"). Marathi छोटी alone reads as "small (f.) · 12 questions": small what? A parent scanning the list has to work out that it means the mini mock. It is the only place in the table where छोटी appears without its noun. The dev report itself raised this as a question for the proofreader.
- **Why not "छोटी परीक्षा":** it would bring in a third form of the term. The app says "छोटी सराव परीक्षा" everywhere else (`mk.mini`, `mk.startMini`, and the two new count strings). Using the full term keeps the tag word-for-word the same as the test-screen tag and the results line the student has already seen for that paper.
- **Length:** "छोटी सराव परीक्षा · १२ प्रश्न" is 4 words. It is the same length as `mk.miniCount`, which already fits as the in-test tag, and the history tag wraps inside `mk-hist-text`. No layout risk is expected, but the tester should look at it at 360 px.
- **Replacement (exact):** `"mk.miniTag": { en: "Mini · {n} questions", mr: "छोटी सराव परीक्षा · {n} प्रश्न" }`

### 4. Printed-number header "प्रश्न ७१ / ७५" / "Question 71 of 75": PASS, no wording change
- **Marathi:** "प्रश्न ७१ / ७५" is the usual way to write "question 71 out of 75" in Marathi exam material and apps. The 71 is the number printed on the paper, and ७५ is the paper's printed total. A child who has the printed paper or the answer key in hand, or a stem that says "प्रश्न क्र. ६७ ते ७१", sees matching numbers. This is clearer than a place number would be.
- **English:** "Question 71 of 75" reads the same way, as the 71st question of a 75-question paper. As the dev report says, a served count ("of 74") next to a printed number would be the misleading choice.
- **Would it mislead?** Not materially. The served count (74) and the reason ("१ प्रश्न … रद्द केला") are on the paper's card and meta line before the student starts. On the test screen, the palette shows 74 buttons and skips the missing number (… ११, १३ …). So the student can see that one number is missing, and the header never claims 75 questions are served. The header reads the same with any number missing, including the last one. For example, if a paper's last printed question is dropped, the final screen reads "प्रश्न ५९ / ६०". The palette and the Submit button still make it clear that this is the end.
- **Not recommended:** wording such as "प्रश्न क्र. ७१ (एकूण ७५)" or "छापील क्र." adds words to every question header in practice mocks and past papers (it is the shared `q.of`) for a case the palette already explains.
- **Advisory, not blocking:** if the tester sees students confused at a final gap, a later release could add a palette footnote using the existing `pyq.dropped1` wording (e.g. "प्रश्न १२: १ प्रश्न परीक्षा परिषदेने रद्द केला"). It is not needed for this release.

## Follow-up the developer must make with the fix
- `core/strings.js` line 642: set `mk.miniTag` mr to **छोटी सराव परीक्षा · {n} प्रश्न**.
- `tests/scholar-r33-test.js` pins the old text at line 41 (the strings constant) and line 219 (`tr.tag === "छोटी · १२ प्रश्न"`). Change both to the replacement (line 219: `"छोटी सराव परीक्षा · १२ प्रश्न"`).
- The comment at `core/strings.js` lines 637–639 can stay. It already says "छोटी सराव परीक्षा" as `mk.mini`.

**Result:** FAIL. Replace `mk.miniTag` mr with **छोटी सराव परीक्षा · {n} प्रश्न** and update the two test pins. `mk.rule.end`, `mk.miniCount`, `mk.miniCountLead` and the printed-number header pass as built. With that one change, release 33's Marathi passes and no second proofread is needed.
