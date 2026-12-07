# MSSE old-format 2026 PYQ (PUP Class 5, PSS Class 8, Papers 1-2): final quality audit

Date: 2026-12-07. Reviewer: xp-quality-reviewer. Branch reviewed: `msse-pyq-old` at 3aa6ce2d (author fixes 04e1aee2).
Files: `content/msse-{mr,en,math,intel}/{pup,pss}-pyq-2026.jsonl`, 31 sets and 412 items (2 retired by MSCE cancellation, 410 live).
Inputs read: content/PIPELINE.md, content/SCHEMA.md, content/PYQ.md, packs/msse/facts.md, the pack drafts, the solver report (reports/content/solver/msse-pyq-old-2026-2026-12-06.md), the 86 fixed feedback lines, and origin/msse-platform core/pyq.js and the msse-4/msse-7 pack.json files.

## Verdict: FAIL for the batch as a whole

The keys are sound: 0 wrong official keys in 410 live items. But 70 items are held:
- 7 with two defensible answers and no key_disputed;
- 32 with hint giveaways at toughness 2 or above;
- 2 with alt-text leaks;
- 35 level mismatches;
- 1 unverified fact.

Some items are held for more than one reason. 340 items may be promoted now, 6 of them once the coordinator clears their import flag. A platform defect also means no 2026 PUP/PSS item reaches practice at all (see section 1).

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key | 0 / 410 | 0.0% | 0.0-0.93% |
| Fail (blocking defect) | 40 / 410 | 9.8% | 7.3-13.0% |
| Held (fail or blocking flag) | 70 / 410 | 17.1% | 13.7-21.0% |

Scorecard verdicts across all 412 items: 308 pass (2 of them retired), 64 flag, 40 fail.

## 1. Platform: the practice gates are not reached (critical, to coordinator and developer)

On origin/msse-platform, `core/pyq.js`:
- `reservedYear(p, exam, year)` starts with `if (pinnedYears(p).includes(year)) return true;`. The exam is ignored.
- packs/msse-4 and msse-7 set `practice.pyq.reservedYears: [2026]` to keep the new PSE/UPS 2026 papers whole.
- So every PUP/PSS 2026 old-format item is reserved too, and `inPractice()` returns false before the floor or dispute checks run.

I confirmed this with a node probe: PSS 2026 gives reserved=true and inPractice=false, while PSS 2025 gives inPractice=true. The filter logic itself is right:
- `belowFloor` drops easy items and `_toughness === 1` when `floor: true`;
- `isDisputed` drops `keyDisputed`.

Today, though, these items appear only as full past papers. The fix is to scope the pin per exam, with a test. This does not change any item verdict below, because the floor and dispute gates are assumed to work once the pin is fixed.

## 2. Keys (blind, from a keyless copy)

Method:
- I stripped key, explanation, why, hint, answer, correct, solution, note(s), key_note, key_dispute, key_disputed, optionMarks, factCheck, review and revisions at every level, including content.en and content.mr.
- I solved all 412 items, using figure composites for the image items and scripts for numerics.

Result: my answers first matched 401 of 412. I reconciled the 11 differences:
- 4 were my own slips, and the official key stands on re-solve:
  - mpc3qg06as: 11 quadrilaterals against 7 triangles;
  - 65qiem2mpe: चीत्कार;
  - k8r6fkshab: हत्ती-अंबारखाना;
  - fj9srxhwk7: शितावरून भाताची परीक्षा, whose 6th letter is भा.
- The other 7 are real ambiguities. In each, a second option is defensible, and none is marked key_disputed. They are held (see section 7).

Official keys: no key is wrong. The mcq-multi items (25, all two-key, the old PSS two-correct format) match exactly. The optionMarks on the two 3-of-4 items match MSCE's final key.

The six import-flagged intel items (y963qdcid4, w0bik3bvgf, nkl7rzcuv8, hozrjmjv09, ux4uvtq53q, fljadx059s) now have explanations that state a rule. Each rule gives the key and excludes the other options, and my blind solve agrees, for example:
- ux4uvtq53q: half-sums 28/19/25, and the slant differences 3/19/18/12 confirm the rule;
- y963qdcid4: products of digit sums 15/28/24;
- w0bik3bvgf: 7 convex quadrilaterals, while counting all of them gives 10, which is not an option.

The coordinator may clear those six flags. 6rylbtggei keeps its flag, because the fact rests on Wikipedia plus MSCE's key; it goes to the fact-checker.

## 3. Level and toughness-1 marking

The packs use the ladder easy/medium/medium-hard/hard with default medium and toughness 1-5. No item is labelled easy.

55 items carry toughness 1 (MSCE-easy). That marking is right as far as it goes, but **it is incomplete**:
- 29 further items play easy at toughness 2-3 (decided by a verbatim line, one word or one step): `msse-en:1tz5845h9p`, `msse-en:by9dva1lae`, `msse-en:1q8kri63um`, `msse-en:4xphjljaih`, `msse-en:23hqwijiay`, `msse-en:791folkdht`, `msse-en:1idbd01r5z`, `msse-en:mjuab43a4e`, `msse-en:otctbqr21n`, `msse-en:wc4ps849b6`, `msse-en:lr129at9nx`, `msse-en:v31gebe8qc`, `msse-en:ry3gf2u7as`, `msse-en:1j8nzrdk0m`, `msse-intel:mobdww099z`, `msse-math:pjeqbefi1q`, `msse-math:obcaxk8iic`, `msse-math:id2ku9cogb`, `msse-math:saxrac6cqa`, `msse-math:t12pk08g2o`, `msse-math:o8slxfjvj9`, `msse-math:pmblnvrt9l`, `msse-math:gi0c0v0j9w`, `msse-math:rroh2nixo4`, `msse-mr:d8am00cmhc`, `msse-en:0u0s1ajylw`, `msse-en:h3jfw3p1j4`, `msse-en:6m84qfrs8s`, `msse-mr:x7hba6rp1a`.
- 3 items labelled medium-hard t3 play easy: `msse-en:pyqz3j45wg`, `msse-intel:w0g3it0dmx`, `msse-math:6njyzd2mdx`.
- 2 items are labelled too high: `msse-en:6kgbe8yc0p` (medium-hard t3, plays medium t2) and `msse-en:byezfp19an` (hard t4, a one-word synonym item that plays medium-hard).
- `msse-en:v4y0jaksvf` at hard t4 plays medium-hard at most.

Over-marking to toughness 1 (for example fclug1gqqv) is harmless and is not flagged.

## 4. Explanations (EN and MR) and text

All explanations agree with the keys. Numbered statements and pair references are correct, and the MathJax and units are right. The minor notes below are flags only and do not block promotion:
- k8sl7v77qy, yq997s2cyx, 3dsv8t5yf2, n7diopdp1i, psaxge1qhy, h8z5dqkf8z;
- uqpzfggg2v: the MR stem says खरेदी किंमत while the EN stem says marked price;
- 8hwmgjl69o: the MR wording reads as a relative difference, 50%, which is not an option.

The exact text of each note is in the scorecards.

## 5. Hints (hint-plus-options test, with word overlap)

**32 hints at toughness 2 or above are giveaways.** With the options, each hint leaves only the key, either by defining it, translating it, or sharing its words:
`msse-en:4xphjljaih`, `msse-en:3br0yz2gag`, `msse-en:nqyyoqmgue`, `msse-en:byezfp19an`, `msse-en:0vpwfmk3uv`, `msse-en:reflnjqdzc`, `msse-en:edt8n841th`, `msse-en:6m84qfrs8s`, `msse-en:y02k1fyqso`, `msse-intel:tscovw73ly`, `msse-en:cn21e5ktog`, `msse-en:k59maz6x9a`, `msse-en:su10fvwtj1`, `msse-en:qvl3ar9xow`, `msse-en:nxft4gp7dt`, `msse-en:h3jfw3p1j4`, `msse-en:0u0s1ajylw`, `msse-intel:fmcq3t7gjs`, `msse-en:1j8nzrdk0m`, `msse-math:4y8t7a978k`, `msse-math:x58n3o9pck`, `msse-mr:i6kv9mz0jf`, `msse-mr:4g44p14zwv`, `msse-mr:ihlh41vn8z`, `msse-mr:ojfvuyj8gv`, `msse-mr:uxct7k7rdo`, `msse-mr:646pw69rcp`, `msse-mr:0361mt33dh`, `msse-mr:sb6v0mu4q2`, `msse-mr:i2lxaveus4`, `msse-mr:5kg1nabwn2`, `msse-mr:ahzfy0u393`.

Also:
- 20 toughness-1 items have giveaway hints: `msse-en:dkq98jgdvo`, `msse-en:37an265nb4`, `msse-en:0nrbizfg9p`, `msse-en:zz6iwj8jou`, `msse-en:mylj145frv`, `msse-mr:0z816gp2t0`, `msse-mr:8aqouxzf8s`, `msse-mr:yydykrs56n`, `msse-mr:lma39clpf0`, `msse-mr:wtvrru7w3c`, `msse-en:9a0hif18hb`, `msse-en:57b09rosft`, `msse-en:wt2031a2ck`, `msse-en:odh1yaly8a`, `msse-en:6xov46s534`, `msse-en:4a15l3ay0e`, `msse-en:6r95y1c4r2`, `msse-en:t2id32m0pz`, `msse-en:tbnh66dbhw`, `msse-en:v2zr35t1iq`. They are out of practice, so these are flags only.
- Two figure alt texts leak the answer: `msse-en:nqyyoqmgue`, which names the sieve, and `msse-intel:almexxv59s`, which states the shaded counts.
- Minor hint notes: 9vkdpwd1fk and j4z77450tk each settle a row or two options; 8r7d2pepso, cxm8y4k8en and 9hmy0akrv3 are close to the line.

## 6. No-solve cues (385 single-key items; the 25 mcq-multi items are scored separately)

These are official options, so cue checks are warnings for pyq items and the options cannot be edited. The rates are still reported for the record.

| Rule | Fires | Accuracy | Guess | Lift |
|---|---|---|---|---|
| Key position (always the most common, C) | 385 | 28.3% | 25.0% | +3.3 |
| Longest option | 181 | 34.8% | 25.0% | +9.8 |
| Length outlier (long) | 34 | 32.4% | 25.0% | +7.4 |
| Shortest option | 157 | 19.1% | 25.0% | -5.9 |
| Stem word overlap (stem-readable) | 21 | 19.0% | 25.0% | -6.0 |
| **Word consensus (medoid)** | 49 | **46.9%** (Wilson 33.7-60.6) | 25.0% | **+21.9** |
| Numeric: 2nd smallest | 108 | 32.4% | 25.0% | +7.4 |
| Numeric: 3rd smallest | 108 | 37.0% | 25.0% | +12.0 |
| Numeric: largest / smallest | 108 | 20.4% / 13.9% | 25.0% | -4.6 / -11.1 |
| Factor hub (x2, x3, x4, x5, x10) | 11 | 0.0% | 25.0% | -25.0 |
| Midpoint | 21 | 28.6% | 25.0% | +3.6 |
| Lone multiple of 10 | 25 | 40.0% (Wilson 23.4-59.3) | 25.0% | +15.0 |
| Near-twin pair | 105 | 31.4% | 25.0% | +6.4 |

Notes on the table:
- Key positions are A 92, B 95, C 109, D 101.
- Numeric key ranks (smallest to largest) are 15, 35, 40 and 22. Every rank occurs.
- mcq-multi key pairs are spread across all six pairs: AB 6, BD 6, AC 4, BC 4, CD 3, AD 2.
- No rule rules an option out at near zero accuracy except factor hub (0 of 11) and lone integer (0 of 1). With n=11, factor hub is only weak evidence.

Faults:
- **Word consensus** is over the 15-point line. It is a property of the official papers, so the response is to record it, not to edit options. In practice it is diluted, because 2 of its 23 hits are toughness 1 and the rule needs many shared-word options.
- **Lone multiple of 10** sits exactly at +15 on n=25. Its interval spans the guess rate, so it is not significant.

This sent one feedback line to the solver. No generator line was sent, because there are no generator templates: every item is origin pyq.

## 7. Author's open points: judgements

- **r40notr704 (no citation for the collective noun):** not acceptable as is. Hold until the Balbharati list is cited, or mark it key_disputed.
- **3-of-4-accepted items marked key_disputed (o9ywfl1k84, ioxpomhvqn):** agree. The full paper scores them by optionMarks, and practice excludes them. Pass.
- **lhkwlizfg9 without a stem note:** not acceptable. The textbook definition (natural numbers) gives 3, which is an option, so the item has two defensible answers. It needs key_disputed, or a stem note that settles the definition. Hold.
- **ib5ad6cc1o staying in practice:** disagree. 3 is at least as defensible as the official 4. Mark it key_disputed. Hold.
- **vwtbmlc6ll now medium t2:** agree. 26 September is confirmed, and the date reasoning is real work. Pass.

The same two-defensible-answers standard holds m07xm3uk56, bgdxpxgk8n and w5fwgnmk4b (key_disputed). It also holds 1gjw1auiwa: the explanation calls अलगत correct, but the standard spelling is अलगद. Check the scan.

## 8. Validator

`node tools/validate-content.js <bank> --strict --sweep` reports 0 errors for msse-mr, msse-en, msse-math and msse-intel. The only warnings (2 per bank) are that packs/msse-4 and msse-7 pack.json are not on this branch yet; they exist on msse-platform. No generator `--check` applies.

## 9. Held IDs (70), with reasons

- `msse-en:1tz5845h9p`: level-mismatch
- `msse-en:by9dva1lae`: level-mismatch
- `msse-en:1q8kri63um`: level-mismatch
- `msse-en:cn21e5ktog`: hint-giveaway
- `msse-en:byezfp19an`: hint-giveaway, level-mismatch
- `msse-en:4xphjljaih`: hint-giveaway, level-mismatch
- `msse-en:23hqwijiay`: level-mismatch
- `msse-en:6kgbe8yc0p`: level-mismatch
- `msse-en:6m84qfrs8s`: hint-giveaway, level-mismatch
- `msse-en:h3jfw3p1j4`: hint-giveaway, level-mismatch
- `msse-en:k59maz6x9a`: hint-giveaway
- `msse-en:791folkdht`: level-mismatch
- `msse-en:edt8n841th`: hint-giveaway
- `msse-en:pyqz3j45wg`: level-mismatch
- `msse-en:su10fvwtj1`: hint-giveaway
- `msse-en:v4y0jaksvf`: level-mismatch
- `msse-en:0vpwfmk3uv`: hint-giveaway
- `msse-en:1idbd01r5z`: level-mismatch
- `msse-en:3br0yz2gag`: hint-giveaway
- `msse-en:y02k1fyqso`: hint-giveaway
- `msse-en:qvl3ar9xow`: hint-giveaway
- `msse-en:mjuab43a4e`: level-mismatch
- `msse-en:otctbqr21n`: level-mismatch
- `msse-en:nxft4gp7dt`: hint-giveaway
- `msse-en:0u0s1ajylw`: hint-giveaway, level-mismatch
- `msse-en:wc4ps849b6`: level-mismatch
- `msse-en:lr129at9nx`: level-mismatch
- `msse-en:v31gebe8qc`: level-mismatch
- `msse-en:ry3gf2u7as`: level-mismatch
- `msse-en:1j8nzrdk0m`: hint-giveaway, level-mismatch
- `msse-en:reflnjqdzc`: hint-giveaway
- `msse-en:nqyyoqmgue`: hint-giveaway, alt-text-leak
- `msse-intel:w0g3it0dmx`: level-mismatch
- `msse-intel:fmcq3t7gjs`: hint-giveaway
- `msse-intel:w5fwgnmk4b`: ambiguous
- `msse-intel:mobdww099z`: level-mismatch
- `msse-intel:ib5ad6cc1o`: ambiguous
- `msse-intel:tscovw73ly`: hint-giveaway
- `msse-intel:almexxv59s`: alt-text-leak
- `msse-math:pjeqbefi1q`: level-mismatch
- `msse-math:obcaxk8iic`: level-mismatch
- `msse-math:4y8t7a978k`: hint-giveaway
- `msse-math:x58n3o9pck`: hint-giveaway
- `msse-math:id2ku9cogb`: level-mismatch
- `msse-math:saxrac6cqa`: level-mismatch
- `msse-math:lhkwlizfg9`: ambiguous
- `msse-math:t12pk08g2o`: level-mismatch
- `msse-math:o8slxfjvj9`: level-mismatch
- `msse-math:6njyzd2mdx`: level-mismatch
- `msse-math:pmblnvrt9l`: level-mismatch
- `msse-math:gi0c0v0j9w`: level-mismatch
- `msse-math:rroh2nixo4`: level-mismatch
- `msse-mr:6rylbtggei`: fact-unverified
- `msse-mr:0361mt33dh`: hint-giveaway
- `msse-mr:ojfvuyj8gv`: hint-giveaway
- `msse-mr:ahzfy0u393`: hint-giveaway
- `msse-mr:5kg1nabwn2`: hint-giveaway
- `msse-mr:uxct7k7rdo`: hint-giveaway
- `msse-mr:4g44p14zwv`: hint-giveaway
- `msse-mr:x7hba6rp1a`: level-mismatch
- `msse-mr:sb6v0mu4q2`: hint-giveaway
- `msse-mr:bgdxpxgk8n`: ambiguous
- `msse-mr:1gjw1auiwa`: ambiguous
- `msse-mr:i2lxaveus4`: hint-giveaway
- `msse-mr:ihlh41vn8z`: hint-giveaway
- `msse-mr:m07xm3uk56`: ambiguous
- `msse-mr:i6kv9mz0jf`: hint-giveaway
- `msse-mr:d8am00cmhc`: level-mismatch
- `msse-mr:646pw69rcp`: hint-giveaway
- `msse-mr:r40notr704`: ambiguous

The full reason for each is in the scorecards.

## 10. May be promoted now (340)

Six of these, all in msse-intel, are promotable once the coordinator clears their import flag: y963qdcid4, w0bik3bvgf, nkl7rzcuv8, hozrjmjv09, ux4uvtq53q and fljadx059s. o9ywfl1k84 and ioxpomhvqn go to the full paper only (key_disputed).

**msse-en** (68): ccxok6ct79, uhhnk7s9sn, k86s207mwt, cxm8y4k8en, 8w7jvjh1ee, om90a896x7, khz7ywot4f, 04it9c4rry, 7ashe8s701, mylj145frv, xxdcs8t178, qysv9pm451, 8r7d2pepso, 2wz2xxdnt5, t3j1yfms9d, ckqbznw4q3, rcflushjt8, 4a15l3ay0e, 0if4fzph71, 3x08ihowd3, 52tf04ecl8, o2zqle1egy, j0s6y387sd, xtzsy78lcu, yd0uxzqu13, 37an265nb4, fni3p2wiau, v6z1pn3dvh, v2zr35t1iq, dkq98jgdvo, 769edv4ed4, 1bvwx4p5oa, u2rgm1rhnh, hxemkmbxf5, 9p8jwqznbo, 9bryayaqje, beifovbarl, 2quc45l6co, n6qdzaw91o, sb6dhl8org, h8z5dqkf8z, 9a0hif18hb, hr6npfvhqy, 516yvfe2y8, t4fp79em0f, as7o7f4ffl, acdt6qfyxa, odh1yaly8a, 3dsv8t5yf2, 7ojhoegiic, o26yinxcjn, 6xov46s534, tbnh66dbhw, 6r95y1c4r2, t2id32m0pz, l4l3e0fv6w, ubak5kw9mf, l5p6iq3slh, 9aflhvabqw, lh9vew13qw, 57b09rosft, qkt1z9syw7, 94gd8q93lp, 15pgejdyss, 0nrbizfg9p, l21nr3fxlv, wt2031a2ck, zz6iwj8jou

**msse-intel** (103): z06t3iyr7p, 0dle0ujlty, cl231mnv1s, mzi8nynae0, w0bik3bvgf, 0xdewj438c, cipmr0hj0t, nkl7rzcuv8, hozrjmjv09, jrh945fcfv, anbakptesp, yq997s2cyx, la8w1nir5r, 9wtm9xwlt8, ofwfhf5aj1, vj69ssbq7b, r030f0tf4k, xbzpongv5b, ux4uvtq53q, rvwl00engj, hkfefjv7ln, a6vi42an6t, lypopvnxo7, jh0df7abli, nr1lbxpcrc, rkze7t8u3t, dlz59ja4ee, kifa19ltkr, 67e7sqaezb, fu73n9v8r2, i883d5t8t0, xdhzioazkc, 4drqfmby4q, 7s5uyryn6k, 3oafzjk7mz, psaxge1qhy, b8a7cjtqbd, isq7zl5nqr, 3aeabi3xn0, elp9d72ci1, 3dz2hnimdc, 51awapwejg, vm3dp6ew6b, 6jv15edh3u, iwpxk1u701, aktapadxdm, fljadx059s, n7diopdp1i, e4cc73dwov, 1jpy2bi0s2, whqzf97eac, sdpjg0xcs7, ru9woxjne7, tpnww86exi, t9tgxskdoj, fgq3yd3f0l, pbw82fnmih, 3rycv42v9i, hidiwn2k0f, o9ywfl1k84, mf5xbtht4p, fjeb6mh37e, 4u11dshq9n, upsts1cb08, 8nmrh57wqv, 1jyqc0zoft, il2f9e0yeh, uja0wp6py9, y963qdcid4, paj9urlwa4, 5gim544ty4, 8hx768b2iz, agg600i48c, 4if3hn9r3n, 8ojy1ycy6x, g7j9ez5gkf, 75ujfkkfwe, rwk1cnx35f, 7liq3ydr7q, 0rqciim1mx, bsw32550f3, uebp1qiikk, npq13lzpzc, izzvybw8t2, s4g6fm2hs8, 89dxa3scom, zv5hr5ufwn, qejd5gw058, x2t6lyw05t, o21krdn1pd, 8afhna3wv2, ioxpomhvqn, t4cgpki4ps, awna0ce67l, 1xvipjs7rk, mpc3qg06as, 824rvbx9si, 9u9xrjnbuu, 9u47xuv61a, zbupkgu562, 73qf75bpno, cuywtjqb0z, ico8c4fef8

**msse-math** (88): uvugj5vpk8, 07vc8r1453, bu9rezm5no, fucci0hv8g, at0syfp4kp, 2937au4cnj, 7xqqgo0op9, 8d9u54jczg, jhc1kvrf7t, dwwhwwhn42, anxn5k4mj2, v81upmmzzy, m7h20d0k5d, 4prbsd92bp, n8tcbjswyz, u5i2f1q6me, ee27ba719r, 2xrm2l0dhg, fb5pvbyrki, zzmiq6vy7o, 5hz5rj2zpb, za6dwq7l14, vf5m0vkri6, rhfciohe7l, udgh98d12k, vh4mvdm45k, elz5tqxaqe, vp42rr0h00, 3cvq52uegj, 0326fs4qi3, ccj1ubb9ph, ye1yqzwaf9, uqpzfggg2v, 6dc11rr3bh, 189d3rst4u, qxgmeeliw2, pd8zebg36a, vp7cd2l355, wqx4tm6sin, bb2xj8t8jj, xxtyf8wf75, ewropyq5nj, smm5zwf4f8, c2p8y71w84, d01sba7m65, qky6lfr9ke, waqjy2wx7p, joyp6qgiu1, yellwiw35e, yh3mg8so54, icnddx8eju, 8hwmgjl69o, e2y5yy7m66, 7idv3afxlq, rp0ca2zc01, dx857vqgxw, 843tonexoa, 9xl3ygyvo0, 4wm2t0c53d, vo44bc10pd, xrsmiamstw, qvugt8v4i1, kj3dwh6w54, rfwjz6wxo0, kvy3feguou, ot92x9li2y, 2tfw2wr7qq, 63yom4lv3m, bysti42lhu, fopzvy8con, hnnp25an32, jhecweq2ie, gbj1psq3sv, ryaclox2w5, yst1bt8p3q, 2c9e1rhry9, i9fsgcnn8x, u86439qvw3, sjnloq47cc, icp3ixlg68, x5uq97s5da, wauu9viisk, vpevojksrw, u8u077gfxv, ls9n4y7qof, 9thtwf0t7b, oflcs29qzv, ek776q3oau

**msse-mr** (81): 2au25c8jds, 8sg440kobp, cdzkddm00s, 39e4y1e4en, 9hmy0akrv3, usvblu5x9v, rqf3hjmlnh, locwox7m06, rwxajbkr5r, yydykrs56n, xqa1qw15pk, s5ntl6qj3g, qhu3f63ix7, nj3k6fhmzk, k8sl7v77qy, ubwh3vz25d, rl9ac5q9e4, omt9ol1xhn, 6e87al0yd4, mmvyljwm9h, 7vc8qskpa9, pbq2l0icd1, 3p1kskys4f, wtvrru7w3c, l8jblzn95p, fjr3yg5s63, wp8kgyp2sc, lma39clpf0, qhvqnfgh35, fzont3mpkf, lffk4z9vw9, 8aqouxzf8s, 03ep9rsqx3, 4qgr2wegvz, t9wmtrruin, vwtbmlc6ll, 763dff3s97, gdmx82dofr, mlkekqsb4y, 7yyabfkxwp, 5koh67d4gw, uitcsr1b2k, 6myl5w08qr, mxhfdx84ye, 1vjmnixyye, 9vkdpwd1fk, 9mbrof676b, 72hw2l9183, mysrofj0tf, sziui26gdi, 3t4f734rwv, ul8iibr77k, 8dgv4av8qu, bfhpm6osmj, xjl4wo25tm, fqlw3xpfd1, 6js5xjil1m, 8uvlabyglx, fclug1gqqv, 39c2t362ru, 7fuvxyxktf, fj9srxhwk7, w62vz39gih, iiunrppqmy, eth0xqyuen, ypw9yq019q, qveipacy6m, cktx0dofqi, q3kxf1tcs3, 6iyajvycfb, 65qiem2mpe, 0z816gp2t0, zncet21dix, 8q3uqdk5m5, quag54kbpe, u4lun81l16, 3c0hrgzwwb, pww1gkh3ki, qjrogybyso, j4z77450tk, k8r6fkshab

## 11. Owner spot-check (2% of the 306 items that passed outright, seed 20261207)

7 items: msse-intel:1jpy2bi0s2, msse-intel:8hx768b2iz, msse-intel:8nmrh57wqv, msse-intel:a6vi42an6t, msse-math:2tfw2wr7qq, msse-math:63yom4lv3m, msse-math:at0syfp4kp.

## 12. Feedback written

96 open lines were appended to reports/content/feedback/msse-pyq-old-2026.jsonl:
- 91 to the author: key_disputed or citation, hint rewrites, alt text, toughness-1 marking, labels and explanation notes, plus one grouped line for the toughness-1 hints;
- 1 to the fact-checker: 6rylbtggei;
- 3 to the solver: missed hint giveaways and alt-text leaks, incomplete easy marking, and the unreported medoid cue;
- 1 to the coordinator: the exam-wide reservedYears pin.

## 13. Release recommendation

Promote the 340 IDs listed in section 10. Hold the 70 IDs in section 9 until the author's fixes have been re-reviewed. Even promoted items do not reach practice until the reservedYears pin is scoped per exam on msse-platform. Until then they appear only as full past papers.

---

# Re-review (round 2): msse-pyq-old at fb2acd6f (author fixes d3154387)

Date: 2026-12-07. Reviewer: xp-quality-reviewer.

Scope:
- the 70 held items;
- every item changed since 3aa6ce2d: 114 items, of which 108 have a rev bump and 6 had their flag cleared by a log entry only;
- the 10 extra hint rewrites on items I had passed;
- the 6 intel flag clears;
- rulings on n7diopdp1i and 1gjw1auiwa.

Method: I diffed every field between 3aa6ce2d and fb2acd6f, ignoring the revisions entries. I re-ran the hint-plus-options test, including word overlap with the key, on every new hint in EN and MR. I re-ran the validator with `--strict --sweep --base 3aa6ce2d`.

## Verdict: PASS for 408 items; 2 held

- **Releasable (408):** every non-retired item except msse-intel:n7diopdp1i and msse-mr:6rylbtggei.
  - 9 of the 408 are key_disputed, so they appear in full papers only and practice skips them: o9ywfl1k84, ioxpomhvqn, ib5ad6cc1o, w5fwgnmk4b, lhkwlizfg9, bgdxpxgk8n, 1gjw1auiwa, m07xm3uk56, r40notr704.
  - 87 of the 408 are toughness 1, so practice skips them by the floor.
- **Held (2):**
  - `msse-intel:n7diopdp1i`: needs key_disputed (ruling below).
  - `msse-mr:6rylbtggei`: still flagged; the fact-checker line is open.

| Measure | Count | Rate | Wilson 95% |
|---|---|---|---|
| Wrong official key | 0 / 410 | 0% | 0-0.93% |
| Defects still blocking after round 2 | 1 / 410 (n7diopdp1i) | 0.24% | 0.04-1.37% |
| Held | 2 / 410 | 0.49% | 0.13-1.76% |

## The 70 held items

69 are resolved and 1 is unchanged (6rylbtggei, which is the fact-checker's).

- **Two defensible answers (7):** all now carry key_disputed with a key_dispute line that names the second option. I agree with each.
  - **1gjw1auiwa: agree.** The booklet prints अलगत and the standard spelling is अलगद, so there are two incorrect words. The new explanation says so in Marathi, and the hint no longer points at the विसर्ग.
- **Hint giveaways (32):** all rewritten in EN and in MR where the item is bilingual. No rewritten hint shares words with its key or leaves only the key with the options. Spot-checked examples:
  - 4xphjljaih now says to compare letters with sounds;
  - 646pw69rcp now asks for each animal's verb;
  - sb6v0mu4q2 now asks for each person's award year;
  - nxft4gp7dt now asks to identify the logo, and its alt text no longer names G20.
- **Alt-text leaks (2):**
  - almexxv59s: the counts are removed.
  - nqyyoqmgue: "sieve" is replaced by "a round, flat kitchen utensil ... shaking it", which is what a sighted student sees. Acceptable.
- **Level (35):** all 32 easy-playing items are now toughness 1. The 5 medium-hard items that played easy are relabelled medium with toughness 1. 6kgbe8yc0p is medium t2; byezfp19an and v4y0jaksvf are medium-hard t3. Toughness-1 count: 55 -> 87.

## The 10 extra hint rewrites on passed items

- bu9rezm5no, 39c2t362ru, lffk4z9vw9, pww1gkh3ki, quag54kbpe and xqa1qw15pk;
- plus the MINOR-list hints on 8r7d2pepso, cxm8y4k8en, h8z5dqkf8z, 9hmy0akrv3, 9vkdpwd1fk and j4z77450tk.

All are method-only hints, and none narrows the options to the key. I checked xqa1qw15pk against the key: मालिनी has 15 syllables per line, so "12 letters" is the false statement. Pass.

The 20 toughness-1 hint rewrites also pass. Two other toughness-1 items still have giveaway hints: v31gebe8qc and wc4ps849b6. They are out of practice, so this is minor feedback only.

## The six intel flag clears: acceptable under REVIEW.md

The items are y963qdcid4, w0bik3bvgf, nkl7rzcuv8, hozrjmjv09, ux4uvtq53q and fljadx059s. The move is acceptable because:
- REVIEW.md says to append a transition to `review.log` and set `review.status`, never editing earlier entries. On `flagged` it says "the author fixes it and moves the item back to `draft`".
- SCHEMA's transition table allows flagged -> draft, and review.js has no command for that step, so a hand-appended entry is the documented way.
- The entries are append-only and dated, and they cite this audit. The validator with `--base 3aa6ce2d` accepts the logs.

Per REVIEW.md, the items "go through every stage again". The solver's blind solve and mine both agree with each key, so `review.js promote` can take them through the stages with the normal log.

## n7diopdp1i (tamarind : tartaric :: tomato : ?): ruling key_disputed

- NCERT Class 10 Science, Ch. 2, Table 2.3 lists tomato with oxalic acid and orange/lemon with citric acid. It does not say tomato lacks citric acid.
- Citric acid is offered (option 4), and it is in fact the predominant acid in tomatoes, with oxalic a minor one.
- So NCERT's pairing does not make citric clearly wrong, and two options are defensible.

The author should set key_disputed (oxalic stays the official key) and correct the explanation's "some citric acid". My round-1 note said citric was not offered. That was my error: it understated the problem, and I should have held the item in round 1. Held.

## Other checks

- **Explanation notes:** added as asked on 3dsv8t5yf2, yq997s2cyx, psaxge1qhy, h8z5dqkf8z, v4y0jaksvf, 8hwmgjl69o, uqpzfggg2v and k8sl7v77qy. Both languages are consistent.
- **Validator:** all four banks report 0 errors with `--strict --sweep --base 3aa6ce2d`. The only warning is that the pack.json files are not on this branch.
- **Platform:** the coordinator line is still open, and origin/msse-platform e874f1e1 still pins `reservedYears:[2026]` for every exam. Promoted items reach full papers only until that pin is scoped per exam.

## Owner spot-check (2% of the 399 passed items that are not key_disputed, seed 20261207)

8 items: msse-en:hr6npfvhqy, msse-en:pyqz3j45wg, msse-en:qkt1z9syw7, msse-en:ry3gf2u7as, msse-intel:jh0df7abli, msse-intel:nkl7rzcuv8, msse-mr:8aqouxzf8s, msse-mr:lffk4z9vw9.

## Scorecards and feedback

- 115 round-2 scorecard lines are appended, with `"round": 2`.
- 3 new open feedback lines:
  - author, major: n7diopdp1i key_disputed and explanation;
  - author, minor: two toughness-1 hints;
  - solver: check fact-based analogies against real-world facts.
