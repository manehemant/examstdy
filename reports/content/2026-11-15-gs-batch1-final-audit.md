# Content audit: gs, batch 1, final (after fix rounds 1 and 2), 2026-11-15

This is an independent reviewer audit of every record in the platform bank `gs`: 54 keyed items (history 23, polity 31). The bank serves two packs, upsc-pre and mpsc-pre, through their `gs1` subject.

Items were judged as shipped. I ran `node tools/build-content.js --include-drafts`, then dumped `content-preview/content-dist/gs/*.en.json` in shipped order with a keyless script that also prints the structured parts: statements, List I and List II. (`tests/platform-audit-dump.js` does not print those.) After the blind solve I made a keyed dump and compared.

- **Audited tree.** `content/gs` matches 221d1c4 (fix round 2) and origin/phase-4c (f2facbd); `git diff` on both shows no change.
- I did not edit any content, code or `data/` files, and I ran no git write operations.

## Verdict: FAIL

- **No critical faults.** All 54 keys were confirmed by two independent blind solves:
  - pass 1 in shipped order;
  - pass 2 in reverse order, statement by statement, written down before I looked at the keys.

  Both passes match all 54 stored keys and every `statementsTrue` / `match` array. Every option set has exactly one defensible answer.
- **21 items (38.9%) have a major fault (M1): the hint gives the key away.** The hint states or implies the truth value of the one statement (or List row, or option) that decides the item. With the shipped option set, only the key survives.
  - This is the same standard the platform applied in bio fix 2 (vq6crbxnwz, "only the key contains both") and in math-in (1sc7jowbrf, "hint gives the rule away").
  - script.js counts a hinted answer as correct ("recorded ... never scored"), so these hints also inflate mastery and the estimate.
- **Every earlier finding is resolved.** This covers the batch 1 solve, fix 1, the fix-1 solve and the fix-1 and fix-2 fact-checks; see the table below.
- **What can move now:** the other 33 items may move to `reviewed` (via `auto-checked` and `solved-agree`; every item is still `draft`). Their minor notes do not block. The 21 flagged items need a hint-only fix, then a quick re-check (see the fix list).

## Scope

- **Files:**
  - `content/gs/history.jsonl`: 23 items (12 mcq-single, 6 statement-count, 5 match-list)
  - `content/gs/polity.jsonl`: 31 items (19 mcq-single, 9 statement-count, 3 match-list)
- **Method:** a full census, so there is no sampling seed. The spot-check seed is 20261115 (a mulberry32 shuffle of the sorted passed ids, using `rng` from `tests/audit-lib.js`; 2% rounded up).
- **References:** `content/SCHEMA.md`, `content/_templates/REVIEW.md`, `packs/{upsc-pre,mpsc-pre}/{pack.json,facts.md}`, the earlier gs solver and fact-check reports, and the phy, math-in and bio audits for the house standard.
  - There is no pack `REVIEW.md`.
  - pack.json sets no toughness `bands` for `gs1`, so the validator has no band to enforce.
- **Levels as stored** (each item serves both packs):

| Pack | easy | medium | medium-hard | hard |
| --- | ---: | ---: | ---: | ---: |
| upsc-pre | 9 | 33 | 0 | 12 |
| mpsc-pre | 9 | 33 | 12 | 0 |

- **CSAT.** `csat` is a subject inside upsc-pre and mpsc-pre with its own bank (`csat`). There is no separate csat pack in `packs/`. No gs item names csat, which is correct: these items are GS Paper I content, so CSAT level fit does not apply.

### Checks run

- **`node tools/validate-content.js gs --strict --sweep`:** 0 errors, 0 warnings.
  - Shipped key positions: single-answer A 11, B 9, C 7, D 10; statement-count A 1, B 7, C 5, D 2.
  - Chronology (numbers ascending): A 2.
  - The key is the longest option in 6 of 52 items (12%).
- **My own cue script** (scratchpad `cues.py`) recomputes the following:
  - **Subset:** in no combination item do the statements named by more than half the options form the key.
  - **Consensus:**
    - mhriaek11d votes are [8, 9, 6, 7], with key 8; ktzno2jyjo are [8, 7, 6, 9], with key 8. The key is not the top-voted option in either.
    - 6ozmltk4s2, j01ye7689j and wi87crnb4s are flat at 8.
    - Every match-list distractor differs from the key in at least 2 rows.
  - **Decider analysis:**
    - In 23 of the 25 combination items with one false statement, the truth value of that one statement leaves only the key. This comes from the UPSC-style option set {1&2, 2&3, 1&3, all}, and is not a fault in itself.
    - Among the match-lists, mhriaek11d (row B) and ktzno2jyjo (row B) each have a single deciding row.
    - This analysis is what turns a hint that points at the false statement into a giveaway (M1).
  - **Letter:** no explanation, hint or why names an option by letter (the validator's `cue-letter` check also passes).
- **asOf/validUntil:** see the dedicated section below.

## Scorecards

- **File:** `reports/content/2026-11-15-gs-batch1-final-audit.scorecards.jsonl`, 54 lines. The fields follow the phy and chem audits, with `blind1` and `blind2` for the two solves.
- **Verdicts:** 33 pass (12 of them with minor notes), 21 flag, 0 fail.
- **Toughness:** my ratings agree with the stored ones on 53 of 54 items. The exception is 3vauciwafb, stored at 3, which I rate 2.

Both packs carry all 54 items, so the distribution is the same for each.

| Test | t1 | t2 | t3 | t4 | t5 |
| --- | ---: | ---: | ---: | ---: | ---: |
| UPSC CSE Prelims GS-I (upsc-pre) | 6 | 31 | 15 | 2 | 0 |
| MPSC Rajyaseva Prelims GS-I (mpsc-pre) | 6 | 31 | 15 | 2 | 0 |

How the labels line up with toughness:

| Label | Toughness |
| --- | --- |
| easy | 1-2 |
| medium | 2-3 |
| upsc hard / mpsc medium-hard | 3-4, except 3vauciwafb |

- **3vauciwafb.** Once statement 1 is known (Vivekananda, not Ramakrishna, founded the Mission), the key follows. Suggest medium for both packs.
- **6x8eskjy1p.** The one wrong pair (the Akali agitation placed in Bengal) is easy to spot. Suggest upsc-pre medium-hard and mpsc-pre medium.
- **Wider observations:**
  - No item is two steps off.
  - The bank has no toughness-5 item and no upsc medium-hard item. That is acceptable for a first batch, but real UPSC GS-I is hard-heavy, so future batches should add t4-t5 items.
- **IRT:** there is no live response data yet (`irt.source` is `prior` and `n` is 0 everywhere), so there is no IRT comparison.

## Human spot check

- **Drawn (2% of 33 passed, rounded up to 1, seed 20261115):** `gs:m2fin6ncfc`.
- **Miss rate:** no earlier human check of a gs batch exists, so there is no measured miss rate yet.

## Error rate

Items with a major or critical fault, divided by keyed items. The intervals are 95% Wilson intervals.

| Scope | Faults / items | Rate | 95% CI |
| --- | ---: | ---: | --- |
| All | 21 / 54 | 38.9% | 27.0% - 52.2% |
| history | 9 / 23 | 39.1% | 22.2% - 59.2% |
| polity | 12 / 31 | 38.7% | 23.7% - 56.2% |
| Critical only | 0 / 54 | 0% | 0% - 6.6% |

## Faults

### M1 (major, explanation/hint; authoring-pattern fault, 21 items): the hint decides the item

**Rule used.** A hint is a fault when:

1. it states or clearly implies the truth value of the deciding statement, row or option (not merely where to look); and
2. with that value, only the key is left among the shipped options.

Hints that only point at a place ("Check the age band in Article 21A") are recorded as minor. Hints on statement-count items that point at the false statements but leave the count open are accepted, as in bio fix 2.

| Item | Hint (abridged) | What it gives | Only option left |
| --- | --- | --- | --- |
| gs:038lzlqhd0 | Nana Saheb ... "which title he would claim and where" | S3 false | 1 and 2 only |
| gs:3vauciwafb | "carries a guru's name but was founded by his disciple" | S1 false | 2 and 3 only |
| gs:h5hc4m0pye | "joined, not opposed" | S3 false | 1 and 2 only |
| gs:fxqgkff8eo | Poona Pact "a compromise after Gandhi opposed one particular demand" | S2 false | 1 and 3 only |
| gs:zigb4ggs4c | "did well in 1937, but not everywhere" | S2 false | 1 and 3 only |
| gs:5azhfbo95e | Cripps: "what it promised, and when it would take effect" | S3 ("at once") false | 1 and 2 only |
| gs:jkiqi2ixk6 | "sharpened a division between Bengal's two largest communities" | S2 false | 1 and 3 only |
| gs:6swt0uorkj | "reform within British rule, not an end to it" | the key itself | Purna Swaraj |
| gs:mhriaek11d | Hazrat Mahal's son "Nawab of Awadh" | B-I (Lucknow) | only the key has B-I |
| gs:zz6fpk894x | 22(2) "travel time", 22(6) "allows ... to withhold" | S1 and S3 false | 2 only |
| gs:h4mubes4e2 | "Article 359 needs something more" | S1 false | 2 and 3 only |
| gs:9b10smolxd | "Article 18(1) has an exception in its first sentence" | S1 false | 2 and 3 only |
| gs:7364ve7nx1 | "Article 28 has an exception in clause (2)" | S2 false | 1 and 3 only |
| gs:ysaajc3aqf | compare (4A)'s groups "with clause (4)" | S1 false | 2 and 3 only |
| gs:9qvv7dq7y9 | Article 36 "pointing back to Part III" | S3 false | 1 and 2 only |
| gs:0z9odvdo39 | wages "have an Article of their own a little further on" | S2 false | 1 and 3 only |
| gs:b0sf3n64l9 | "from the text or from the courts" | S2 false | 1 and 3 only |
| gs:ftar9ssxzw | "two different leaders held the two best-known posts" | S1 false | 2 and 3 only |
| gs:h6ohj28jfn | "arrest and detention have their own Article" | the key itself | the grounds-of-arrest option |
| gs:4h31kuju5a | "Article 45 now covers the years before that" | the key itself | care until six |
| gs:j01ye7689j | 39A/43A/48A "next to ... justice, workers and agriculture" | A-III, B-IV, D-II | only the key |

- **Why it is systematic:** the authors wrote each hint as a nudge towards the false statement. In the {1&2, 2&3, 1&3, all} option set, the false statement alone decides the item, so the nudge becomes the answer. The validator cannot see this.
- **Fix:** rewrite each of the 21 hints as a neutral pointer to the source or the method, for example:
  - "Recall NCERT Class 12 Theme 10 on how the revolt spread to Awadh and Kanpur."
  - "Recall the clauses of Article 22 on arrest and on preventive detention."

  A hint should not name, quote or contrast the specific claim that is false. This is the same change that bio fix 3 made (see 2026-11-15-bio-fix3-solve.md, Hints).
  - This is a hint-only change: bump `rev` and add a revision. There is no key or option change, so no `resetProgress`.
  - After the change, re-run the check "does the hint plus the options leave only the key?" on each rewritten hint.
- **Count affected:** 21 of 54 (history 9, polity 12). Six more items have the weaker, point-only form (minor, below).

### Minor faults (do not block)

- **Hints that point without deciding (6 items):**
  - prnmyfdqlf, mr8mt13v1c and r398zhewcq point at the deciding statement.
  - m2fin6ncfc, 270ilo8gl3 and ktzno2jyjo narrow the choices but leave a real judgement.
  - Neutralise these in the same pass if convenient.
- **Count-item hints (advisory only; acceptable under the bio fix-2 standard):** these point at false statements without settling the count. If the hint pass is done, make them neutral too.
  - w6tv7a97p2 and ho1ks71ix8. Their hints ("one ... another ...") enumerate two false statements, which leaves only "Only one" or "Only two", with obvious true statements left. These are the strongest of the group.
  - qysuyc6o7m, 981j2hoenu, k7izfx7ux3, lma3i9ou4e, pezsfzx4wm, lx3hhwcxld and w410wp55j9.
- **Explanation, 82ryefcpu1:**
  - The explanation says certiorari "lies after a final decision", then that it transfers "a pending matter".
    - Fix: keep one account. Certiorari can quash an order or call up a case; prohibition lies only while proceedings are pending.
  - The hint "two descriptions in List II may belong to the same writ" is misleading: all four descriptions belong to different writs.
- **Display (toolchain), "how many pairs" items:** iiim9effg4, 82ryefcpu1 and 6x8eskjy1p are `match-list` items whose answer options are counts, and the build shuffles them. They ship as, for example, "Only one pair, Only two pairs, All four pairs, Only three pairs".
  - UPSC always orders counts naturally. Statement-count items already ship in fixed order.
  - Fix: give count-option match-lists fixed order, in `tools/content-schema.js` `optionOrder` or by qtype. This affects 3 items now and every future "pairs" item.
- **asOf/validUntil, wi87crnb4s:** the key is defined by an NCERT chart ("as given in NCERT's Indian Constitution at Work"), but the item has no asOf/validUntil. Add 2026-06-12 / 2027-06-30, as on the other NCERT-keyed items.
- **Level:**
  - 3vauciwafb: upsc hard / mpsc medium-hard, rated t3. Suggest medium / medium, t2.
  - 6x8eskjy1p: upsc hard. Suggest medium-hard; mpsc medium.
- **Wording:**
  - 33sf29fpbm opens statement 1 with "His book" before Phule is named. Lead with "With reference to Jyotirao Phule, consider the following statements".
  - jkiqi2ixk6 S3, "the year the capital was shifted": the shift was announced in December 1911 and carried out in 1912. The key holds either way, since there is no "1 only" option. Optional: "the year the transfer of the capital to Delhi was announced".
- **Why text, rxy57pyg0j:** the why for "Only two" names only statement 2, and the why for "All three" names only statement 3. Each should name both false statements.
- **Bank-level count balance (minor; watch in batch 2):**
  - Statement-count keys: "Only two" 7 of 15 (47%), "Only one" 1, "None" 0.
  - Combination items: the "1, 2 and 3" option appears in 24 items but is the key in only 3 (12.5%), and 19 of 25 have exactly two true statements.
  - A test-wise guesser gains from "pick Only two" and "never pick all". These are not significant at this n, so the validator is right not to warn, but batch 2 should rebalance them.
  - Both chronology items ship with key A after the ascending sort; at n = 2 this is a note only.

## asOf/validUntil

- **Polity, 28 items:** asOf 2024-05-01 (the Constitution text as on 1 May 2024) and validUntil 2027-05-13. a7lqbnz4zn has asOf 2024-11-05, for the Property Owners Association judgment.
  - From knowledge, no amendment notified after the 106th touches Articles 12-51A, 300A or 368. The 129th (simultaneous elections) and 130th (removal on arrest) Amendment Bills were with Joint Parliamentary Committees as at my knowledge cut-off, and neither touches these Articles.
  - I could not confirm this online. The fact-checker's re-check by 2027-05-13 stands.
- **History, 16 items, plus the NCERT-sourced items:** 2026-06-12 / 2027-06-30 on every item citing the replaced Class 8 book (hees104/hees202).
- **10 items without asOf.** These are w6tv7a97p2, 3vauciwafb, 6swt0uorkj, ktzno2jyjo, 6x8eskjy1p, eu97xhsv3b, fxqgkff8eo, b0sf3n64l9, wi87crnb4s and ftar9ssxzw.
  - They state settled historical or constitutional facts, sourced to NIOS or to unrevised NCERT books, so they need no date.
  - The exception is wi87crnb4s, whose key depends on an NCERT chart (see Minor).

## Originality

- I found no verbatim or near-verbatim reproduction of a UPSC CSE Prelims or MPSC paper item, judging from knowledge. Every stem uses the standard UPSC frames ("Consider the following statements", "How many of the above") with authored statements, mostly paraphrasing NCERT, NIOS or the Constitution text.
- `provenance.pyq` is null on all 54 items.
- **Low-risk overlaps (not faults):**
  - prnmyfdqlf S1 quotes the Puttaswamy order ("protected as an intrinsic part of the right to life and personal liberty"). A UPSC 2018 question used the same court phrase, but in a different item structure.
  - b0sf3n64l9 S2 (no express list of basic features) touches a concept UPSC has tested (2020), with different wording and set-up.
  - 6ozmltk4s2 uses the common organisation-founder pairing format with different entries.
- I could not search a PYQ database or the web for the rest; see Not checked.

## Earlier findings: all resolved

| Finding (source) | Status as shipped |
| --- | --- |
| a7lqbnz4zn S1 ambiguity (batch 1 solve) | Resolved: it names Article 39(b)/(c). The key ("1, 2 and 3") is re-verified, and the explanation cites POA (2024). |
| w6tv7a97p2 as-enacted ages (batch 1 solve; fix-1 fact-check) | Resolved: 18/14 as enacted, 21/18 from Act 2 of 1978; the unsourced 1949 step was removed. |
| 5azhfbo95e "took command" (batch 1 solve) | Resolved: "took command of and reorganised". |
| ftar9ssxzw "representing the Provinces" (batch 1 solve) | Resolved. |
| 038lzlqhd0 cue-subset and the Class 8 sole source (batch 1 fact-check) | Resolved: the option set is rebuilt (no subset cue) and the sources are PIB, NIOS and current NCERT. (This item is now flagged for M1, a separate fault.) |
| iiim9effg4 Orakandi wording (fix-1 fact-check) | Resolved: "Thakurbari at Orakandi ... a holy place for its followers". |
| zigb4ggs4c province count (fix-1 fact-check) | Resolved: "most but not all of the eleven (NIOS: seven; NCERT Class 12: eight)". |
| 33sf29fpbm source and quotes (fix-1 fact-check) | Resolved: the Collected Works quotes are confirmed. |
| 16 hees104/hees202 items asOf/validUntil (fix-1 fact-check) | Resolved: 2026-06-12 / 2027-06-30. |
| Unbalanced combination sets zz6fpk894x, 33sf29fpbm, rzw9q82acn, a7lqbnz4zn, 0wu54pd7vv (fix-1 solve, note) | No structural leak (confirmed again by the subset and decider analysis). |

## Fix list for satprep-developer (content author)

1. **M1 hint rewrite (21 items):** 038lzlqhd0, 3vauciwafb, h5hc4m0pye, fxqgkff8eo, zigb4ggs4c, 5azhfbo95e, jkiqi2ixk6, 6swt0uorkj, mhriaek11d, zz6fpk894x, h4mubes4e2, 9b10smolxd, 7364ve7nx1, ysaajc3aqf, 9qvv7dq7y9, 0z9odvdo39, b0sf3n64l9, ftar9ssxzw, h6ohj28jfn, 4h31kuju5a, j01ye7689j.
   - Make each hint a neutral source or method pointer that does not reveal any statement's truth value.
   - Bump `rev` and add a revision; no `resetProgress`.
   - In the same pass, optionally neutralise the 6 point-only hints and the 2 strongest count-item hints (w6tv7a97p2, ho1ks71ix8).
2. **Toolchain:** ship count-option match-lists ("How many pairs ...") in natural order (iiim9effg4, 82ryefcpu1, 6x8eskjy1p and every future "pairs" item).
3. **Process:**
   - Add a "hint + options leaves only the key?" line to the solver checklist (`content/_templates/REVIEW.md`, stage 3).
   - Create `packs/upsc-pre/REVIEW.md` and `packs/mpsc-pre/REVIEW.md` with level bands.
   - Add `syllabus.bands` for `gs1` in both pack.json files, so the validator can check toughness.
4. **82ryefcpu1:** fix the explanation's certiorari contradiction and replace the misleading hint.
5. **wi87crnb4s:** add asOf 2026-06-12 / validUntil 2027-06-30.
6. **Level relabels:**
   - 3vauciwafb: medium / medium, t2.
   - 6x8eskjy1p: upsc-pre medium-hard, mpsc-pre medium.
7. **Wording:** 33sf29fpbm (lead with Phule's name); rxy57pyg0j (why texts name both false statements); optional jkiqi2ixk6 S3 ("transfer ... announced").
8. **Batch 2 balance:** more "Only one", "All four" and "None" keys, more all-true combination keys, and t4-t5 items for upsc-pre.

## Items that may be promoted now (33)

These have no major or critical fault: lx3hhwcxld, 6ozmltk4s2, w6tv7a97p2, 33sf29fpbm, iiim9effg4, w410wp55j9, n617601t3o, ktzno2jyjo, 981j2hoenu, 6x8eskjy1p, eu97xhsv3b, rzw9q82acn, qysuyc6o7m, 6umcb3k70t, m2fin6ncfc, f5rc2ro5yw, 82ryefcpu1, r398zhewcq, 270ilo8gl3, k7izfx7ux3, prnmyfdqlf, rxy57pyg0j, 4ekmo7mx4b, 0wu54pd7vv, lma3i9ou4e, ho1ks71ix8, gq41cub807, mr8mt13v1c, kepjhf7osz, a7lqbnz4zn, 152c6t8c6l, pezsfzx4wm, wi87crnb4s.

The minor notes on 82ryefcpu1, wi87crnb4s, 6x8eskjy1p, 33sf29fpbm and rxy57pyg0j can be fixed later as explanation-only or metadata changes.

## Not checked

- **Live rendering.** The app has no renderer yet for `statement-count` or `match-list`: `core/qtypes.js` registers only mcq-single and numeric, and script.js never reads `statements`, `listI` or `listII`; this is backlog E1.8. I judged these items from the built chunk plus the structured parts.
  - The renderer must number the statements (1, 2, ...) and the pair rows, because explanations cite "statement 2" and "pair 4".
  - It must also keep the stem's two lines on either side of the list.
  - The List I and List II strings in match-lists carry their own "A." and "I." labels, but the pair rows do not.
- **External sources.** I did not re-open the cited sources online. I relied on my own knowledge of the Constitution text and the NCERT and NIOS books, and on the fix-2 fact-check (54/54 confirmed). Every one of my statement-level judgements agrees with that fact-check.
- **Originality.** I could not search a UPSC or MPSC past-paper database or the web.
- **Constitution amendments.** I did not check online for amendments notified after the 1 May 2024 text (see asOf/validUntil).
- **Hindi.** No Hindi or Marathi content exists yet (`languages.content` is `en`), so there is nothing to check.
