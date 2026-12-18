# Commit the current update. The post-commit hook pushes it to GitHub automatically.
param(
  [Parameter(Position = 0)]
  [string]$Message = ""
)

$ErrorActionPreference = "Stop"
Set-Location -LiteralPath $PSScriptRoot

if (-not (Test-Path -LiteralPath ".git")) {
  Write-Host "This folder is not a git repository yet." -ForegroundColor Red
  exit 1
}

if (-not $Message) {
  $stamp = Get-Date -Format "yyyy-MM-dd HH:mm"
  $Message = "chore: update cabin $stamp"
}

$changes = git status --porcelain
if (-not $changes) {
  Write-Host "There are no uncommitted changes."
  exit 0
}

git add -A
git commit -m $Message

if ($LASTEXITCODE -ne 0) {
  Write-Host "Commit failed. Nothing was pushed." -ForegroundColor Red
  exit $LASTEXITCODE
}

if (Test-Path -LiteralPath ".git/auto-push.log") {
  Get-Content -LiteralPath ".git/auto-push.log" -Tail 8
}

Write-Host ""
Write-Host "If the push failed above, run this once to sign in: git push -u origin main" -ForegroundColor Yellow
