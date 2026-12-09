# msse-math fix round: "no common divisor" in two explanations (author, 2026-12-09)

Branch `msse-fix-9628` (worktree `.claude/worktrees/fix9628`), not committed.

## Finding

The Marathi proofreader (reviewing an organic post built from `msse-math:9628kptr47`) reported that the explanation said two consecutive odd numbers have "no common divisor" (सामाईक विभाजक नसतो). That is false, because 1 divides both. The correct claim is "no common divisor other than 1" (1 शिवाय दुसरा सामाईक विभाजक नसतो). The Marathi also used लगतच्या, but the question itself says क्रमवार.

## Search for the same claim in other msse items

I scanned the stem, explanation, hint and why text in every language of every `content/msse-*` item. The search covered: सामाईक/सामायिक/समान विभाजक/अवयव … नसतो/नसतात/नाही; "no common factor/divisor"; "share no common"; "have no common"; co-prime; सहमूळ.

| Item | File | Finding |
|---|---|---|
| `msse-math:9628kptr47` | ups-pyq-2026.jsonl (UPS Class 7, Apr 2026, P1 Q59) | **Wrong** in all four fields: en explanation, en hint, mr explanation, mr hint. Fixed. |
| `msse-math:gxrhc76yjm` | pss-pyq-2025.jsonl (PSS Class 8, 2025, Q on LCM 8463) | **Wrong** in the en explanation ("have no common factor"). The en hint, mr explanation and mr hint say co-prime / सहमूळ, which is correct. Fixed the en explanation only. |
| `msse-math:3g11dwqcwk` | pup-pyq-2022.jsonl | Correct ("no common factor other than 1"; "1 शिवाय सामाईक विभाजक नसतो"). No change. |
| `msse-math:9fmzry9v29` | pup-pyq-2025.jsonl | Correct ("only 1 as a common factor"; "1 शिवाय दुसरा सामाईक विभाजक नसतो"). No change. |
| `msse-math:tmsbrja2uo` | pup-pyq-2024.jsonl | Correct ("only 1"; "फक्त 1"). No change. |
| `msse-math:ix2ebeph3j` | pss-pyq-2023.jsonl | Correct ("only common factor is 1"; "सामाईक विभाजक फक्त 1"). No change. |
| `msse-math:vp42rr0h00`, `msse-math:g23pdu5ws2` | pss-pyq-2026 / pss-pyq-2022 | Use "coprime" correctly. No change. |

No hits in msse-mr, msse-en or msse-intel.

## Changes

### msse-math:9628kptr47 (rev 1 → 2)

| Field | Before | After |
|---|---|---|
| content.en.explanation | Two consecutive odd numbers have no common factor, so their L.C.M. is their product. 49 × 51 = 2499, so the smaller number is 49. | Two consecutive odd numbers have no common factor other than 1 (they are co-prime), so their L.C.M. is their product. 49 × 51 = 2499, so the smaller number is 49. |
| content.en.hint | Two consecutive odd numbers share no common factor. What does that make their L.C.M.? | Two consecutive odd numbers have no common factor other than 1. What does that make their L.C.M.? |
| content.mr.explanation | लगतच्या दोन विषम संख्यांना सामाईक विभाजक नसतो, म्हणून त्यांचा ल.सा.वि. म्हणजे त्यांचा गुणाकार. 49 × 51 = 2499, म्हणून लहान संख्या 49. | दोन क्रमवार विषम संख्यांना 1 शिवाय दुसरा सामाईक विभाजक नसतो (त्या सहमूळ असतात), म्हणून त्यांचा ल.सा.वि. म्हणजे त्यांचा गुणाकार. 49 × 51 = 2499, म्हणून लहान संख्या 49. |
| content.mr.hint | लगतच्या दोन विषम संख्यांना सामाईक विभाजक नसतो. मग त्यांचा ल.सा.वि. कसा मिळतो? | दोन क्रमवार विषम संख्यांना 1 शिवाय दुसरा सामाईक विभाजक नसतो. मग त्यांचा ल.सा.वि. कसा मिळतो? |
| rev | 1 | 2 |
| content.mr.tr | {status: reviewed, rev: 1} | {status: reviewed, rev: 2} |
| revisions | [] | [{rev: 2, at: 2026-12-09, by: xp-content-author, note: "Explanation and hint fix (Marathi proofreader, 2026-12-09): …"}] |

The item has no `why` (per-option rationale) field.

### msse-math:gxrhc76yjm (rev 1 → 2)

| Field | Before | After |
|---|---|---|
| content.en.explanation | Two consecutive odd numbers have no common factor, so their LCM is their product. $\sqrt{8463} \approx 92$, and 91 × 93 = 8463. The bigger number is 93. | Two consecutive odd numbers are co-prime (no common factor other than 1), so their LCM is their product. $\sqrt{8463} \approx 92$, and 91 × 93 = 8463. The bigger number is 93. |
| rev | 1 | 2 |
| content.mr.tr | {status: draft, rev: 1} | {status: draft, rev: 2} (Marathi text unchanged) |
| revisions | [] | [{rev: 2, at: 2026-12-09, by: xp-content-author, note: "English explanation fix (same false claim as msse-math:9628kptr47) …"}] |

Nothing else changed on either item: stem, options, key, fixedOrder, provenance, review log and `content/_pyq-keys/` are untouched. Each JSONL file differs from base on one line only.

### Derived files (rebuilt with `node tools/build-content.js`)
- Written: `content-dist/msse-math/operations.051c9a50d974.en.json`, `content-dist/msse-math/operations.17413915f038.mr.json`, `content-dist/q/9628kptr47.json`, `content-dist/q/gxrhc76yjm.json`, `packs/msse-4/manifest.json`, `packs/msse-7/manifest.json`, `packs/msse-4/pack.js`, `packs/msse-7/pack.js`, `packs/registry.js`.
- Removed: `content-dist/msse-math/operations.04bd2729c79d.en.json` and `operations.d25130f4ff80.mr.json`.

## Maths check
For consecutive odd numbers n and n + 2, gcd(n, n + 2) divides 2, and both are odd, so the gcd is 1. Then LCM = product. 49 × 51 = 2499 and 91 × 93 = 8463, both correct. The keys stay 49 and 93.

## Decisions for the reviewers
1. **Rev bump.** The schema requires rev + 1 only for changes to the stem, options or key. I bumped rev anyway because `revisions` must end at `rev` (content-schema.js), which is the only place to record the change, and the msse fix rounds already did this for explanation-only edits (for example `msse-math:8hwmgjl69o`, "explanation note added"). There is no `resetProgress`, because the options and key are unchanged.
2. **Review status.** Both items stay `approved`. I did not run `review.js flag`, `promote` or `approve`. The validator's `--base` rule requires a new transition only when the question or key changes (explanation and hint are excluded), so it passes. If the coordinator wants these back through review, they need to run `review.js flag` with the owner's go-ahead.
3. **`content.mr.tr.status` on 9628kptr47 stays `reviewed`, with rev 2.** Setting it to draft would stop the Marathi from shipping on a reserved landing/past-paper item. The Marathi stem and options are MSCE's printed text and are unchanged. The new Marathi explanation and hint use the proofreader's own wording. The Marathi reviewer should confirm the new sentence.
4. **Digit style.** The proofreader wrote "१ शिवाय". I used "1 शिवाय" so the sentence matches the Western digits already in it (49 × 51 = 2499). It also matches the existing msse wording in `msse-math:9fmzry9v29`. Easy to switch if the Marathi reviewer prefers Devanagari digits.
5. **Parity.** The en and mr explanations both say "no common factor other than 1 (co-prime / सहमूळ)", and the hints both say "no common factor other than 1". Hint-plus-options test: neither hint contains the key (49) or a distractor value.

## Validator and checks (worktree)
- `node tools/validate-content.js msse-math --strict --base HEAD`: 12 files, 619 items (613 approved, 6 retired), **0 errors, 0 warnings**.
- `node tools/build-content.js --check` (after the rebuild): up to date.
- `node tools/build-packs.js --check`: all packs up to date.
- `node tools/landing-five.js --check`: clean (no output, exit 0).
- `node tests/msse-test.js`: 121 passed, 0 failed.
- `node tests/msse-polish2-test.js`: 57 passed, 0 failed.
- `node tests/pyq-test.js`: 39 passed, 0 failed.
- `node tests/pyq-release-check.js`: 13 passed, 0 failed.
- `node tests/content-toolchain-test.js`: 267 passed, 0 failed.
- `node tools/content-status.js msse-math --check`: `content/msse-math/STATUS.md: OUT OF DATE`. My edit did not cause this. STATUS.md counts items by chapter and status, and no status changed. The main checkout, which has none of these edits, reports the same. I did not regenerate it, to keep the diff to this fix.
