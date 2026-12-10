# Marathi proofread: release 31, `mk.res.auto`

> Recorded verbatim by the operator from xp-quality-reviewer's returned text. The replacement was applied by the operator on scholar-r31 (core/strings.js and the test constant in tests/scholar-r22-test.js; the source comment now cites mk.submit / mk.submitQ). Per the reviewer, no second proofread is needed.

**Date:** 2026-12-10
**Source:** `core/strings.js` line 634 at a9395a33 (read-only)
**Where it shows:** one " · " part of the results meta line (`core/mock.js` line 1027). The line reads: date · ["Mini mock: n questions"] · this part. It appears after any timed paper that was submitted when time ran out. That covers both practice mocks and timed past papers (`e.pyq`).

| | Text |
|---|---|
| en | Submitted automatically when time ran out |
| mr (as built) | वेळ संपल्यावर प्रश्नपत्रिका आपोआप जमा झाली |
| **mr (replacement)** | **वेळ संपल्यावर उत्तरपत्रिका आपोआप जमा झाली** |

## Verdict: FAIL. Change one word: प्रश्नपत्रिका becomes उत्तरपत्रिका.

## Findings

1. **Which word: उत्तरपत्रिका, not प्रश्नपत्रिका.**
   - **Meaning:** what gets handed in is the student's answers. In Maharashtra schools and in the scholarship exam itself, people say "उत्तरपत्रिका जमा करा / जमा झाली". "प्रश्नपत्रिका जमा झाली" literally says the question paper was handed in. Parents will understand it, but it is the wrong noun for this action.
   - **Consistency with what the student clicked:** the two submit strings the student actually sees both use उत्तरपत्रिका. These are the button `mk.submit` ("उत्तरपत्रिका जमा करा", line 714) and the confirm dialog `mk.submitQ` ("उत्तरपत्रिका जमा करायची?", line 614). The results line should match the button and dialog the student just used.
   - **Elsewhere in the app,** प्रश्नपत्रिका means "the paper as a set of questions": `mk.follows`, `pyq.take`, `pyq.loadFail`, `lp.more`, and "मागील प्रश्नपत्रिका". It is right there and stays as it is.
   - The developer's precedent, `mk.rule.end` ("…प्रश्नपत्रिका जमा होते"), is the one place where प्रश्नपत्रिका is used with जमा. It is the exception, not the rule (see the advisory below).

2. **Grammar:** fine as written, and still fine with the replacement. उत्तरपत्रिका is feminine like प्रश्नपत्रिका, so "जमा झाली" agrees. "वेळ संपल्यावर" ("when time ran out") is natural and matches `mk.rule.end`. "आपोआप" ("automatically") matches the app's existing word for it (`eh.auto`, `set.auto`, and the billing notices).

3. **"जमा":** correct. It is the app's established word for submit (`mk.yesSubmit`, `mk.submitNote`, `mk.submit`, `mk.rule.end`), and it is better for parents than "सबमिट".

4. **Says no more than the English:** it says that the paper was submitted, automatically, when time ran out. It makes no claim about saved answers or marks. The English has no full stop and neither does the Marathi, which is right for a " · " part.

5. **Natural, parent-facing register:** yes. It is a short, plain past-tense statement. It reads fine after a date and after "Mini mock: n questions".

## Follow-up the developer must make with the fix
- The test pins the exact Marathi text in `tests/scholar-r22-test.js` line 73 (the `AUTO.mr` constant). Update it to the replacement string at the same time.
- The comment at `core/strings.js` line 633 cites `mk.rule.end` as the precedent. It would be better to cite `mk.submit` and `mk.submitQ` for उत्तरपत्रिका जमा.

## Advisory (outside this release's scope, not blocking)
`mk.rule.end` (line 594) is the only string that uses प्रश्नपत्रिका with जमा: "वेळ संपल्यावर जतन केलेल्या उत्तरांसह प्रश्नपत्रिका जमा होते." To match the rest of the app, a later touch-up could change it to "वेळ संपल्यावर जतन केलेल्या उत्तरांसह उत्तरपत्रिका जमा होते. त्याआधी जमा करायची असल्यास:". This should be tracked as a separate content touch-up. It is not a condition of this verdict.

**Result:** FAIL. Replace `mk.res.auto` mr with **वेळ संपल्यावर उत्तरपत्रिका आपोआप जमा झाली** and update the matching test constant. With that one change the string passes, and no second proofread is needed.
