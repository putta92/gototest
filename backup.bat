@echo off
echo =========================================
echo Git Backup Script for GotoTest Project
echo =========================================
echo.

REM Check if Git is available
git --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Git is not installed or not in PATH
    echo Please install Git from: https://git-scm.com/download/win
    echo Then restart Command Prompt and run this script again.
    pause
    exit /b 1
)

REM Get current timestamp
for /f "tokens=2 delims==" %%a in ('wmic OS Get localdatetime /value') do set "dt=%%a"
set "YY=%dt:~2,2%" & set "YYYY=%dt:~0,4%" & set "MM=%dt:~4,2%" & set "DD=%dt:~6,2%"
set "HH=%dt:~8,2%" & set "Min=%dt:~10,2%" & set "Sec=%dt:~12,2%"
set "timestamp=%YYYY%-%MM%-%DD% %HH%:%Min%:%Sec%"

echo Git found and ready!
echo.

REM Check if we're in a Git repository
if not exist ".git" (
    echo Initializing Git repository...
    git init
    echo Git repository initialized!
)

REM Add all changes
echo Adding changes to Git...
git add .

REM Check if there are changes to commit
git diff --cached --quiet
if %errorlevel% neq 0 (
    echo Changes detected. Committing...
    echo Commit message: Daily backup: %timestamp%
    
    REM Commit changes
    git commit -m "Daily backup: %timestamp%"
    
    if %errorlevel% equ 0 (
        echo Changes committed successfully!
        
        REM Check if remote exists
        git remote get-url origin >nul 2>&1
        if %errorlevel% equ 0 (
            echo Pushing to remote repository...
            git push origin main
            
            if %errorlevel% equ 0 (
                echo Backup completed successfully!
            ) else (
                echo Warning: Failed to push to remote repository
                echo Your changes are committed locally but not pushed to remote
            )
        ) else (
            echo No remote repository configured
            echo Your changes are committed locally
            echo To set up remote backup, run:
            echo   git remote add origin https://github.com/YOUR_USERNAME/GotoTest.git
            echo   git push -u origin main
        )
    ) else (
        echo Error: Failed to commit changes
        pause
        exit /b 1
    )
) else (
    echo No changes detected. Repository is up to date!
)

echo.
echo =========================================
echo Backup process completed!
echo =========================================

REM Show recent commits
echo.
echo Recent commits:
git log --oneline -5

pause

