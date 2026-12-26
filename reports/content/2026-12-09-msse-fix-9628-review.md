# msse-math fix round 9628: review (2026-12-09)

**Verdict: PASS.** Both items may ship at 89358ec8: `msse-math:9628kptr47` and `msse-math:gxrhc76yjm`. Nothing blocks. Two notes for the owner and one optional follow-up are below.

Scope: commit 89358ec8 on `msse-fix-9628`, base caa6e706 (production). The range caa6e706..89358ec8 also contains 88095996. That commit only adds the scholar-passage-8 deploy report and touches no content. This review is append-only. I ran no `review.js` command and edited no content.

## 1. Field-level diff (script, not eyeballed)

I parsed both JSONL files at base and head and compared every field of every item.

- `ups-pyq-2026.jsonl`: 52 items at base and head, in the same order. Only `msse-math:9628kptr47` changed.
- `pss-pyq-2025.jsonl`: 51 items at base and head, in the same order. Only `msse-math:gxrhc76yjm` changed.

| Item | Fields changed | Unchanged (checked) |
|---|---|---|
| 9628kptr47 | `rev` 1→2; `content.en.explanation`; `content.en.hint`; `content.mr.explanation`; `content.mr.hint`; `content.mr.tr.rev` 1→2; `revisions` gets one entry (rev 2) | stem (en, mr), options (en, mr), `key.correct [1]`, `fixedOrder`, difficulty, packs, provenance, review log, notes |
| gxrhc76yjm | `rev` 1→2; `content.en.explanation`; `content.mr.tr.rev` 1→2 (still draft, Marathi text unchanged); `revisions` gets one entry | everything else, including the en hint and all Marathi text |

- No `resetProgress` was set. That is correct, because the options, key and order are unchanged. The manifests keep each item's progress state.
- `content/_pyq-keys/` has no diff.
- The review logs are untouched (append-only holds).

## 2. Maths and key

I solved both items from the stem and options, with a script:

- For odd n, gcd(n, n+2) divides 2, so it is 1. Then LCM = n(n+2).
- 2499 = 49 × 51 (gcd 1). The only consecutive-odd solution is 49, so the smaller number is **49**. That is option index 1, which matches the stored key.
- 8463 = 91 × 93 (gcd 1). The only consecutive-odd solution is 91 and 93, so the bigger number is **93**. That is option index 1, which matches the stored key.

## 3. Per-item feedback

### msse-math:9628kptr47 (UPS Class 7, 26 Apr 2026, P1 Q59): PASS

- **en explanation:** "Two consecutive odd numbers have no common factor other than 1 (they are co-prime), so their L.C.M. is their product. 49 × 51 = 2499, so the smaller number is 49."
  - The statement is now true, and the argument is complete: co-prime, so LCM = product, then verify.
  - It leads to the stored key.
- **en hint:** "Two consecutive odd numbers have no common factor other than 1. What does that make their L.C.M.?"
  - It is correct and names the method only.
  - Hint-plus-options test: no option value appears, and no option is ruled out without multiplying (39×41, 49×51, ...). Not a giveaway. It carries the same idea as the approved rev 1 hint, with the error removed.
- **mr explanation:** "दोन क्रमवार विषम संख्यांना 1 शिवाय दुसरा सामाईक विभाजक नसतो (त्या सहमूळ असतात), म्हणून त्यांचा ल.सा.वि. म्हणजे त्यांचा गुणाकार. 49 × 51 = 2499, म्हणून लहान संख्या 49."
  - It is correct and natural Marathi.
  - It uses the stem's own term **क्रमवार** in place of लगतच्या.
  - "1 शिवाय दुसरा सामाईक विभाजक नसतो" is the standard textbook phrasing, and it matches `msse-math:9fmzry9v29`.
  - Its Western digits match the stem (2499).
- **mr hint:** It matches the en hint sentence for sentence, and it is correct.
- **en/mr parity:**
  - The explanations say the same thing: "other than 1" = "1 शिवाय दुसरा", and "co-prime" = "सहमूळ".
  - The hints say the same thing.
- **Level:** medium-hard, toughness 3, unchanged. This is MSCE's printed question, and level is not in scope for this fix.
- **Owner note (not blocking):** `content.mr.tr` stays `reviewed` with rev 2, so the new Marathi explanation and hint ship without a separate Marathi sign-off.
  - I accept this because the wording is the proofreader's own correction, and the two sentences are short and correct.
  - The author's choice of 1 over १ is a style point the Marathi proofreader can confirm.
  - Setting draft instead would turn the whole item back to English for Marathi-medium students on a reserved past-paper item, which is worse.

### msse-math:gxrhc76yjm (PSS Class 8, 9 Feb 2025, P1 Q59): PASS

- **en explanation:** "Two consecutive odd numbers are co-prime (no common factor other than 1), so their LCM is their product. $\sqrt{8463} \approx 92$, and 91 × 93 = 8463. The bigger number is 93."
  - It is correct and complete, and it leads to the stored key.
  - The KaTeX is unchanged and valid (`math: katex`).
- **en hint:** Unchanged, and it was already correct ("co-prime").
- **mr explanation and hint:** Unchanged, and already correct ("सहमूळ असतात"). The Marathi is `tr.status: draft`, so it does not ship either way.
  - Bumping `tr.rev` to 2 is honest, because the Marathi did not need a change at rev 2.
- **Parity:** It is acceptable. The en explanation adds the √8463 ≈ 92 search step, which the mr explanation leaves out. That difference was there before this fix, and the Marathi is draft, so it is not blocking. Whoever brings this Marathi to reviewed could add "8463 चे वर्गमूळ सुमारे 92".

## 4. Search for the same false claim (my own re-grep)

The search was a script over every string under `content`, in every language, in all 132 JSONL files under `content/`. That is 7,292 items, across all banks, not only msse. It splits the text into sentences, so a qualifier is only credited if it is in the same sentence. Patterns:

- **English:** "no/any/share no ... (other) common factor/divisor/multiple"; "no factor in common"; "nothing in common"; "co-prime ... no ... factor".
- **Marathi:** सामाईक/सामायिक/समान/साधारण/सामान्य + विभाजक/अवयव/गुणक/भाजक followed by नसतो/नसतात/नसते/नाही/नसल्या/नसल्याने; also कोणताही/एकही सामाईक विभाजक.
- **Qualifiers:** "other than 1", "except 1", "only 1", "1 शिवाय", "1 खेरीज", "1 व्यतिरिक्त", "1 सोडून", "फक्त 1".

**Result:** 11 hits, all qualified. Every one is in 9628kptr47 (now fixed), gxrhc76yjm (now fixed), 3g11dwqcwk or 9fmzry9v29, or is a `revisions` note. There are **0 unqualified claims** anywhere in the content.

I also listed every sentence with co-prime, सहमूळ, "common factor/divisor", सामाईक विभाजक/अवयव, "consecutive odd", क्रमवार विषम or लगतच्या, across all banks:

- tmsbrja2uo, ix2ebeph3j, vp42rr0h00, g23pdu5ws2 and the csat items (8ctslsrtgv, ebcay4l7rg, 3i4nv59dop) all state the idea correctly.
- msse-mr, msse-en and msse-intel contain no such claim.
- The old wrong text is gone from content-dist too.

The author's search was complete.

**Optional follow-up for the author (not part of this fix, not blocking):** `msse-math:rhfciohe7l` has the same wording issue the proofreader raised, but not the false maths. Its mr stem (MSCE text) says "दोन क्रमवार विषमसंख्यांची", while our mr hint says "लगतच्या विषम संख्यांत 2 चा फरक असतो". For consistency, the hint could become "क्रमवार विषम संख्यांत 2 चा फरक असतो".

## 5. Derived files and checks (run by me in the worktree at 89358ec8)

| Check | Result |
|---|---|
| `node tools/build-content.js --check` | up to date (exit 0) |
| `node tools/build-packs.js --check` | all packs and registry up to date (exit 0) |
| `node tools/landing-five.js --check` | clean (exit 0) |
| `node tools/validate-content.js msse-math --strict --sweep --base caa6e706` | 619 items (613 approved, 6 retired), 0 errors, 0 warnings. No generator items, so the sweep is vacuous. |
| `node tests/msse-test.js` | 121 passed, 0 failed |
| `node tests/msse-polish2-test.js` | 57 passed, 0 failed |
| `node tests/pyq-test.js` | 39 passed, 0 failed |
| `node tests/pyq-release-check.js` | 13 passed, 0 failed |

- **Manifest diff (msse-4 and msse-7):** only the `msse-math.operations` en and mr chunk filenames, bytes and sha256 changed, plus the pack version. The mr chunk count stays at 18, because gxrhc76yjm's Marathi is draft and still excluded.
- **Registry diff:** only the two `?v=` cache keys changed.
- **ID-only references:** `packs/msse-7/pack.json` and `pack.js` list 9628kptr47 only as a spare ID, with no text.

## 6. Ship list, sample and error rate

- **May ship (stay approved):**
  - `msse-math:9628kptr47`
  - `msse-math:gxrhc76yjm`
- **Fixes needed:** none.
- **Owner spot-check:** 2% of 2 items rounds to 0, so the sample is both items. They are the whole round, so seed 20261209 does not matter. Each item takes about 30 seconds to read.
- **Error rate this round:** 0 of 2 items wrong after the fix. The exact 95% Clopper-Pearson interval is 0% to 84%, which is uninformative at n = 2. The evidence rests on the field-level diff and the full-bank re-grep above, not on the sample.
- **Coordinator decisions** (from the author's report; I agree with both):
  - The explanation-only edit keeps `approved` without a new review transition, which the validator allows under `--base`.
  - `rev` was bumped to 2 so that `revisions` can record the change.
