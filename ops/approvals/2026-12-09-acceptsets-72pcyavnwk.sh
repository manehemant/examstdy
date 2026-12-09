#!/usr/bin/env bash
# SUPERSEDED, NOT RUN: on 2026-12-10 examstdy-operator ran these steps under the owner's standing approval of 2026-12-09 (commit on msse-acceptsets-content). Do not run.
#
# Kept only as a record of the steps; it stops at the next line, before anything else runs.
echo "SUPERSEDED, NOT RUN: on 2026-12-10 examstdy-operator ran these steps under the owner's standing approval of 2026-12-09 (commit on msse-acceptsets-content). Do not run." >&2
exit 1

# Original header (draft, never run by the owner):
# Owner approval: msse-intel:72pcyavnwk (2022 PSS Paper 2 Q50, acceptSets for MSCE's final
# key 1&3|1&4|3&4; key_disputed kept, so it stays out of practice), and flag the two live
# items that need the same fix. One command, run by the owner:
#
#   cd ~/Projects/SATPrep && git fetch origin msse-acceptsets-content && git show origin/msse-acceptsets-content:ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh | bash
#
#   add "-s -- --dry-run" after "bash" to rehearse (nothing is committed, pushed or kept).
#
# What it does: fetches msse-acceptsets-content, adds its own worktree
# .claude/worktrees/owner-approve-acceptsets-<stamp> (refuses if that exists), checks that
# 72pcyavnwk is still draft at rev 3, then
#   node tools/review.js promote msse-intel:72pcyavnwk --to reviewed --by owner --note <reports>
#     (review.js appends draft -> auto-checked -> solved-agree -> reviewed itself)
#   node tools/review.js approve msse-intel:72pcyavnwk --by owner --note ... --spotcheck <reviewer 2% sample>
#   node tools/review.js flag msse-intel:sgt2yjdm38 msse-en:k7wqddgubq --by owner --note ...
# runs validate-content --strict on msse-intel and msse-en, commits, pushes
# HEAD:msse-acceptsets-content (never forced), removes the worktree and prunes.
# The main checkout (any branch, dirty or not) is only fetched into, never changed.
#
# Why the flag: both are approved and live in content-dist, and MSCE's final key accepts
# several pairs for each, but they carry no acceptSets yet (review report section 6 and
# its coordinator note). Flagging is the only allowed way to edit an approved item;
# running this script is the owner's go-ahead for it.
#
# Options: --dry-run   pass --dry-run to review.js; no commit, no push, worktree removed
#
# No "set -e": review.js exits 1 when it refuses an item (and in a dry run approve is
# expected to refuse, because the promote before it wrote nothing), so every exit code is
# checked by hand below.

main() {
  local BRANCH=msse-acceptsets-content
  local ITEM=msse-intel:72pcyavnwk
  local FLAG_IDS="msse-intel:sgt2yjdm38 msse-en:k7wqddgubq"
  local REPORTS="reports/content/2026-12-09-msse-acceptsets-{author,solve,facts,review}.md"
  local DRY=0 a
  for a in "$@"; do
    case "$a" in
      --dry-run) DRY=1 ;;
      -h|--help) echo "options: --dry-run"; return 0 ;;
      *) echo "unknown option: $a (use --dry-run)"; return 2 ;;
    esac
  done

  local NOTE="acceptSets for 2022 PSS Paper 2 Q50 (MSCE final key 1&3|1&4|3&4; key_disputed kept, out of practice): author reports/content/2026-12-09-msse-acceptsets-author.md, solver reports/content/2026-12-09-msse-acceptsets-solve.md, fact-check reports/content/2026-12-09-msse-acceptsets-facts.md, review reports/content/2026-12-09-msse-acceptsets-review.md (PASS, rev 3)"
  local SPOT="xp-quality-reviewer 2% spot sample, seed 20261209 (msse-intel:72pcyavnwk), reports/content/2026-12-09-msse-acceptsets-review.md section 8"
  local FLAG_NOTE="MSCE's final key accepts several pairs for this question; acceptSets are to be added (reports/content/2026-12-09-msse-acceptsets-review.md, point 6 and the coordinator note). The item stays in full papers until it is rebuilt, and nobody rebuilds content-dist until the fixed items are re-approved."

  # --- find the main checkout: from the script's own path, else the current directory ---
  local start="" common REPO
  if [ -n "${BASH_SOURCE[0]:-}" ] && [ -f "${BASH_SOURCE[0]}" ]; then start=$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd); fi
  # --git-common-dir may print a relative path; resolve it from the directory it was asked in.
  common_dir() { local d; d=$(git rev-parse --git-common-dir 2>/dev/null </dev/null) && [ -n "$d" ] && cd "$d" && pwd; }
  common=""
  [ -n "$start" ] && common=$(cd "$start" && common_dir)
  [ -z "$common" ] && common=$(common_dir)
  if [ -z "$common" ]; then echo "ERROR: run this from inside the SATPrep repository (cd ~/Projects/SATPrep)"; return 1; fi
  REPO=$(cd "$common/.." && pwd)   # common dir is <repo>/.git, also from inside a worktree
  if [ ! -d "$REPO/.git" ]; then echo "ERROR: $REPO does not look like the SATPrep checkout"; return 1; fi
  command -v node >/dev/null 2>&1 || { echo "ERROR: node is not on PATH"; return 1; }

  local STAMP NAME WT
  STAMP=$(date +%Y%m%d-%H%M%S)
  NAME="owner-approve-acceptsets-$([ $DRY = 1 ] && echo dryrun-)$STAMP"
  WT="$REPO/.claude/worktrees/$NAME"
  echo "== Owner approval, $ITEM acceptSets; flag $FLAG_IDS$([ $DRY = 1 ] && echo ' (DRY RUN)')"
  echo "   repo:     $REPO"
  echo "   worktree: $WT (branch $NAME, tracking origin/$BRANCH)"

  if [ -e "$WT" ]; then echo "ERROR: $WT already exists; not touching it"; return 1; fi
  cd "$REPO" || return 1
  if git show-ref --verify --quiet "refs/heads/$NAME" </dev/null; then echo "ERROR: branch $NAME already exists"; return 1; fi
  # Explicit refspec, so origin/<branch> is current even with a narrowed remote fetch config.
  git fetch origin "refs/heads/$BRANCH:refs/remotes/origin/$BRANCH" </dev/null || { echo "ERROR: git fetch origin $BRANCH failed"; return 1; }
  mkdir -p "$REPO/.claude/worktrees"
  git worktree add -q --track -b "$NAME" "$WT" "origin/$BRANCH" </dev/null || { echo "ERROR: git worktree add failed"; return 1; }
  echo "   base:     $(git -C "$WT" log -1 --format='%h %s' </dev/null)"

  # Removes the worktree and its local branch (never anything pushed).
  cleanup() {
    cd "$REPO" || return
    git worktree remove --force "$WT" </dev/null && echo "   removed worktree $WT"
    git worktree prune </dev/null
    git branch -D "$NAME" </dev/null >/dev/null 2>&1
  }
  trap 'echo; echo "interrupted"; cleanup; exit 130' INT TERM

  cd "$WT" || { cleanup; return 1; }

  # --- before anything changes: 72pcyavnwk is draft at rev 3, the flag targets are approved ---
  if ! node -e "$CHECK_JS" </dev/null; then
    echo "ERROR: the content on origin/$BRANCH is not what this script was written for (already approved, edited again, or moved). Nothing changed."
    cleanup; return 1
  fi

  local DRYARG=""; [ $DRY = 1 ] && DRYARG="--dry-run"
  local out rc

  echo
  echo "-- promote $ITEM --to reviewed"
  out=$(node tools/review.js promote "$ITEM" --to reviewed --by owner --note "$NOTE" $DRYARG </dev/null 2>&1); rc=$?
  printf '%s\n' "$out"
  if [ $rc != 0 ]; then
    echo "ERROR: promote exited $rc (refused or usage error, see above). Nothing committed."
    cleanup; return 1
  fi

  echo
  echo "-- approve $ITEM"
  out=$(node tools/review.js approve "$ITEM" --by owner --note "Release: $NOTE" --spotcheck "$SPOT" $DRYARG </dev/null 2>&1); rc=$?
  printf '%s\n' "$out"
  if [ $rc != 0 ]; then
    # A dry run wrote nothing, so approve still sees draft; that one refusal is expected.
    if [ $DRY = 1 ] && [ $rc = 1 ] && printf '%s\n' "$out" | grep -qxF "REFUSED $ITEM: draft -> approved is not allowed: promote it to reviewed first"; then
      echo "   (expected in a dry run: the promote above wrote nothing, so approve still sees draft)"
    else
      echo "ERROR: approve exited $rc (see above). Nothing committed."
      cleanup; return 1
    fi
  fi

  echo
  echo "-- flag $FLAG_IDS"
  echo "   Both are live and approved; flagging is the only allowed way to edit an approved item."
  # shellcheck disable=SC2086  # FLAG_IDS is two IDs on purpose
  out=$(node tools/review.js flag $FLAG_IDS --by owner --note "$FLAG_NOTE" $DRYARG </dev/null 2>&1); rc=$?
  printf '%s\n' "$out"
  if [ $rc != 0 ]; then
    echo "ERROR: flag exited $rc (see above). Nothing committed."
    cleanup; return 1
  fi

  echo
  local b vrc=0
  for b in msse-intel msse-en; do
    echo "== validate-content $b --strict"
    node tools/validate-content.js "$b" --strict --quiet </dev/null || vrc=1
  done
  if [ $vrc != 0 ]; then
    echo "ERROR: validation failed; nothing committed or pushed."
    cleanup; return 1
  fi

  if [ $DRY = 1 ]; then
    echo
    echo "== Dry run: nothing written, no commit, no push."
    cleanup
    return 0
  fi

  # --- commit only the three files these steps touch ---
  git add -u content/msse-intel content/msse-en </dev/null
  local stray
  stray=$(git status --porcelain </dev/null | grep -vxE 'M  content/msse-intel/pss-pyq-202[23]\.jsonl|M  content/msse-en/pss-pyq-2023\.jsonl')
  if [ -n "$stray" ]; then
    echo "ERROR: unexpected changes, not committing:"; echo "$stray"
    cleanup; return 1
  fi
  if git diff --cached --quiet </dev/null; then
    echo "Nothing to commit (already done?)."; cleanup; return 0
  fi
  local msg="Owner approval: msse-intel:72pcyavnwk (acceptSets); flag sgt2yjdm38, k7wqddgubq for acceptSets

ops/approvals/2026-12-09-acceptsets-72pcyavnwk.sh run by the owner: msse-intel:72pcyavnwk
promoted to reviewed and approved --by owner (spot check: the reviewer's 2% sample, seed
20261209, that item); key_disputed kept. Reports: $REPORTS.
msse-intel:sgt2yjdm38 and msse-en:k7wqddgubq flagged (approved -> flagged): MSCE's final key
accepts several pairs; acceptSets to be added and re-reviewed before content-dist is rebuilt.

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>"
  git commit -q -m "$msg" </dev/null || { echo "ERROR: git commit failed; worktree kept at $WT"; return 1; }
  echo "   committed $(git log -1 --format='%h %s' </dev/null)"
  if ! git push origin "HEAD:$BRANCH" </dev/null; then
    echo "ERROR: push failed (never forced). The commit is kept in $WT (branch $NAME)."
    echo "  Retry:    cd \"$WT\" && git pull --rebase origin $BRANCH && git push origin HEAD:$BRANCH"
    echo "  Then:     cd \"$REPO\" && git worktree remove \"$WT\" && git worktree prune && git branch -D $NAME"
    return 1
  fi
  echo "   pushed to origin/$BRANCH"
  cleanup
  return 0
}

# 72pcyavnwk must be draft at rev 3 (the reviewed revision); the two flag targets must
# exist and be approved (or already flagged, which review.js skips).
CHECK_JS='
const fs = require("fs"), path = require("path");
const want = { "msse-intel:72pcyavnwk": null, "msse-intel:sgt2yjdm38": null, "msse-en:k7wqddgubq": null };
for (const b of ["msse-intel", "msse-en"]) for (const f of fs.readdirSync(path.join("content", b))) {
  if (!f.endsWith(".jsonl")) continue;
  for (const l of fs.readFileSync(path.join("content", b, f), "utf8").split("\n")) {
    if (!l.trim()) continue;
    const it = JSON.parse(l);
    if (it.id in want) want[it.id] = it;
  }
}
let ok = true;
const it = want["msse-intel:72pcyavnwk"];
const st = (x) => x.retired ? "retired" : (x.review && x.review.status);
if (!it) { console.log("msse-intel:72pcyavnwk not found"); ok = false; }
else if (st(it) !== "draft" || it.rev !== 3) { console.log("msse-intel:72pcyavnwk is " + st(it) + " at rev " + it.rev + "; this script approves it only at draft, rev 3"); ok = false; }
else console.log("   msse-intel:72pcyavnwk: draft, rev 3: OK");
for (const id of ["msse-intel:sgt2yjdm38", "msse-en:k7wqddgubq"]) {
  const x = want[id];
  if (!x) { console.log(id + " not found"); ok = false; }
  else if (st(x) !== "approved" && st(x) !== "flagged") { console.log(id + " is " + st(x) + "; expected approved"); ok = false; }
  else console.log("   " + id + ": " + st(x) + ": OK");
}
process.exit(ok ? 0 : 1);
'

main "$@"
