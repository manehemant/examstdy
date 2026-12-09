# 2017 PSS Paper 2 alt-text fix: review

- **Date:** 2026-12-10
- **Reviewer:** xp-quality-reviewer (strict change audit)
- **Worktree / branch:** `.claude/worktrees/crops`, `msse-fix-crops-2017`, head 4b214675 (working tree clean), compared with `origin/production`
- **Inputs:** author report `reports/content/2026-12-10-msse-fix-alt-author.md`; the finding in `reports/content/2026-12-10-msse-fix-crops-review.md` ("Alt-text notes"); method as in `reports/content/2026-12-09-msse-fix-n40y-review.md`
- **Scope:** `fig.alt` on msse-intel:zikcve4gms (Q56, rev 3) and msse-intel:dsyczf4p5s (Q69, rev 4). I changed nothing in `content/` and made no status changes.

## Verdict: FAIL (one item held, one passes)

| Item | Verdict | Reason |
|---|---|---|
| msse-intel:dsyczf4p5s (Q69) | **PASS** | The alt now matches the figure exactly. It lets a reader answer, and gives nothing extra away. |
| msse-intel:zikcve4gms (Q56) | **FAIL (alt text, one phrase)** | Both errors I raised are fixed, and the alt now settles the key correctly. But the new text adds a factual error: "the top flower, two pairs of small leaves". The plant has **one** flower and **one** pair of small leaves. The key is unaffected, but this round's standard is "describes exactly what is printed", so it goes back to the author. |

## 1. What changed (field-level diff, scratch script over `origin/production` and HEAD)

Across the whole of `pss-pyq-2017.jsonl`, only these two items differ.

| Item | Field | Change |
|---|---|---|
| zikcve4gms | `rev` | 2 → 3 |
| | `fig.alt` | rewritten (text below) |
| | `revisions` | rev 3 entry appended; the earlier entry is byte-identical |
| | `review` | status `approved` → `flagged`, with one appended log line by examstdy-operator (f92b911e, the flag for this fix). The earlier log is unchanged. |
| dsyczf4p5s | `rev` | 3 → 4 |
| | `fig.alt` | clause (2) rewritten |
| | `revisions` | rev 4 entry appended; the earlier entries are byte-identical |
| | `review` | same operator flag line; nothing else |

No other field differs on either item: `content.en` stem, options, explanation and hint; `key.correct` (zikcve4gms [2], dsyczf4p5s [1]); `fixedOrder`; `fig.src`; `difficulty` (medium-hard, toughness 3); `packs`; `provenance`. There is no `content.mr` and no second alt string, so no other language needed an update. The PNGs in the branch diff are the re-crops already passed in the crops review.

## 2. msse-intel:dsyczf4p5s (Q69): PASS

I compared the new alt with `img/pss-2017-p2-mr-q69.png` clause by clause.

| Clause | Figure | OK |
|---|---|---|
| (1) a big circle containing two separate circles | as drawn, with a gap between the two inner circles | yes |
| (2) a big circle containing a small circle, with another small circle outside it at its upper right, separate and not touching it | the outer circle sits at the upper right with a clear gap. "Small" fits, since it is about the size of the inner circle. | yes |
| (3) three concentric circles | as drawn | yes |
| (4) three overlapping circles | each circle overlaps the other two | yes |

- **Solve from the alt alone:** an earthworm is an invertebrate and a snake is not. So you need one circle inside a big circle and one circle disjoint from it. That is only (2). Key index 1 (MSCE: 2) agrees, and so does the explanation (वेगळे वर्तुळ).
- **Cues:** the alt describes geometry only. It does not mention animals or say which circle is which, so the reader still has to classify the three animals, as a sighted student does. "Separate and not touching" restates the drawing; it is not a hint. The level (medium-hard) is unchanged and still fits.

## 3. msse-intel:zikcve4gms (Q56): FAIL, alt text only

I compared the new alt with `img/pss-2017-p2-mr-q56.png`, enlarged ×2 to ×5 (scratch crops of the question figure, answers 1–2 and answers 3–4).

| Clause | Figure | OK |
|---|---|---|
| square box, diagonals across the top-right and bottom-left corners | yes | yes |
| upright plant, black dot just above the flower | yes, a solid dot | yes |
| "**the top flower**, **two pairs of small leaves**" | **one** flower (a two-petalled bloom at the top of the stem) and **one** pair of small leaves, one on each side of the stem | **no** |
| wide two-lobed leaf at the bottom, small round knob at its right tip | yes; the knob is a small open ring | yes |
| hatched water line below the box | yes | yes |
| (1) TR and BL cut, upright, small open circle above the flower, knob at the left tip | yes; the mark above the flower is open, not solid | yes |
| (2) TL and BR cut, upright, open circle above, knob at the right tip | yes | yes |
| (3) TL and BR cut, upside down, wide leaf at the top, knob at the right, black dot at the bottom | yes | yes |
| (4) TL and BR cut, upside down, knob at the left, black dot at the bottom | yes. A short stray tick beside the BR diagonal is a scan mark, rightly left out. | yes |

- **Both errors I raised are fixed:** the two-corner diagonals, and the wrong summary of the answers.
- **Solve from the alt alone:** a water reflection flips top and bottom. TR/BL become BR/TL, the plant turns upside down, the knob stays on the right and the dot goes to the bottom. Only (3) fits; (4) has the knob on the wrong side. Key index 2 (MSCE: 3) agrees, and so does the explanation. One defensible answer.
- **Cues:** each answer is described by the same five features, in the same order, with no evaluative word ("reflected", "mirror"). The reader still has to know what a water reflection does and apply it to every feature, which is the sighted task. The open circle versus solid dot in (1) and (2) is printed as such, and a sighted student sees it too. Describing it is accurate, not a leak. No cue.
- **The fault:** "the top flower" implies more than one flower, and "two pairs of small leaves" doubles the leaves. Neither changes the key, because all four answers draw the same leaves. But the alt is the only figure a screen-reader student gets, and this round exists to make it exact. The fix is cheap, and the item is flagged already, so there is no reason to approve it with a known misdescription.
- **Fix (one phrase; the rest of the alt stays as it is):** replace "an upright flowering plant with a black dot just above the top flower, two pairs of small leaves, and a wide two-lobed leaf" with "an upright plant with one flower at the top of its stem and a black dot just above the flower, one pair of small leaves on the stem, and a wide two-lobed leaf". Bump the rev to 4 and add a revisions entry. A re-review of this one string is enough.

## 4. Validator

`node tools/validate-content.js msse-intel --strict --base origin/production`: 1224 items (1169 approved, 35 flagged, 20 retired), **0 errors, 4 warnings**. The warnings are the existing `pyq-accept` ones on pruaz9g6bl, zo6u4p27s8, 72pcyavnwk and sgt2yjdm38, which this round did not touch. The rev and revisions entries are valid. No generator is involved, so there is no sweep.

## 5. The author's side notes: Q71 and Q57 (and Q58)

**Recommendation: yes, fix them, in the same round as the Q56 re-fix.** The cost is one flag line each, under the standing approval.

My reason is stronger than the author's. Their alts are not just imprecise: they give a screen-reader student nothing to choose between the four answers.
- **Q71 `0clu08tjc1`:**
  - It is imprecise, as the author says. "Four smaller squares with diagonals" is wrong: both top quarters have crossing diagonals, the bottom-left has one, and the bottom-right is blank. "A leaf-like shape" is also wrong: there are two shapes, a bow-like one across the top and a lobed heart-like one with an arrow at the bottom-left.
  - The answers are given only as "parts of the shape and arrow drawn in different ways", so the item cannot be answered from the alt.
  - The figure itself is clean, and the key (2) is untouched.
- **Q57 `drqhiawoco`:** the question figure is described adequately. The answers are only "reversed or turned in different ways", so a reader cannot apply the mirror rule to them. The fix is to give each answer's letter positions and orientation, and the dividing lines of (3) (vertical and horizontal, not diagonal).
- **Q58 `bslrvka2td`:** the same pattern ("digits reversed or turned in different ways"). Answer (1) has its label turned over, and (2) to (4) differ in which digits are mirrored. A reader cannot answer from the alt.

None of these misleads anyone about the key, so they are not urgent pulls. Flagging takes an item out of service until it is re-approved, so the coordinator may prefer to flag the three together when the author is ready, rather than straight away.

**Process note for the coordinator:** "answer figures … in different ways" is a template phrase. It probably appears on other figure-only MSCE PYQ items in this and other years. Before more one-off rounds, a grep for it across `content/msse-*/` would size the job as one batch.

## 6. Feedback

`reports/content/feedback/msse-intel-fix-alt-2017.jsonl`, 4 lines, all `to: "author"`:
- zikcve4gms: the leaf and flower count (major for this round, which is about alt exactness; the key is unaffected)
- 0clu08tjc1, drqhiawoco, bslrvka2td: alt text gives no way to tell the answers apart (minor; follow-up)

No solver was in this round, so there are no solver lines. No generator.

## 7. Spot-check sample (for the owner)

- **Seed:** 20261210.
- **Sample:** 2% of the passed items in scope, rounded up to one item. There is only one passed item, msse-intel:dsyczf4p5s (Q69).
- **What to check:** open `content/msse-intel/img/pss-2017-p2-mr-q69.png`. Confirm that the circle at the upper right of (2) has a visible gap from the big circle, and that the alt's four clauses read as drawn.

## Result

**FAIL** (one of two items).
- **May be promoted now:** msse-intel:dsyczf4p5s. It is flagged, so it returns to approved through the coordinator's re-approve, with this report as evidence.
- **Hold:** msse-intel:zikcve4gms, for the one-phrase alt fix in section 3, then a re-review of that string.
- **Error rate in scope:** 1 of 2 changed items, 50% (95% Clopper-Pearson interval 1.3% to 98.7%). There are two items, so the interval says little; both were checked in full. Key errors: 0 of 2.
- **Built output:** `content-dist/` is not rebuilt on this branch. The new alts and images ship with the next release build (`node tools/build-content.js`).
