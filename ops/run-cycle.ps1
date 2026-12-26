# One unattended SATPrep work cycle on Dhruv's PC. Started every 4 hours by the
# "SATPrep Operator Cycle" scheduled task (see ops/install-task.ps1 and
# ops/README.md). Pulls the work branch, runs the satprep-operator agent with
# the unattended permission settings, then pushes the work branch. Never
# touches master.
# Native git/pm2 calls are checked through $LASTEXITCODE; "Stop" would turn
# their stderr into terminating errors on Windows PowerShell 5.1.
$ErrorActionPreference = "Continue"

$WorkBranch = "phase-4c"
$Repo    = Join-Path $env:USERPROFILE "Projects\SATPrep"
$OpsHome = Join-Path $env:USERPROFILE "satprep-ops"
$Tools   = Join-Path $OpsHome "tools"
$Logs    = Join-Path $OpsHome "logs"
$Lock    = Join-Path $OpsHome "cycle.lock"
$Claude  = Join-Path $env:USERPROFILE ".local\bin\claude.exe"
$MaxHours = 3.5

New-Item -ItemType Directory -Force -Path $Logs | Out-Null
$Stamp = Get-Date -Format "yyyy-MM-dd-HHmm"
$Log = Join-Path $Logs "$Stamp.log"
function Log($msg) { "$(Get-Date -Format s)  $msg" | Tee-Object -FilePath $Log -Append }

# Owner alert without Claude (used when the cycle can't even start).
function Alert($what) {
  $f = Join-Path $Repo "reports\ops\needs-owner.md"
  New-Item -ItemType Directory -Force -Path (Split-Path $f) | Out-Null
  Add-Content -Path $f -Value "`n## $(Get-Date -Format 'yyyy-MM-dd HH:mm') (run-cycle.ps1)`n$what`n"
  Log "ALERT: $what"
}

# One cycle at a time; a lock older than the cycle limit is stale.
if (Test-Path $Lock) {
  $age = (Get-Date) - (Get-Item $Lock).LastWriteTime
  if ($age.TotalHours -lt ($MaxHours + 0.5)) { Log "Previous cycle still running; skipping."; exit 0 }
  Log "Removing stale lock ($([int]$age.TotalMinutes) min old)."
}
Set-Content -Path $Lock -Value $PID

try {
  # Claude Code login: a long-lived token from `claude setup-token`.
  $TokenFile = Join-Path $OpsHome "secrets\claude-token.txt"
  if (-not (Test-Path $TokenFile)) { Alert "Claude token missing at $TokenFile. Run ``claude setup-token`` and save the token there."; exit 1 }
  $env:CLAUDE_CODE_OAUTH_TOKEN = (Get-Content $TokenFile -Raw).Trim()

  # Test tooling (see ops/README.md).
  $env:CHROME_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
  $env:NODE_PATH   = Join-Path $Tools "node_modules"
  $env:PLAYWRIGHT  = Join-Path $Tools "node_modules\playwright"
  $env:PLAYWRIGHT_BROWSERS_PATH = Join-Path $Tools "pw-browsers"
  $env:BASE_URL    = "http://127.0.0.1:5500/"
  # In -p mode Claude stops background subagents 10 minutes after its last
  # turn unless told to wait; the operator delegates everything to them. The
  # $MaxHours job timeout below is the backstop.
  $env:CLAUDE_CODE_PRINT_BG_WAIT_CEILING_MS = "0"

  # Static server for the browser tests.
  $pm2 = Join-Path $env:APPDATA "npm\pm2.cmd"
  $up = $false
  try { $up = (Invoke-WebRequest -UseBasicParsing -TimeoutSec 5 "http://127.0.0.1:5500/index.html").StatusCode -eq 200 } catch {}
  if (-not $up) {
    Log "Starting the 5500 server."
    & $pm2 delete satprep-5500 2>$null | Out-Null
    & $pm2 start python --name satprep-5500 --cwd $Repo -- -m http.server 5500 --bind 127.0.0.1 | Out-Null
    Start-Sleep -Seconds 3
  }

  Set-Location $Repo
  $branch = (git branch --show-current).Trim()
  if ($branch -ne $WorkBranch) { Alert "PC clone is on branch '$branch', expected '$WorkBranch'. Nothing was run."; exit 1 }

  # Save anything a crashed cycle left behind, then catch up with the remote.
  if (git status --porcelain) {
    git add -A
    git commit -q -m "WIP left by an interrupted cycle`n`nCo-Authored-By: Claude <noreply@anthropic.com>"
    Log "Committed leftover changes."
  }
  git fetch -q origin
  git pull -q --rebase origin $WorkBranch
  if ($LASTEXITCODE -ne 0) {
    git rebase --abort 2>$null
    Alert "Couldn't rebase the PC's '$WorkBranch' onto origin (conflict). Resolve it on the PC or pull and merge by hand. No cycle was run."
    exit 1
  }
  Log "At $(git rev-parse --short HEAD) on $WorkBranch."

  $Prompt = "Run one SATPrep work cycle now, following your instructions in .claude/agents/satprep-operator.md and ops/README.md. The time is $(Get-Date -Format 'yyyy-MM-dd HH:mm') on Dhruv's PC. Finish within about $($MaxHours - 0.5) hours."
  $cliArgs = @(
    "-p", $Prompt,
    "--agent", "satprep-operator",
    "--settings", (Join-Path $Repo "ops\ops-settings.json"),
    "--permission-mode", "dontAsk",
    "--permission-prompts", "none",
    "--output-format", "text"
  )
  Log "Starting the operator."
  $job = Start-Job -ScriptBlock { param($exe, $a, $dir, $out) Set-Location $dir; & $exe @a *>> $out; $LASTEXITCODE } -ArgumentList $Claude, $cliArgs, $Repo, $Log
  if (-not (Wait-Job $job -Timeout ([int]($MaxHours * 3600)))) {
    Stop-Job $job
    Log "Operator hit the $MaxHours-hour limit and was stopped."
  } else {
    Log "Operator exited with $(Receive-Job $job)."
  }
  Remove-Job $job -Force

  # Commit whatever the operator didn't, then push the work branch only.
  if (git status --porcelain) {
    git add -A
    git commit -q -m "Cycle ${Stamp}: uncommitted work at cycle end`n`nCo-Authored-By: Claude <noreply@anthropic.com>"
  }
  # Someone may have pushed while the cycle ran (for example a backlog edit).
  git pull -q --rebase origin $WorkBranch
  if ($LASTEXITCODE -ne 0) { git rebase --abort 2>$null }
  git push -q origin "HEAD:refs/heads/$WorkBranch"
  if ($LASTEXITCODE -ne 0) { Alert "Push of '$WorkBranch' failed; work is committed on the PC only. Check the deploy key." }
  else { Log "Pushed $(git rev-parse --short HEAD) to origin/$WorkBranch." }
}
finally {
  Remove-Item $Lock -Force -ErrorAction SilentlyContinue
}
