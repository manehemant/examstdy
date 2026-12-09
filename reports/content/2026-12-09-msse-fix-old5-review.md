# msse-fix-old5-2026: change review of three approved MSCE past-paper items (xp-quality-reviewer, 2026-12-09)

Branch `msse-fix-old5-2026` (worktree `.claude/worktrees/old5fix`) at `4c6522be`. Diff reviewed: `git diff origin/msse-pyq-1721-release HEAD -- content packs/msse-4/pack.json`. Author's round: `reports/content/2026-12-09-msse-fix-old5-author.md`. The findings come from my `reports/content/2026-12-09-campaign-v2-quality-review2.md` §2, §4, §6 row 14 and §8 (F-A1, F-A2, F-A3), on `origin/campaign-v2-content-review`. Nothing is committed.

## Verdict: PASS WITH ONE FLAG

| Item | Change | Verdict | Promotable now |
|---|---|---|---|
| `msse-math:8hwmgjl69o` (old PUP 5, Feb 2026, P1 Q38) | key_disputed + dispute note, explanations and hints rewritten (en+mr), hard/t4 → medium/t2 | **PASS** (minor Marathi notes, which go to the content reviewer's read) | **Yes**. Stays `approved`. |
| `msse-math:adp79gp1vv` (PSE 4, Apr 2026, P1 Q66) | Marathi explanation slip fixed, English ending mirrored, hard/t4 → medium-hard/t3, moved from the landing five to first spare | **PASS** | **Yes**. Stays `approved`. |
| `msse-math:waqjy2wx7p` (old PUP 5, Feb 2026, P1 Q31) | Explanations rule out the repeated-digit options, hard/t4 → medium/t2 | **FLAG** (level mismatch: it plays easy, so it should be t1, not t2). **The error is mine**: F-A2 asked for t2. | **After a one-field fix** (toughness 2 → 1, plus the note). No re-solve needed, only a diff check. |
| `msse-math:a086zmmszv` (PSE 4, Apr 2026, P1 Q59): enters the landing five, not edited | — | **Sound hook** on key, ambiguity, both media and option cues. **FLAG on its alt text**, which states the count the question asks for (see §4). | It is already approved and unchanged. Its alt-only fix should land in this round, before the landing is used in the campaign. |

Checks common to all items:
- **Stem, options, key, `fixedOrder`, figure and sources are unchanged** on all three items. I checked with a field-by-field JSON diff (`%TEMP%\old5rev\cmp.js`). The only changed paths are `rev`, `packs.msse-4.level`, `difficulty.label/toughness`, `content.{en,mr}.explanation`, `content.{en,mr}.hint` (8hwmgjl69o only), `content.mr.tr.rev`, `provenance.pyq.key_disputed/key_dispute` (8hwmgjl69o only), `revisions` and `notes`. The review logs are unchanged.
- `node tools/validate-content.js msse-math --strict --base origin/msse-pyq-1721-release`: 1092 items (1069 approved, 4 flagged, 19 retired), **0 errors, 0 warnings**.
- `landing-five.js --check msse-4 msse-7`, `build-content.js --check` and `build-packs.js --check` are all up to date.
- `node tests/msse-test.js`: 121 passed, 0 failed. This includes "disputed-key questions never reach practice" and the msse-4 landing written as `7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv`.
- **Staying `approved` (msse-fix-9628 precedent): I agree for all three.** No change alters what a student is asked or how a full paper is scored:
  - `key_disputed` only *removes* 8hwmgjl69o from practice, and adds a student-facing note of the same kind as an explanation.
  - The level changes only move items within practice and landing ordering.
  - The same applies to the waqjy2wx7p t1 fix below, which only removes the item from practice (`practice.pyq.floor`).
  - So no item needs a flag and re-approval.

## 1. `8hwmgjl69o`: PASS

**Blind solve** (keyless copy). Females = 1400 − 560 = 840.
- Shares of the total: 60% and 40%, a gap of 20 percentage points, which is option 4, MSCE's key.
- Read strictly, the Marathi stem ("स्त्रियांची संख्या पुरुषांच्या संख्येपेक्षा शेकडा कितीने जास्त") asks for (840 − 560)/560 = 50%, which is not an option.
- The English stem ("the percentage of female is more or less than male") fits the percentage-points reading.

I checked the numbers with a script. The key is kept as MSCE's, which is correct for paper fidelity.

**Dispute note (`provenance.pyq.key_dispute`): factual.**
- It names MSCE's key and gives the 60/40 → 20-point basis.
- It quotes an exact substring of the stored Marathi stem.
- It gives the 50% strict reading and says no option is correct on that reading.
- It says the item stays in the full paper, scored by the official key, and out of practice. `core/pyq.js` `isDisputed` → `inPractice` confirms this, and so does the msse-test line.

Optional, non-blocking: the note could add that the English stem's wording supports MSCE's reading. As written it is accurate, because it attributes the strict reading to the Marathi stem. English-only `key_dispute` follows the schema (one string) and the msse precedent. The Marathi explanation carries the dispute for Marathi-medium readers.

**Explanations**
- **English: correct.** It says "20 percentage points", writes the key as MSCE's reading, states the dispute and the 50%, and explains why both "less" options fail on either reading.
- **Marathi: correct.** It gives the same content, including "पुरुषांच्या संख्येच्या 20% नव्हे", the 50% and the "कमी" options.

Minor notes for satprep-content-reviewer's read (`tr` is draft, so none of this ships unread):
- (a) "20 टक्के-अंक" is understandable, and the sentence glosses it ("दोन शेकडा प्रमाणांतील 20 चा फरक"). The stem and the explanation otherwise say शेकडा, so the reviewer may prefer a term that matches. Either works.
- (b) The last sentence has no verb. "…दोन्ही पर्याय कोणत्याही अर्थाने चुकीचे **आहेत**." reads more completely.

**Hints (en/mr).** "First find the number of females, then decide which number the percentage is measured against."
- No word overlaps with the key.
- It does not choose a base. With the options it settles nothing: base 560 gives 50%, which is not an option, and base 1400 gives 60%, which is not an option either.
- The old giveaway hint is gone.

**Level: medium/t2 fits.** On MSCE's reading the working is a subtraction, two shares and a difference. That is more than the bank's t1 items (one routine operation, for example "35% of 240"). The level matters only in the full paper, since a disputed item is out of practice.

The derived `content-dist/q/8hwmgjl69o.json` was removed, which is correct because a disputed item is not linkable. It is not in any landing list.

## 2. `adp79gp1vv`: PASS

**Blind solve** (figure `pse-2026-p1-both-q66.png`, viewed at full size).
- In each triangle the corners are consecutive numbers, with the middle one on top, and the inside number is their sum (6, 24, 78).
- The tops go 2 → 8 → 26 → 80 (×3 + 2).
- So the answer has 80 on top with 79 and 81 below, and 240 inside. That is Figure (3), index 2, the stored key and MSCE's key.

**Marathi fix.** "प्रत्येक संख्या मागील संख्येच्या तिप्पटीपेक्षा २ ने जास्त" and "म्हणून उत्तर: आकृती (3)." are exactly my §6 row-14 correction. The Devanagari digits match the rest of that explanation, and "(3)" matches the option text "आकृती (3)". This is grammatical and correct. The English ending "So the answer is Figure (3)." is mirrored and correct.

`tr` stays `reviewed`, rev 2. That follows the 9628kptr47 precedent: MSCE's printed Marathi is untouched and the new wording is the reviewer's own. The native read should still confirm it.

**Level: medium-hard/t3 fits** (it is what F-A3 asked for).
- All four options already use 79, 80 and 81, so two observations decide it: middle on top, and the sum 240 rather than 230.
- The per-part consensus cue (option 3 = the majority on each part) stays, because a past paper cannot be edited.
- It is documented in `notes`.

**Landing re-pick: right.**
- adp79gp1vv now ties a086zmmszv at medium-hard/t3, and `landing-five.js` breaks ties by ID (`a086…` < `adp7…`).
- So adp79gp1vv becomes spare 1, and its `?q=` link still opens (`PYQ.linkable` accepts spares). The held post `c/a-4-q66` stays held pending the owner's waiver or a replacement (campaign review §7 fix 2).
- msse-7 is unchanged.

## 3. `waqjy2wx7p`: FLAG (level)

**Blind solve.** I scripted an exhaustive search over five-digit numbers with distinct digits. The largest one divisible by 6 is **98760**, which is option 1, the stored key and MSCE's key. 98769 (9 twice) and 98768 (8 twice) break the stem's "प्रत्येकी एकदा". 98754 is valid, digit sum 33, and divisible by 6, but smaller.

**Explanations (en/mr): correct, and they now do what F-A2 asked.** They first rule out the two repeated-digit options, then compare 98760 with 98754 and check divisibility by 6 (even, digit sum 30). Optional Marathi clarity note for the content reviewer: "98769 आणि 98768 मध्ये एक अंक दोनदा आला आहे (9 आणि 8)" could read "98769 मध्ये 9 आणि 98768 मध्ये 8 दोनदा आला आहे". `tr` is draft.

**Hint.** "Check the rules for 2 and for 3 on each option" leaves 98760 and 98754, so with the options it does not settle the item. Pass. It is unchanged.

**Level: should be medium/t1, not medium/t2.**
- My campaign review found this item "plays easy": two of the three distractors break a constraint stated in the stem, and "biggest of the rest" then gives the key, with no divisibility test. The item's own new `notes` say the same.
- msse-4 has a mechanism for exactly this case. `practice.pyq.floor: true`, through `core/pyq.js` `belowFloor`, keeps an old past question rated t1 under a medium label out of topic, daily and mock practice, while the full paper shows it as printed (owner's no-easy rule, 2026-11-20).
- At t2 the item stays in practice as a "medium" item that plays easy, which the no-easy rule forbids.
- Bank calibration agrees: t1 items in the same paper are one-marker or one-operation items (Q35, Q43, Q50, Q60). The t2 items need two real steps (Q55, Q68).
- The t2 in F-A2 was my error: I wrote "plays easy (t2)" without checking the floor rule. This line therefore also goes to my own checklist.

**Fix (to author):** `difficulty.toughness` 2 → 1 and keep `label`/`packs.msse-4.level` at medium. Change the notes and the revision line to "plays easy (t1, out of practice under practice.pyq.floor)". Then rebuild (`build-content.js`, `build-packs.js`). The change only removes the item from practice, so it can stay `approved` under the same precedent.

## 4. `a086zmmszv` as a landing-five hook

**Blind solve** (figure `pse-2026-p1-both-q59.png`, viewed at full size). Six segments run from the centre to the circle, at about the 12, 1:30, 4:30, 5:30, 7:30 and 10:30 clock positions (estimated from the image).
- 1:30 and 7:30 are collinear, and so are 10:30 and 4:30: **2 diameters**.
- The 12 and 5:30 segments are not opposite (a bend of about 20°), so they form no diameter.
- Radii, counting each half of a diameter: **6**.
- So the answer is (2, 6), option 4, the stored key and MSCE's key.

| Hook test | Result |
|---|---|
| Hard | **Medium-hard/t3, not hard.** The genuine trap is the near-straight 12/5:30 pair: taking it for a diameter gives (3, 6), which is option 3. "Respectively" order gives options 1 and 2. msse-4 has no hard, linkable, shared PSE 2026 item left. The two hard ones (jqf27tslxs, k9nmw8a8se) are already in the five, and Q31 `pr66sh6nad` cannot be linked. The five is now 2 hard + 3 medium-hard (before, it was nominally 3 hard, but adp79gp1vv played t3). So adp79gp1vv's demotion leaves the actual difficulty of the five unchanged. a086zmmszv got its place on the ID tie-break among 11 t3 items. It is a reasonable pick, because its trap needs real looking. |
| Unambiguous | **Yes.** The 20° bend is plainly visible. "Radii" with halves counted gives 6. Halves not counted gives (2, 2), which is not an option, so only one option survives either way. |
| Both media | **Yes.** The figure is shared ("both"), the stem and options exist in en and mr, and `content.mr.tr` is reviewed. The explanations are correct in both languages. |
| Option cues | **None decisive.** The reversed pairs (6,2)/(2,6) and (6,3)/(3,6) give no unique pair. The per-part modes are 6 and 6, which is not an option. The medoid is a tie between options 2 and 3, neither of them the key. Position 4 means no sorted-rank cue. Options 1 and 2 are ruled out by subject knowledge (each diameter is two radii), which is legitimate. |
| **Alt text** | **Cue (FLAG).** "two of them pass right through the centre from edge to edge, and other segments go from the centre to the edge". This alt states the diameter count and resolves the trap, and only one option starts with 2. It reaches screen-reader users, and it also shows as text when the image fails to load: `core/landing.js` and `core/qlink.js` put it in `alt=`. Yet it gives no radius count, so a screen-reader user cannot actually solve the item. |

**Fix (to author, alt only, a non-question edit):** describe the figure without classifying the lines. For example: "A circle with six straight segments drawn from its centre to the circle, ending at about the 12, 1:30, 4:30, 5:30, 7:30 and 10:30 clock positions." Check the positions against the image first. This lets a non-sighted student do the same work (find the opposite pairs) and gives nothing away. Do it in this round, because the item is now on the signed-out landing.

## 5. Cue sweep and generator

All four are fixed-order past-paper items with no generator, so no 500-seed sweep or generator `--check` applies. Item-level cue results for the four:
- **Stem-readable options:** waqjy2wx7p (2 of 3 distractors). This is handled by the level (t1).
- **Per-part consensus = key:** adp79gp1vv. It is documented and cannot be fixed in a past paper.
- **Alt text gives the count:** a086zmmszv. Fix above.
- **Direction cue on 8hwmgjl69o:** "more" vs "less" is decided by 840 > 560, which is subject work, and the item is out of practice.
- **Not found on any of the four:** sorted-rank, longest option, ×2/×10 chains, midpoint, lone round key, near-twin, absurd magnitude.

## 6. Feedback, scorecards, spot check, numbers

- Feedback: `reports/content/feedback/msse-fix-old5-2026.jsonl`, 4 lines:
  - to author: waqjy2wx7p t1;
  - to author: a086zmmszv alt;
  - to author: 8hwmgjl69o Marathi notes, minor;
  - to solver: an alt text that answers the question.

  The F-A1–F-A3 status updates in the author's report table belong on `campaign-v2-content-review`. I agree with them, except that F-A2 should read "re-rated hard/t4 → medium/t1" once the fix is in.
- Scorecards: `reports/content/2026-12-09-msse-fix-old5-review.scorecards.jsonl`.
- **Human spot check (owner).** The sample is 2% of the 2 passed items, rounded up to 1, with seed 20261209. Index = 20261209 mod 2 = 1 in the order (8hwmgjl69o, adp79gp1vv), which picks **adp79gp1vv**.
  - Open `/msse-4/?q=adp79gp1vv` (spare 1).
  - Solve it from the figure: 80 on top, 79 and 81 below, 240 inside, so Figure (3).
  - Then check that the Marathi explanation reads "प्रत्येक संख्या मागील संख्येच्या तिप्पटीपेक्षा २ ने जास्त … म्हणून उत्तर: आकृती (3).".
- **Error rates:**
  - Wrong keys: 0/4 (Wilson 95% interval 0–49%).
  - Changes with a fault: 1/3 (waqjy2wx7p level; Wilson 6–79%).
  - Items reviewed with a fault: 2/4 (also counting the a086zmmszv alt; Wilson 15–85%).
  - False explanations: 0.
  - Stem, option or key edits: 0.

**PASS for 8hwmgjl69o and adp79gp1vv** (promotable now, staying approved). **FLAG for waqjy2wx7p** (promotable after toughness 2 → 1). a086zmmszv is a sound landing hook, pending an alt-text-only fix in this round.

Scratch, not committed: `C:\Users\anoop\AppData\Local\Temp\old5rev\` (`cmp.js`, `land.js`, `tough.js`).
