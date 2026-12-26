# Approval script dry run: msse-intel:72pcyavnwk acceptSets, flag sgt2yjdm38 and k7wqddgubq

- Date: 2026-12-09. Worktree `.claude/worktrees/accept-content`, branch `msse-acceptsets-content` @ 30c5aae6.
- Script: `ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh` (uncommitted; the operator commits it and runs the full dry run).

## Owner command

```
cd ~/Projects/SATPrep && git fetch origin msse-acceptsets-content && git show origin/msse-acceptsets-content:ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh | bash
```

To rehearse, add `-s -- --dry-run` after `bash`.

## What the script does

1. Fetches `msse-acceptsets-content` into its own worktree, `.claude/worktrees/owner-approve-acceptsets-[dryrun-]<stamp>`. It refuses if that path or branch already exists. The main checkout is only fetched into.
2. Pre-check (embedded `CHECK_JS`): it continues only if `msse-intel:72pcyavnwk` is `draft` at rev 3 and `msse-intel:sgt2yjdm38` and `msse-en:k7wqddgubq` are `approved` (or already `flagged`). Otherwise it prints why, removes the worktree and stops before anything changes.
3. `review.js promote msse-intel:72pcyavnwk --to reviewed --by owner --note <four reports>`. review.js appends draft -> auto-checked -> solved-agree -> reviewed itself (`promoteSteps`), so one call is enough.
4. `review.js approve ... --spotcheck "xp-quality-reviewer 2% spot sample, seed 20261209 (msse-intel:72pcyavnwk), reports/content/2026-12-09-msse-acceptsets-review.md section 8"`. This is the same ref format the 2017-2021 script used.
5. Prints "Both are live and approved; flagging is the only allowed way to edit an approved item.", then runs `review.js flag msse-intel:sgt2yjdm38 msse-en:k7wqddgubq --by owner --note <MSCE accepts several pairs; acceptSets to be added (review point 6, coordinator note); stays in full papers until rebuilt; no content-dist rebuild until re-approved>`.
6. Runs `validate-content.js msse-intel --strict --quiet` and the same for `msse-en`, which print the summaries.
7. A real run then stages `content/msse-intel` and `content/msse-en`. It refuses to commit if anything other than `msse-intel/pss-pyq-2022.jsonl`, `msse-intel/pss-pyq-2023.jsonl` or `msse-en/pss-pyq-2023.jsonl` changed. It commits "Owner approval: msse-intel:72pcyavnwk (acceptSets); flag sgt2yjdm38, k7wqddgubq for acceptSets", pushes `HEAD:msse-acceptsets-content` without force, removes the worktree and prunes. If the push fails, it keeps the worktree and prints retry steps.

The script has no `set -e`. Every review.js exit code is checked: any non-zero exit stops the run before the commit and removes the worktree. The one exception is a dry run, where approve exits 1 with exactly `REFUSED msse-intel:72pcyavnwk: draft -> approved is not allowed: promote it to reviewed first`. That is expected, because the dry promote wrote nothing. `--dry-run` passes `--dry-run` to every review.js call, and the script commits and pushes nothing.

## Dry-run results in this worktree

`bash -n ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh`: exit 0.

Pre-check (`CHECK_JS` evaluated in this worktree):
```
   msse-intel:72pcyavnwk: draft, rev 3: OK
   msse-intel:sgt2yjdm38: approved: OK
   msse-en:k7wqddgubq: approved: OK
```

**promote --dry-run: not run.** The agent's Bash allow-list denied `node tools/review.js promote ... --dry-run` twice, the second time with a note that had no `&`. The agent did not work around the denial. Expected output, from the code: `would move msse-intel:72pcyavnwk: draft -> auto-checked -> solved-agree -> reviewed`, then `1 item(s) would move, 0 unchanged, 0 refused (dry run: nothing written)`, exit 0. The item has no strict-validation errors (see below), so it shouldn't be refused.

**approve --dry-run: not run.** It was denied the same way. Expected: `REFUSED msse-intel:72pcyavnwk: draft -> approved is not allowed: promote it to reviewed first`, exit 1. The script accepts this in a dry run only.

flag --dry-run, with the script's exact note:
```
would move msse-intel:sgt2yjdm38: approved -> flagged
would move msse-en:k7wqddgubq: approved -> flagged
2 item(s) would move, 0 unchanged, 0 refused (dry run: nothing written)
exit=0
```

validate-content (current content):
```
content/msse-intel: 12 file(s), 705 item(s) (693 approved, 1 draft, 8 flagged, 3 retired)
  0 error(s), 1 warning(s)
exit=0
content/msse-en: 12 file(s), 675 item(s) (668 approved, 2 flagged, 5 retired)
  0 error(s), 1 warning(s)
exit=0
```

`git status --porcelain` afterwards: only `?? ops/approvals/` (plus this report). Nothing in `content/` changed.

## Full-script dry run (operator, 2026-12-09 18:56, against pushed origin/msse-acceptsets-content @ 66dc0bb3)

Run as `bash ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh --dry-run` from the main checkout. It is the same script the owner pipes from `git show`. Clean, and the worktree was removed:

```
-- promote msse-intel:72pcyavnwk --to reviewed
would move msse-intel:72pcyavnwk: draft -> auto-checked -> solved-agree -> reviewed
1 item(s) would move, 0 unchanged, 0 refused (dry run: nothing written)

-- approve msse-intel:72pcyavnwk
REFUSED msse-intel:72pcyavnwk: draft -> approved is not allowed: promote it to reviewed first
0 item(s) would move, 0 unchanged, 1 refused (dry run: nothing written)
   (expected in a dry run: the promote above wrote nothing, so approve still sees draft)

-- flag msse-intel:sgt2yjdm38 msse-en:k7wqddgubq
would move msse-intel:sgt2yjdm38: approved -> flagged
would move msse-en:k7wqddgubq: approved -> flagged
2 item(s) would move, 0 unchanged, 0 refused (dry run: nothing written)

content/msse-intel: 12 file(s), 705 item(s) (693 approved, 1 draft, 8 flagged, 3 retired)  0 error(s), 1 warning(s)
content/msse-en: 12 file(s), 675 item(s) (668 approved, 2 flagged, 5 retired)  0 error(s), 1 warning(s)
== Dry run: nothing written, no commit, no push.
```

Limit: approve can't be rehearsed on a reviewed item without a real promote, which agents may not run. The approve call uses the same argument shape as the 2017–2021 and 2022–2026 approvals.

## After the owner runs it

- Both banks' validator warnings stay at 1 each. The `pyq-accept` warnings on sgt2yjdm38 and k7wqddgubq remain until their acceptSets edits land (pipeline, then a second approval script).
- Don't rebuild content-dist until those two are re-approved: a rebuild while they are flagged would drop them from the full papers.
