# Release 15: Marathi proofread of numbered choices (msse-4, msse-7)

**Verdict: FIX.** One small fix: a cross-out tooltip that r15 now renders as "(Shift+३)". Every form in the brief reads correctly and can ship as it is.

- Branch `scholar-r15-compliance` @ 6fbdbbd0. I read the code only (Read/Grep) and ran nothing.
- Sources: `reports/dev/2026-12-09-scholar-r15.md` ("New Marathi strings"), `core/qtypes.js` (`numbered`, `lab`, `pressTitle`, `choiceRows`, `listWords`, `acceptSetsText`, `choicesText`), `core/strings.js` (q.* keys, lines 377-400), `core/i18n.js` (`fill`, `numeric`, `toDeva`), `core/pyq.js` (`acceptedBy`), `script.js` (quiz keys), `packs/msse/facts.md`, `packs/msse/pyq-sources.md`, `content/PYQ.md`.

## Changes

| Key / form | Current (mr) | Proposed | Reason |
|---|---|---|---|
| Cross-out button tooltip on a numbered single-answer choice (`core/qtypes.js` line 348: `q.crossOne` + `" (Shift+" + L + ")"`) | "३ खोडा (Shift+३)" | "३ खोडा", with no "(Shift+…)" part for numbered choices | No keyboard has a "३" key. The shortcut also does nothing: `script.js` line 4375 crosses out only on Shift+**letter**, because Shift+digit types a symbol. Before r15 the tooltip read "(Shift+3)", which was wrong too, and English still shows "Cross out 3 (Shift+3)". r15 turns that into a key name that doesn't exist. The minimal fix is to drop the suffix when `numbered(q)` is true. Lettered items keep "(Shift+A)", which works. It shows on hover only, so this is low impact. |

## Checked and fine

- **Choice labels १ २ ३ ४ (`lab`)** are correct Devanagari digits from `I18N.num`, used only on platform items on a Marathi page. English stays 1-4, and our own items and other exams keep A-D. The cross-out aria-label "पर्याय ३ खोडा" reads well.
- **Key hint "१ दाबा" (`q.press` "{letter} दाबा"): keep it.** "1 दाबा" and "१ (1) दाबा" are not better, for these reasons:
  - It matches the rest of the site. `I18N.fill` turns every numeric filled-in value into Devanagari, so Marathi pages already show "A किंवा १ दाबा" (`q.pressOr`) on every lettered choice. Writing "1 दाबा" here alone would break that pattern, and it would need a code exception to the digit rule.
  - The hint names what the child sees. The badge reads "१", so "१ दाबा" tells the child to press the key for that badge.
  - Children know the link between the two digits. The Class 4 maths syllabus includes international numerals (`packs/msse/facts.md`, Class 4 sub-units), so a Marathi-medium child knows that १ is 1 by this level.
  - The hint is a `title` tooltip. It shows only on mouse hover, never on phones or tablets, so few children see it at all.
  - "१ (1) दाबा" is noisy and repeats the digit, and the brackets look like option numbering.
- **"बरोबर उत्तरे: १ आणि २."** (`q.correctAnswers` + `listWords` + `q.and`) is correct, with plural उत्तरे for two. With three or more it reads "१, ३ आणि ४". A comma before the last item with आणि is normal Marathi.
- **Accepted-pairs note:** "परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: १ आणि ३; १ आणि ४; ३ आणि ४."
  - The agent form परिषदेने agrees with मान्य केली (feminine जोडी). "जोडी" fits two-answer items, and semicolons between the pairs are fine.
  - `{sets}` contains आणि, so `fill` does not convert it again. The digits come from `lab` and stay correct.
  - When no examiner is named (`q.acceptSetsAny`), it reads "पुढीलपैकी उत्तरांची कोणतीही जोडी बरोबर मानली जाते: …". That is also fine.
- **"and" from `q.and` (आणि) in review answers** (`choicesText`, `acceptSetsText`, feedback): this fixes the old mixed "१ and ३". When the options are short (40 characters or fewer), the option texts are listed instead ("351 आणि 347"), which is also fine.
- **"बरोबर उत्तरे: १ / २"** (`acceptedLead`, single-answer "1 OR 2" keys) is fine.
- **Partial-credit line** "२ पैकी २ बरोबर उत्तरे निवडली" is unchanged and still agrees with the labels.

## How MSCE's Marathi papers print options

- **The repo doesn't settle this.** `packs/msse/facts.md`, `packs/msse/pyq-sources.md` and `content/PYQ.md` record the 4-option format, the OMR sheet and the key notation ("2", "1OR2", "3&4", transcribed in ASCII). None of them says whether the Marathi booklets print "(१) (२) (३) (४)" or "(1) (2) (3) (4)".
- The Marathi booklets use a legacy non-Unicode font (`pyq-sources.md` line 18), so their text layer can't show the numerals either.
- The comment at `core/qtypes.js` line 219 ("as MSCE's Marathi papers print them") cites no source.
- **Worth one look before production:** open page 2 of the April 2026 Class 4 Paper 1 Marathi booklet (`pyq-sources.md` line 62) as an image and confirm the option numerals. If it prints ASCII (1)-(4), switch `lab` back to ASCII in mr. That is a one-line change, and no wording changes. Note that the 2026 Marathi booklets print maths and intelligence bilingually, and those English parts would carry ASCII digits.

## Notes, not blocking r15

- **Marathi explanations still say "पर्याय 1/2/3/4" in ASCII.** I found about 27 places in `content/msse-intel/pss-pyq-2024.jsonl`, `pup-pyq-2022/2023/2024.jsonl`, `content/msse-math/pss-pyq-2024.jsonl` and `pup-pyq-2026.jsonl`. They are content, which the translator doesn't touch, so a child now sees the badge "३" next to an explanation that says "पर्याय 3". A child will still follow it, so this can wait for a later content pass, which would change them to "पर्याय ३".
- The dev report's "Before (mr)" column lists the key hint as "A किंवा 1 दाबा". Because of `fill`, Marathi actually showed "A किंवा १ दाबा". This affects nothing in the release.
