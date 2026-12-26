# msse-fix-touchups-2: quality review

- **Reviewer:** xp-quality-reviewer (strict final audit), 2026-12-10.
- **Tree:** `.claude/worktrees/touchups2`, branch `msse-fix-touchups-2` @ 489218d2. Diff: `1b0a4e1c..489218d2`.
- **Read:**
  - the touchups-2 author report;
  - my touchups-1 review (its feedback line 5 asked for this change) and the touchups-1 solve report's ा note, as quoted in that review;
  - the feedback file `reports/content/feedback/msse-intel-fix-touchups-1.jsonl` (lines 5 and 8);
  - `content/PYQ.md` (`key_disputed`) and `content/SCHEMA.md` (review transitions);
  - the key-disputed handling in `tools/build-content.js`, `core/pyq.js`, `core/runner.js`, `core/mock.js` and `core/qlink.js`.
- **Scope:** one item, `msse-intel:bx7q7zmoki` (MSCE PUP Class 5, 31 July 2022, Paper 2, Marathi medium, set A, Q56; `content/msse-intel/pup-pyq-2022.jsonl` line 34).
  - Status: `flagged` (the import key hold).
  - `key_disputed: true`.
  - MSCE key: option 2, बेलभांडार.

## Method

1. **Diff scope:** `git diff --stat 1b0a4e1c..489218d2` shows 3 files:
   - the one content line (1 line out, 1 in);
   - the author report (new);
   - one appended feedback line (line 8).
   No other content file or line changed.
2. **Field-level diff** (`git diff --word-diff` on the content line). The only changed tokens are:
   - `rev` 2 → 3;
   - the कामचुकार sentence of `content.en.explanation` (which holds the Marathi text);
   - `provenance.pyq.key_dispute`: "same reading" → "same grammatical reading", and "No rule was found that keeps option 3 out." → the candidate rule, stated as unconfirmed;
   - the end of `revisions`, where one rev 3 entry is appended after the unchanged rev 2 entry.
   
   These fields are byte-identical: stem, options, `key` ([1] = option 2), `fixedOrder`, hint, level (hard), difficulty (hard, t4), `key_disputed`, sources, `notes` and `review` (status and log). The misprint note still ends the explanation.
3. **Key re-solved** from a keyless reading of the stem and options, in the stored order (`fixedOrder`). See "Key" below.
4. **Rule checked akshar by akshar** on all seven words.
5. **Validator:** `node tools/validate-content.js msse-intel --strict --base origin/production` gives 21 files and 1224 items (1173 approved, 31 flagged, 20 retired), with **0 errors and 1 warning**. The warning is the known `pyq-accept` on pruaz9g6bl (pss-pyq-2018 line 14), outside this batch.
6. **Generators:** none. This is a PYQ item, so no seed sweep applies.
7. **Hold history:** the item's `review.log`, and how the bank handled its other import-held key-disputed items.

## Key

- The three given words are each two meaningful words joined without a hyphen: बोल + भांड, लग्न + कार्य, शेती + वाडी.
- The grammatical reading rules out two options:
  - (1) पुर्नभरण is the prefix पुनः + भरण, not two free words;
  - (4) जर-तर is joined with a hyphen.
- Two options fit the grammatical reading: (2) बेलभांडार (बेल + भांडार) and (3) कामचुकार (काम + चुकार). MSCE keys (2).
- So grammar alone gives no single defensible answer, and `key_disputed: true` is right. MSCE's key (2) is kept, as the bank's PYQ policy requires.

## The ा rule, checked

| Word | Aksharas | Third akshar | Carries ा |
|---|---|---|---|
| बोलभांड | बो-ल-भां-ड | भां | yes |
| लग्नकार्य | ल-ग्न-का-र्य | का | yes |
| शेतीवाडी | शे-ती-वा-डी | वा | yes |
| (1) पुर्नभरण | पु-र्न-भ-र-ण | भ | no |
| (2) बेलभांडार | बे-ल-भां-डा-र | भां | yes |
| (3) कामचुकार | का-म-चु-का-र | चु | no |
| (4) जर-तर | ज-र-त-र | त | no |

The rule holds, and it picks out (2) alone.

- It is a pattern in the written form (the vowel sign on the second part's first letter), not a grammatical class.
- MSCE published no reason for its key.
- So "possible rule, unconfirmed" is the right strength of claim. The text does not say MSCE used the rule, and it does not say option 3 is wrong.

For the record, my touchups-1 feedback line 5 wrote the third aksharas as "भा/का/वा/भा". The item text correctly writes भां, with the anusvara, so no change is needed.

## The new text

### `key_dispute` (English)

In the review it is shown as "Disputed key.", then this note, then "Marked here by the official key."

> ‘कामचुकार’ (काम + चुकार) is also two words joined without a hyphen, so option 3 fits the same grammatical reading as ‘बेलभांडार’. A possible rule separates them, but it is about spelling, not grammar: in बोलभांड, लग्नकार्य, शेतीवाडी and ‘बेलभांडार’ the second word begins with a letter carrying ा (the third akshar is भां, का, वा, भां), while in ‘कामचुकार’ it begins with चु. MSCE gave no reason for its key, so this rule is unconfirmed and option 3 remains defensible. The official key (option 2) stays.

- **True:** every factual claim checks out (see the table above). "The second word begins with" and "the third akshar" agree on every word.
- **Fair to MSCE:**
  - It now gives the one rule found that supports MSCE's key, instead of saying no rule exists.
  - It neither credits the rule to MSCE nor calls MSCE's key wrong.
  - It ends by stating that the official key stands.
- **Not overstated:** "possible", "unconfirmed" and "remains defensible" are each accurate. "Spelling" is a fair plain-English word for an orthographic pattern on a Class 4–5 item.
- **Reads naturally.** At four sentences it is long for a review note, but each sentence carries a step the argument needs.
- **English on a Marathi-only item (info only):**
  - The schema has a single English `key_dispute` field (`py.dn`).
  - The note quotes the Marathi words, so a Marathi-medium reader can follow the evidence.
  - The limitation is schema-wide, not this item's fault.

### Marathi explanation (in `content.en.explanation`), proofread

> ‘कामचुकार’ (काम + चुकार) हाही दोन शब्दांचा जोडशब्द आहे, म्हणून या अर्थाने तोही गटात बसतो. ‘बेलभांडार’ आणि ‘कामचुकार’ यांना वेगळे करणारा एक संभाव्य नियम आहे, पण तो व्याकरणाचा नसून लेखनाचा आहे: बोलभांड, लग्नकार्य, शेतीवाडी आणि बेलभांडार यांत दुसरा शब्द काना असलेल्या अक्षराने सुरू होतो (तिसरे अक्षर भां, का, वा, भां), तर कामचुकार मध्ये तो ‘चु’ ने सुरू होतो. MSCE ने उत्तराचे कारण दिलेले नाही, त्यामुळे हा नियम निश्चित नाही आणि ‘कामचुकार’ हे उत्तरही समर्थनीय राहते.

Phrase by phrase:

- **"हाही … जोडशब्द आहे, म्हणून या अर्थाने तोही गटात बसतो":** natural and correct. "या अर्थाने" refers cleanly back to "दोन शब्दांचा जोडशब्द".
- **"यांना वेगळे करणारा एक संभाव्य नियम":** natural.
- **"व्याकरणाचा नसून लेखनाचा":** natural and correct.
  - "लेखनाचा" (about writing) is the right choice here.
  - "शुद्धलेखनाचा" would wrongly suggest that one spelling is correct and the other an error.
- **"काना असलेल्या अक्षराने सुरू होतो": correct and natural.**
  - काना is the standard school term for ा, and "काना असलेले अक्षर" is how a Class 4–5 teacher would say it.
  - भां counts as a letter with काना; the anusvara on top does not change that.
- **"(तिसरे अक्षर भां, का, वा, भां)":** correct.
- **"तर कामचुकार मध्ये तो ‘चु’ ने सुरू होतो":** the meaning is correct, with one minor style point (non-blocking).
  - Without quotation marks, the postposition is normally joined: कामचुकारमध्ये.
  - Elsewhere the item uses the quoted form with a space (‘पुर्नभरण’ मध्ये), so ‘कामचुकार’ मध्ये would match its style.
  - The same sentence also leaves the list बोलभांड … बेलभांडार unquoted, while the sentence before it quotes ‘बेलभांडार’ and ‘कामचुकार’.
  - This is an optional tidy-up for the next time the item is touched (feedback line 10).
- **"MSCE ने उत्तराचे कारण दिलेले नाही, त्यामुळे हा नियम निश्चित नाही आणि ‘कामचुकार’ हे उत्तरही समर्थनीय राहते":** natural, and it matches the English note claim for claim.

**Consistency:** the explanation and `key_dispute` make the same points in the same order: the grammatical reading, the candidate rule, why the rule is unconfirmed, and option 3 as defensible. The explanation's opening still names (2) as MSCE's key.

### Cues and hint

- **No new cues:** the stem, options and hint are unchanged. The explanation and dispute note appear only in the review, after the student answers, so they cannot point to the answer.
- **Hint** ("प्रत्येक शब्दाचे दोन भाग करा आणि ते कसे जोडले आहेत ते पाहा."):
  - With the options, it rules out (1) and (4) and leaves (2) and (3).
  - It does not settle the item, so it passes the hint-plus-options test.
  - It shares no words with the key.
- **Option lengths:** 8, 9, 8 and 5 code points, so the key is the longest. This is the examiner's own printed layout on a `fixedOrder` MSCE item, not ours to change. The item is also kept out of practice (see the hold ruling below).
- **Level:** hard (t4) is within the msse-4 band (medium to hard). For a Class 4 reader the work is real: splitting four compounds, then weighing two readings. The item is not easy.

### rev / revisions

- **`rev`** goes 2 → 3. Only explanation and `key_dispute` text changed, not the stem, options or key, so `resetProgress` is rightly absent.
- **`revisions`** has one appended entry (rev 3, 2026-12-10, xp-content-author).
  - The rev 2 entry is unchanged byte for byte.
  - The new note names the report, feedback line 5, the fields changed, and what was kept.
- **`review`** is untouched: the status is still `flagged`, and the import log entry stands as written.
  - This keeps the log append-only.
  - That log note's stale wording ("no rule found") is superseded by the rev 3 revisions entry and by this review.

## The hold: ruling

### Who placed the hold, and on what condition

- The only `review.log` entry is `draft → flagged` by `msse-pyq-import`, 2026-12-07: "Marathi version: no rule found that separates बेलभांडार (key) from कामचुकार. Reviewer to confirm the rule before serving."
- My touchups-1 review added one more condition (line 5): correct the `key_dispute` record before the hold is released.

### How the bank treats key_disputed items

- **Status decides whether an item ships.** Only `approved` items ship.
  - A `flagged` item is left out of its full paper as well as practice.
  - The paper card counts it as "left out by us: disputed key" (`core/pyq.js` `pyq.leftOut`; `tools/build-content.js` line 521 onward).
- **An approved `key_disputed` item appears only in full papers.**
  - It is scored by the official key (`PYQ.md`: "Full papers still score it by the official key").
  - Its `key_dispute` note is shown in the review, followed by "Marked here by the official key." (`core/pyq.js` `disputeHtml` and `markedBy`).
- **It never goes into practice, whatever its level.**
  - `PYQ.inPractice` and `isDisputed` exclude it from topic practice, daily practice, sets, mocks and due weak spots (`core/runner.js` `practiceTakes`, `core/mock.js` `loadPool`).
  - The build sets flag 2 on its practice bucket and writes no question-link payload for it (`linkPayload`). `core/qlink.js` refuses one too.
  - So the brief's "and, if its level allows, in practice" does not apply: no key_disputed item reaches practice.
- **Approved and disputed is the usual state for these items.**
  - In msse-intel about 100 items are `key_disputed`, and only 31 items are flagged.
  - Two items in this bank had **the same import hold** ("No rule found that gives MSCE's key; reviewer to confirm the rule before serving"): `pup-pyq-2023.jsonl` lines 6 and 16.
  - Both were released `flagged → draft` with this note: "Import flag cleared at the coordinator's request after re-review 5433dcaf: the doubt is carried by key_disputed (official key kept; full papers only, out of practice)". Both are now approved.

### Ruling: the hold may be released

1. **The import's literal condition can never be met.** MSCE publishes no reasons, so no one can "confirm the rule". This review has done what that condition can mean in practice:
   - the candidate rule is checked letter by letter;
   - it is shown to pick out the key alone;
   - it is recorded at the right strength (unconfirmed, about spelling).
2. **This is what `key_disputed` is for.** The item has two defensible answers, which is a defect in the sense `PYQ.md` gives the flag. The flag and the dispute note exist for exactly this case. The bank's precedent (pup-2023 lines 6 and 16) released this same hold once `key_disputed` carried the doubt.
3. **The condition from my touchups-1 review (line 5) is now met**, in both the English note and the Marathi explanation.
4. **Serving it is fairer to students than holding it back.**
   - The 2022 Marathi-medium Paper 2 becomes complete instead of showing a gap.
   - A child who picks कामचुकार loses the mark, exactly as in MSCE's real marking, and the review then explains why their reading was reasonable.
   - Nothing reaches practice.
5. **Nothing in the item is wrong.** The key is MSCE's, the text is true, and the validator is clean.

### Mechanics (not mine to do)

1. `flagged` can move only to `draft`, `rejected` or `retired` (`content/SCHEMA.md`). So the author or coordinator first records `flagged → draft` with `tools/review.js`, with a note citing this review, as on pup-2023 lines 6 and 16.
2. The coordinator then promotes the item.
3. Approval falls under the owner's standing approval (2026-12-09) if the operator confirms that it covers released import holds, as it covered the touchups-1 items. Otherwise it goes to the owner.
4. `key_disputed` must stay `true` throughout.

## Scorecard

| id | Verdict | Promotable now |
|---|---|---|
| bx7q7zmoki | pass: MSCE key (2); stays key_disputed; import hold released by this review; one optional quoting nit | **yes**, once `flagged → draft` is recorded |

Per-item line: `reports/content/2026-12-10-msse-fix-touchups-2-review.scorecards.jsonl`.

## Error rate

- **Errors:** 0 in 1 changed item (0 wrong keys, 0 text errors, 0 new cues).
- **Interval:** Wilson 95%, 0% to 79.3%. It is wide only because n = 1.
- **Coverage:** the single change was checked in full: the field diff, the letter-by-letter rule check and the proofread.

## Owner spot-check sample (2%, fixed seed)

- **Method:** 2% of 1 item rounds up to 1. Seed 20261210; index = seed mod 1 = 0.
- **Sample:** `msse-intel:bx7q7zmoki`. Please check two things:
  1. The English dispute note and the Marathi explanation's कामचुकार sentences agree with the table above.
  2. You are content for a key-disputed item to appear in the 2022 Marathi Paper 2, scored by MSCE's key (2).

## Feedback

Appended to `reports/content/feedback/msse-intel-fix-touchups-1.jsonl`:

- **Line 9:** closes line 5 and records the hold ruling.
- **Line 10:** the optional quoting nit, to the author.

No solver line is needed. The stem, options and key are unchanged, so skipping the blind solve was correct.

## Verdict: PASS

- **Promotable now:** `msse-intel:bx7q7zmoki`. This review releases its import key hold.
  - First record `flagged → draft` (`tools/review.js`, citing this review), then promote.
  - It ships as `key_disputed`: full paper only, scored by MSCE's key (2), with the dispute note in the review, and never in practice.
- **Spot-check id:** `msse-intel:bx7q7zmoki`.
- **Nothing blocks.** Two optional feedback lines stay open: line 6 (m6m0cazra0) and the new line 10.
