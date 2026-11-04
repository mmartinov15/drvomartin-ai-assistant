$RepoPath = "D:\AI curs projekti\drvomartin-ai-assistant"

$watcher = New-Object System.IO.FileSystemWatcher
$watcher.Path = $RepoPath
$watcher.IncludeSubdirectories = $true
$watcher.EnableRaisingEvents = $true
$watcher.NotifyFilter = [System.IO.NotifyFilters]'FileName,DirectoryName,LastWrite,CreationTime,LastAccess,Size,Attributes'
$watcher.Filter = "*"

function Invoke-AutoCommit {
    param(
        [System.Object]$Source,
        [System.IO.FileSystemEventArgs]$EventArgs
    )

    $fullPath = $EventArgs.FullPath
    if ($fullPath -match [regex]::Escape("$RepoPath\\.git")) {
        return
    }

    Start-Sleep -Milliseconds 500

    $status = & git -C $RepoPath status --porcelain
    if ([string]::IsNullOrWhiteSpace($status)) {
        return
    }

    try {
        & git -C $RepoPath add -A

        $changedFiles = & git -C $RepoPath diff --cached --name-only
        $changedFiles = @($changedFiles | Where-Object { -not [string]::IsNullOrWhiteSpace($_) })

        if ($changedFiles.Count -eq 0) {
            return
        }

        $summaryItems = @()
        foreach ($file in $changedFiles) {
            $summaryItems += "- $($file.Replace('\', '/'))"
        }

        $briefSummary = ($summaryItems | Select-Object -First 3) -join '; '
        if ([string]::IsNullOrWhiteSpace($briefSummary)) {
            $briefSummary = 'folder update'
        }

        $subject = "chore: auto-commit on folder change - $briefSummary"
        $body = @(
            "Summary of changes:",
            $summaryItems
        ) -join "`n"

        & git -C $RepoPath commit -m $subject -m $body -m "Co-authored-by: Copilot <223556219+Copilot@users.noreply.github.com>"
        Write-Host "Auto-commit created for: $fullPath"
    }
    catch {
        Write-Host "Auto-commit failed for: $fullPath`n$($_.Exception.Message)"
    }
}

Register-ObjectEvent -InputObject $watcher -EventName Changed -Action {
    Invoke-AutoCommit -Source $Event.SourceEventArgs -EventArgs $EventArgs
} | Out-Null

Register-ObjectEvent -InputObject $watcher -EventName Created -Action {
    Invoke-AutoCommit -Source $Event.SourceEventArgs -EventArgs $EventArgs
} | Out-Null

Register-ObjectEvent -InputObject $watcher -EventName Deleted -Action {
    Invoke-AutoCommit -Source $Event.SourceEventArgs -EventArgs $EventArgs
} | Out-Null

Register-ObjectEvent -InputObject $watcher -EventName Renamed -Action {
    Invoke-AutoCommit -Source $Event.SourceEventArgs -EventArgs $EventArgs
} | Out-Null

Write-Host "Watching $RepoPath for changes..."

while ($true) {
    Start-Sleep -Seconds 5
}
