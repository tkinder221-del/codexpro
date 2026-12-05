# Windows PowerShell installer for Dawid from GitHub
# powershell -ExecutionPolicy Bypass -File .\install-dawid.ps1 -InstallDir E:\workspace\dawid
[CmdletBinding()]
param([string]$InstallDir = (Join-Path $HOME 'dawid'), [string]$Branch = 'main', [switch]$SkipBuild)
$ErrorActionPreference = 'Stop'
$repo = 'https://github.com/tkinder221-del/codexpro.git'
function Invoke-Checked([string]$Exe, [string[]]$Arguments) {
  & $Exe @Arguments
  if ($LASTEXITCODE -ne 0) { throw "Failed ($LASTEXITCODE): $Exe $($Arguments -join ' ')" }
}
foreach ($cmd in @('git','node','npm')) {
  if (-not (Get-Command $cmd -ErrorAction SilentlyContinue)) { throw "Missing $cmd. Install Git for Windows and Node.js LTS first." }
}
$InstallDir = [IO.Path]::GetFullPath($InstallDir)
if (Test-Path -LiteralPath $InstallDir) {
  if (-not (Test-Path -LiteralPath (Join-Path $InstallDir '.git'))) { throw "Existing path is not a Git checkout: $InstallDir" }
  Push-Location $InstallDir
  try {
    $origin = (& git remote get-url origin 2>$null)
    if ($LASTEXITCODE -ne 0 -or $origin -notmatch '(^https://github\.com/tkinder221-del/codexpro(\.git)?$|^git@github\.com:tkinder221-del/codexpro\.git$)') { throw 'Unexpected origin; refusing update.' }
    $dirty = & git status --porcelain --untracked-files=normal
    if ($LASTEXITCODE -ne 0 -or $dirty) { throw 'Working tree is not clean. Commit or stash changes before updating.' }
    Invoke-Checked 'git' @('fetch','--prune','origin',$Branch)
    $current = (& git branch --show-current).Trim()
    if ($current -ne $Branch) { throw "Current branch $current is not $Branch; switch manually." }
    Invoke-Checked 'git' @('merge','--ff-only',"origin/$Branch")
  } finally { Pop-Location }
} else {
  $parent = Split-Path -Parent $InstallDir
  if (-not (Test-Path -LiteralPath $parent)) { New-Item -ItemType Directory -Force -Path $parent | Out-Null }
  Invoke-Checked 'git' @('clone','--branch',$Branch,'--single-branch',$repo,$InstallDir)
}
Push-Location $InstallDir
try {
  Invoke-Checked 'npm' @('ci','--ignore-scripts','--no-audit','--no-fund')
  if (-not $SkipBuild) { Invoke-Checked 'npm' @('run','build') }
  $commit = (& git rev-parse --short HEAD).Trim()
  Write-Host "Dawid installed in $InstallDir at $commit" -ForegroundColor Green
  Write-Host 'No running server was stopped or restarted.'
} finally { Pop-Location }
