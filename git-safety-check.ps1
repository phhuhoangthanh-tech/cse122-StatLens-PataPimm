# Run from the StatLens repository root. Windows PowerShell 5.1 or PowerShell 7.
# Start creates a new private local snapshot. Check never restores or stages files.
[CmdletBinding()]
param(
 [Parameter(Mandatory=$true)][ValidateSet('Start','Check')][string]$Mode,
 [Parameter(Mandatory=$true)][ValidatePattern('^[A-Za-z0-9][A-Za-z0-9_-]{0,47}$')][string]$Session
)
$ErrorActionPreference = 'Stop'
$script:flag = $false
function Alert-SV1([string]$msg) { $script:flag = $true; Write-Warning $msg }
function Read-GitSV1([string]$arguments) {
 $si = New-Object System.Diagnostics.ProcessStartInfo
 $si.FileName = 'git'
 $si.Arguments = $arguments
 $si.WorkingDirectory = $root
 $si.UseShellExecute = $false
 $si.RedirectStandardOutput = $true
 $si.StandardOutputEncoding = [System.Text.Encoding]::UTF8
 $si.EnvironmentVariables['GIT_OPTIONAL_LOCKS'] = '0'
 $p = [System.Diagnostics.Process]::Start($si)
 $result = $p.StandardOutput.ReadToEnd()
 $p.WaitForExit()
 if ($p.ExitCode -ne 0) { throw "Git failed: $arguments" }
 return $result.TrimEnd([char[]]@(13,10))
}
function Get-SV1Files {
 $list = Read-GitSV1 'ls-files -z --cached --others --exclude-standard'
 foreach ($rel in $list.Split([char]0)) {
  if (!$rel) { continue }
  if ($rel -match '(^|/)\.\.(/|$)|[\r\n]' -or [IO.Path]::IsPathRooted($rel)) { throw 'Unsafe path' }
  $src = Join-Path $root $rel
  if (!(Test-Path -LiteralPath $src)) { continue }
  $item = Get-Item -Force -LiteralPath $src
  if ($item.PSIsContainer -or ($item.Attributes -band [IO.FileAttributes]::ReparsePoint)) { throw "Review submodule or link manually: $rel" }
  $sha = (Get-FileHash -LiteralPath $src -Algorithm SHA256).Hash
  $copy = ($rel -match '\.(js|mjs|cjs|jsx|ts|tsx|html?|css|scss|svg|md|ps1|py)$' -and $rel -notmatch '(secret|credential|password|token|private[-_]?key|(^|/)\.env)' -and $item.Length -le 5242880)
  if ($Mode -eq 'Start' -and $copy) {
   $target = Join-Path $backup $rel
   [void][IO.Directory]::CreateDirectory([IO.Path]::GetDirectoryName($target))
   [IO.File]::Copy($src,$target,$false)
   if ((Get-FileHash -LiteralPath $target).Hash -ne $sha) { throw "Changed during snapshot: $rel" }
  }
  [pscustomobject]@{Path=$rel; Hash=$sha; Size=$item.Length; Copied=$copy}
 }
}
try {
 $root = (Get-Item -LiteralPath $PSScriptRoot).FullName
 if ((Get-Location).Path -ne $root) { throw 'Run from repo root.' }
 if (Test-Path variable:PSNativeCommandUseErrorActionPreference) { $PSNativeCommandUseErrorActionPreference = $false }
 if (Read-GitSV1 'rev-parse --show-prefix') { throw 'Place script at repository root.' }
 $branch = Read-GitSV1 'branch --show-current'
 if ($branch -cne 'feature/sv1-team-assignment') { throw "Wrong branch: $branch" }
 if ((Read-GitSV1 'remote get-url origin') -notmatch '[:/]phhuhoangthanh-tech/cse122-StatLens-PataPimm(\.git)?/?$') { throw 'Check origin repository.' }
 if (Read-GitSV1 'ls-files -u') { throw 'Unresolved Git conflicts.' }
 $head = Read-GitSV1 'rev-parse HEAD'
 $idx = Read-GitSV1 'ls-files --stage -z'
 $folder = Join-Path ([Environment]::GetFolderPath('LocalApplicationData')) "StatLens-SV1/session-$Session"
 if ($folder.StartsWith(($root + [IO.Path]::DirectorySeparatorChar),[StringComparison]::OrdinalIgnoreCase)) { throw 'Snapshot must be outside repository.' }
 $backup = Join-Path $folder 'source'
 $manifest = Join-Path $folder 'snapshot.json'
 Write-Host "Session: $folder"
 if ($Mode -eq 'Start') {
  if (Test-Path -LiteralPath $folder) { throw 'Session already exists. Choose a NEW name.' }
  [void][IO.Directory]::CreateDirectory($backup)
  $rows = @(Get-SV1Files)
  if ($rows.Count -eq 0) { throw 'Empty snapshot' }
  $state = [ordered]@{ Root=$root; Branch=$branch; Head=$head; Index=$idx; Time=[DateTime]::UtcNow.ToString('o'); Files=$rows }
  $state | ConvertTo-Json -Depth 5 | Set-Content -LiteralPath $manifest -Encoding UTF8
  $saved = @($rows | Where-Object { $_.Copied }).Count
  Write-Host "START OK: $($rows.Count) hashes, $saved source copies. Other files: hash only. Ignored files excluded."
  exit 0
 }
 $old = Get-Content -LiteralPath $manifest -Encoding UTF8 -Raw | ConvertFrom-Json
 if ($old.Root -cne $root -or $old.Branch -cne $branch -or !$old.Files) { throw 'Wrong worktree or invalid snapshot.' }
 if ($old.Head -cne $head) { Alert-SV1 'HEAD changed' }
 if ($old.Index -cne $idx) { Alert-SV1 'Staging area changed' }
 $now = [System.Collections.Generic.Dictionary[string,object]]::new([StringComparer]::Ordinal)
 foreach ($row in (Get-SV1Files)) { $now[$row.Path] = $row }
 $count = 0
 foreach ($before in $old.Files) {
  $path = $before.Path
  if (!$now.ContainsKey($path)) { Alert-SV1 "MISSING / renamed / ignored: $path"; $count++; continue }
  $after = $now[$path]
  [void]$now.Remove($path)
  if ($before.Hash -eq $after.Hash) { continue }
  $count++
  Write-Host "MODIFIED $path ($($before.Size) -> $($after.Size) bytes)"
  if ($after.Size -eq 0) { Alert-SV1 "EMPTY: $path" }
  if ($path -notmatch '^(js/modules/(curriculum|adaptive)/|docs/agent/SV1-HANDOFF\.md$|docs/qa/.*sv1|tests/.*sv1)' -or $path -match 'ask-ai|tutor|chatbot|deep-renderer|shared') { Alert-SV1 "Review scope: $path" }
  if (!$before.Copied) { Alert-SV1 "Hash only, inspect manually: $path"; continue }
  $left = Join-Path $backup $path
  $right = Join-Path $root $path
  if ((Get-FileHash -LiteralPath $left).Hash -ne $before.Hash) { throw "Snapshot damaged: $path" }
  $stat = & git diff --no-index --no-ext-diff --no-textconv --numstat -- $left $right
  if ($LASTEXITCODE -gt 1) { throw "Diff failed: $path" }
  if ("$stat" -match '^(\d+)\s+(\d+)\s') {
   Write-Host "  +$($Matches[1]) -$($Matches[2])"
   if ([long]$Matches[2] -gt 0) { Alert-SV1 "Lines removed or replaced: $path" }
  } else { Alert-SV1 "Inspect binary, encoding or line endings: $path" }
 }
 foreach ($name in $now.Keys) { Alert-SV1 "NEW: $name"; $count++ }
 Write-Host "Changed paths: $count. Review actual changes before handoff."
 if ($script:flag) { exit 2 }
 Write-Host 'CHECK OK: no automated warnings. Not proof of correctness.'
 exit 0
} catch { Write-Warning $_.Exception.Message; exit 1 }
