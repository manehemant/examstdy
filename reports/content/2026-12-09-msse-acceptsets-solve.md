# Blind solve: msse-intel:72pcyavnwk (MSCE 2022 PSS Paper 2 Q50), acceptSets check

- Date: 2026-12-09. Solver: independent blind solver. Worktree `.claude/worktrees/accept-content`, branch `msse-acceptsets-content` @ fd578e46. Nothing in `content/` was edited. Nothing was committed.
- Item: `content/msse-intel/pss-pyq-2022.jsonl`, `34 : 91 : : 27 : ?` (select two). Options as stored (en = mr): 1 = 351, 2 = 315, 3 = 347, 4 = 117.

**Verdict: AGREE** on the scoring: `key.correct` [0,2] plus `acceptSets` [[0,3],[2,3]] equals MSCE's final key `1&3|1&4|3&4`, in both languages.
**Text finding (factual-error, author fix needed before promotion):** the claim "no rule was found that gives 347" is false. A rule as simple as the ×13 rule gives 347 (see below). It appears in `key_dispute`, both explanations and `notes`.

## 1. Keyless copy

- `tools/` has no key-stripping script (searched for strip, keyless and blind). I wrote one in scratch, `%TEMP%\accept-solve\strip.js`. It drops `key`, `acceptSets`, explanation, hint, notes, review, revisions, `key_dispute`/`key_disputed` and any field matching key, rational, explan or dispute, at every level. It also shuffles the options (perm [0,1,3,2]).
- **Leak, disclosed:** the third `provenance.sources[].ref` quotes the key ("1 & 3 or 1 & 4 or 3 & 4") in free text, and my copy did not drop it. I saw that string before I solved. It names positions in the original order, and my copy was shuffled, so it didn't point me at values. The rules below come from arithmetic and an exhaustive search, not from the key. Future strip scripts should also drop `provenance.sources[].ref` for PYQ items, or the blind solve isn't fully blind.

## 2. Solve (digits a = 3, b = 4 give 91; a = 2, b = 7 give ?)

| Option | Rule that fits 34 : 91 | Gives for 27 | Defensible? |
| --- | --- | --- | --- |
| 351 | a³ + b³ = 27 + 64 = 91 | 8 + 343 = 351 | Yes. The cleanest rule. |
| 117 | (a + b) × 13 = 7 × 13 = 91 | 9 × 13 = 117 | Yes, but 13 is a constant picked to fit. |
| 347 | aᵃ + b³ = 3³ + 4³ = 91 (first digit raised to itself, plus second digit cubed) | 2² + 7³ = 4 + 343 = **347** | Yes, at the same level as ×13. It is asymmetric and works only because aᵃ = a³ when a = 3. This is very likely the rule MSCE accepted. |
| 315 | none found | - | No |

- Exhaustive search (`%TEMP%\accept-solve\search.js`): all forms X^Y ± Z^W and X·Y + Z·W over {a, b, a+b, ab, b−a, 10a+b, 10b+a, 1, 2, 3}, plus k·X + c for k ≤ 40 and |c| ≤ 40. Every hit with f(3,4) = 91 that lands on an option gives only 351 (a³+b³), 347 (aᵃ+b³) or 117 ((a+b)·13). Nothing gives 315.
- The pairs I can defend are therefore any two of {351, 347, 117}: 1&3, 1&4 and 3&4. Those are exactly MSCE's three pairs, which also explains why MSCE accepted them: three rules, two to pick. On its own terms the item is still ambiguous (three valid answers for "select two"). acceptSets handles that in full papers.

## 3. Comparison with the key

- `key.correct` [0,2] = 351 & 347 = "1&3", the same as `rows["50"]` "1&3" in both key files.
- `acceptSets` [0,3] = 351 & 117 = "1&4". [2,3] = 347 & 117 = "3&4".
- `content/_pyq-keys/msce-pss-2022-p2-marathi-medium.json` and `-english-medium.json` both have `printed["50"]` "1&3|1&4|3&4". correct ∪ acceptSets covers that set exactly, with no extra or missing pair.
- Indices in both languages: en and mr `options` are identical and in the same order (351, 315, 347, 117), so every index points at the same value in both. `fixedOrder: true` keeps that order when served.
- I couldn't re-open the booklet or key PDFs. The PDF fetched, but there is no page renderer and the text is compressed. I relied on the key files, the import's reading and the author's note, which agree.

## 4. Text checks (key_dispute, notes, explanation en/mr)

| Field | Claim | Check |
| --- | --- | --- |
| `key_dispute` | 351 and 117 follow a rule; "no rule was found that gives 347, yet MSCE's final key accepts it"; full papers give full marks for any of the three pairs; out of practice | Scoring and practice parts are **true**: `build-content.js` sets `kd`/flag 2 for key_disputed, which keeps it out of practice, and emits `ac` from acceptSets, which `core/qtypes.js` accepts. The 347 part is **false**: aᵃ + b³ gives it. |
| `content.en.explanation` | "Two rules fit 34 : 91 ... no rule was found that gives 347" | Pairs listed correctly. "Two rules" and "no rule ... 347" are **false**. |
| `content.mr.explanation` | Same as en ("दोन नियम ... 347 देणारा नियम सापडला नाही") | Consistent with en, with the **same error**. |
| `notes` | key.correct is the first pair, acceptSets lists 1&4 and 3&4, all three scored; "key_disputed is kept because no rule gives 347" | First part **true**. The stated reason is **false**. |
| `revisions[rev 3].note` | "key_disputed kept (no rule found for 347)" | A historical log entry; leave it. Correct it in the next revision. |
| hint (en, mr) | "Split the first number into its digits and try a few ways of combining them" | Passes the hint-plus-options test. It suggests a method only and names no rule, so it leaves all four options open. No giveaway. |
| level | hard, toughness 4 | Fits. Three competing rules and a pick-two answer; doesn't play medium. |
| no-solve cues | - | None. 351/315 and 347/351 are near-twins only by digits, which doesn't decide anything. |

## 5. Suggested fix (author)

- **en explanation:** "Three rules fit 34 : 91. (a) Sum of the cubes of the digits: 3³ + 4³ = 91, so 2³ + 7³ = 351. (b) Sum of the digits × 13: 7 × 13 = 91, so 9 × 13 = 117. (c) First digit raised to itself plus the second digit cubed: 3³ + 4³ = 91, so 2² + 7³ = 347. The question asks for two, so MSCE's final key accepts any two of 351, 347 and 117."
- **mr explanation:** the same in Marathi; a human proofreads it (tr.status stays draft).
- **key_dispute:** "Three rules fit 34 : 91 (2³ + 7³ = 351; (2 + 7) × 13 = 117; 2² + 7³ = 347), but the question asks for two, so it has no single correct pair. Full papers give full marks for any of the three pairs MSCE accepted (351 and 347, 351 and 117, 347 and 117); the question is left out of practice."
- **notes:** replace "because no rule gives 347" with "because three options fit and the question asks for two".
- Keeping `key_disputed` (option b) is still justified on the new reason: three valid answers for a pick-two question. The owner could instead take option (a), practice with acceptSets, now that all three pairs score. Either way, the dispute text must not say that 347 has no rule.

## 6. Feedback loop

- Appended one line `to: "author"` (factual-error, major) to `reports/content/feedback/msse-pyq-old-2022.jsonl`.
- The open 2026-12-07 solver line for this item (accept all three MSCE pairs) is addressed by rev 3's acceptSets. It is addressed to the author, so the author closes it. I didn't edit it.
- Earlier lines `to: "solver"` in that file (hint-plus-options test, level checks) are all already `fixed`. I applied them here (section 4).
- Solver line: `reports/content/solver/msse-intel-acceptsets-2026-12-09.jsonl`.
