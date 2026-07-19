#!/usr/bin/env pwsh
<#
.SYNOPSIS
    One-time setup: point git at the versioned .githooks directory.

.DESCRIPTION
    Sets `core.hooksPath` to `.githooks` so the tracked pre-push hook is
    picked up. Also ensures POSIX hook files are executable (no-op on
    Windows, but harmless).

.EXAMPLE
    pwsh scripts/install-hooks.ps1
#>

$ErrorActionPreference = 'Stop'
$repoRoot = (& git rev-parse --show-toplevel).Trim()
Set-Location $repoRoot

& git config core.hooksPath .githooks
Write-Host "core.hooksPath -> .githooks" -ForegroundColor Green

$hook = Join-Path $repoRoot '.githooks/pre-push'
if (Test-Path $hook) {
    if ($IsLinux -or $IsMacOS) {
        & chmod +x $hook
        Write-Host "chmod +x .githooks/pre-push" -ForegroundColor Green
    }
    else {
        # On Windows, Git Bash honours the shebang regardless of NTFS perms.
        Write-Host ".githooks/pre-push present" -ForegroundColor Green
    }
}
else {
    Write-Host "warn: .githooks/pre-push not found" -ForegroundColor Yellow
}

Write-Host ""
Write-Host "Done. Test with:  pwsh scripts/pre-pr-check.ps1 -SkipSonar" -ForegroundColor Cyan
