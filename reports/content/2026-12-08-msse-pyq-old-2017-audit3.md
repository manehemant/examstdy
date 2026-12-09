# MSCE February 2017 old-format papers: change audit of fix round 3

**Verdict: PASS for the batch (all four papers).**

- **Promotable now: all 378 live items.**
  - The list is the 377 IDs in the appendix of `2026-12-08-msse-pyq-old-2017-rereview.md`, plus msse-intel:g4j6g3856m.
  - A script checked that this union is exactly the set of live (non-retired, non-set) items in the eight `*-pyq-2017.jsonl` files: none is missing and none is extra.
- **Held: none.**
- **One minor flag, not held:** msse-intel:n40yyisu9j, on the precision of its alt text (section 3). The imprecise wording is mine, from round 2.
- **Practice would serve 266** of the 378. The rest are 12 key_disputed items and 100 undisputed t1 items, all kept out of practice.
- The coordinator promotes and the owner approves. I changed no status. Eight items are still `flagged` (the disputed ones), so the coordinator decides how they move.

**Run details**

- **Date:** 2026-12-08. **Reviewer:** xp-quality-reviewer, running unattended on Dhruv's PC.
- **Branch:** `msse-pyq-old-2017-review3` at 284409d6 (= origin/msse-pyq-old-2017-fix3).
- **Commits:**
  - e84286b5 is the content fix.
  - 284409d6 only marks the feedback lines fixed.
  - The base is 327662cd.
- **Inputs:**
  - my re-review `2026-12-08-msse-pyq-old-2017-rereview.md` (920fb910);
  - the solver re-check `solver/msse-pyq-old-2017-recheck-2026-12-08.md`;
  - `feedback/msse-pyq-old-2017.jsonl`.

## 1. Scope checks

| Check | Result |
|---|---|
| Files under `content/` changed (327662cd..284409d6) | 5 files: `msse-en/pss`, `msse-intel/pss`, `msse-intel/pup`, `msse-math/pup` and `msse-mr/pss` `-pyq-2017.jsonl`. Nothing else under `content/` changed. |
| Entries changed (field-level diff) | **Exactly the 7 named items:** g4j6g3856m, xbkpalfmel, n40yyisu9j, jizv4ke556, hco57mr6k5, ie1chfufzp and kdbe8k46wz. No other item, and no set stimulus. |
| Fields changed | 5 hints (xbkpalfmel in en and mr), 1 alt text, 3 toughness values (2 → 1), 3 notes (the MSCE-easy sentence), plus rev, tr.rev and the revision entries |
| Keys, options, fixedOrder, stems, explanations | **Unchanged on all 7** |
| `content/_pyq-keys/*` | **Untouched** (an empty diff, 327662cd..284409d6) |
| e84286b5..284409d6 | Only `feedback/msse-pyq-old-2017.jsonl` changed: lines 153–161, and only their `status`, `fixedIn` and `note` fields. The file is still 166 lines; no line was deleted or reordered. |
| `validate-content.js msse-math msse-intel msse-mr msse-en --strict --sweep --base 327662cd` | 0 errors in each bank. Each bank has 2 warnings, because there is no `packs/msse-4` or `msse-7` `pack.json` (the same as earlier rounds). |
| Generator `--check` | Not applicable: these are past-paper items with no generator |
| Hint and alt text against the key (word overlap) | 0 hits on the 7 items |

## 2. Per-item results

Every key was re-solved blind from a keyless copy. That copy had the key, explanation, why, hint, notes, provenance and revisions removed at every level.

| ID | Paper Q | Change | Key re-solved | Hint-plus-options | Level | Verdict |
|---|---|---|---|---|---|---|
| intel:g4j6g3856m | PSS P2 Q49 | hint | N (N +2 = P) ✓ | Passes (5a) | medium t1 ✓ | **pass** (was fail) |
| math:xbkpalfmel | PUP P1 Q29 | hint, en and mr | Figure (4), with 5, 5, 5 and 6 squares, from the image ✓ | Passes. It asks the student to recall the defining count without stating it, and the options are figure labels only. | medium t1 ✓ | **pass** |
| intel:n40yyisu9j | PUP P2 Q64 | alt text | 4, from the image ✓ | Hint unchanged; it gives no membership | medium t2 ✓ | **flag, not held** (section 3) |
| en:jizv4ke556 | PSS P2 Q25 | hint | Aeroplane, from the advert stimulus ✓ | Passes. It is method only and does not say which mode is fastest. | medium t1 ✓ | **pass** |
| en:hco57mr6k5 | PSS P2 Q18 | hint; t2 → t1 | {small, hopeful} = exact set [0,2] ✓ | Passes. ‘Use each word in a short sentence’ leaves all four words to judge, and *cook* (verb or noun) still needs thought. | medium t1 ✓, plays easy | **pass** |
| en:ie1chfufzp | PSS P2 Q16 | t2 → t1 | Simple past ✓ | Hint unchanged and generic | medium t1 ✓; ‘flew’ marks the tense | **pass** |
| mr:kdbe8k46wz | PSS P1 Q3 | t2 → t1 | (ब) आणि (क) ✓ | Hint unchanged and generic | medium t1 ✓; verbatim read-off | **pass** |

- On all three level changes, the label (medium), toughness (1) and pack level (medium) agree, and the MSCE-easy note is present.
- None of the 7 items is labelled easy. Under the owner's rule, all t1 items stay out of practice.
- **Wrong keys: 0 of 7.**

### 5a. Ruling on g4j6g3856m: the author's choice of the solver's hint is right

- **The hint.** It is ‘A ते E पर्यंत संकेत लिहून पाहा.’ (write out the code from A to E).
- **The author's argument holds.** My round-2 suggestion was ‘count how many letters forward you go from A to C’.
  - That wording states a gap of two. Read with the options N, R, Q and S, it rules out Q (a gap of 1) and S (a gap of 3), and leaves a 50/50 between the key N and the trap R.
  - It is not a full giveaway, but it does eliminate two distractors.
- **The solver's wording eliminates none.**
  - It asks the student to extend a table the stem already starts (A→C, B→D, C→E) as far as D→F and E→G.
  - It names neither the gap nor the direction, so on the options alone all four stay open.
  - The skill the item tests, reading ‘कोणाला P म्हणावे’ as the inverse (N, not R), is left to the student.
- **Result.** The hint passes the hint-plus-options test, and the item is promotable.
- **Second slip on my side.** This is my second rejected hint suggestion on this item. From now on I will run the elimination count, as well as the giveaway test, on any hint I propose.

## 3. Minor flag: n40yyisu9j alt text (not held)

- **The new alt text.** It says the trapezium's right side is ‘a vertical line passing through the lower part of the circle’. This is the wording I proposed in round 2, and the author applied it exactly.
- **Measured on the image, the wording understates the overlap.**
  - The circle spans about y = 15 to 300, so its centre is near y = 157.
  - The trapezium's right side, at x ≈ 355 (about the circle's centre line), runs inside the circle from its top-right corner at y ≈ 103 down to the circle's edge at y ≈ 300.
  - So that corner sits in the circle's **upper** half. The side passes through the middle and the lower part of the circle, not the lower part only.
- **Why it is not held.**
  - The text is far closer than round 1's ‘under the circle’.
  - It gives no region membership and does not point to 4 among the options 2, 5, 4 and 6.
  - The key does not depend on it.
- **Optional future wording (no feedback line, because nothing failed):** ‘whose right side is a vertical line that starts inside the circle, a little above its centre, and runs down through the bottom of the circle’.

## 4. Counts (from the files at 284409d6)

| Paper | Live | Held | Promotable | Verdict |
|---|---|---|---|---|
| PUP Paper 1 | 101 | 0 | 101 | PASS |
| PUP Paper 2 | 104 (+1 retired) | 0 | 104 | PASS |
| PSS Paper 1 | 98 (+3 retired) | 0 | 98 | PASS |
| PSS Paper 2 (Marathi medium) | 75 | 0 | 75 | PASS |
| **Total** | **378 (+4 retired)** | **0** | **378** | **PASS** |

- **Levels:**
  - medium t1: 101; medium t2: 88; medium-hard t3: 146; hard t4: 43. No item is labelled easy.
  - t1 is 101 of 378 (26.7%), still below MSCE's own share of about 30% easy items.
- **Out of practice:**
  - 12 key_disputed items (sub0qce3gp, 6vpaykzu06, wt7n0jbe3s, ipqr5bs9b6, rperx8aqc3, n0zdtdosob, 15yi72maz5, y1f76lghd0, d7v6mk6g0d, v9qxi3fvq4, h8bv0qxk1i and sdpwb4fihe);
  - 100 undisputed t1 items.
  - So practice would serve **266**: the re-review's 269, less the 3 items moved to t1 in this round.
- **review.status:** 370 draft and 8 flagged. No item has been promoted, and I made no status changes.

## 5. Error rates (Wilson 95%)

| Measure | Count | Rate | 95% interval |
|---|---|---|---|
| Wrong key among undisputed items (batch) | 0/366 | 0% | 0–1.04% |
| Wrong key among the changed items | 0/7 | 0% | 0–35.4% |
| Fail among the changed items | 0/7 | 0% | 0–35.4% |
| Held (batch) | 0/378 | 0% | 0–1.01% |

The interval for the 7 changed items is wide only because the sample is small. The batch-level key error bound (≤ 1.04%) is the figure that matters for promotion.

## 6. Human spot check

- **Random 2% sample.**
  - Pool: the 7 changed items, sorted.
  - Sample: ceil(2% × 7) = 1 item, drawn with seed 20261208 (a mulberry32 Fisher–Yates shuffle, the same method as the re-review).
  - **msse-intel:n40yyisu9j** (PUP P2 Q64, medium t2). Compare the alt text with the figure, in particular where the trapezium's top-right corner sits relative to the circle (section 3).
- **Directed check (carried over).** On booklet 0502-A (PUP P2, English medium), page 1, check that the peacock passage prints **1962** (2t7cuc76rz, and qzzpiqojo8's explanation).

## 7. Feedback

- **No lines appended**, because no item failed.
- The 9 author lines closed by e84286b5 (lines 153–161) are confirmed fixed. I did not edit them.
- These five fact-checker lines stay **open (minor)** and do not block promotion, as ruled in the re-review: 94qm17j7ng, gfvrxjvlld, 5kwn30itxd, rw3i4ktxsz and 2t7cuc76rz.
- **No solver line.** The solver's re-check caught the three level mismatches and the two hint giveaways (jizv4ke556, xbkpalfmel) that I had passed or only flagged. It also supplied the better hint for g4j6g3856m.

## Appendix: promotable IDs (378)

- **Rule.** Every live item in `content/msse-{en,intel,math,mr}/{pup,pss}-pyq-2017.jsonl` may be promoted.
- **List.** The full list is the appendix of `reports/content/2026-12-08-msse-pyq-old-2017-rereview.md` (377 IDs), plus **msse-intel:g4j6g3856m** (PSS P2), which is cleared in this round.
- **Scorecards for this round (7 entries).** They are in `2026-12-08-msse-pyq-old-2017-audit3.scorecards.jsonl`: 6 pass and 1 flag, all with `held: false`. The other 371 live items keep their round-1 and round-2 scorecards, all with `held: false`.
