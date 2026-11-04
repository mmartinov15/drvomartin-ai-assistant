$RepoPath = "D:\AI curs projekti\drvomartin-ai-assistant"
$DebounceSeconds = 10
$LogPath = Join-Path $RepoPath "auto-commit.log"

$script:hasPendingChange = $false
$script:lastRelevantEventTime = [DateTime]::UtcNow
$script:commitInProgress = $false
$script:watcher = $null
$script:eventSubscriptions = @()

function Write-AutoCommitLog {
    param(
        [string]$Message
    )

    $timestamp = (Get-Date).ToString("yyyy-MM-dd HH:mm:ss")
    $line = "[$timestamp] $Message"
    Add-Content -Path $LogPath -Value $line
}

function Remove-RepoWatcher {
    if ($script:watcher) {
        $script:watcher.EnableRaisingEvents = $false
        $script:watcher.Dispose()
        $script:watcher = $null
    }

    foreach ($subscription in $script:eventSubscriptions) {
        try {
            Unregister-Event -SubscriptionId $subscription.Id -ErrorAction Stop
        } catch {}
    }

    $script:eventSubscriptions = @()
}

function Get-RepoStatus {
    $statusOutput = & git -C $RepoPath status --porcelain --untracked-files=all 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "git status failed: $statusOutput"
    }

    return $statusOutput
}

function Get-StagedSummary {
    $stagedOutput = & git -C $RepoPath diff --cached --name-status --no-renames 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "git diff --cached failed: $stagedOutput"
    }

    $stagedLines = @($stagedOutput | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })
    if ($stagedLines.Count -eq 0) {
        throw "No staged changes available to summarize."
    }

    $paths = @()
    foreach ($line in $stagedLines) {
        $parts = $line -split "`t"
        if ($parts.Count -gt 1) {
            $paths += $parts[1].Replace('\\', '/')
        }
    }

    if ($paths.Count -eq 0) {
        throw "No file paths were found in the staged diff."
    }

    $labels = @()
    if ($paths | Where-Object { $_ -match 'src/services/' }) { $labels += 'service logic' }
    if ($paths | Where-Object { $_ -match 'src/tests/' }) { $labels += 'tests' }
    if ($paths | Where-Object { $_ -match 'evals/' }) { $labels += 'evaluation harness' }
    if ($paths | Where-Object { $_ -match '\.md$' }) { $labels += 'documentation' }
    if ($paths | Where-Object { $_ -match 'package\.json|tsconfig\.json' }) { $labels += 'project config' }

    if ($labels.Count -eq 0) {
        $labels = @('repository updates')
    }

    $baseSummary = ($labels | Select-Object -First 2) -join ' and '
    $subject = "chore: update $baseSummary"

    $bodyLines = @(
        'Summary of changes:',
        ($paths | Select-Object -First 8 | ForEach-Object { "- $_" })
    )
    $body = $bodyLines -join "`n"

    return @{ Subject = $subject; Body = $body }
}

function New-AutoCommitMessage {
    $stagedText = & git -C $RepoPath diff --cached --name-status --no-renames 2>&1
    if ($LASTEXITCODE -ne 0) {
        throw "Unable to inspect staged changes: $stagedText"
    }

    if ([string]::IsNullOrWhiteSpace($stagedText)) {
        throw "No staged changes present for a commit message summary."
    }

    return Get-StagedSummary
}

function Invoke-AutoCommit {
    if ($script:commitInProgress) {
        return
    }

    $script:commitInProgress = $true
    try {
        $status = Get-RepoStatus
        if ([string]::IsNullOrWhiteSpace($status)) {
            return
        }

        & git -C $RepoPath add -A 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            throw "git add -A failed."
        }

        $stagedText = & git -C $RepoPath diff --cached --name-status --no-renames 2>&1
        if ($LASTEXITCODE -ne 0) {
            throw "git diff --cached failed: $stagedText"
        }

        if ([string]::IsNullOrWhiteSpace($stagedText)) {
            return
        }

        $message = New-AutoCommitMessage
        & git -C $RepoPath commit -m $message.Subject -m $message.Body 2>&1 | Out-Null
        if ($LASTEXITCODE -ne 0) {
            throw "git commit failed; changes were left staged and uncommitted."
        }

        Write-AutoCommitLog "Auto-commit created: $($message.Subject)"
        Write-Host "Auto-commit created: $($message.Subject)"
    }
    catch {
        $errorMessage = $_.Exception.Message
        Write-AutoCommitLog "Auto-commit failed: $errorMessage"
        Write-Error "Auto-commit failed: $errorMessage"
    }
    finally {
        $script:commitInProgress = $false
        $script:hasPendingChange = $false
    }
}

function Register-RepoWatcher {
    $script:watcher = New-Object System.IO.FileSystemWatcher
    $script:watcher.Path = $RepoPath
    $script:watcher.IncludeSubdirectories = $true
    $script:watcher.EnableRaisingEvents = $false
    $script:watcher.NotifyFilter = [System.IO.NotifyFilters]::FileName,
        [System.IO.NotifyFilters]::DirectoryName,
        [System.IO.NotifyFilters]::LastWrite,
        [System.IO.NotifyFilters]::CreationTime,
        [System.IO.NotifyFilters]::Size
    $script:watcher.Filter = "*"

    $handler = {
        param($source, $eventArgs)

        $fullPath = $eventArgs.FullPath
        if ($fullPath -match [regex]::Escape("$RepoPath\.git")) {
            return
        }

        $script:hasPendingChange = $true
        $script:lastRelevantEventTime = [DateTime]::UtcNow
    }

    $script:eventSubscriptions += Register-ObjectEvent -InputObject $script:watcher -EventName Changed -Action $handler
    $script:eventSubscriptions += Register-ObjectEvent -InputObject $script:watcher -EventName Created -Action $handler
    $script:eventSubscriptions += Register-ObjectEvent -InputObject $script:watcher -EventName Deleted -Action $handler
    $script:eventSubscriptions += Register-ObjectEvent -InputObject $script:watcher -EventName Renamed -Action $handler

    $script:watcher.EnableRaisingEvents = $true
}

Register-EngineEvent -SourceIdentifier PowerShell.Exiting -Action {
    Remove-RepoWatcher
} | Out-Null

try {
    Register-RepoWatcher
    Write-AutoCommitLog "Watcher started for $RepoPath"
    Write-Host "Watching $RepoPath for repo changes..."

    while ($true) {
        if ($script:hasPendingChange -and -not $script:commitInProgress) {
            $elapsed = [DateTime]::UtcNow - $script:lastRelevantEventTime
            if ($elapsed.TotalSeconds -ge $DebounceSeconds) {
                Invoke-AutoCommit
            }
        }

        Start-Sleep -Seconds 1
    }
}
finally {
    Write-AutoCommitLog "Watcher stopped for $RepoPath"
    Remove-RepoWatcher
}
