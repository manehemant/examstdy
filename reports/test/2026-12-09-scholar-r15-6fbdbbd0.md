FAIL

# Test report: release 15 (scholar-r15) at 6fbdbbd0

> Recorded by the operator from satprep-tester's returned report (the tester's rules forbid it to write report files). Scratch probes and screenshots: `C:\Users\anoop\AppData\Local\Temp\r15t\` on the PC.
>
> **Operator ruling (2026-12-09 20:52):** bug 1's requirement ("A must not select") came from the operator's brief, not from the owner. Letter keys stay as silent alternates on numbered items, as they already were for single-answer MSCE items before r15. That requirement is withdrawn, and round 2/3 is re-tested without it. Bugs 2 and 3 go to round 3.

- **Verdict:** FAIL. One requirement from the brief isn't met: on numbered MSCE items the A key still selects choice 1 (Medium). Everything else passes, plus two Lows and some notes.
- **Tree:** `C:\Users\anoop\Projects\SATPrep\.claude\worktrees\r15-test`, branch `scholar-r15-test`. `git rev-parse scholar-r15-test scholar-r15 6fbdbbd0` gives `6fbdbbd0dfbf…` three times.
- **Base:** 14f824f4 (release 14, production c7305c81).

## Tested

### Static checks and builds
- `node --check` passes on core/qtypes.js, core/runner.js, core/i18n.js, tests/csp-server.js, tests/route-server.js, tests/scholar-r15-test.js, tests/practice-marathi-test.js and sw.js.
- `node tools/build-content.js --check`: up to date (14 banks; msse-4 has 1221 questions, msse-7 has 1223).
- `node tools/build-packs.js --check`: all 9 pack.js files and registry.js are up to date.
- **render.yaml:** compared against 14f824f4 with comment lines stripped (`%TEMP%\r15t\yamlcmp.js`): 211 vs 211 non-comment lines, **0 differences**. The diff is comments only.

### Item counts
`%TEMP%\r15t\count-multi.js` reads `content/msse-*/pss-pyq-*.jsonl`: **123** `mcq-multi` past items (msse-en 29, msse-intel 33, msse-math 29, msse-mr 30, all on msse-7). **121 are approved and 2 are `flagged`.** No shipped item has `key.acceptSets` yet.

### Regression suites
All run through `%TEMP%\f3-scratch\wrap.js <tree> <suite>`, each serving itself. Port 5500 was not used.

| Suite | Result |
|---|---|
| scholar-r15-test | 82 / 0 |
| scholar-r14-test | 117 / 0 |
| scholar-r13-test | 68 / 0 |
| csp-test | 50 / 0 |
| mock-test | 255 / 0 |
| i18n-test | 67 / 0 |
| practice-marathi-test | 151 / 0 |
| msse-practice-test | 30 / 0 |
| accept-sets-browser-test | 30 / 0 |
| phase4c-unit-test | 276 / 0 |
| pyq-test | 39 / 0 |
| adults-first-test | 150 / 0 (includes "/trademarks redirects to it") |

### Independent browser probe
`%TEMP%\r15t\probe.js`, real Chrome via `tests/lib.js`, route-server build on port 5993. msse-7 and msse-4, mr and en, 1366x900 and 390x844. 139 passed, 16 failed: 12 are the A/B key bug, 4 are a probe mistake (it read a non-existent field; the screen showed the right thing).

**1. Numbered options**
- Two-answer item in practice (`msse-mr:v1mhmazffk`): labels `१२३४` (mr) and `1234` (en); hints "१ दाबा" … / "Press 1" …; the digit 1 key selects choice 1; feedback "१ आणि २" / "1 and 2". Accepted-pairs note, with one injected pair: mr "परीक्षा परिषदेने पुढीलपैकी उत्तरांची कोणतीही जोडी मान्य केली: १ आणि २; १ आणि ३.", en "MSCE accepted any of these answers: 1 and 2; 1 and 3.". A wrong pair shows "बरोबर उत्तरे: २ आणि ४" with 0 marks. The review labels match. A double Submit records one answer.
- Single-answer MSCE item (PSS Class 8): `१२३४` on mr pages (was 1234), `1234` on en. The digit key selects; **the letter key also selects** (bug 1).
- Full timed paper, PSS Class 8 2022 Paper 2, all seven `mcq-multi` items: labels and hints as above. Exact key pair **+2**, injected accepted pair **+2**, wrong pairs 0. Results "4 of 138", 2 correct (`shots\paper-results-en-1366.png`).
- Non-MSCE items: none reachable in msse-7's pool. ABCD for our own items rests on scholar-r15-test's unit check (passed).

**2. Quiz title redraws on a language switch**
- Auto set: "पेपर १ · आपोआप" ⇄ "Paper 1 · Auto". Chapter + level: "आकलन · मिश्र" ⇄ "Comprehension · Mixed"; the selection is kept.
- Mid-question with half an answer chosen: the title redraws ("सराव संच" ⇄ "Practice set"), the selection is kept, `run.started` is unchanged, no feedback appears, and the timer keeps running.
- With feedback open: the feedback and Next stay, the answer count stays at 1, and the set stays on the same question.

**3. Test servers**
- scholar-r15-test covers one CSP line per directory URL, injected duplicate CSP → 2 lines, default 301, `slashless: LIVE_SLASHLESS_200` → 200 with one CSP, the older exam paths still 301, and csp-server's default unchanged.
- Extra (`servers.js`): an injected duplicate Cache-Control gives 2 lines; `slashless: true` gives /jee-main 200 and a missing path still 404; route-server default 301s; csp-server default sends no header twice. **One failure:** /manifest.webmanifest gets two `Content-Type` lines (bug 2).

**4. Sweep** (msse-4 and msse-7, mr and en, 390 and 1366): no banned wording; levels only Mixed/Medium/Hard; Auto-set levels medium/medium-hard/hard in all 8 runs; no sideways scroll; no console errors, page errors or failed requests.

## Bugs

### 1. Medium: the letter keys still select choices on numbered (MSCE) items
On msse-7, on an old Class 8 two-answer item or in PSS 2022 Paper 2 Q4, pressing `A` selects choice 1 (`1000`), in practice and in the timed paper, in mr and en, at 390 and 1366. On single-answer MSCE items `B` selects choice 2. Cause: core/runner.js:1457 and core/mock.js:1216 build the key map with `QTYPES.optionKeys(type.choices(q))`, which always includes letters; neither looks at `QTYPES.numbered(q)`. Note: Shift+letter crosses out a choice (runner.js:1463, mock.js:1219).
*(Operator: requirement withdrawn; see the ruling at the top.)*

### 2. Low (test tooling): route-server sends two Content-Type lines for /manifest.webmanifest
`addHeaders` appends to the `Content-Type` the server pre-fills from `TYPES[ext]`, so render.yaml's `application/manifest+json` no longer replaces it. csp-server pre-fills the same way. Render would send one line; only test fidelity is affected.

### 3. Low (older than r15): the two-answer instruction is English on Marathi pages
On msse-7 in mr, a two-answer past item shows "Select all the answers that apply." above the numbered choices. core/qtypes.js:862 (`instruction`) and :861 (`aria-label` "Answer choices: select all that apply") are hard-coded and never go through `say()`. On "choose two" items the wording is also loose. Evidence: `shots\fb-mr-390.png`.

## Not tested
- Labels inside an open question after a language switch: they don't redraw, by design.
- Owner decisions: Devanagari digits on single-answer MPSC items; a proofread of "१ दाबा".
- The accepted-pairs note on real data: no shipped item has `acceptSets` yet (waiting on the owner's approval script for 72pcyavnwk).
- Signed-out question links and landing samples (qlink.js, landing.js): ASCII 1–4 in mr, as the dev report says.
- msse-4 two-answer items in practice (same code path as msse-7).

## Notes
- The dev report's "123 approved items" should read 123 items, 121 approved and 2 flagged.
- For compliance (older copy, not r15): practice results show "Rough practice estimate: based on question settings that aren't calibrated yet. Read it as a trend, not a predicted score." Under the owner's copy rules (no precautionary lines, no self-downplaying wording), compliance may want to review it.
