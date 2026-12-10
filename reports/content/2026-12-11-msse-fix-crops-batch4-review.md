# msse-fix-crops-batch4: quality review

- **Reviewer:** xp-quality-reviewer, 2026-12-11
- **Tree:** detached at `origin/msse-fix-crops-batch4` d58464fa (base a1e69086 = production d3246e3a + deploy report)
- **Scorecards:** `2026-12-11-msse-fix-crops-batch4-review.scorecards.jsonl`
- **Scope:** 14 rows of `content/msse-intel/pup-pyq-2026.jsonl` (12 questions, 2 set stimuli) and their 14 images. The other 45 rows of the file are byte-identical to the base (checked by script). `_pyq-keys` untouched.
- **Method:**
  - I opened every new crop at its natural size, as a phone shows it scaled down and as tap-to-enlarge shows it.
  - I solved all 12 keys from a keyless copy (key, explanation, hint, notes, review, revisions and provenance stripped) before reading `key.correct`. Then I compared them with `content/_pyq-keys/msce-pup-2026-p2.json`.
  - I counted Q75 by brute force over the drawn segments (script: 8 triangles: TL-TR-BR, TL-TR-M2, TR-BR-M2, TL-BL-BR, TL-M1-M2, M1-M2-M3, BL-M1-M3, BR-M2-M3).
  - I read every alt, explanation (en and mr) and hint against the crop.
  - Tools: `node tools/validate-content.js msse-intel --strict --sweep --base a1e69086` gives 0 errors and 1 warning (the known `pyq-accept` on pruaz9g6bl), with 14 draft and 30 flagged as at the base. `node tools/figure-crop-check.js` gives 697 files and 29 warnings, none of them `msse-intel/img/pup-2026-*`. This batch has no generator, so no `--check` or seed sweep applies.

## Result: FAIL (10 of 14 promotable now, 4 held)

- **May be promoted now (10):**
  - msse-intel:89dxa3scom
  - msse-intel:9u47xuv61a
  - msse-intel:hh57or8cwy
  - msse-intel:hidiwn2k0f
  - msse-intel:ico8c4fef8
  - msse-intel:lff9mekwdy
  - msse-intel:npq13lzpzc
  - msse-intel:s4g6fm2hs8
  - msse-intel:t4cgpki4ps (MSCE-easy medium/1, full paper only)
  - msse-intel:t9tgxskdoj
- **Held for author round 3 (4):**
  - msse-intel:1jyqc0zoft: hint giveaway.
  - msse-intel:8hx768b2iz: the alt cannot be solved from.
  - msse-intel:uebp1qiikk: the alt leaks the rule and cannot be solved from.
  - msse-intel:almexxv59s: labelled medium-hard/3 but plays easy.
  - Each needs a one-field fix (hint, alt or level). The keys and crops of all four are right.
- **Spot-check sample for the owner:** 2% of the 10 passed items, rounded up, is 1. Seed 20261211 mod 10 = 1. Index 1 of the sorted passed ids is **msse-intel:9u47xuv61a** (Q71, figure series; its alt and its en/mr explanation were rewritten).
- **Error rates (95% Wilson):**
  - Key errors: 0 of 12 (0–24.2%).
  - Crop errors (ink, label or heading lost, foreign ink left): 0 of 14 (0–21.5%).
  - Items held at review: 4 of 14 = 28.6% (11.7–54.6%).
- **Release step:** run `node tools/build-content.js` after promotion, because the images ship under hashed names.

## Crops (as students see them)

All 14 are right. At phone width every crop is the diagram alone, or the diagram with its printed headings and (1)–(4) labels, so nothing is shrunk by a page margin. Enlarged, every label, colon, "?", mirror and water line is whole.

- **Removed and checked gone:**
  - every printed question number;
  - the stems of Q26, Q36 and Q71 and both group instructions (all are word for word in `content.en/mr.stem` or `stimulus`);
  - the printed text options of Q26 (2, 3, 1, 4) and Q75 (8, 7, 6, 9), which are the on-screen options;
  - every border and rule.
- **No duplication:** no crop repeats an on-screen number, stem or option.
- **Picture options intact:** Q29, Q42, Q51, Q52, Q54, Q55 and Q71 keep both headings and their (1)–(4) labels. Q36, Q64 and Q65 keep their labels.
- **Set stimuli:** the Venn numbers 17, 8, 20, 15, 5, 4, 13 and its three labels, and the nine letter/sign pairs of the table, match the alt and the stimulus text.

## Keys (solved keyless first)

| Q | id | My answer (working) | Stored | Official |
|---|---|---|---|---|
| 26 | t9tgxskdoj | 2: 3 touches 2, 5, 1, 6, so 3 is opposite 4; 5 touches 3, 2, 4, 6, so 5 is opposite 1; that leaves 6 opposite 2 | idx 0 "2" | 1 |
| 29 | hidiwn2k0f | (3): 5 → 3 sides, so 8 → 6 | 2 | 3 |
| 36 | 1jyqc0zoft | (4): evens and primes overlap (2), both inside numbers | 3 | 4 |
| 42 | 8hx768b2iz | (2): (1) has no ring at the bow and a straight strip; (3) has a drop-shaped spot; (4) has its bow inverted and a black strip tip | 1 | 2 |
| 51 | uebp1qiikk | (3): the question figures are the V at 0°, 180° and 90° clockwise; the V at 90° anticlockwise is > with white at the top and black at the bottom; (4) is its mirror | 2 | 3 |
| 52 | npq13lzpzc | (2): only I shares the level-line (water) symmetry of E, X, H | 1 | 2 |
| 54 | s4g6fm2hs8 | (2): a reversed 5, then a reversed 7, bars at the top | 1 | 2 |
| 55 | 89dxa3scom | (1): flip top to bottom; half-circle over the left and top triangles, white dot left, black dot top | 0 | 1 |
| 64 | almexxv59s | (1): 2 of 8 shaded; the others are half | 0 | 1 |
| 65 | t4cgpki4ps | (3): × for +; all four share the same cyclic order | 2 | 3 |
| 71 | 9u47xuv61a | (2): pieces go anticlockwise (top line, upper-left falling half, left middle half), so the lower-left rising half goes next | 1 | 2 |
| 75 | ico8c4fef8 | 8 (script) | idx 0 "8" | 1 |

Every key is single and defensible. On Q52, a "straight lines only" reading would fit (2), (3) and (4), so it does not compete. `fixedOrder` is true on all 12, so the stored order is the printed order.

## Per-item findings

### Held

- **1jyqc0zoft (Q36), hint (to the author, major).** "Is there a number that is both even and prime?" asks the one fact the item turns on, and the question presupposes the answer is yes. With the figure, only (4) is left, so the hint fails the hint-plus-options test. It is the same pattern as the old npq13lzpzc hint that round 2 fixed. The blind solver called it "nearly settles it … acceptable". I do not accept that.
  - Fix: a method-only hint in en and mr, for example "For each pair of groups, ask: is one inside the other, do they share some members, or none?".
  - The level stays medium-hard/3. The item turns on one fact, but primes are a stretch for msse-4, so medium-hard is defensible.
- **8hx768b2iz (Q42), alt (to the author, major).** The alt says "four nearly identical answer figures that differ in small details". That is true but cannot be solved from. The solver set the screen-reader standard on almexxv59s, and round 2 applied it there; it applies here too.
  - Fix: describe the question figure's deciding parts (ring at the bow's centre, strip shape and length, notched spot, bow orientation), then each answer figure in the same terms, without naming the match.
  - The rewritten explanation (en and mr) is right on the enlarged crop.
- **uebp1qiikk (Q51), alt (to the author, major).** The alt has two faults:
  - "shown in three turned positions" states the rule. Round 2 removed turn/flip from the hint for exactly this reason.
  - It never gives the end positions in the question figures, so a screen-reader user cannot tell (3) from (4).
  - Fix: give the shape and end positions of each question figure, with no "turned".
  - The explanation (en and mr), the new hint and the level change hard/4 → medium-hard/3 are all right. The quarter turn is done mentally, and the mirror trap keeps the item above medium.
- **almexxv59s (Q64), level (to the author, major).** It is labelled medium-hard/3. Figure 1 is visibly the only mostly-white figure: 2 of 8 shaded, while the other three are half dark. One glance at one marker decides it, the same case as t4cgpki4ps.
  - Under the no-easy rule it must not be served in practice at medium-hard. Relabel it medium/1 with the MSCE-easy sentence, or argue medium/2.
  - The round-2 alt (part and shaded counts for every figure) is true and is the right accessibility fix. The corrected explanation (2 of 8, a quarter) is right in en and mr.

### Passed

- **t9tgxskdoj (Q26):** medium-hard/3 upheld (see rulings).
  - Next touch, minor: the en hint names faces 6 and 3 (3 is an option's text), while the mr hint carries only its second clause. Align them, method-only, with no digits.
  - Round 1's claim that "no hint contains a digit" is wrong for this row.
- **hidiwn2k0f (Q29):** medium/2 upheld. One relation is found and applied, with the pentagon as a trap, so it is not easy. "Count the sides" names the attribute to look at, not the relation, so it is method.
- **npq13lzpzc (Q52):** the corrected explanation (water image, not a half turn; N explained) is right in en and mr. The new hint does not name which symmetry.
- **s4g6fm2hs8 (Q54):** the corrected alt is true to the crop. Figure 4 is a reversed 7, then a reversed 5, upright. The explanation gives why 1, 3 and 4 fail, in en and mr.
- **89dxa3scom (Q55):** unchanged text, re-checked against the crop. The alt is full and leak-free.
- **t4cgpki4ps (Q65):** medium/1 MSCE-easy upheld. The notes carry the bank's MSCE-easy sentence word for word, and `packs/msse-4/pack.json` has `pyq.floor: true`.
- **9u47xuv61a (Q71):** the new alt lists the lines of every figure alike, with no rule, and can be solved from. The explanation's anticlockwise order and its reasons for 1, 3 and 4 are right in en and mr. Hard/4 kept: the order of the half-lines must be found, and 1 and 4 are plausible single-piece misses.
- **ico8c4fef8 (Q75):** the alt describes lines only, with no count. The explanation is right. Medium-hard/3 upheld.
- **Marathi:** I read all seven rewritten `content.mr.explanation` texts and the two new `content.mr.hint` texts. They match the English point for point (read, not proofread). Proofread rows 2 and 16 stay open for the operator. `tr.status` is draft and `tr.rev` = rev on all 13 rows that have Marathi.
- **Records:** on all 14, rev +1 (12 rows 1→2; 89dxa3scom and almexxv59s 2→3). Each has one revisions entry, with round 2 folded in. Each log tail reads approved→flagged (examstdy-operator) → draft (xp-content-author). No key, option or stem changed, and `resetProgress` is not set.

## Rulings asked for

1. **t4cgpki4ps alt (× against +): the author is upheld.** The only difference between the figures is the sign. An alt that hid it would be untrue, and all four figures are described in the same form. The item is MSCE-easy and kept out of practice, so the leak costs nothing in practice. Optional: "+ (upright plus)" and "× (slanted cross)", since "cross" alone can mean a plus to a listener.
2. **s4g6fm2hs8 level (medium-hard/3 kept): the author is upheld.** Order and per-digit direction are two independent checks, and figures 1 and 4 each pass exactly one of them. The five msse-4 mirror-number siblings (PUP 2022–2025) are medium-hard, so relabelling this one alone would split a family. It does not play easy.
3. **t9tgxskdoj hard/4 → medium-hard/3: accepted.** 6 shows beside 4, 5 and 3, which leaves 1 or 2. One deduction (5's neighbours, so 5 is opposite 1) settles it.
   - **x4hbhbdl8q (pup-pyq-2022 line 17) needs a follow-up, outside this batch.**
     - 5 is seen beside only 6 and 3, so it takes two eliminations: 3 is opposite 4, then 2's neighbours. Hard is arguable, but medium-hard/3 is the consistent family label.
     - More important: its alt ("each showing a number on its top, front and right faces") gives no numbers, so a screen-reader user cannot solve it.
     - I queued a feedback line to the operator for an alt like t9tgxskdoj's and a level ruling.

## No-solve cues (printed MSCE options: recorded, not faults; no generator)

| Rule | Applies to | Hits on the key | Note |
|---|---|---|---|
| Key position (12 single-key items) | 12 | idx0 4, idx1 4, idx2 3, idx3 1 | top is 33%, 8 points above a guess; idx3 is taken once, so no "never takes a rank" |
| Sorted rank (Q26, Q75) | 2 | rank 2 and 3 of 4 | options are four consecutive integers: no extreme, lone-round, factor, double or unique-midpoint cue |
| Bounds / absurd magnitude | 2 | 0 | all counts plausible |
| Longest option, stem-readable option, statement or match-list rules | 0 | — | options are labels |
| Near-twin pair holding the key | 10 figure items | Q51 (3/4), Q54 (2/4), Q55 (1/4), Q42 (all) | usual MSCE one-feature-off distractors |
| Majority / medoid on features | 10 | Q51, Q54, Q55 medoid = key | as in batch 2; printed paper |
| Odd-one-out by look | classification Q64, Q65 | key is the odd one by design | Q64 obvious at a glance, hence the level hold |
| Alt leaks the rule or the key | 14 | uebp1qiikk ("turned"); t4cgpki4ps (names the sign, accepted) | uebp1qiikk held |
| Hint settles the key with the figure | 12 | 1jyqc0zoft | held |

## Feedback (appended, rows 17–27 of `reports/content/feedback/msse-fix-crops-batch4.jsonl`)

- **To the operator:** the review row; the x4hbhbdl8q follow-up.
- **To the author:** the four held rows (open); the t4cgpki4ps and s4g6fm2hs8 rulings and the t9tgxskdoj acceptance with its hint note (closed); round-2 fixes acknowledged, plus the report correction (closed).
- **To the solver:** a checklist row for the missed 1jyqc0zoft hint giveaway, the missed alt-solvability and alt-leak on 8hx768b2iz and uebp1qiikk, and the missed plays-easy on almexxv59s.
- Rows 2 and 16 (Marathi proofread) stay open.

## Re-check (round 3)

(Written by xp-quality-reviewer at 6e65c91a; the harness blocked its .md write, so the operator pasted its text verbatim. Feedback rows 35–41 and scorecards rows 15–19 are in commit 9bf3842e.)

**Result: PASS. All 14 rows promotable.**

Final promotable list (14): msse-intel:1jyqc0zoft, msse-intel:89dxa3scom, msse-intel:8hx768b2iz, msse-intel:9u47xuv61a, msse-intel:almexxv59s (MSCE-easy medium/1, full paper only), msse-intel:hh57or8cwy, msse-intel:hidiwn2k0f, msse-intel:ico8c4fef8, msse-intel:lff9mekwdy, msse-intel:npq13lzpzc, msse-intel:s4g6fm2hs8, msse-intel:t4cgpki4ps (MSCE-easy medium/1, full paper only), msse-intel:t9tgxskdoj, msse-intel:uebp1qiikk.

Spot check: 2% of 14 rounded up = 1 row; seed 20261211 mod 14 = 5 → msse-intel:hh57or8cwy (the Q48–49 set stimulus). Round-1 sample 9u47xuv61a serves as an extra question sample.

Error rates (95% Wilson): key errors 0 of 12 (0–24.2%); crop errors 0 of 14 (0–21.5%); rows held at first review 4 of 14 (11.7–54.6%); rows still wrong after round 3: 0 of 14 (0–21.5%).

- **Tree:** detached at 6e65c91a, compared field by field with e8b6936a. Only five bank rows changed (lines 4, 16, 22, 33, 48 of `pup-pyq-2026.jsonl`); the other 54 rows are identical. Changes: two hints (t9tgxskdoj, 1jyqc0zoft), two alts (8hx768b2iz, uebp1qiikk), the almexxv59s level and notes, and a round-3 note in each row's revisions. No key, option, stem, crop, provenance or review field changed; `_pyq-keys` untouched.
- **Validator:** `node tools/validate-content.js msse-intel --strict --sweep --base e8b6936a`: 0 errors, the known pruaz9g6bl warning; 14 draft, 30 flagged. No generator.
- **1jyqc0zoft (hint): pass.** Each figure draws one of the three relations the hint names, so hint plus options settles nothing; the student still needs to know 2 is even and prime. No word or digit shared with the key; en matches mr. Proofread note: "काहीच सदस्य समान" is clearer as "फक्त काही सदस्य समान" (not a hold).
- **8hx768b2iz (alt): pass.** Every clause matches the enlarged crop; solvable from the alt alone. Ruling: describing answer 2 in the same words as the question figure is acceptable; in a find-the-identical-figure item any true, solvable alt must. `fig.alt` only goes into `<img alt>` (`core/qtypes.js:188`, `core/qlink.js:210`, `core/landing.js:324`). Same standard as almexxv59s and t4cgpki4ps.
- **uebp1qiikk (alt): pass.** No turn/flip word remains; shape, bend and dot ends of every figure match the crop. From the alt alone the 0°, 180°, 90° clockwise sequence gives (3); (4), the < with colours swapped, can be told apart.
- **almexxv59s (level): pass.** medium/1 in all three level fields; MSCE-easy sentence word for word; `pyq.floor` keeps it out of practice.
- **t9tgxskdoj (hint): pass.** No digit, no face named; en matches mr. Applied to face 6 the hint leaves 1 and 2, so it does not settle the key. Medium-hard/3 stands; alt and key re-checked on the crop.
- **Records:** no rev bump, `tr.rev` = rev, `tr.status` draft, `resetProgress` not set. Marathi proofread rows 2, 16 and 34 stay open; they don't block promotion.
- **No-solve cues on changed fields:** hint settles key 0/2; hint overlaps key 0/2; alt names rule or key 0/2; alt unsolvable 0/2; level mismatch 0/1.
- Run `node tools/build-content.js` in the release step.
