# msse-math fix round: campaign-review findings on three approved past-paper items (author, 2026-12-09)

Branch `msse-fix-old5-2026` (worktree `.claude/worktrees/old5fix`). Nothing is committed; the operator commits.

Source of the findings: `reports/content/2026-12-09-campaign-v2-quality-review2.md` §4, §6 row 14 and §8, plus the feedback lines F-A1, F-A2 and F-A3 on branch `origin/campaign-v2-content-review`:
- `reports/content/feedback/msse-pyq-old-2026.jsonl` lines 187 and 188;
- `reports/content/feedback/msse-pyq-2026.jsonl` line 223.

## What I changed

Three items changed:
- `msse-math:8hwmgjl69o`, rev 2 → 3;
- `msse-math:waqjy2wx7p`, rev 1 → 2;
- `msse-math:adp79gp1vv`, rev 1 → 2.

Each gets a `revisions` entry with a change note and a dated line in `notes`. These are untouched on all three:
- the stem, options, key, `fixedOrder`, figure and source list;
- the review log;
- `content/_pyq-keys/*`.

There is no `resetProgress`, because no key or option changed. `content.mr.tr.rev` follows the new rev, and `tr.status` stays as it was: draft on the two PUP items, reviewed on `adp79gp1vv`.

### 1. `msse-math:8hwmgjl69o`: old PUP Class 5, 22 Feb 2026, Paper 1, Q38 (F-A1)

| Field | Before | After |
|---|---|---|
| provenance.pyq.key_disputed | (absent) | `true` |
| provenance.pyq.key_dispute | (absent) | "MSCE's key: more by 20%. That compares the two shares of the total population (females 60%, males 40%), a gap of 20 percentage points. Read strictly, the Marathi stem ('स्त्रियांची संख्या पुरुषांच्या संख्येपेक्षा शेकडा कितीने जास्त') asks for the excess as a percentage of the number of males, (840 − 560) ÷ 560 × 100 = 50%, which is not an option, so on that reading no option is correct. Kept in the full paper as printed and scored by the official key, but left out of practice." |
| packs.msse-4.level / difficulty | hard / t4 | **medium / t2** |
| content.en.explanation | "… so the females are more by 20% (of the population). Note: MSCE's key compares … in percentage points (60 − 40 = 20). Read strictly, the Marathi wording … 50%, which is not an option." | "Females = 1400 − 560 = 840. MSCE's key (more by 20%) compares the two groups' shares of the total population: females 840 ÷ 1400 = 60%, males 560 ÷ 1400 = 40%, a gap of 20 percentage points, which the option writes as "20%". The key is disputed: read strictly, the Marathi wording (…) asks how much bigger the number of females is as a percentage of the number of males, (840 − 560) ÷ 560 × 100 = 50%, which is not an option, so on that reading no option is correct. The two "less" options are wrong on either reading, because there are more females than males." |
| content.en.hint | "Find each group's percentage of the total." (gave MSCE's method away) | "First find the number of females, then decide which number the percentage is measured against." |
| content.mr.explanation | "… म्हणून स्त्रिया शेकडा 20 ने जास्त. टीप: MSCE ची उत्तरसूची … 50%, जो पर्याय नाही." | "स्त्रिया = 1400 − 560 = 840. MSCE च्या उत्तरसूचीचे उत्तर (20% ने जास्त) एकूण लोकसंख्येतील दोघांच्या शेकडा प्रमाणांची तुलना करते: स्त्रिया 840 ÷ 1400 = शेकडा 60, पुरुष 560 ÷ 1400 = शेकडा 40. हा दोन शेकडा प्रमाणांतील 20 चा फरक आहे (20 टक्के-अंक), पुरुषांच्या संख्येच्या 20% नव्हे. हे उत्तर वादग्रस्त आहे: शब्दशः वाचल्यास … (840 − 560) ÷ 560 × 100 = 50%, जो पर्याय नाही; त्या अर्थाने एकही पर्याय बरोबर नाही. स्त्रिया पुरुषांपेक्षा जास्त आहेत, म्हणून "कमी" असलेले दोन्ही पर्याय कोणत्याही अर्थाने चुकीचे." |
| content.mr.hint | "दोघांचे एकूण लोकसंख्येतील शेकडा प्रमाण काढा." | "आधी स्त्रियांची संख्या काढा, मग शेकडेवारी कोणत्या संख्येच्या आधारे मोजायची ते ठरवा." |

Notes:
- **Effect on practice.** `PYQ.inPractice` now keeps the item out of topic, daily and mock practice. The full paper still scores it by MSCE's key 4 and shows the dispute note in the review.
- **Link page.** The build dropped `content-dist/q/8hwmgjl69o.json`, because a disputed item is not linkable. That fits the reviewer's "never use in marketing".
- **Hint check.** The new hint shares no word with the key and does not choose a base for the percentage, so it settles nothing.
- **Re-rating.** On MSCE's reading the working is one subtraction and two shares of the total, so t2. The old t4 rated the ambiguity, not the working.
- **`key_dispute` is English only.** The schema allows a single string there (`content-schema.js` line 949; `py.dn` is one string). So the dispute is stated in English in `key_dispute` and in Marathi in `content.mr.explanation`. This follows the other msse items, for example `content/msse-math/pss-pyq-2024.jsonl` line 38.
- **Wording to confirm.** "20 टक्के-अंक" is my rendering of "percentage points". F-A1 asks for it to be agreed with satprep-content-reviewer. `tr.status` stays draft, so no unreviewed Marathi ships.

### 2. `msse-math:adp79gp1vv`: PSE Class 4, 26 Apr 2026, Paper 1, Q66 (F-A3, §6 row 14)

The row-14 slip is in **our** Marathi explanation, not in MSCE's printed text. The stem and options are MSCE's and are unchanged. So I fixed it.

| Field | Before | After |
|---|---|---|
| packs.msse-4.level / difficulty | hard / t4 | **medium-hard / t3** |
| content.mr.explanation (sentence 2) | "वरच्या संख्या २, ८, २६: प्रत्येक मागील संख्येच्या तिप्पट + २, म्हणून पुढे ८०." | "वरच्या संख्या २, ८, २६: प्रत्येक संख्या मागील संख्येच्या तिप्पटीपेक्षा २ ने जास्त, म्हणून पुढे ८०." |
| content.mr.explanation (ending) | "ही तिसरी आकृती." | "म्हणून उत्तर: आकृती (3)." |
| content.en.explanation (ending) | "That is the third figure." | "So the answer is Figure (3)." (mirrored, as F-A3 allows) |

Notes:
- **Digits.** I kept the explanation's Devanagari digits in the fixed sentence (२, ८, २६), because the rest of that explanation uses them. "आकृती (3)" uses the Western digit, as the option text does.
- **Marathi status.** `tr` stays `{reviewed, rev 2}`. This is the precedent from `9628kptr47`: the printed Marathi is unchanged, and the new wording is the reviewer's own. The native Marathi read should confirm the sentence.
- **Landing re-pick.** I ran `node tools/landing-five.js msse-4`. msse-4 `landing.five` is now `7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv`. **`adp79gp1vv` moved to the first spare**, so its `?q=` link (campaign post c/a-4-q66, held) still opens it. `a086zmmszv` (PSE Q, medium-hard t3, Marathi reviewed) entered the five. msse-7 is unchanged.

### 3. `msse-math:waqjy2wx7p`: old PUP Class 5, 22 Feb 2026, Paper 1, Q31 (F-A2)

| Field | Before | After |
|---|---|---|
| packs.msse-4.level / difficulty | hard / t4 | **medium / t2** |
| content.en.explanation | "A number divisible by 6 must be even and have a digit sum divisible by 3. 98760: even, digit sum 30, so it works. 98769 is odd, 98768 has digit sum 38, and 98754 is smaller." | "The question allows each digit only once, so 98769 (two 9s) and 98768 (two 8s) are not allowed. Of the two that remain, 98760 is bigger than 98754, and it is divisible by 6: it is even and its digit sum, 30, is divisible by 3. So the answer is 98760." |
| content.mr.explanation | "6 ने भाग जाण्यासाठी … 98769 विषम, 98768 ची बेरीज 38, आणि 98754 लहान आहे." | "प्रश्नात प्रत्येक अंक एकदाच वापरायचा आहे. 98769 आणि 98768 मध्ये एक अंक दोनदा आला आहे (9 आणि 8), म्हणून त्या चालत नाहीत. उरलेल्या दोन संख्यांपैकी 98760 ही 98754 पेक्षा मोठी आहे, आणि तिला 6 ने नि:शेष भाग जातो: ती सम आहे आणि तिच्या अंकांच्या बेरजेला (30) 3 ने भाग जातो. म्हणून उत्तर 98760." |
| hint (en, mr) | unchanged | unchanged |

On the hint: "Check the rules for 2 and for 3 on each option" does not settle the item. 98754 also passes both rules (even, digit sum 33), so it fails the hint-plus-options test for nobody.

### Maths re-check
- 8hwmgjl69o: 1400 − 560 = 840. 840/1400 = 0.60 and 560/1400 = 0.40, a gap of 20 points. 280/560 = 0.50.
- waqjy2wx7p: the digit sums are 30 for 98760 and 33 for 98754, and 98754 = 6 × 16459. So both are divisible by 6, and 98760 is the larger.
- adp79gp1vv: 2·3 + 2 = 8, 8·3 + 2 = 26, 26·3 + 2 = 80, and 79 + 80 + 81 = 240.

All keys stay MSCE's: 4, 1 and 3.

## Review status: the flag step is NOT run (needs the owner's go-ahead)

All three items are still `approved` in the worktree. PIPELINE.md line 15 says that changing an approved item first moves it back with `tools/review.js flag`, and that this step needs the owner's go-ahead. I have no record of that go-ahead, so I did not write a log entry under the operator's name.

Flagging also takes the items out of the shipped build, because only approved items ship:
- Q38 and Q31 would leave the Feb 2026 full paper;
- Q66 would leave the landing spares and break the held post's link.

That decision belongs to the owner. The dry run succeeds:

```
node tools/review.js flag msse-math:8hwmgjl69o msse-math:waqjy2wx7p msse-math:adp79gp1vv --by examstdy-operator --note "xp-quality-reviewer F-A1/F-A2/F-A3 (reports/content/2026-12-09-campaign-v2-quality-review2.md): key_disputed + re-rate + hint (8hwmgjl69o); re-rate (waqjy2wx7p, adp79gp1vv); Marathi explanation grammar (adp79gp1vv)" --root C:/Users/anoop/Projects/SATPrep/.claude/worktrees/old5fix --dry-run
→ would move adp79gp1vv, waqjy2wx7p, 8hwmgjl69o: approved -> flagged; 3 would move, 0 refused
```

(review.js takes `--note`, not `--reason`.)

**For the operator, before committing, with the owner's go-ahead:** run the same command without `--dry-run`. The items then go through the change audit (solver, quality reviewer) and come back via draft → promote → approve.

**Alternative.** The validator's `--base` rule does not require a transition here, because stem, options and key are unchanged. That is why it passes with the items still approved. The `9628kptr47` round set the precedent of keeping explanation-only edits approved. These edits are explanation, hint, level and `key_disputed` only. Whether that precedent covers a level change and `key_disputed` is the coordinator's and owner's call.

## Feedback lines (on `campaign-v2-content-review`, not on this branch)

The F-A lines exist only on the campaign branch, so I did not edit them here. Appending copies here would create duplicates when the branches merge. Status updates to apply where the lines live:

| Line | id | Set to |
|---|---|---|
| msse-pyq-old-2026.jsonl:187 (F-A1) | msse-math:8hwmgjl69o | `"status":"fixed","fixedIn":"msse-fix-old5-2026 rev 3","note":"key_disputed true + key_dispute (MSCE's 20% is percentage points; strict Marathi reading 50%, not an option); explanation en/mr say 20 percentage points / 20 टक्के-अंक and state the dispute; hint en/mr rewritten (no longer gives the method); re-rated hard/t4 -> medium/t2. Key 4 kept. Marathi 'टक्के-अंक' wording to be agreed with satprep-content-reviewer (tr draft)."` |
| msse-pyq-old-2026.jsonl:188 (F-A2) | msse-math:waqjy2wx7p | `"status":"fixed","fixedIn":"msse-fix-old5-2026 rev 2","note":"Re-rated hard/t4 -> medium/t2; explanation en/mr first rules out 98769 and 98768 (a digit repeated), then compares 98760 with 98754 and checks 6. Text, key and hint unchanged."` |
| msse-pyq-2026.jsonl:223 (F-A3) | msse-math:adp79gp1vv | `"status":"fixed","fixedIn":"msse-fix-old5-2026 rev 2","note":"Re-rated hard/t4 -> medium-hard/t3; landing-five re-picked (adp79gp1vv now first spare, a086zmmszv in the five); content.mr sentence 'प्रत्येक संख्या मागील संख्येच्या तिप्पटीपेक्षा २ ने जास्त' and ending 'म्हणून उत्तर: आकृती (3).'; EN ending mirrored."` |

Not handled here:
- **F-A4** (`i9fsgcnn8x`, minor): routing `content.mr` to satprep-content-reviewer. That is a coordinator routing step, not an item edit, so it stays open.
- **F-S1 / line 224:** addressed to the solver.

## Commands run and results (worktree `old5fix`)

| Command | Result |
|---|---|
| `node %TEMP%/old5fix/apply.js <worktree>` (scratch, not committed) | rewrote only the three lines; it refuses any line that is not in compact JSON form |
| `node tools/validate-content.js msse-math --strict --base origin/msse-pyq-1721-release` | `content/msse-math: 21 file(s), 1092 item(s) (1069 approved, 4 flagged, 19 retired)`, **0 error(s), 0 warning(s)** |
| `node tools/landing-five.js msse-4` | wrote msse-4 `landing` (see §2) |
| `node tools/build-content.js` | wrote `content-dist/msse-math/numbers.46650648ef49.en.json`, `operations.11c3f8750d6e.en.json`, `patterns.abebc487d2b3.en.json`, `patterns.3574f6840d51.mr.json`, `content-dist/q/adp79gp1vv.json`, `content-dist/q/waqjy2wx7p.json`, `packs/msse-4/manifest.json`, `packs/msse-7/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `packs/registry.js`. Removed the four old chunks and `content-dist/q/8hwmgjl69o.json` |
| `node tools/build-content.js --check` | up to date |
| `node tools/build-packs.js --check` | all packs up to date |
| `node tools/landing-five.js --check msse-4 msse-7` | both up to date (5 + 10 spares) |
| `node tests/msse-test.js` | 121 passed, 0 failed (it includes "disputed-key questions (43) never reach practice") |
| `node tests/pyq-test.js` | 39 passed, 0 failed |
| `node tests/pyq-release-check.js` | 13 passed, 0 failed |
| `node tests/content-toolchain-test.js` | 267 passed, 0 failed |
| `node tests/msse-polish2-test.js` | 57 passed, 0 failed |
| `node tools/review.js flag … --dry-run` | 3 would move, 0 refused (not written; see above) |

Files changed in the worktree:
- `content/msse-math/pup-pyq-2026.jsonl` (2 lines);
- `content/msse-math/pse-pyq-2026.jsonl` (1 line);
- `packs/msse-4/pack.json` (landing);
- the derived files listed above;
- this report.

## Round 2 (2026-12-09, after `reports/content/2026-12-09-msse-fix-old5-review.md`)

Nothing is committed; the operator commits. Edits were applied by a scratch script (`%TEMP%/old5fix/apply2.js`, not committed) that rewrites only the three target lines and refuses any line not in compact JSON form. `git diff --stat` before the rebuild: 1 line in `pse-pyq-2026.jsonl`, 2 lines in `pup-pyq-2026.jsonl`. Review logs, stem, options, key, `fixedOrder`, figure file and sources are unchanged on all three; `content/_pyq-keys/*` untouched. All three stay `approved` (same precedent as round 1; the reviewer agreed).

| Item | Rev | Change |
|---|---|---|
| `msse-math:waqjy2wx7p` | 2 → 3 | `difficulty.toughness` 2 → **1**; `label` and `packs.msse-4.level` stay `medium` (the MSCE-easy pairing, medium + t1, which `practice.pyq.floor` keeps out of practice; the full paper shows it as printed). `notes` now read "hard/t4 -> medium/t1 (plays easy; MSCE-easy at the lowest served level, kept out of practice by practice.pyq.floor …)". New `revisions` rev 3 line. `tr.rev` 3 (draft). No other field. |
| `msse-math:a086zmmszv` | 1 → 2 | `fig.alt` only: "A circle with six straight segments drawn from its centre to the circle, ending at about the 12, 1:30, 4:30, 5:30, 7:30 and 10:30 clock positions." Dated line in `notes`, `revisions` rev 2. `tr` stays `reviewed`, `rev` 2 (Marathi text unchanged). |
| `msse-math:8hwmgjl69o` | 3 → 4 | `content.mr.explanation`: "(20 टक्के-अंक)" → "(20 शेकडा-अंक)", matching the stem's शेकडा; last sentence now ends "…कोणत्याही अर्थाने चुकीचे आहेत.". `revisions` rev 4. `tr` stays draft (rev 4). |

Notes:
- **a086zmmszv positions checked against the image** (`content/msse-math/img/pse-2026-p1-both-q59.png`, centre about (117, 122)). Endpoint bearings clockwise from 12: about 6°, 43°, 130°, 164°, 224° and 309°, so about 12, 1:30, 4:20, 5:30, 7:30 and 10:20. "About 4:30" and "about 10:30" are within the clock-face rounding. The 43°/224° and 130°/309° pairs are opposite; 6°/164° is not (about 21° off), so the alt lets a non-sighted student do the same work and does not classify any segment. It names six segments from the centre, which matches the figure and does not single out an option (6 appears in all four options).
- **Marathi figure text.** The schema has a single `fig.alt` (`content-schema.js` line 908), and `build-content.js`, `core/qlink.js` and `core/landing.js` read only that, so there is no Marathi alt to change. The Marathi explanation states "आकृतीत २ व्यास आहेत", which is post-answer explanation, not figure text; unchanged. A Marathi alt would be a schema change, which is out of scope here.
- **8hwmgjl69o optional `key_dispute` addition** (English stem fits MSCE's reading): not made, since the coordinator asked for the two wording fixes only. The note is accurate as written (the reviewer agrees).
- The `revisions` arrays are append-only: earlier rev entries were not edited.

### Commands run (round 2)

| Command | Result |
|---|---|
| `node tools/validate-content.js msse-math --strict --base origin/msse-pyq-1721-release` | 1092 items (1069 approved, 4 flagged, 19 retired), **0 errors, 0 warnings** |
| `node tools/build-content.js` | wrote `content-dist/msse-math/numbers.672c988c7649.en.json`, `operations.72de8fcd0f42.en.json`, `geometry.483c738e82fa.en.json`, `geometry.ec08b718e99b.mr.json`, `content-dist/q/a086zmmszv.json`, `content-dist/q/waqjy2wx7p.json`, `packs/msse-4/manifest.json`, `packs/msse-7/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `packs/registry.js`; removed the four superseded chunks |
| `node tools/build-content.js --check` | up to date |
| `node tools/landing-five.js --check msse-4 msse-7` | both up to date (5 + 10 spares); msse-4 five unchanged: `7f0q5zl0je, jqf27tslxs, k9nmw8a8se, 0cam59uov6, a086zmmszv` |
| `node tools/build-packs.js --check` | all packs up to date |
| `node tests/msse-test.js` | **121 passed, 0 failed** (includes "an old question that plays easy (toughness 1) under a medium label stays out of practice") |

The old alt text now appears nowhere in `content/` or `content-dist/` (only in the review, its scorecards and the feedback line that quote it).

### Feedback lines (`reports/content/feedback/msse-fix-old5-2026.jsonl`, appended, originals not rewritten)

| Line | id | Status |
|---|---|---|
| 5 (for line 1) | waqjy2wx7p | fixed, rev 3 |
| 6 (for line 2) | a086zmmszv | fixed, rev 2 |
| 7 (for line 3) | 8hwmgjl69o | fixed, rev 4 |
| 4 | a086zmmszv, to solver | not mine; left open |

For the campaign branch: F-A2's status note should read "re-rated hard/t4 -> medium/t1" (reviewer §6).
