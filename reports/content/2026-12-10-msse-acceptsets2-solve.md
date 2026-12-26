# Blind solve: msse-intel:sgt2yjdm38 and msse-en:k7wqddgubq (MSCE PSS 2023), acceptSets check

- Date: 2026-12-10. Solver: independent blind solver. Worktree `.claude/worktrees/acceptsets`, branch `msse-acceptsets-content` (head: "Operator approval: msse-intel:72pcyavnwk (acceptSets); flag sgt2yjdm38, k7wqddgubq"). Nothing in `content/` or `content/_pyq-keys` was edited. Nothing was committed.
- Scratch: `%TEMP%\acceptsets-solve\` (`strip.js`, `strip-set.js`, `rules.js`, `rules25.js`, `items.json`, `perm.json`).

## Summary

| Item | Blind answer | Stored scoring (correct + prepared acceptSets) | Verdict |
| --- | --- | --- | --- |
| `msse-intel:sgt2yjdm38` (P2 Q44, `DH : N : : BF : ?`) | **J and R** (I has no clean rule) | [0,1] + [[0,3],[1,3]] = I&R, I&J, R&J = MSCE `1&2\|1&4\|2&4` | **Scoring: agree.** **Text: factual-error.** R has a clean rule; "no single rule gives I and R" misleads, and it appears in key_dispute, both explanations and notes. |
| `msse-en:k7wqddgubq` (P1 Q10, letter parts) | **Ambiguous.** 1&3 (parts the letter has) or 2&4 (parts it lacks), or any pair (generic letter parts) | [0,1] + 5 sets = all six pairs = MSCE's printed key | **Scoring: agree** (all six is the only fair scoring). **Text: ambiguous.** The prepared key_dispute names the wrong defect. |

## 1. Keyless copy

- `strip.js` drops `key`, `key_dispute`, `acceptSets`, explanation(s), why(s), hint(s), answer, correct, solution, notes/note, review, revisions and `provenance.pyq.key_note` at every level, plus every `provenance.sources[].ref`. It also shuffles every `options` array and records the permutation in `perm.json`. `key_url` was left in place; it is a bare URL with no key text.
- `strip-set.js` printed the parent set `msse-en:h6v2hidpqb` (the letter) with provenance removed, plus only the stems of its siblings.
- **No leak.** I saw no key text before solving. The open `to: solver` line `leaked-field` (2022 feedback, 72pcyavnwk) is applied here.
- I re-read the original booklets (rendered PDF pages) after the stem-only solve. This was to check the printed stem and option order; the question booklets carry no key. English P1 page 5 (Q10) and English P2 page 9 (Q44) both match the stored `content.en` text and option order. I did not render the Marathi P2 booklet. Its key row (`1&2|1&4|2&4`) is the same as the English one, which fits the same option order.

## 2. msse-intel:sgt2yjdm38: `DH : N : : BF : ?` (choose two). Options 1 = I, 2 = R, 3 = W, 4 = J

### Blind working

Positions are D = 4, H = 8, N = 14, B = 2 and F = 6.

| Option | Rule that fits DH : N | Gives for BF | Defensible? |
| --- | --- | --- | --- |
| J | D + H + 2 = 4 + 8 + 2 = 14 = N (same as 2H − 2) | 2 + 6 + 2 = 10 = **J** | Yes, the most obvious rule. |
| R | The three positions add to 26: 4 + 8 + 14 = 26. Put another way, N is the 13th letter from Z and D + H + 1 = 13. | 2 + 6 + 18 = 26, so **R** (R is the 9th letter from Z = B + F + 1) | Yes, as clean as the J rule. On the 25-letter strip A to Y printed at the top of every page of the booklet, there is no constant at all. N is the 12th letter from Y = D + H, and R is the 8th from Y = B + F. This is very likely the setter's rule. |
| I | Only weighted rules: 1.5·D + H = 6 + 8 = 14, or D + H + D/2 | 3 + 6 = 9 = I | **No clean rule.** I is R's mirror letter (9th from A and 9th from Z). A plausible slip: take "D + H + 1 = 13, counted from Z" and count B + F + 1 = 9 from A instead. |
| W | Only weighted mixes, for example (1.5·D + 3·H − 17) counted from Z | W | No |

### Rule search (asked for explicitly)

- **Families searched** (`rules.js`, `rules25.js`). Linear p·a + q·b + c with p, q in halves from −3 to 3 and |c| ≤ 30. Also a·b, a², b², a² + b, a + b², a² + b², a·b/2, b²/a, digit sums, concatenation mod 26, a·b mod 26, a² − b, b² − a² and a·b − a − b, each with a constant. Inputs and outputs were tried as forward positions, reverse positions (from Z), positions on the printed A to Y strip, consonant index, and wraparound mod 26. Separately I checked letter-gap and skip patterns (+4 then +6 gives L), blocks of five on the strip (gives L), vowel/consonant patterns and straight-line counts. None of these lands on an option except as below.
- **Result.** Every rule with integer coefficients that maps DH to N and lands on an option gives **J or R**. **I** appears only with half-weights (1.5·D + H, 2·D + 0.5·H + 2, and so on), and so does **W**.
- **Plain answer:** I found **a clean rule for R** (two forms: positions sum to 26 / D + H counted from the end). I found **no clean rule for I**, and no single rule that gives both I and R. So the prepared sentence "no single rule was found that gives I and R" is literally true but misleading. It tells students R has no rule, when R has a rule as simple as J's. This repeats the 72pcyavnwk pattern (a claimed "no rule" for an option that has one).

### Comparison with the key

- `key.correct` [0,1] = I&R = "1&2". The prepared `acceptSets` [[0,3],[1,3]] = I&J ("1&4") and R&J ("2&4"). Their union matches `printed["44"]` = `1&2|1&4|2&4` in `content/_pyq-keys/msce-pss-2023-p2-english-medium.json` and `-marathi-medium.json` exactly. The `rows["44"]` = "1&2" check passes. en and mr options are identical ([I, R, W, J]) and `fixedOrder: true`, so the indices hold in both languages. **Scoring: agree.**
- My blind pair (J, R) = "2&4" is one of MSCE's accepted pairs.
- **Text claims checked:**
  - `content.en.explanation`: "No single rule found gives I and R as well." **Misleading/false** for R.
  - `content.mr.explanation`: "I व R देणारा नियम सापडला नाही" says outright that no rule gives I or R. **False** for R.
  - `notes`: "Explanation doubt: no single rule found for I and R." Misleading.
  - Prepared `key_dispute`: "J follows a rule …; no single rule was found that gives I and R". Misleading, and it is shown to students.
  - Prepared `notesNew` and `revNote`: "no single rule gives I and R". Misleading.
- **Hint** ("Write each letter's position in the alphabet."): passes the hint-plus-options test. It names a method, not a rule, and leaves I, R and J open. No giveaway.
- **Level** (hard, t4): fits. J is quick, but a pick-two answer needs the second (from-the-end) rule. It does not play medium.
- **No-solve cues:** none. I and R are mirror letters, but that doesn't single out a pair.
- **key_disputed:** keeping it is still justified, on a corrected reason: three options are accepted for a pick-two question, and one of them (I) has no clean rule.

## 3. msse-en:k7wqddgubq: Sneh's birthday letter, Q10 "Choose two correct alternatives."

### Blind working

- The letter has a heading (address and date), a body, and a closing name ("Sneh."). It has **no salutation** ("Dear …") and **no subscription** ("Yours lovingly,").
- The printed Q10 (booklet page 5, checked) is only "Choose two correct alternatives." It asks no actual question, so the stored stem is faithful to the paper. Three readings:
  1. **Parts the letter has:** heading with date (1) and body (3), so **1&3** = [0,2].
  2. **Parts the letter lacks:** salutation (2) and subscription (4), so **2&4** = [1,3]. This is a common textbook exercise ("which parts are missing?") and is likely what the setter meant.
  3. **True statements about letter parts in general:** all four are parts of a letter, so **any pair**.
- Only reading 3 makes every pair right, and nothing in the text rules it out. So all six pairs are defensible on the printed text. I agree with the reviewer that MSCE gave marks for every pair (`printed["10"]` = `1&2|2&3|3&4|1&3|1&4|2&4`).

### Comparison with the key

- `key.correct` [0,1] plus the prepared `acceptSets` [[0,2],[0,3],[1,2],[1,3],[2,3]] cover all six pairs = MSCE's printed key. The `rows["10"]` = "1&2" check passes. **Scoring: agree.** Option order matches the booklet.
- **Prepared `key_dispute`:** "All four options name parts of a letter, so no pair is wrong and the question does not test a choice." This is half right. The real defect is that **the printed question is missing**, so the item can be read three ways. Under the natural readings it *does* test a choice (1&3 or 2&4). Reword it (section 4).
- **`content.en.explanation`:** "All four options name real parts of a letter … so any two are correct." Same point. It should also tell students what the letter actually shows (heading and body present; salutation and subscription missing), because that is what the item teaches.
- **Hint** ("Recall the parts of a formal or informal letter in order."): with every pair scored, no hint can give a pair away. Passes, though it is not useful.
- **Level:** labelled hard t4, but the item does not discriminate (every answer scores). This is moot while `key_disputed` keeps it out of practice. If it ever enters practice, it is a `level-mismatch` / retire candidate.

## 4. Instructions for the author (apply-acceptsets.js and the item text)

The prepared `apply-acceptsets.js` (read only, `%TEMP%\accept-content\scripts\`) has the **right acceptSets and indices** for both items. sgt2yjdm38: `correct [0,1]`, `acceptSets [[0,3],[1,3]]`. k7wqddgubq: `correct [0,1]`, `acceptSets [[0,2],[0,3],[1,2],[1,3],[2,3]]`. Its guards (status flagged, key equals `{correct}`, notesOld present) and the mr `tr.rev` follow are fine. **The wording must change before it runs:**

### sgt2yjdm38

- **`dispute` (key_dispute), replace with:** "Two rules fit DH : N. D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J. The three positions add to 26 (4 + 8 + 14), so 2 + 6 + 18 = 26 = R. No simple rule was found that gives I, yet MSCE's final key accepts it, so three options count for a choose-two question. Full papers give full marks for any of the three pairs MSCE accepted (I and R, I and J, R and J); the question is left out of practice."
- **`content.en.explanation`** (the script does not touch it; edit it as well): "MSCE's final key accepts any two of I, R and J. Two rules fit: D (4) + H (8) + 2 = 14 = N, so B (2) + F (6) + 2 = 10 = J; and the three positions add to 26 (4 + 8 + 14 = 26), so 2 + 6 + 18 = 26 = R (R is the 9th letter from Z, just as N is the 13th from Z and 4 + 8 + 1 = 13). No simple rule gives I."
- **`content.mr.explanation`:** the same meaning in Marathi. Drop "I व R देणारा नियम सापडला नाही". tr.status stays draft for a human proofread. If the mr explanation changes, the script's "Marathi text untouched, so tr.rev follows" comment no longer holds; set tr.rev deliberately.
- **`notesNew` / `revNote`:** replace "no single rule gives I and R" with "three options are accepted for a choose-two question and no simple rule gives I". In `notes`, replace "Explanation doubt: no single rule found for I and R." with "Rules found for J (sum + 2) and R (positions sum to 26); none for I."

### k7wqddgubq

- **`dispute` (key_dispute), replace with:** "The printed question says only 'Choose two correct alternatives', without saying what to choose. It can be read as the parts the letter has (heading and body), the parts it lacks (salutation and subscription), or simply as parts of a letter (any two). MSCE's final key accepts every pair, and full papers do the same; the question is left out of practice."
- **`content.en.explanation`, suggested:** "The question does not say what to choose. Sneh's letter has a heading (address and date) and a body, but no salutation ('Dear …') and no subscription ('Yours lovingly'). All four are parts of a letter, and MSCE's final key accepts every pair."
- **`notesNew` / `revNote`:** replace "the question has no wrong pair" / "the question does not discriminate" with "the printed question gives no instruction, so every pair is defensible".

## 5. Feedback loop

- Appended two lines `to: "author"` to `reports/content/feedback/msse-pyq-old-2023.jsonl`. They cover sgt2yjdm38 (factual-error, major) and k7wqddgubq (ambiguous-wording, minor).
- Applied the open `to: solver` checklist lines: leaked-field strip (2022 line 205, now marked `fixed`), the hint-plus-options test on every hint, a "plays easy?" level check, and the fact-based-analogy check (not relevant here). The 2023 lines 171 to 204 are about other items, so I left them open.
- Solver lines: `reports/content/solver/msse-acceptsets2-2026-12-10.jsonl`.
