# UPSC CS(P) previous-year items: blind solve (branch `upsc-pyq` @ 67fcec6), 2026-11-21

How I worked: I made a copy of all 22 files with no keys, explanations, hints, why, notes, review, key_note, dispute or factCheck. The four options were shuffled (permutation recorded). I solved from that copy and only then compared with the stored keys. Arithmetic and logic items were checked by script. Current-affairs items were checked on the web. Per-item lines are in `reports/content/solver/upsc-pyq-2026-11-21.jsonl`, and the feedback is in `reports/content/feedback/upsc-pyq-2026-11-21.jsonl` (39 lines, all `open`). There were no open feedback lines addressed to the solver.

Bank size: 11 years × (100 GS + 80 CSAT) = 1,980 items. No item is labelled easy. No hint quotes the key text word for word.

## Verdict per scope

| Scope | Items | Result | Verdict |
| --- | --- | --- | --- |
| 1. 2016 (our solved keys) | 180 | My blind answer matched the stored key on **179/180** (GS 100/100, CSAT 79/80). 8 are marked ambiguous. | **Pass, with confidence flags.** Two model solves agreeing does not prove the key, so look for UPSC's own 2016 key. |
| 2. 2026 (UPSC provisional) | 180 | 175 can be answered and have a key: **169/175** matched. **4 items cannot be answered** (statements missing). 1 dropped item is correctly retired. | **Fail until the 4 extraction errors are fixed.** 1 disagreement and 7 ambiguous items to watch when UPSC's final key comes out. |
| 3. Sample 2017–2025 (10 per paper, 180) | 180 | Extraction errors **2/180 (1.1%)**. Key-mapping errors **0/177**. 165/177 matched; all 12 differences are judgement calls where the stored key is UPSC's documented answer. | **Pass on mapping. Fix extraction.** A bank-wide scan found **8 items missing statements (0.4%)**. |
| 4. Disputed keys (15 of 68) | 15 | In all 68, the stored letter is the UPSC letter that the `dispute` note names. 3 of the 15 have outside support. UPSC's own PDFs could not be opened: every `key_url` returns 404. | **No mismatch found.** I could not check against the primary PDF. |
| 5. Explanations and `asOf` | sample | Explanations match the key. Distractor letters match the printed option order. `asOf` appears on GS only, dated to the exam day, and is sensible. | **Pass.** A few optional `asOf` additions are listed below. |

## Critical: statements missing (8 items, bank-wide scan)

Each of these stores only the stem and code options ("1 and 3 only", ...). The numbered statements are not in `statements` or in the stem, so the item cannot be answered. The explanation also refers to text the student never sees.

| Item | Missing |
| --- | --- |
| 2026 GS Q10 `gs:9ousrn5jwq` | the three "information" items (1–3) |
| 2026 GS Q14 `gs:w23ce24jgw` | statements 1–3 (Amaravati Stupa) |
| 2026 GS Q16 `gs:1gz1fxh9cx` | statements 1–4 (Forward Bloc factors) |
| 2026 CSAT Q64 `csat:nesv6rpepr` | statements 1–4 (convergence passage) |
| 2017 GS Q6 `gs:ure9ckv2jm` | statements 1–2 (TRAFFIC), found in the sample |
| 2017 GS Q11 `gs:9l03abyb7x` | statements 1–3 (MPC) |
| 2024 GS Q36 `gs:lgpe8ba1zq` | items 1–3 (hydrogel uses) |
| 2024 GS Q49 `gs:4sdvsamj61` | statements 1–2 (RBI and foreign banks), found in the sample |

I found no wrong option text, shifted key letters, garbled tables or wrong figures. The two 2018 CSAT figure items in the sample (Q5, Q65) match their alt text.

## Scope 1: 2016

- The items you asked about all matched the stored key. **CSAT Q1** 1 only. **Q2** Neither (ambiguous: "obstacle" in statement 1 is arguable). **Q4** (d) people's participation (ambiguous: job security is not an internal-accountability tool either). **Q5** 1 only. **Q21** 1 and 2 only (ambiguous: statement 3 is a stated bio-energy constraint). **Q27** 23 min (ambiguous: 21 if the final "return the lamp" clause is not timed. A shuttles: 10+1+7+1+2 = 21, then +1 return and +1 walk back).
- **The one difference: CSAT Q47.** I chose "predominance of Economics over Politics" because legal imperatives follow demands, and demands follow the spread of economic power, which is a one-way dependence. The key (b) "interrelationship" is defensible. Marked ambiguous.
- Also ambiguous although they matched: **CSAT Q56** (A only on the usual reading of clue 1; read literally, brute force gives 18 solutions and the answer is "Cannot be determined"), **GS Q80** (the Taniyur pair is arguably correct too, and "1, 2 and 3" is not offered), **GS Q83** (drip irrigation and salinity).

## Scope 2: 2026 (likely candidates for a change in the final key)

- **GS Q82, disagree.** Statement 2 ("open to all internationally ranked players above 14") is false, because entry is by ranking cut-off, qualifying or wild card. The rulebook sets no wild-card limit, so statement 3 is false too. The answer is (b) 1 only; the provisional key is (a).
- **Ambiguous:** GS Q54 ((c) is defensible), GS Q86 (statement 4 "impossible" overclaims, so (b) is defensible), GS Q46 (Relativity flew 3D-printed engines in 2023, before Agnikul, so strictly "1 only"), CSAT Q6, CSAT Q16 (already in a dispute note), CSAT Q22 (5 needs pouring back; 13 is the minimum if measures can only be added), CSAT Q31.
- GS Q64 was dropped by UPSC. The correct set (3 and 5) is not among the options, and the item is correctly retired with a null key.
- Web checks matched the key on GS Q20 (Atharvaveda), Q77 (NIRANTAR: ICFRE leads ecosystem services), Q78 (the AIIA MoU partner is Charité; the honorary consul is in Ahmedabad, not Lucknow), Q79, Q80, and Q85 (Boong won the BAFTA).

## Scope 3: sample findings

The 12 judgement-call differences are 2017 CSAT Q10, 2019 GS Q58, 2020 GS Q13, 2020 GS Q41, 2020 CSAT Q2, 2021 CSAT Q76, 2022 CSAT Q2, 2023 GS Q55, 2024 GS Q85, 2024 CSAT Q2, 2025 CSAT Q4 and 2025 CSAT Q63. In every case the stored key is UPSC's own documented key, so the keys are correct as copies. Seven already have a `dispute` note. **Four do not** (2017 CSAT Q10, 2020 CSAT Q2, 2025 CSAT Q4, 2025 CSAT Q63), and a note should be added. 2021 CSAT Q76 needs no note: its explanation already deals with the "only if" trap.

## Scope 4: disputed keys

The 15 sampled were 2017 CSAT Q33, 2018 CSAT Q31, 2019 GS Q2, Q35 and Q40, 2020 CSAT Q63, 2021 CSAT Q1 and Q16, 2022 CSAT Q32, 2022 GS Q36 and Q57, 2023 GS Q14 and Q23, 2024 CSAT Q2, and 2025 CSAT Q62. In each one the key, the dispute note and the explanation agree. Outside support: 2017 CSAT Q33 is (b) 24 s, per a question-paper page. 2021 CSAT Q16 is (b) 5 on third-party key pages. 2023 GS Q23 is (b) per PMF IAS and Vajiram. For 2019 GS Q2, Q35 and Q40, 2021 CSAT Q1, 2022 GS Q36 and 2023 GS Q14, the key matches my memory of UPSC's key. I did not check any against UPSC's own PDF.

## Provenance

- Every `key_url` for 2017–2024 and 2026 (`upsc.gov.in/sites/default/files/...`) returns **404**, and so does the 2017 `source_url`. The site now serves files under `/uploads/`.
- The 2025 items are labelled `key_source: official`, but `key_url` points to a coaching-site CDN copy (vajiramias), not upsc.gov.in.

## `asOf`

GS items carry 9 to 23 `asOf` dates per year, all set to the exam day, and CSAT carries none. The sampled flags make sense: AIIB, MSP, elephant counts, legal-services income limits, ICH "latest", TRAFFIC, and the Wildlife Act schedules. Optional additions: 2025 GS Q82 (Kavach/NRP), 2026 GS Q63 (which ministry controls which agency) and Q73 (Army corps HQs).

## Level

There are no easy labels. Nine real items play easy but carry the medium floor (for example 2016 GS Q32 and Q99, 2016 CSAT Q20 and Q40, 2026 CSAT Q48 and Q57). Their wording cannot be changed, so whether to keep them in practice is the owner's call. They are logged as minor.
