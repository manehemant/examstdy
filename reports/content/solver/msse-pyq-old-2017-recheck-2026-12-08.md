# Solver recheck: MSCE 2017 old-format PYQs after fix round 2

Blind re-solve, 2026-12-08, by xp-item-solver. Base: msse-pyq-old-solve-2017b at 6428cc1f (= origin/msse-pyq-old-2017-fix2). Scope: the 74 items changed in content commit df7ba931 (`git diff 7aac9aca df7ba931 -- content/`, eight files across msse-en, msse-intel, msse-math and msse-mr), plus the 20 open feedback lines addressed to the solver about the 2026-12-07 solve.

Per-item records: `reports/content/solver/msse-pyq-old-2017-recheck-2026-12-08.jsonl` (74 lines, each with blind answer, stored key, verdict and reason; `solverLine` gives the feedback line it answers).

## Method

- A script read the df7ba931 versions and wrote a keyless copy to a private temp folder. At every level it dropped key, explanation, why, hint, answer, correct, solution, notes, note, review, revisions, optionMarks and every key_* field. Provenance went down to exam, paper and question number, because the source refs and key_note quote the MSCE key row. A grep found no remaining key text. Options were shuffled with a recorded permutation.
- I solved all 73 questions (the 74th change is a set stimulus) from that copy. Figure items were checked on the stored images, enlarged where needed: PSS P2 Q71 and Q72, PUP P2 Q44, Q64 and Q68. The d7v6mk6g0d answer was brute-forced over all 120 arrangements.
- Only then did I read keys, disputes, levels, and the old and new hints and alt text, and run the hint-plus-options test on every hint (English and content.mr).

## Counts (74 changed items)

- agree: 64 (one is the set stimulus 2t7cuc76rz, notes only)
- ambiguous: 4. All four are already key_disputed and out of practice, and I agree with that handling.
- level-mismatch: 3
- style (hint gives the answer away): 3
- disagree: 0, factual-error: 0, notation-error: 0

Blind answers match the stored key on every item. The four ambiguous items are scored on MSCE's key and kept out of practice.

## d7v6mk6g0d (PUP P1 Q71): confirmed

The true answer is 98576 and it is not among the options. Of the 120 five-digit numbers made from 5, 6, 7, 8 and 9 (each digit once), 14 divide by 8. The greatest is 98576 (576 = 8 × 72), then 97856. Against the options: 97586 and 97658 leave remainder 2; 79856 and 97856 divide by 8, and 97856 (the key) is only the greatest option that divides. key_disputed with the official key kept, out of practice, is correct. The English and Marathi explanations both state 98576.

## Non-agree items

### ambiguous (4, all key_disputed already; agree with keeping them out of practice)

- msse-math:d7v6mk6g0d (PUP P1 Q71): no correct option, as above.
- msse-intel:rperx8aqc3 (PUP P2 Q44): I recounted on the image. Straight-sided triangles give 13: hat 1, eyes 2, nose 1, body strip 2, base band 7. The two ears use the head's arc as one side; counting them gives 15, which is not offered. 17 needs both the arc-topped strip piece and the body outline, whose apex is hidden behind the head. The answer depends on an unstated convention, so the dispute stands. The new explanation no longer guesses how MSCE reached 13, which is right.
- msse-en:wt7n0jbe3s (PSS P2 Q11): only the noun sense fits; MSCE also gives the verb sense. The new ‘(Underlined: plant)’ line is correct.
- msse-en:sub0qce3gp (PUP P2 Q2): the natural answer is ‘won’; MSCE also accepts ‘lifted’. The new hint asks for the opposite of ‘lost’ and no longer points at the passage word.

### level-mismatch (3, minor, routed to the author)

- msse-en:ie1chfufzp (PSS P2 Q16): medium/2 plays easy. ‘rose’ is a common irregular past, and ‘flew’ beside it marks the tense. Should be medium/1.
- msse-en:hco57mr6k5 (PSS P2 Q18): medium/2 plays easy: two describing words against two verbs. Should be medium/1. The new hint (‘Put each word before a noun …’) is the definition test and picks the key when read with the options; a replacement is suggested.
- msse-mr:kdbe8k46wz (PSS P1 Q3): df7ba931 set this to medium/2. But (ब) and (क) are verbatim from the passage's अहमहमिका sentence, which is the read-off test that put this round's other read-off items at t1. Should be medium/1.

### style: rewritten or remaining hint gives the answer away (3, minor, routed to the author)

- msse-en:jizv4ke556 (PSS P2 Q25): ‘Compare how long each mode of transport takes over a long distance’ leaves only Aeroplane.
- msse-intel:g4j6g3856m (PSS P2 Q49): ‘संकेताचा नियम ओळखा आणि तो उलट दिशेने लावा’ names the reversal step that separates the key N from the trap R. The quality reviewer suggested this wording; it still fails the test.
- msse-math:xbkpalfmel (PUP P1 Q29): the alt text is fixed, but the unchanged hint ‘Count the squares in each figure’ (and its Marathi version) settles the item: only figure 4 does not have five squares.

## Hint, alt text and level review of the changed items

- Hints: 30 English and 2 Marathi hints were rewritten in df7ba931. Apart from the three flagged above (plus hco57mr6k5 under level-mismatch), all suggest a method only. The code items (kmtmcvag8g, 1jasoogxh4, 8y91spfyaa, p99ce3yd8k, lqxj9gzpjx) now fit their ‘order may differ’ stems. The pyramid items (arfpyr82tt, 1jwreb97my) now have Marathi hints that do not name the mirror rule. The Roman-numeral hints for nlr7az36dh (both languages) no longer name the order of operations. e5f4pg3wgu (‘say the sentence aloud’) is borderline; I passed it because it points at sound without naming the silent-h rule.
- Alt text: two rewrites. n40yyisu9j now gives positions only and no longer states ‘4 in all three’. xbkpalfmel no longer says ‘(six squares)’; its hint is flagged above. Neither alt text states the answer.
- Levels: 24 toughness changes in df7ba931. The 17 items set to medium/1 under the owner's rule all play easy. The t3 → t2 changes on hzv2jcdiv8, 3uatohp0lm, rnx608o9q7, mbvcgl6e1n and e05sjjw7rd, and the t4 → t3 change on lzoyvxama8, are right. The seventh t3 → t2 change, kdbe8k46wz, should go to t1 (flagged above). Two other unchanged t2 items now fail the same one-marker test (ie1chfufzp, hco57mr6k5) and are flagged above.

### Agree items with a note

- msse-mr:gkfy1xjddi / eiq7f9eu9x / 8oec0ey1i0 (PUP P2 Q4-6): the three stems are the ‘coherent paragraph’. On its own, Q4 also allows 1 August (Tilak's death anniversary), and only Q6's हुतात्मा दिन fixes 30 January. The set must be served together. The new hint (‘look at all three questions together’) covers this.
- msse-mr:j88t5m8du9 (PSS P1 Q6): ‘वाईट परंपरा नष्ट झाल्या’ is not stated in the poem but does not contradict it. The key is the one statement that contradicts the poem, and the revised explanation now says so.
- msse-mr:rw3i4ktxsz (PSS P1 Q24): English Wikipedia lists ‘Asprushyanchi Kaifiyat’ among Phule's works. That is a tertiary source only, so the fact-checker's open source gap stays open.

## The 20 feedback lines addressed to the solver

All 20 are accepted as misses in the 2026-12-07 solve. Each line is now status fixed, with fixedIn naming this report and a note. I used the PIPELINE.md style (`fixed` + `fixedIn` + note); no feedback file uses a `resolved` status. Each item was re-solved blind on df7ba931 and agrees with its key.

| Line | Item | Outcome |
|---|---|---|
| 133 | msse-math:nlr7az36dh | Re-solved 990, agree. Hint giveaway removed in both languages. |
| 134 | msse-mr:yaf1nte2n0 | Re-solved चार, agree. Hint no longer names the split; medium/1 is right. |
| 135 | msse-math:zydw5953pq | Re-solved 9, 4, 5, agree. medium/1 is right. |
| 136 | msse-en:ujwit1e4q6 | Re-solved, agree. One-row-deciding match table; medium/1 is right. |
| 137 | msse-math:d7v6mk6g0d | Record corrected from style to ambiguous (no correct option). 98576 confirmed by brute force; key_disputed is right. |
| 138 | msse-intel:n40yyisu9j | Re-solved 4 from the image, agree. Alt text no longer states the answer. |
| 139 | msse-math:xbkpalfmel | Re-solved figure 4, agree. Alt text fixed; the hint still gives the answer away (new author line). |
| 140-152 | ubwgamlc4c, 2k2ch8vsbj, ba3phakiw1, 2wy0692wpb, leq9o1xjse, wy6ps3q7iz, r4c3hxjb3i, du65y6eplj, q2ie9oo69m, rknmdx2ekr, 7emlwi3khi, 8fjz87f0f5, mdoidh6tdp | All 13 re-solved, all agree. Each plays easy; all are now medium/1, which is right. |

### Corrections to the 2026-12-07 record (the file is left as written; this recheck supersedes these lines)

- msse-math:d7v6mk6g0d: was style (minor). Correct verdict: ambiguous (no correct option), routed as a key fault.
- msse-math:nlr7az36dh and msse-mr:yaf1nte2n0: were agree. Correct verdict: style (hint gives the answer away); yaf1nte2n0 also level-mismatch. Both are fixed in df7ba931.
- msse-math:zydw5953pq and msse-en:ujwit1e4q6: were agree. Correct verdict: level-mismatch. Both are fixed.
- msse-intel:n40yyisu9j and msse-math:xbkpalfmel: were agree. Correct verdict: style (alt text states the answer); xbkpalfmel also level-mismatch. Both are fixed. xbkpalfmel has a new hint line.
- The 13 t2 items in lines 140-152: were agree. Correct verdict: level-mismatch (t2 → t1). All are fixed.
- msse-intel:rperx8aqc3: I wrote ‘agree’ for 13 with the ears excluded. The item depends on a counting convention, so ambiguous (key_disputed) is the better verdict.

## Checklist changes applied in this round

1. Every hint, English and content.mr, gets the hint-plus-options test, including hints that look like method pointers.
2. A hint that names the categories, the rule, a reversal or the deciding fact fails.
3. Every t2 and t3 item gets the read-off / one-obvious-marker / one-step-per-option test. Match tables also get the one-row-decides test.
4. Every alt text is read against its stem for a stated answer or count.
5. When the true answer is not among the options, the item is a key fault (key_disputed), never style.

## Feedback written

`reports/content/feedback/msse-pyq-old-2017.jsonl`:
- Lines 133-152 (the 20 solver lines) are now status fixed, with fixedIn and notes.
- Six new open lines to the author, all minor: ie1chfufzp, hco57mr6k5 and kdbe8k46wz (level-mismatch); jizv4ke556, g4j6g3856m and xbkpalfmel (hint-giveaway).

No question file or content/_pyq-keys file was edited. Nothing was promoted or approved.
