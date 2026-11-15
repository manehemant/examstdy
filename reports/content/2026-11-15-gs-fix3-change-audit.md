# Change audit: gs fix round 3 (a2058ff against 30b7872), 2026-11-15

This audit covers every gs item changed since 30b7872 (the promotion of the 33 items). The main checkout is at origin/phase-4c, and `content/gs` is clean there. I did not edit any content and ran no git write operations.

## Verdict: PASS

- 34 items changed: 21 draft (the M1 items) and 13 reviewed.
- 0 critical, 0 major. All 34 scorecards pass.
- Every key and every option list is unchanged. A field-by-field diff shows no change to `key`, `options`, `statements`, `listI` or `listII`. The only stem change is 33sf29fpbm, which I re-solved blind: "1 only", matching the key.
- **Ready to promote to `reviewed`** (21 draft items, via `auto-checked` and `solved-agree`): 038lzlqhd0, mhriaek11d, 3vauciwafb, 6swt0uorkj, jkiqi2ixk6, h5hc4m0pye, fxqgkff8eo, zigb4ggs4c, 5azhfbo95e, h6ohj28jfn, zz6fpk894x, h4mubes4e2, 9b10smolxd, 7364ve7nx1, ysaajc3aqf, 9qvv7dq7y9, j01ye7689j, 4h31kuju5a, 0z9odvdo39, b0sf3n64l9, ftar9ssxzw.
- **The 13 reviewed items with edits stay `reviewed`.** They are w6tv7a97p2, 33sf29fpbm, ktzno2jyjo, 6x8eskjy1p, m2fin6ncfc, 82ryefcpu1, r398zhewcq, 270ilo8gl3, prnmyfdqlf, rxy57pyg0j, ho1ks71ix8, mr8mt13v1c and wi87crnb4s.
  - The edits are to hints, explanation and whys, level labels, metadata and one meaning-preserving stem reorder.
  - Each one was re-checked here, and each item has its rev bumped with a revision entry and `resetProgress: false`. That is correct, because no key or option changed. wi87crnb4s changed only provenance dates, so it needs no rev bump.

## Checks run

- **`node tools/validate-content.js gs --strict --sweep`:** 0 errors, 0 warnings (21 draft, 33 reviewed). The cue summary is unchanged from the final audit.
- **`node tools/validate-content.js gs --strict --base 30b7872`:** 0 errors, 0 warnings, so the review logs are not rewritten.
- **Rebuild:** I ran `node tools/build-content.js --include-drafts` and read the shipped order and levels from `content-preview`.

## Hint test (all 30 new hints)

The test is the one from the final audit. A hint fails if, together with the options, it leaves only the key, or if it states or implies the truth value of any statement or List row.

- **All 21 M1 rewrites pass.** Each is a source pointer ("Recall NIOS Lesson 7 ... centre by centre") or a method pointer ("Read Articles 358 and 359 side by side"), and none names, quotes or contrasts the false claim.
  - Under every new hint, at least two options are still open.
  - For example, 038lzlqhd0 no longer mentions Nana Saheb's title, and j01ye7689j ("Recall the subjects of Articles 38 to 51 in order") gives no row.
- **Borderline cases flagged by the author: both pass.**
  - 6swt0uorkj, "Recall the list of demands NIOS Lesson 8 gives for the Congress's first twenty years". This restates the stem's scope. It neither excludes nor favours any option.
  - 270ilo8gl3, "Read clauses (2) to (6) of Article 19". This names no option and gives no option's status. The student still has to know which ground appears only in 19(5)/(6). It widens the search past 19(2) without saying which ground lives there.
- **Two more I looked at closely: both pass.**
  - zz6fpk894x: "arrest in clauses (1) and (2), preventive detention in clauses (3) to (7)". This describes the Article's structure. It makes S2 plausible but does not settle it. Even with S2 true, both "2 only" and "1, 2 and 3" remain.
  - 7364ve7nx1: "including the Explanations to Article 25". This points to where S1 is checked, not to its value. With S1 true, three options remain.
- **The 9 softened hints on reviewed items pass.** These are w6tv7a97p2, ktzno2jyjo, m2fin6ncfc, 82ryefcpu1, r398zhewcq, 270ilo8gl3, prnmyfdqlf, ho1ks71ix8 and mr8mt13v1c, and all are now neutral.
  - The two strongest count-item hints from the final audit, w6tv7a97p2 ("one ... another ...") and ho1ks71ix8, no longer enumerate false statements.
- **Unchanged count-item hints:** qysuyc6o7m, 981j2hoenu, k7izfx7ux3, lma3i9ou4e, pezsfzx4wm, lx3hhwcxld and w410wp55j9 still point at false statements without settling the count. This was accepted in the final audit, under the bio fix-2 standard. Optional polish only.

## 82ryefcpu1

- The key is unchanged: `correct [1]`, "Only two pairs", which ships as option A.
- The explanation is now consistent:
  - prohibition "lies only while the proceedings are still pending";
  - certiorari "calls up a matter from a lower court or authority (NCERT: 'transfer a matter pending before it ...') or quashes an order already made".

  The old contradiction ("lies after a final decision" against "a pending matter") is gone.
- Each pair verdict still matches the key: 1 correct, 2 wrong (quo warranto), 3 correct, 4 wrong (mandamus).
- The new hint ("what each of the five writs named in Article 32(2) does") is neutral. The misleading "same writ" line is gone.
- The why texts are unchanged and still fit.

## Relabels

| Item | Stored now | My rating (final audit) | Match |
| --- | --- | --- | --- |
| 3vauciwafb | label medium, t2; upsc-pre medium, mpsc-pre medium | medium / medium, t2 | yes |
| 6x8eskjy1p | label medium-hard, t3; upsc-pre medium-hard, mpsc-pre medium | upsc medium-hard, mpsc medium, t3 | yes. The bank-wide label of medium-hard is consistent with t3 and the upsc level. |

## Other changes

- **33sf29fpbm:** the stem now leads with "With reference to Jyotirao Phule, consider the following statements:". The statements and options are unchanged, and my blind re-solve agrees (T, F, F gives "1 only").
- **rxy57pyg0j:** the why texts for "Only two" and "All three" now name both false statements (Article 23(1), Article 24). This is consistent with the key, "Only one".
- **wi87crnb4s:** asOf 2026-06-12 and validUntil 2027-06-30 added.

## Still open (minor, not blocking, not in this round's scope)

- The toolchain still ships the count options of "how many pairs" match-lists shuffled:
  - iiim9effg4: one, two, all four, three
  - 6x8eskjy1p: two, three, one, all four
  - 82ryefcpu1: two, one, three, all four

  This is fix-list item 2 of the final audit (`tools/content-schema.js` option order). No tool changed in a2058ff.
- From the final audit's fix list, the process items (REVIEW.md checklist line, pack REVIEW.md, `gs1` toughness bands) and the batch-2 balance notes remain open.

## Scorecards and spot check

- **Scorecards:** `reports/content/2026-11-15-gs-fix3-change-audit.scorecards.jsonl`, 34 lines, all `pass`, and `key_unchanged: true` on every line.
- **Human spot check:** 2% of 34, rounded up to 1, seed 20261115 (mulberry32 shuffle of the sorted ids): `gs:ktzno2jyjo`. There is no earlier human check of gs, so there is no miss rate yet.

## Error rate

| Scope | Faults / items | Rate | 95% CI (Wilson) |
| --- | ---: | ---: | --- |
| Changed items | 0 / 34 | 0% | 0% - 10.2% |

## Not checked

- I did not re-open the cited sources online. The new hints only name sources (NIOS Lessons 6-8; NCERT Class 8, 10, 11 and 12 chapters) that the items already cite in their provenance, so nothing new needs fact-checking.
- How these items look in the app. It can't display statement-count or match-list questions yet (backlog E1.8).
