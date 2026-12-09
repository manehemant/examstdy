# Scholarship lows 4 (backlog 0e): developer handover

**Date:** 2026-12-09
**Branch / worktree:** `scholar-lows-4`, `.claude/worktrees/lows4`, base `origin/deploy-scholar-fixes-3` a2b5988a (production 77854823 plus a deploy report).
**Not committed.** As briefed. This agent's `cd` does not persist between Bash calls, so git commands reach the main checkout, not this worktree. The file list is at the end.
**Static only.** No content, pack, registry, `bank.js` or `questions.js` change. No question IDs move, and saved progress, plans and mistakes need no migration.

## What changed

### 1. L1: Report a problem at 360x640, Large text: the title and its X were cut off after Send
File: `core/report.js`
- Once a report is sent (or rate-limited), the reasons not picked are folded away as well, next to the comment box, privacy line and Send that 0d already hid. What's left is the title and X, the legend with the one picked reason (disabled), the thanks line and Close.
- Now the whole sent state fits at Large text without scrolling, so the title stays in view. The `scrollIntoView({ block: "nearest" })` is kept only as a last resort for a very long message.
- `open()` unhides every reason, so the next report gets the full form.
- Measured at 360x640, Large text, with the dialog not scrolled (scrollTop 0):
  - Marathi: dialog 117 to 523, title 147 to 184, X 141 to 190, Close 432 to 493.
  - English: dialog 81 to 559, title 105 to 184, X 122 to 166, Close 470 to 529.
  - Before: English scrolled by 79px, and the title and X sat half above the dialog's top.

### 2. L2: stacked tables said "Questions: " in Marathi
File: `styles.css`
- At 600px and below, `.eh-table td:nth-of-type(1)::before` now uses `content: var(--eh-q-label)`. `:root` sets the variable to "Questions: ", and `:root[lang="mr"]` sets it to "प्रश्न: ". `core/i18n.js` already sets `<html lang>` whenever the language changes, so the label follows a live switch too. No JS change was needed.
- I used a variable rather than a `[lang]` selector on the rule itself. A `[lang]` selector would be more specific than `.mk-table` / `.pl-table` `content: none` and would override them; the variable leaves those overrides winning as before.
- The Marathi is written as CSS escapes (`\092A\094D\0930\0936\094D\0928`) with the plain text in a comment, so the stylesheet's encoding can't garble it.
- I used CSS rather than a `data-label` filled from strings.js. One rule then covers every `.eh-table` writer (workspace pattern, runner results, pyq, parent, admin) without touching five renderers.

### 3. L3: the update banner had no Marathi
File: `core/strings.js`
- New entries:
  - `update.ready`: "A new version of {brand} is ready." / "{brand} ची नवी आवृत्ती तयार आहे."
  - `update.reload`: "Reload" / "पुन्हा उघडा"
  - `update.dismiss`: "Dismiss" / "बंद करा" (the aria-label)
- index.html's banner markup is unchanged. The page's translator matches its text with the existing `{brand}` run handling, the same way as "Why {brand}".

### 4. Nav tap target
File: `styles.css`
- `.home-nav-link` now has `min-width: 44px`, plus `justify-content: center` so a short label sits in the middle of its target. "Exams" / "परीक्षा" now measure 44x44 at 360 and 390.
- These links only show on the visitor home when exams outside the scholarship catalogue are on offer (onboarding-test runs with `paused: false`). Production's scholarship-only home hides them (`body[data-home="scholarship"] .home-nav`).

### 5. Marathi plan reason
File: `core/strings.js`
- `plan.new` and `plan.newN` now read "अजून फारसा सराव न झालेला घटक: {name}." (plus " ({n} सोडवले)"). The chapter name comes after a colon, so it needs no postposition. Before, it read "आकृतीचे पृथक्करण चा सराव…".
- `plan.weak` and `plan.sharp` had the same detached "{name} चे". They now read:
  - "अलीकडचा सर्वात कच्चा भाग: {name}. शेवटच्या {n} प्रश्नांपैकी {pct} बरोबर."
  - "तयारी टिकवा: {name}. शेवटच्या {n} प्रश्नांपैकी {pct} बरोबर."
- The English (coach.js) is unchanged, so the translator's patterns still match.

### Versions (over production: runner v33, strings v11, workspace v40, report v7, SHELL 132)
- `index.html`: `core/strings.js` v11 → v12, `core/report.js` v7 → v8, `styles.css` v76 → v77.
- `admin.html`: `core/report.js` v7 → v8, `styles.css` v76 → v77. These are the two pages on v76; the others stay on their own v60.
- `sw.js` `SHELL_VERSION` 132 → 133.
- runner.js (v33) and workspace.js (v40) are untouched.

## Tests

### Added
`tests/scholar-lows4-test.js`: **40 checks**, 11 of them in Node (`node tests/scholar-lows4-test.js node`). The browser part runs on the route-server build at `SCHOLAR_LOWS4_PORT`, default 5911. Everything is at 360 wide, in mr and en:
- **L1:** msse-7 at Large text (`data-font-size="l"`). After Send:
  - scrollTop is 0;
  - the title, X, Close and thanks line are all fully inside the dialog and the screen;
  - only the picked reason is left.
  - Reopening shows every reason, the comment box and Send.
- **L2:** msse-7's full pattern table shows `"प्रश्न: "` / `"Questions: "` before its count. Checked through computed `::before` content.
- **L3:** the banner reads "ExamStdy ची नवी आवृत्ती तयार आहे." with "पुन्हा उघडा" and the aria-label "बंद करा", and the English in en.
- **Nav:** on the visitor home at 360 and 390, every top-bar link is at least 44x44, and there is no sideways scroll.
- **Plan reason:**
  - Node: all four Marathi patterns produce the new wording, and none has a detached postposition after {name}.
  - Browser: a msse-4 task's reason reads "अजून फारसा सराव न झालेला घटक: आकलन." in mr, and the English sentence is unchanged in en.

### Results (worktree files; each suite on its own default port; every suite closed its own server)
| Suite | Result |
|---|---|
| scholar-lows4 (new) | **40 / 0** |
| scholar-fixes3 | 102 / 0 |
| scholarship-only | 523 / 0 |
| msse-polish2 | 57 / 0 |
| msse-polish | 33 / 0 |
| phase4c-unit | 276 / 0 |
| practice-marathi | 151 / 0 |
| i18n | 63 / 0 |
| pwa | 38 / 0 |
| onboarding | 198 / 2. **Not a valid run of this tree; see below.** |
| `node tools/validate-content.js --all` | 14 banks, each 0 errors and 0 warnings |

**Onboarding didn't test this tree.** This shell's profile sets `BASE_URL=http://127.0.0.1:5500/`. onboarding-test is the only suite in this list that honours that variable: it skips its own build on 5641 and uses BASE_URL instead. Port 5500 is the stale server: it serves `styles.css?v=71` and `core/strings.js?v=4`, an old tree. As a result:
- both failures ("search page tap targets", `a.home-nav-link 43x44 'Exams'` at 360 and 390) come from that old CSS;
- the "identical on production" 198/2 in the 0d reports probably had the same cause;
- the allow-list refuses inline env overrides, so I couldn't unset BASE_URL for a clean run.

What I checked instead:
- A probe that copies onboarding's layout scenario exactly (same hook, viewport, `guestOpen` wait and `L.overflowReport`) on a compat build of this tree reported `smallTargets: []`. "Exams" measured 44x44 against `styles.css?v=77`.
- The new suite checks the same links at 360 and 390 in both languages.

**The tester should re-run onboarding-test with BASE_URL unset**, and expect 200/0.

`node --check` passes on core/report.js, core/strings.js, sw.js and tests/scholar-lows4-test.js.

## Dropped
Nothing.

## Notes for the tester
- On msse-7's page, the "Take timed paper" table (the pyq year table) also stacks at 360, and its first cell gets the same "Questions: " / "प्रश्न: " label, before a "Take timed paper: …" link. That's pre-existing (the rule covers every `.eh-table` that doesn't opt out), and this change only translates it. It may be worth a follow-up to opt that table out, like `.mk-table` and `.pl-table`.
- In the runner results tables, the first cell is the "Right" column ("5 / 10"), so the label reads "प्रश्न: ५ / १०". That's the same meaning as before, now in Marathi.
- Focus areas:
  - Report a problem at 360x640 at Medium and Large text, in both languages: send, then reopen;
  - the results and pattern tables at 360 in mr;
  - the SHELL 132 → 133 upgrade banner in mr;
  - the Marathi plan reasons on msse-4 and msse-7.

## Uncommitted files (for the operator to commit on `scholar-lows-4`)
- `core/report.js`
- `core/strings.js`
- `styles.css`
- `index.html`
- `admin.html`
- `sw.js`
- `tests/scholar-lows4-test.js` (new)
- `reports/dev/2026-12-09-scholar-lows-4.md` (this file, new)

Two one-off probes (`probe.js`, `probe2.js`) are in `%TEMP%\lw4-probe\`, not in the repo. I started no server by hand. Every test server was closed by its own script.
