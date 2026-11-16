# CSAT rewrite blind solve: 2026-11-16

Scope: two CSAT items rewritten for compliance E25 F2, in the working tree at 347d40b (branch e25-compliance, which has the same commit as origin/phase-4c). Packs: upsc-pre and mpsc-pre, both medium.

Method: I stripped key, explanation, why, hint, answer, correct, solution and notes at every level, including content.en, into a scratch copy. I solved the items from that copy, then compared my answers with the stored key. Per-item lines are in `reports/content/solver/csat-rewrite-2026-11-16.jsonl`.

## Results

| Item | My answer | Key | Verdict |
|---|---|---|---|
| csat:uwz23z734l (units digit of 8^43 x 7^66) | 8 | 8 (index 2) | agree |
| csat:szd2fq67i3 (series 5, 7, 12, 22, 39, 65, ?) | 102 | 102 (index 2) | agree |

Counts: 2 agree, 0 disagree, 0 ambiguous, 0 factual-error, 0 level-mismatch, 0 style blockers.

## csat:uwz23z734l

- **Solve:** powers of 8 end in the cycle 8, 4, 2, 6. Since 43 mod 4 = 3, 8^43 ends in 2. Powers of 7 end in the cycle 7, 9, 3, 1. Since 66 mod 4 = 2, 7^66 ends in 9. 2 x 9 = 18, so the units digit is 8. A full big-integer computation in Python confirms 8.
- **Ambiguity:** none. The answer is unique.
- **Level:** the cyclicity method is a CSAT staple and takes two steps. Medium fits (toughness 3).
- **Distractors:** all plausible.
  - 2 is the units digit of 8^43 alone.
  - 9 is the units digit of 7^66 alone.
  - 6 comes from treating both remainders as 0 (6 x 1).
  - The why texts match these errors.
- **Hint** ("Units digits of powers repeat in cycles of four."): it names the method but gives no remainders or digits. Not a giveaway.
- **Sorted rank of key:** options are stored in ascending order (2, 6, 8, 9). The key, 8, is 3rd of 4.
- **Originality:** I ran exact-phrase and notation-variant searches ("8^43 × 7^66", "(8)^43" "(7)^66"). They returned only generic cyclicity pages and other problems, such as 33^43 + 43^33 and 341 x 742 x 843. No published question uses this pair of numbers.

## csat:szd2fq67i3

- **Solve:** the differences are 2, 5, 10, 17, 26, which is n^2 + 1 for n = 1 to 5. The second differences are 3, 5, 7, 9. The next difference is 37 (6^2 + 1, or 26 + 11), so the next term is 65 + 37 = 102.
- **Ambiguity (is the intended rule the only reasonable one?):** yes.
  - The first differences are exactly quadratic, so the lowest-degree polynomial through the six terms is a cubic. That cubic also gives 102.
  - The two other natural readings (n^2 + 1, and odd-number second differences) both give 102.
  - I tried other common CSAT rule types: sums of previous terms, products, alternating patterns, and square or cube offsets. None fits all six terms.
  - None of the distractors follows from any natural rule.
- **Level:** finding n^2 + 1 differences is a single-layer pattern. This is the easy end of medium (toughness 2). It is acceptable for UPSC/MPSC CSAT medium. If you want the label and toughness to agree more closely, easy-medium would also be defensible. This is optional.
- **Distractors:** plausible.
  - 101 is the strongest near-miss: it adds 36 and drops the +1.
  - 91 repeats the last difference, 26.
  - 115 adds 50 (7^2 + 1, skipping n = 6), which is weaker but still a recognisable slip.
- **Hint** ("Look at the differences between consecutive terms."): it points to the first step only. Not a giveaway.
- **Sorted rank of key:** options are stored ascending (91, 101, 102, 115). The key, 102, is 3rd of 4.
- **Originality:** I searched "5, 7, 12, 22, 39, 65" and "5,7,12,22,39,65".
  - No coaching, aptitude-book or testbook-type page has this series.
  - No OEIS entry contains it as consecutive terms. A375185 shares some values but not in sequence.
  - The nearest results were different series, such as 5, 9, 17, 33, 65 and 5, 17, 37, 65.

## Non-blocking observations

1. **Key appears in metadata.** The `review.log[].note` and `revisions[].note` strings on both items state the answer in plain text ("key 8", "key 102"). The field is named `note` (singular), so a strip of `notes` misses it. Students probably never see these fields, but they defeat blind solving unless strippers also drop `note`. I saw these strings before solving. Both answers were then derived and checked independently, as shown above.
2. **Same key position.** Both keys are at index 2, which is also the 3rd sorted position, because options are stored ascending. With only two items this is no problem. Answer-position balance should be checked across the whole bank, not here.

## Recommendation

Both items can go back to **reviewed**. Each has a correct and unique key, fits the level, has plausible distractors and a hint that does not give the answer away, and no published question matching its numbers turned up. No edits are required. The level relabel for szd2fq67i3 and the metadata leak are optional follow-ups.

Sources used for the originality check: https://oeis.org/A375185/list, https://www.hitbullseye.com/Number-Series-Questions.php, https://www.careers360.com/question-directions-in-the-following-question-select-the-missing-number-of-the-given-series-5-9-17-33-65-lnq/amp, https://testbook.com/question-answer/find-the-next-number-in-the-series-5-17-37-65--60a3c538f1ae5c20734f1426/amp, https://www.hitbullseye.com/Quant/Units-Digit.php, https://allen.in/dn/qna/643372585, https://gmatclub.com/forum/if-n-33-43-43-33-what-is-the-units-sign-of-n-240622.html
