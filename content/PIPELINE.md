# Question pipeline (multi-exam platform)

Four roles write and check every question, plus a fact-checker for factual banks. Each reviewer sends its findings back to the role that must fix them, through one feedback file per batch.

| Step | Agent | Does | Hands to |
|---|---|---|---|
| 1 | `xp-content-author` | Writes the batch (or rewrites items from feedback) in `content/<bank>/` | solver |
| 2 | `xp-item-solver` | Solves every item blind, compares with the key | quality reviewer (and author for disagreements) |
| 2b | `xp-fact-checker` | Factual banks (bio, chem facts, gs, current affairs): every claim against NCERT or official sources | quality reviewer |
| 3 | `xp-quality-reviewer` | Keys, levels, explanations, hints, no-solve answer cues, generator sweeps | copyright reviewer |
| 4 | `xp-copyright-reviewer` | Exact-phrase web searches against past papers, coaching, textbooks and test makers; directions wording; trademarks; quotes | coordinator |
| 5 | coordinator | Promotes items that passed 2-4 to `reviewed` (`tools/review.js promote`) | owner |
| 6 | **owner** | Human spot check of a 2% sample; approves (`tools/review.js approve`). Only approved items ship. | build |

Changing an item that is already approved first moves it back with `tools/review.js flag`. That step needs the owner's go-ahead.

## The feedback loop

Every reviewer appends findings to `reports/content/feedback/<bank>-<batch>.jsonl`, one JSON object per line:

```json
{"id": "chem:x3qf9htw04", "from": "xp-quality-reviewer", "to": "generator", "severity": "major", "rule": "cue-precision", "issue": "the key is always the largest round option (88%)", "fix": "use three-significant-figure keys or round distractors on both sides", "report": "reports/content/2026-11-15-chem-fix7-change-audit.md", "status": "open"}
```

- `to` is the role that must act:
  - `author`: item text, levels, hints, distractors or rewrites;
  - `generator`: template code;
  - `solver`: its checklist missed something;
  - `fact-checker`: a source needs checking.
- `severity` is `critical` (wrong key, no single answer, copied item), `major` (answer cue, hint giveaway, near copy) or `minor`.
- The fixing role sets `"status": "fixed"` and adds `"fixedIn": "<rev or commit>"` and a note. It never deletes lines.
- A round is done when no `critical` or `major` line is `open`. Changed items go through steps 2-4 again (a change audit is enough for hint-only edits).

## Rules every role follows

- **Originality:** never reuse past-paper, coaching, textbook-exercise or test-maker items or directions. The author searches before handing over; the copyright reviewer searches again independently.
- **Blind solving:** strip key, explanation, why, hint, answer, correct, solution, notes **and** `note` (review and revision notes can state the key) at every level, including `content.en`.
- **Hints** point to a source or method and must pass the hint-plus-options test.
- **Generated items:** every template is swept over 500+ seeds, plus an out-of-sample range, for the cue rules in `xp-quality-reviewer`.
- **IDs stay stable** (`ids.lock`). An option or key change bumps `rev` with `resetProgress: true`.
- **Counting:** report counts from the files (`review.status`), never from memory.

## Report loop (student "Report a problem")

| Step | Agent | Does |
|---|---|---|
| R1 | `xp-report-reviewer` | Reads new reports (the admin queue export or JSON), reproduces each against the shipped item, classifies it (valid critical/major/minor, duplicate, not a problem, app bug) and writes feedback to the author (or generator or developer). Recommends an immediate pull for a wrong key. |
| R2 | `xp-content-author` (question builder) | Fixes the item from the feedback; sets the lines to `fixed`. Approved items are first flagged by the coordinator with the owner's go-ahead. |
| R3 | `xp-item-solver`, then `xp-quality-reviewer` (answer review); plus `xp-copyright-reviewer` if text changed | Blind solve, quality and cue checks, originality |
| R4 | `xp-publisher` | Promotes passed items to reviewed and writes the owner's approval request. After the **owner approves**, it rebuilds, tests, merges, deploys, verifies live and closes the reports. |

A wrong-key report (`valid-critical`) pulls the item from the live build straight away, with the owner's go-ahead, while R2-R4 run.

**Report data.** Report comments may contain personal information despite the warning. Never copy a comment's text into any file in the repository, a commit, a feedback line or an approval request: describe the issue in your own words and cite the item ID, rev, reason and report date. Never put comment text into a web search, a URL or any outside service; search only the question's own text and the facts it tests. If a comment contains personal information (a name, contact, school or city), don't repeat it anywhere, and tell the coordinator so the owner can delete that report. Keep the report export the owner gives you outside the repository (the session scratchpad) and delete it at the end of the round.
