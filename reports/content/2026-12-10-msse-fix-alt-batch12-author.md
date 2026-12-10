# msse-intel alt-text batch 12: author

- **Author:** xp-content-author, 2026-12-10.
- **Where:** `.claude/worktrees/alt12`, branch `msse-fix-alt-batch12` (head 9ee3ee25; changes not committed).
- **Scope (3 items, flagged "Alt-text batch 12: generic answer-figure alt text"):**
  - `pup-pyq-2022.jsonl` (msse-4): ann2hodhb4 (Q60, like terms; the "short generic answer summary" kind).
  - `pse-pyq-2026.jsonl` (PSE Class 4, April 2026, msse-4, reserved for full papers): habjtw237l (Q74, water; "partial").
  - `pss-pyq-2018.jsonl` (msse-7): uhsvgyzhhf (Q74, paper folding; "partial").
- **Fields changed (all three):** `fig.alt`, EN and MR explanation, `rev` +1, `content.mr.tr.rev` to match, one appended `revisions` entry, `review.status` flagged → draft, one appended `review.log` entry.
- **Not changed:** stems, options, keys, `fixedOrder`, images, provenance, `notes`, hints, levels, `content/_pyq-keys/*`.
- **Revs:** ann2hodhb4 2 → 3; habjtw237l and uhsvgyzhhf 1 → 2.
- **`tr.status`:** "reviewed" on habjtw237l (MSCE's printed Marathi), left so; the new Marathi explanation needs the proofread (see "For the reviewer"). "draft" on the other two.
- **Method:** each PNG at ×1, then zoomed with batch 6's `side.js`; the water question flipped by script beside the answers. Sheets in `%TEMP%\alt12\`: `q60a` (octagon ×2.5), `q60b`/`q60c` (×1.6), `q74a`–`q74e` (PSE, ×2.5 to ×6), `q74s1` (PSS, ×3). Edits by `%TEMP%\alt12\apply.js` (dry run, then `--write`; same guards as batch 11), `--cues` for lengths, `diff.js` for the field diff.

## Per item

**PUP 2022 Q60 ann2hodhb4 (like terms, key (4)), rev 2 → 3, mh t3 kept**
- **Print (×1.6, octagon ×2.5):** hexagon 5 of 6 sides lined (top bare); upside-down trapezium 3 of 4 (long top side bare); triangle 2 of 3 (right side bare). Answers: (1) parallelogram leaning right, top and left lined (2 of 4); (2) a circle with a smaller circle inside; (3) pentagon point up, upper-left, lower-left and base lined (3 of 5); (4) octagon, 7 of 8 lined, top bare.
- **Alt slots:** outline; sides; with an inner line (count); without one (which). The question part gives the same counts per shape.
- **Key from the alt:** (4). No second reading found (the "level bottom side lined" feature holds for (3) and (4) alike, so it does not compete).
- **Explanation:** the old text was true but used "figure 4" unbracketed and named distractors by shape only. Now every side-but-one relation, then each figure by bracketed number with its count.
- **Level:** relation plus one trap (the pentagon, lined on most sides but two bare) = mh t3, kept.

**PSE 2026 Q74 habjtw237l (water, key (1)), rev 1 → 2, mh t3 kept**
- **Print (×2.5 to ×6, question flipped by script, sheets `q74a`–`q74e`):** the flipped question and (1) agree part by part. (2): the band is lower, under a white panel whose straight top edge stops short of the outline, and the ring sits almost on the hatched part's point (about 5 px gap at ×1). (3): unchanged question (point at top). (4): the band runs against the outline at the top with no white strip; its ring is where (1)'s is.
- **The old alt was wrong on (4)** ("band and circle in different places": the ring is not moved) and vague on (2) and (3) ("the same as the question figure").
- **Alt slots:** pointed hatched end; black band; small ring. Clause wording is shared where the print is shared.
- **Not used:** the hatched part's inner edge. On (4) it looks rounder than the key's shallow point at ×6, but not clearly enough to state.
- **Key from the alt:** (1).
- **Explanation:** the old text gave no distractor reasons. It now traces each part and gives all three faults. A first draft said the ring moves "from just below the hatched end to just above it"; it is nearer the knob, so the text says the ring stays between the hatched part and the knob, nearer the knob.
- **Level:** (3) falls at a glance; (2) and (4) are two traps on the band, so mh t3 was kept. Note for the reviewer: the band's place alone separates all four, but for (2) and (4) it is a fine detail, not a glance (t1 needs all three distractors at a glance, a6mpw6sf1x / s7ar926nq0). If the reviewer reads (2) as falling at a glance, medium t2 would be the alternative.

**PSS 2018 Q74 uhsvgyzhhf (paper folding, key (1)), rev 1 → 2, hard t4 kept**
- **Print (×3, `q74s1`):** the triangle is the eighth of the square bounded by the right half of the bottom side, the upright middle line (lower half) and the diagonal to the bottom-right corner. The dot is a whole circle, radius about 12 px, about 1 px inside the bottom edge, about a third of the way from the upright side to the corner.
- **Unfolding:** the diagonal fold puts a second dot against the right edge just below its middle; the two middle folds repeat the pair in each quarter, which gives eight whole dots, two per side, one either side of each middle. That is (1).
- **Answers:** (2) four half dots on the top and bottom edges; (3) eight half dots at (1)'s places, cut off at the edge; (4) four half dots on the left and right edges. The old alt called (3) "eight dots at different places", which hid its only difference.
- **Alt slots:** dots (count); kind (whole/half); sides with dots.
- **Key from the alt:** (1). (3) needs a hole that runs over the paper's edge, but the question dot is whole.
- **Explanation:** the old text was true but gave no distractor reasons. It now gives the unfolding step by step, the count fault of (2) and (4), and the half-dot fault of (2) to (4).
- **Level:** the bank paper-folding norm (hard t4; muaj2on6ty, cj8uuz4xje, 1yskrw9sgr, 5fk08io75f). (2) and (4) fall on the count; (3) is the fine trap. The reviewer may judge mh t3; I kept the norm, as on 5fk08io75f.

## Transform and copy claims

- No explanation calls a distractor an exact copy or exact transform. habjtw237l's "(3) still has the pointed end at the top, so nothing has moved" is about the orientation, checked against the unflipped question at ×2.5 (`q74b`); the alt does not call (3) a copy.

## Hints

- Kept on all three: ann2hodhb4's feature-comparison hint, habjtw237l's water-method hint, uhsvgyzhhf's layer-count hint. Each names a method. Options are "Figure (n)" / "आकृती (n)", so the hint-plus-options test passes.

## Cue check (`apply.js --cues`; clause from "(n) " to the next label, trailing separator dropped, code points)

| Item | Lengths 1/2/3/4 | Key | Unique longest | Unique shortest | Cause |
|---|---|---|---|---|---|
| ann2hodhb4 | 127/116/135/**119** | 4 | (3) | (2) | (3) lists two bare sides; (2) has no sides |
| habjtw237l | **180**/196/180/176 | 1 | (2) | (4) | print: (2)'s lowered panel and its ring by the hatched part |
| uhsvgyzhhf | **137**/125/139/125 | 1 | (3) | tie (2)/(4) | (2)/(4) list two sides |

- Key strictly longest 0/3, strictly shortest 0/3.
- **Wording fix before writing:** on uhsvgyzhhf the first draft had the key strictly longest (141 against 139) because "whole dots, set against the edge" was two characters longer than "half dots, cut off at the edge". It is now "whole dots, against the edge" (one shorter).
- **Per-slot plurality:** the key ties or leads on habjtw237l and uhsvgyzhhf (one-change distractors, print-inherent); 0/0/0/0 on ann2hodhb4.
- **Banned words:** 0 hits for the batch 10 list plus "odd" in the alts; 0 hits for "correct", "बरोबर", "option n", "पर्याय n", "mirror image of", "exact copy", "same picture", "only the first/second…" in the explanations.

## Self-check

- **Validator** (`node tools/validate-content.js msse-intel --strict --base origin/production`): **0 errors, 1 warning** (the existing `pyq-accept` on pruaz9g6bl). 1224 items: 1170 approved, 3 draft, 31 flagged, 20 retired.
- **Field diff against HEAD (`diff.js`):** three lines changed (one per file), all compact; line counts unchanged; changed fields only alt, EN/MR explanation, rev, `tr.rev`, `review.status`, `review.log` (+1), `revisions` (+1); nothing disallowed.
- **Solve from the alt alone:** (4), (1), (1), matching the stored keys and MSCE's final keys in `key_note`.
- **Feedback:** the only earlier lines on these ids (`msse-pyq-old-2022.jsonl` lines 183–184, ann2hodhb4's hint) are already `fixed`. No new feedback lines.

## For the reviewer

1. **habjtw237l Marathi (`tr.status` reviewed; please proofread).** Only the explanation changed. New text:
   "पाण्यातील प्रतिबिंबात वर-खाली बदलते आणि डावे-उजवे तसेच राहते. रेषांनी भरलेले टोकदार टोक वरून खाली जाते, लहान वर्तुळ रेषांनी भरलेला भाग आणि उंचवटा यांच्यामध्ये, उंचवट्याजवळ राहते, नागमोडी कडांच्या आकाराचा गोल उंचवटा आता खालच्या दिशेला येतो, आणि काळा पट्टा, बाह्यरेषेजवळच्या पातळ पांढऱ्या पट्टीसह, तळाजवळून वरच्या टोकाजवळ जातो. आकृती (1) हे दाखवते. आकृती (2) मध्ये काळा पट्टा खाली सरकलेला आहे, त्याच्या वरचा पांढरा भाग बाह्यरेषेपर्यंत पोहोचत नाही, आणि लहान वर्तुळ रेषांनी भरलेल्या भागाला जवळजवळ टेकलेले आहे; आकृती (3) मध्ये टोकदार टोक अजून वरच आहे, म्हणजे काहीच हललेले नाही; आणि आकृती (4) मध्ये काळा पट्टा वरच्या टोकाला बाह्यरेषेला भिडलेला आहे, त्याच्या वर पांढरी पट्टी नाही."
   The hint is unchanged.
2. **habjtw237l level:** mh t3 kept (see the per-item note; medium t2 is the alternative).
3. **habjtw237l (2)'s ring:** about 5 px above the hatched part's point at ×1 (`q74e`, ×6). The alt says "almost touching", not "touching".
4. **uhsvgyzhhf (1)'s dots:** whole circles lying against the edges (the side dots overlap the edge line by a pixel or two at ×3). The alt says "against the edge", which the question's dot (about 1 px inside) also fits.
5. **uhsvgyzhhf level:** hard t4 under the folding norm (mh t3 possible).

## Round 2

- **Author:** xp-content-author, 2026-12-10. Same worktree and branch (head 63a62373; changes not committed).
- **Finding fixed:** feedback line 2 (review `reports/content/2026-12-10-msse-fix-alt-batch12-review.md`): msse-intel:uhsvgyzhhf, level-mismatch (hard plays easy). Accepted: the question's dot is whole and only (1) has whole dots ((2), (3) and (4) have half dots cut off at the edge), so matching the dot's kind gives the key without unfolding. This is the fo8y8eao3p / z8blkxn0n5 shape. My round 1 note 5 (folding norm) is withdrawn.
- **Field diff (`content/msse-intel/pss-pyq-2018.jsonl`, line 57 only):**
  - `packs.msse-7.level`: `"hard"` → `"medium"`
  - `difficulty.label`: `"hard"` → `"medium"`
  - `difficulty.toughness`: `4` → `1` (`irt` unchanged)
  - `revisions[0]` (rev 2, batch 12): note extended with a "Round 2 (2026-12-10, ...)" sentence giving the reason and the precedents, as fo8y8eao3p's batch 8 round 2 was.
- **Not changed:** `rev` (stays 2, no second bump, on the coordinator's instruction), `content.mr.tr.rev`, `review.status` (draft) and `review.log` (no entry; the item is still draft from this batch), and every other field. The other items and lines are byte-identical, and `content/_pyq-keys/*` is untouched. ann2hodhb4 and habjtw237l (approved) are untouched.
- **Effect:** the item leaves practice (PYQ.inPractice floor) and stays in the 2018 PSS full paper as printed.
- **Edits:** Edit tool, three anchored replacements inside the item's line (the Bash write route was denied in this session).
- **Validate:** `node tools/validate-content.js msse-intel --strict --base origin/production`: 0 errors, 1 warning (pre-existing `pyq-accept` on msse-intel:pruaz9g6bl, line 14, not in this batch). `git diff --stat`: 1 file, 1 line changed in content.
- **Feedback:** line 6 appended to `reports/content/feedback/msse-intel-fix-alt-batch12.jsonl` (`status: fixed`). Lines 1 to 5 are unchanged (append-only). Line 3 (habjtw237l alt precision, "at the next touch only") is not acted on, since the item is approved and out of scope.
