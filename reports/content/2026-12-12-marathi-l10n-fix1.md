# Marathi l10n fix round 1 (release-marathi-l10n-fix1, from origin/release-marathi-l10n b005b9e6)

Scope: the 14 blocking items of reports/content/2026-12-12-marathi-l10n-review.md section 5 (review branch msse-marathi-l10n-review 5c36500f). Marathi text (`content.mr`) only. Keys, English, ids, rev, tr.rev, review status and content/_pyq-keys/* are untouched. Only `content.mr` was rewritten (parsed and re-serialised; the notes and English fields are byte-identical). 14 item lines changed in 8 jsonl files.

## Fixed items (msse-intel: / msse-math: prefix)

| id | change |
|---|---|
| intel:aih8fbd0se | option 1 `d-n-p-13-r.` to `d-n-p-13-r` (stray full stop); option 2 `d-h-p-12-r` to `d-n-p-12-r` (also in the Marathi explanation); now equal to the English |
| intel:qpt3c34xfh | option 4 `v-k-8-17-5` to `v-k-8-1-7-5` (also where the Marathi explanation quotes it); equal to the English |
| math:na3ps3koie | options now `₹15,000`, `₹21,000`, `₹1,500`, `₹12,000`, equal to the English (21,600 was wrong) |
| math:1sczm1tj3e | stem `वाददिवसाला` to `वाढदिवसाला`, `एक्कम` to `रक्कम`; options `Rs. 14000` etc. to `रु. 14,000`, `रु. 14,800`, `रु. 15,000`, `रु. 15,800` |
| math:fxwg004kjb | options to `रु. 9,00,000`, `रु. 10,00,000`, `रु. 8,00,000`, `रु. 12,00,000` |
| intel:c2oeuto832 | `लिहतात` to `लिहितात`, `आईल` to `जाईल` (stem and where the explanation repeats them) |
| math:qmlsgo0h6g | `लंबदूभाजक` to `लंबदुभाजक` (now matches the explanation) |
| intel:7ljbmnv8vg | `एकूण मूले` to `एकूण मुले` |
| math:zun32po8m8 | `पर्यांयापैकी` to `पर्यायांपैकी` |
| intel:uhsvgyzhhf | `उलघडल्यावर` to `उलगडल्यावर` (also in the explanation) |
| intel:6o7t09m02h | `गटातिल` to `गटातील` (also in the explanation) |
| intel:fo0pa63gtm | `प्रश्न 38 ते 41: साठी सूचना-` to `प्रश्न 38 ते 41 साठी सूचना -` |
| math:bfuzxsx1i6 | option 4 `दिपपेक्षा` to `दीपपेक्षा` (also in the explanation) |
| math:0p23mmiisc | options to `117699`, `94941`, `76923`, `76941` (English options are the same plain digits; key 76941 unchanged) |

Where the same misspelling also appeared in that item's Marathi explanation or hint, it was corrected there too (the same words).

## Review status

No status change was needed or made. All 14 items stay `approved` with `tr.status` `reviewed` at `tr.rev` = item rev; the tooling has no hash guard on Marathi text, `validate-content` and the build raise nothing, and the translation still ships (tr.rev equals rev). Nothing was demoted to draft, so no re-promotion is required. A Marathi proofreader may still want to see these 14 lines in the next pass.

## Build and checks

- `node tools/build-content.js --strict`: rebuilt. Changed: the 10 mr chunks (new hashes, old ones removed) in content-dist/msse-intel (6) and msse-math (4), 8 `content-dist/q/<id>.json` link files, packs/msse-4 and msse-7 manifest.json and pack.js, packs/registry.js. English chunks unchanged.
- `node tools/build-content.js --check`: up to date. `node tools/build-packs.js --check`: up to date.
- `validate-content --strict`: msse-math 0 errors, 0 warnings; msse-intel 0 errors, 1 warning (`pruaz9g6bl` acceptSets, predates this round).
- Tests: content-toolchain-test 268/0, msse-test 127/0, practice-marathi-test 151/0, platform-practice-test 181 passed, 1 failed (F8: privacy notice date/tagline check `phase4c-unit PRIVACY_PIN`; unrelated to content, not touched here).

## Not done (out of scope)

Section 6 (non-blocking) and section 7 (English-side content defects) of the review were left alone.
