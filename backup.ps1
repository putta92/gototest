# Git Backup Script for GotoTest Project
# Run this script daily to backup your project to Git

param(
    [string]$Message = ""
)

# Get current timestamp
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"

# Set commit message
if ($Message -eq "") {
    $commitMessage = "Daily backup: $timestamp"
} else {
    $commitMessage = "$Message - $timestamp"
}

Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Git Backup Script for GotoTest Project" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host ""

# Check if Git is available
try {
    $gitVersion = git --version
    Write-Host "Git found: $gitVersion" -ForegroundColor Green
} catch {
    Write-Host "ERROR: Git is not installed or not in PATH" -ForegroundColor Red
    Write-Host "Please install Git from: https://git-scm.com/download/win" -ForegroundColor Yellow
    Write-Host "Then restart PowerShell and run this script again." -ForegroundColor Yellow
    exit 1
}

# Check if we're in a Git repository
if (-not (Test-Path ".git")) {
    Write-Host "Initializing Git repository..." -ForegroundColor Yellow
    git init
    Write-Host "Git repository initialized!" -ForegroundColor Green
}

# Add all changes
Write-Host "Adding changes to Git..." -ForegroundColor Yellow
git add .

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "Changes detected. Committing..." -ForegroundColor Yellow
    Write-Host "Commit message: $commitMessage" -ForegroundColor Cyan
    
    # Commit changes
    git commit -m $commitMessage
    
    if ($LASTEXITCODE -eq 0) {
        Write-Host "Changes committed successfully!" -ForegroundColor Green
        
        # Check if remote exists
        $remoteExists = git remote get-url origin 2>$null
        if ($LASTEXITCODE -eq 0) {
            Write-Host "Pushing to remote repository..." -ForegroundColor Yellow
            git push origin main
            
            if ($LASTEXITCODE -eq 0) {
                Write-Host "Backup completed successfully!" -ForegroundColor Green
                Write-Host "Your project has been backed up to: $remoteExists" -ForegroundColor Cyan
            } else {
                Write-Host "Warning: Failed to push to remote repository" -ForegroundColor Red
                Write-Host "Your changes are committed locally but not pushed to remote" -ForegroundColor Yellow
            }
        } else {
            Write-Host "No remote repository configured" -ForegroundColor Yellow
            Write-Host "Your changes are committed locally" -ForegroundColor Green
            Write-Host "To set up remote backup, run:" -ForegroundColor Cyan
            Write-Host "  git remote add origin https://github.com/YOUR_USERNAME/GotoTest.git" -ForegroundColor White
            Write-Host "  git push -u origin main" -ForegroundColor White
        }
    } else {
        Write-Host "Error: Failed to commit changes" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "No changes detected. Repository is up to date!" -ForegroundColor Green
}

Write-Host ""
Write-Host "=========================================" -ForegroundColor Cyan
Write-Host "Backup process completed!" -ForegroundColor Cyan
Write-Host "=========================================" -ForegroundColor Cyan

# Show recent commits
Write-Host ""
Write-Host "Recent commits:" -ForegroundColor Yellow
git log --oneline -5

