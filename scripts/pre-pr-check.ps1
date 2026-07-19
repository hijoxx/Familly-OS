#!/usr/bin/env pwsh
<#
.SYNOPSIS
    Pre-PR sanity checks: file encoding, line endings, SonarCloud local scan.

.DESCRIPTION
    Runs three checks before pushing a branch:
      1. Encoding: text files must be UTF-8 without BOM.
      2. EOL: text files must use LF only (CRLF / lone CR rejected).
      3. SonarCloud: local scan via dotnet-sonarscanner on each bounded
         context whose files were modified vs the base ref.

    Scope: files changed on the current branch vs the base ref
    (origin/main by default). Unstaged and untracked files are only
    considered when no base ref resolves (e.g. detached, no remote).
    Set PREPR_FETCH_BASE=1 to refresh the base ref from origin first.

    Bypass individual steps with -SkipEncoding / -SkipEol / -SkipSonar
    or with env vars SKIP_ENCODING=1 / SKIP_EOL=1 / SKIP_SONAR=1.

.PARAMETER BaseRef
    The git ref to diff against. Default: origin/main.

.PARAMETER SkipSonar
    Skip the SonarCloud local scan (it is the slow step).

.EXAMPLE
    pwsh scripts/pre-pr-check.ps1
    pwsh scripts/pre-pr-check.ps1 -SkipSonar
    pwsh scripts/pre-pr-check.ps1 -BaseRef origin/develop
#>

[CmdletBinding()]
param(
    [string]$BaseRef = 'origin/main',
    [switch]$SkipEncoding,
    [switch]$SkipEol,
    [switch]$SkipSonar
)

$ErrorActionPreference = 'Stop'

# Honour env-var overrides (so the git hook can toggle without rewriting args)
if ($env:SKIP_ENCODING -eq '1') { $SkipEncoding = $true }
if ($env:SKIP_EOL      -eq '1') { $SkipEol      = $true }
if ($env:SKIP_SONAR    -eq '1') { $SkipSonar    = $true }

$repoRoot = (& git rev-parse --show-toplevel).Trim()
Set-Location $repoRoot

# --------------------------------------------------------------------------
# Bounded-context map: dir prefix -> Sonar config
# Add entries here as new BCs get SonarCloud projects.
# --------------------------------------------------------------------------
$BcMap = [ordered]@{
    # Add one entry per bounded context that has a SonarCloud project, e.g.:
    #   'src/Identity' = @{ Solution = 'FamilyOs.slnx'; Key = 'familyos-identity'; TokenEnv = 'SONAR_TOKEN_IDENTITY' }
    # Until then the Sonar step is a no-op (encoding + EOL checks still run).
}

# Text extensions worth checking for encoding/EOL.
$TextExtensions = @(
    '.cs', '.csproj', '.props', '.targets', '.sln', '.slnx',
    '.json', '.yml', '.yaml', '.md', '.txt', '.xml', '.config',
    '.editorconfig', '.gitattributes', '.gitignore',
    '.ts', '.tsx', '.js', '.jsx', '.mjs', '.cjs',
    '.css', '.scss', '.html',
    '.ps1', '.sh', '.psm1', '.psd1', '.bat', '.cmd'
)

function Write-Section {
    param([string]$Title)
    Write-Host ""
    Write-Host "==> $Title" -ForegroundColor Cyan
}

function Get-ChangedFiles {
    param([string]$Base)

    $files = New-Object 'System.Collections.Generic.HashSet[string]'

    # Keep hook local/fast by default; fetch only when explicitly requested.
    if ($env:PREPR_FETCH_BASE -eq '1') {
        try { & git fetch --quiet origin 2>$null | Out-Null } catch { }
    }

    # Verify the base ref actually resolves; fall back to local main if not.
    & git rev-parse --verify --quiet $Base 2>$null | Out-Null
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  warn: base ref '$Base' not found, falling back to 'main'" -ForegroundColor Yellow
        $Base = 'main'
        & git rev-parse --verify --quiet $Base 2>$null | Out-Null
        if ($LASTEXITCODE -ne 0) {
            Write-Host "  warn: no '$Base' either, scope = working-tree changes only" -ForegroundColor Yellow
            $Base = $null
        }
    }

    if ($Base) {
        # Keep scope to pushed history (Base...HEAD) for pre-push determinism.
        & git diff --name-only --diff-filter=ACMR "$Base...HEAD" |
            ForEach-Object { if ($_) { [void]$files.Add($_) } }
    }
    else {
        # No base ref available: fall back to working-tree changes so a manual
        # run still validates something meaningful.
        & git diff --name-only --diff-filter=ACMR HEAD |
            ForEach-Object { if ($_) { [void]$files.Add($_) } }
        & git ls-files --others --exclude-standard |
            ForEach-Object { if ($_) { [void]$files.Add($_) } }
    }

    return $files
}

function Test-IsTextFile {
    param([string]$Path)
    $ext = [IO.Path]::GetExtension($Path).ToLowerInvariant()
    return ($TextExtensions -contains $ext)
}

function Test-EncodingUtf8NoBom {
    param([byte[]]$Bytes)

    if ($Bytes.Length -ge 3 -and $Bytes[0] -eq 0xEF -and $Bytes[1] -eq 0xBB -and $Bytes[2] -eq 0xBF) {
        return 'utf-8 with BOM'
    }
    if ($Bytes.Length -ge 2) {
        if ($Bytes[0] -eq 0xFF -and $Bytes[1] -eq 0xFE) { return 'utf-16 LE' }
        if ($Bytes[0] -eq 0xFE -and $Bytes[1] -eq 0xFF) { return 'utf-16 BE' }
    }
    try {
        $strict = New-Object System.Text.UTF8Encoding($false, $true)
        [void]$strict.GetString($Bytes)
    }
    catch {
        return 'not valid utf-8'
    }
    return $null
}

function Test-EolLfOnly {
    param([string]$Path)

    $crlf = 0
    $cr   = 0

    $fs = [IO.File]::OpenRead($Path)
    try {
        $buf = New-Object byte[] 8192
        $prev = -1
        while (($read = $fs.Read($buf, 0, $buf.Length)) -gt 0) {
            for ($i = 0; $i -lt $read; $i++) {
                $b = $buf[$i]
                if ($prev -eq 0x0D) {
                    if ($b -eq 0x0A) { $crlf++ } else { $cr++ }
                }
                $prev = $b
            }
        }
        if ($prev -eq 0x0D) { $cr++ }
    }
    finally {
        $fs.Dispose()
    }

    if ($crlf -gt 0 -or $cr -gt 0) {
        return "CRLF=$crlf  bareCR=$cr"
    }
    return $null
}

function Get-TouchedBcs {
    param($Files)

    $touched = [ordered]@{}
    foreach ($f in $Files) {
        $normalized = $f -replace '\\', '/'
        foreach ($prefix in $BcMap.Keys) {
            if ($normalized -like "$prefix/*") {
                $touched[$prefix] = $BcMap[$prefix]
                break
            }
        }
    }
    return $touched
}

function Invoke-SonarScan {
    param(
        [string]$BcPath,
        [hashtable]$Cfg,
        [string]$Org,
        [string]$ScannerExe,
        [string]$BranchName
    )

    $token = [Environment]::GetEnvironmentVariable($Cfg.TokenEnv)
    if (-not $token) {
        Write-Host "  skip ${BcPath}: `$env:$($Cfg.TokenEnv) not set" -ForegroundColor Yellow
        return $true
    }
    if (-not (Test-Path $Cfg.Solution)) {
        Write-Host "  skip ${BcPath}: solution '$($Cfg.Solution)' not found" -ForegroundColor Yellow
        return $true
    }

    Write-Host "  scanning ${BcPath}  (key=$($Cfg.Key), solution=$($Cfg.Solution))" -ForegroundColor Cyan

    $beginArgs = @(
        'begin',
        "/k:$($Cfg.Key)",
        "/d:sonar.token=$token",
        '/d:sonar.host.url=https://sonarcloud.io',
        "/d:sonar.branch.name=$BranchName"
    )
    if ($Org) { $beginArgs += "/o:$Org" }

    & $ScannerExe @beginArgs
    if ($LASTEXITCODE -ne 0) {
        Write-Host "  FAIL: sonarscanner begin (exit $LASTEXITCODE)" -ForegroundColor Red
        return $false
    }

    & dotnet build $Cfg.Solution --configuration Release
    $buildExit = $LASTEXITCODE

    & $ScannerExe end "/d:sonar.token=$token"
    $endExit = $LASTEXITCODE

    if ($buildExit -ne 0) {
        Write-Host "  FAIL: dotnet build failed (exit $buildExit)" -ForegroundColor Red
        return $false
    }
    if ($endExit -ne 0) {
        Write-Host "  FAIL: sonarscanner end (exit $endExit) -- likely quality gate broken" -ForegroundColor Red
        return $false
    }
    return $true
}

function Get-OrInstall-SonarScanner {
    $local = Join-Path $repoRoot '.sonar/scanner'
    $exe   = Join-Path $local 'dotnet-sonarscanner.exe'
    $unix  = Join-Path $local 'dotnet-sonarscanner'

    if (Test-Path $exe)  { return $exe }
    if (Test-Path $unix) { return $unix }

    Write-Host "  installing dotnet-sonarscanner to .sonar/scanner ..." -ForegroundColor Yellow
    New-Item -ItemType Directory -Force -Path $local | Out-Null
    & dotnet tool update dotnet-sonarscanner --tool-path $local
    if ($LASTEXITCODE -ne 0) {
        throw "Failed to install dotnet-sonarscanner"
    }

    if (Test-Path $exe)  { return $exe }
    if (Test-Path $unix) { return $unix }
    throw "dotnet-sonarscanner not found after install"
}

# ============================== MAIN ======================================

Write-Host "Pre-PR checks  (base: $BaseRef)" -ForegroundColor White

$changed = Get-ChangedFiles -Base $BaseRef
if ($changed.Count -eq 0) {
    Write-Host "No changed files. Nothing to check." -ForegroundColor Green
    exit 0
}

$textFiles = @($changed | Where-Object { Test-IsTextFile $_ -and (Test-Path $_) })
Write-Host ("Files changed: {0}  (text files checked: {1})" -f $changed.Count, $textFiles.Count)

$failed = $false

# ---- 1. Encoding ---------------------------------------------------------
if ($SkipEncoding) {
    Write-Host "`n[1/3] Encoding check  SKIPPED" -ForegroundColor DarkGray
}
else {
    Write-Section "[1/3] Encoding check  (UTF-8 without BOM)"
    $bad = @()
    foreach ($f in $textFiles) {
        $bytes = [IO.File]::ReadAllBytes($f)
        $reason = Test-EncodingUtf8NoBom -Bytes $bytes
        if ($reason) { $bad += [PSCustomObject]@{ File = $f; Reason = $reason } }
    }
    if ($bad.Count -gt 0) {
        Write-Host "FAIL  ($($bad.Count) file(s) wrong encoding):" -ForegroundColor Red
        $bad | ForEach-Object { Write-Host "  - $($_.File)  [$($_.Reason)]" -ForegroundColor Red }
        $failed = $true
    }
    else {
        Write-Host "OK  ($($textFiles.Count) files)" -ForegroundColor Green
    }
}

# ---- 2. EOL --------------------------------------------------------------
if ($SkipEol) {
    Write-Host "`n[2/3] EOL check       SKIPPED" -ForegroundColor DarkGray
}
else {
    Write-Section "[2/3] EOL check  (LF only)"
    $bad = @()
    foreach ($f in $textFiles) {
        # Windows-only scripts are allowed to keep CRLF
        $ext = [IO.Path]::GetExtension($f).ToLowerInvariant()
        if ($ext -in '.bat', '.cmd') { continue }

        $reason = Test-EolLfOnly -Path $f
        if ($reason) { $bad += [PSCustomObject]@{ File = $f; Reason = $reason } }
    }
    if ($bad.Count -gt 0) {
        Write-Host "FAIL  ($($bad.Count) file(s) with non-LF endings):" -ForegroundColor Red
        $bad | ForEach-Object { Write-Host "  - $($_.File)  [$($_.Reason)]" -ForegroundColor Red }
        Write-Host "  hint: dotnet format / pwsh -c `"(Get-Content f -Raw).Replace('`r`n','`n') | Set-Content -NoNewline f`"" -ForegroundColor DarkGray
        $failed = $true
    }
    else {
        Write-Host "OK" -ForegroundColor Green
    }
}

# ---- 3. Sonar local scan -------------------------------------------------
if ($SkipSonar) {
    Write-Host "`n[3/3] SonarCloud scan SKIPPED" -ForegroundColor DarkGray
}
else {
    Write-Section "[3/3] SonarCloud local scan on touched BCs"
    $touched = Get-TouchedBcs -Files $changed
    if ($touched.Count -eq 0) {
        Write-Host "No mapped bounded context modified. Skipping scan." -ForegroundColor Green
    }
    else {
        Write-Host ("Touched BCs: {0}" -f ($touched.Keys -join ', '))
        $org = $env:SONARCLOUD_ORG
        if (-not $org) {
            Write-Host "warn: `$env:SONARCLOUD_ORG not set -- scanner will use account default" -ForegroundColor Yellow
        }
        $branch = (& git rev-parse --abbrev-ref HEAD).Trim()
        try {
            $scanner = Get-OrInstall-SonarScanner
        }
        catch {
            Write-Host "FAIL: $_" -ForegroundColor Red
            $failed = $true
            $scanner = $null
        }

        if ($scanner) {
            foreach ($bc in $touched.Keys) {
                $ok = Invoke-SonarScan -BcPath $bc -Cfg $touched[$bc] -Org $org -ScannerExe $scanner -BranchName $branch
                if (-not $ok) { $failed = $true }
            }
        }
    }
}

Write-Host ""
if ($failed) {
    Write-Host "PRE-PR CHECKS FAILED. Fix the issues above (or bypass with `git push --no-verify`)." -ForegroundColor Red
    exit 1
}
Write-Host "PRE-PR CHECKS PASSED." -ForegroundColor Green
exit 0
