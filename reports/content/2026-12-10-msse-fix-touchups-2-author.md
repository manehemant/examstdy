# msse-fix-touchups-2: author report

- **Author:** xp-content-author, 2026-12-10.
- **Tree:** `.claude/worktrees/touchups2`, branch `msse-fix-touchups-2` @ 1b0a4e1c. Not committed; the operator commits.
- **Scope:** one item, `msse-intel:bx7q7zmoki` (MSCE PUP Class 5, 31 July 2022, Paper 2, Marathi medium, Q56, set A; `content/msse-intel/pup-pyq-2022.jsonl` line 34).
- **Brief:** msse-fix-touchups-1 review feedback line 5 (required). Line 6 (m6m0cazra0) was left alone, as asked.
- **Fields changed:**
  - `provenance.pyq.key_dispute`;
  - `content.en.explanation` (this Marathi-only item keeps its Marathi text in `content.en`);
  - `rev` 2 → 3, and one appended `revisions` entry.
- **Not changed:**
  - MSCE's key (option 2, बेलभांडार) and `key_disputed: true`;
  - stem, options, `fixedOrder`, hint, level (hard, toughness 4) and `notes`;
  - `review.status` stays `flagged`, with no new log entry, so the import key hold stands;
  - `content/_pyq-keys/*`.
- **Where the note appears:**
  - `key_dispute` is one English string. The build ships it as `py.dn`, and the loader reads it as `_pyq.disputeNote`. No Marathi dispute field exists in the schema.
  - The Marathi side of the claim is in the explanation's कामचुकार sentence. Both were changed so they say the same thing.
  - The import's `review.log` note ("no rule found that separates बेलभांडार (key) from कामचुकार") is in an append-only log, so it was left as written. This report and the new revisions entry supersede it.
- **Method:**
  - The edit was made by a guarded script (`%TEMP%\touchups2-author\apply.js`, dry run first, then `--write`).
  - Each anchor had to occur exactly once. The item's Python `json.dumps` layout and its line endings were kept.
  - After the edit, the script parsed the line and checked three things: no field outside the four named ones changed, `revisions` grew by exactly one entry, and the key, `key_disputed` and `review.status` were unchanged.

## The rule, checked

The second part of each word, with its first akshar (the word's third akshar):

| Word | Second part | Third akshar | Carries ा? |
|---|---|---|---|
| बोलभांड | भांड | भां | yes |
| लग्नकार्य | कार्य | का | yes |
| शेतीवाडी | वाडी | वा | yes |
| बेलभांडार (key) | भांडार | भां | yes |
| कामचुकार | चुकार | चु | no |
| पुर्नभरण | भरण | भ | no |
| जर-तर | तर | त | no |

The rule is about spelling, not grammar, and MSCE gave no reason for its key. So it is recorded as a possible rule, not a confirmed one. Option 3 is still defensible by the grammatical reading (two words joined without a hyphen), so `key_disputed` stays true.

## Old → new

### `provenance.pyq.key_dispute` (English; shown to students in the review)

- **Old:** ‘कामचुकार’ (काम + चुकार) is also two words joined without a hyphen, so option 3 fits the same reading as ‘बेलभांडार’. No rule was found that keeps option 3 out. The official key (option 2) stays.
- **New:** ‘कामचुकार’ (काम + चुकार) is also two words joined without a hyphen, so option 3 fits the same grammatical reading as ‘बेलभांडार’. A possible rule separates them, but it is about spelling, not grammar: in बोलभांड, लग्नकार्य, शेतीवाडी and ‘बेलभांडार’ the second word begins with a letter carrying ा (the third akshar is भां, का, वा, भां), while in ‘कामचुकार’ it begins with चु. MSCE gave no reason for its key, so this rule is unconfirmed and option 3 remains defensible. The official key (option 2) stays.

### Explanation (Marathi, in `content.en.explanation`): only the कामचुकार sentence changed

- **Old:** ‘कामचुकार’ (काम + चुकार) हाही दोन शब्दांचा जोडशब्द आहे; तो का वगळला, हे MSCE ने सांगितलेले नाही.
- **New:** ‘कामचुकार’ (काम + चुकार) हाही दोन शब्दांचा जोडशब्द आहे, म्हणून या अर्थाने तोही गटात बसतो. ‘बेलभांडार’ आणि ‘कामचुकार’ यांना वेगळे करणारा एक संभाव्य नियम आहे, पण तो व्याकरणाचा नसून लेखनाचा आहे: बोलभांड, लग्नकार्य, शेतीवाडी आणि बेलभांडार यांत दुसरा शब्द काना असलेल्या अक्षराने सुरू होतो (तिसरे अक्षर भां, का, वा, भां), तर कामचुकार मध्ये तो ‘चु’ ने सुरू होतो. MSCE ने उत्तराचे कारण दिलेले नाही, त्यामुळे हा नियम निश्चित नाही आणि ‘कामचुकार’ हे उत्तरही समर्थनीय राहते.

  (English gloss of the new text: "कामचुकार is also a compound of two words, so in this sense it too fits the group. There is a possible rule that separates बेलभांडार and कामचुकार, but it is about writing, not grammar: in बोलभांड, लग्नकार्य, शेतीवाडी and बेलभांडार the second word starts with a letter carrying a kana (ा) (third akshar भां, का, वा, भां), while in कामचुकार it starts with चु. MSCE has not given a reason for its answer, so this rule is not certain, and कामचुकार also remains a defensible answer.")

The rest of the explanation is unchanged, including the misprint note that ends it.

### `revisions` (appended)

`{"rev": 3, "at": "2026-12-10", "by": "xp-content-author", "note": "Touch-ups batch 2 (...; msse-fix-touchups-1 review feedback line 5): key_dispute no longer says no rule was found; it records the candidate spelling rule ... as unconfirmed, with MSCE giving no reason, and option 3 still defensible by the grammatical reading. The Marathi explanation (content.en) says the same in place of its ‘तो का वगळला’ sentence. Key (option 2, MSCE), key_disputed true, options, stem, hint, level unchanged. review.status left at flagged (the import key hold stands)."}`

## Checks

- `node tools/validate-content.js msse-intel --strict --base origin/production` (run in the worktree) gives 21 files, 1224 items, **0 errors, 1 warning**. The warning is the known `pruaz9g6bl` `pyq-accept` (pss-pyq-2018 line 14), outside this batch.
- **Hint test:** the hint is unchanged. It narrows the choice to (2) and (3) and doesn't decide between them.
- **Explanation:** it now names both readings and gives no false certainty. The key is still identified as MSCE's.
- **Feedback:** a `fixed` line for line 5 was appended to `reports/content/feedback/msse-intel-fix-touchups-1.jsonl` (line 8). Line 5 itself was left as written (append-only).

## For the solver and reviewer

1. **Marathi proofread:** please check the new explanation sentences, in particular "काना असलेल्या अक्षराने" and "लेखनाचा" as the terms for the ा mark and spelling.
2. **Hold release:** the explanation sentence asked for in line 5 "if the hold is released" is now done too. Whether this clears the import key hold is the reviewer's call. The item stays `flagged` and `key_disputed` either way, so it remains out of practice and is scored by MSCE's key in the full paper.
3. **Blind solve:** no stem, option or key changed, so it can be skipped.
