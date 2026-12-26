# r41 wording fix: "official key" out of msse-intel

Branch release-r41-impl. Compliance: "official key" must not appear in student-facing text.

## What changed
- content/msse-intel/*.jsonl: 57 lines in 18 files (pss-pyq-2017/18/19/21-26, pup-pyq-2018-2026 except 2017, ups-pyq-2026) rewritten by a one-off script (kept in %TEMP%, not committed).
  - "official key", "the official key", "Official key", "official answer key" -> "MSCE's key".
  - Marathi "अधिकृत उत्तर" / "MSCE चे अधिकृत उत्तर" / "त्या अधिकृत उत्तरानुसार" -> "MSCE चे उत्तर" / "MSCE च्या उत्तरानुसार" (pss-2024 lines 9 and 24, pup-2023 lines 6 and 16, pup-2026 line 31).
  - Deviation: the 4 pss-pyq-2022 notes that read "MSCE's final key gives X; the official key stays" now say "the printed key stays". "MSCE's key stays" there would contradict the sentence before it.
- Item msse-intel:n7diopdp1i already said "MSCE's key pairs tomato with oxalic acid" (fixed in 33b53416). Its remaining hits were in provenance/revision notes, now reworded.
- content/_pyq-keys/* not touched.
- Rebuilt with `node tools/build-content.js` (also rewrites packs/*/manifest.json, pack.js, registry.js): 14 chunks under content-dist/msse-intel renamed (new hashes, old ones removed); packs msse-4 and msse-7 manifests/pack.js and registry.js updated. Counts unchanged (msse-4 2217, msse-7 1985 questions).

## Verification
- Grep for "official (answer )?key" and "अधिकृत" in content/msse-intel: 0 matches. content-dist/msse-intel: 0 matches.
- `node tools/build-content.js --check`: up to date.
- tests/content-toolchain-test.js: 268 passed, 0 failed.
- tests/msse-fullpaper-count-test.js: 88 passed, 0 failed (no console errors).
- tests/practice-marathi-test.js: 163 passed, 0 failed.
- tests/build-packs-safety-test.js: 8 passed, 0 failed.
- tests/pack-test.js: FAIL on "views: TOPIC_* / MATH_DOMAINS same as script.js@6c0320d" and a port-5500 guard. Not related to this change (PSAT pack constants compared to an old script.js; the run needs BASE_URL/ALLOW_5500). Not investigated further.

## Notes
- Saved progress: item IDs unchanged, no effect on mistake bank or history.
- Out of scope, still present: "अधिकृत उत्तर" in content/msse-mr (pup-pyq-2024/25/26) and content/msse-math (pss-pyq-2024/2026). Those say "official answer" in Marathi rather than "official key"; say if they should change too.
- Tester focus: past-paper explanations where the key is disputed (pss 2022/2024, pup 2023) read sensibly with "MSCE's key".
