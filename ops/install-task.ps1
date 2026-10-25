# Registers (or refreshes) the "SATPrep Operator Cycle" scheduled task on
# Dhruv's PC: ops\run-cycle.ps1 every 4 hours, first run in 10 minutes.
# Prefers S4U (runs whether or not anyone is signed in, no stored password),
# which needs an elevated shell; otherwise falls back to "only while signed in".
param([int]$EveryHours = 4)

$Name   = "SATPrep Operator Cycle"
$Script = Join-Path $env:USERPROFILE "Projects\SATPrep\ops\run-cycle.ps1"

# The script's raw output (including errors before it opens its own log) goes
# to logs\task-output.log.
$Out = Join-Path $env:USERPROFILE "satprep-ops\logs\task-output.log"
New-Item -ItemType Directory -Force -Path (Split-Path $Out) | Out-Null
$action  = New-ScheduledTaskAction -Execute "powershell.exe" `
  -Argument "-NoProfile -ExecutionPolicy Bypass -Command `"& '$Script' *>> '$Out'; exit `$LASTEXITCODE`""
$trigger = New-ScheduledTaskTrigger -Once -At (Get-Date).AddMinutes(10) `
  -RepetitionInterval (New-TimeSpan -Hours $EveryHours) -RepetitionDuration (New-TimeSpan -Days 3650)
$settings = New-ScheduledTaskSettingsSet -StartWhenAvailable -AllowStartIfOnBatteries `
  -DontStopIfGoingOnBatteries -WakeToRun -MultipleInstances IgnoreNew `
  -ExecutionTimeLimit (New-TimeSpan -Hours 4)

$mode = "S4U"
try {
  $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType S4U -RunLevel Limited
  Register-ScheduledTask -TaskName $Name -Action $action -Trigger $trigger -Settings $settings `
    -Principal $principal -Force -ErrorAction Stop | Out-Null
} catch {
  $mode = "Interactive"
  $principal = New-ScheduledTaskPrincipal -UserId $env:USERNAME -LogonType Interactive -RunLevel Limited
  Register-ScheduledTask -TaskName $Name -Action $action -Trigger $trigger -Settings $settings `
    -Principal $principal -Force | Out-Null
}
$t = Get-ScheduledTask -TaskName $Name
"Registered '$Name' ($mode logon), state $($t.State), next run $((Get-ScheduledTaskInfo -TaskName $Name).NextRunTime)"
