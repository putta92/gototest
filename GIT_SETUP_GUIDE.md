# Git Setup Guide for Regular Backups

## Step 1: Install Git for Windows

### Download and Install Git
1. **Download Git for Windows**: Go to https://git-scm.com/download/win
2. **Run the installer** with default settings
3. **Restart your terminal/PowerShell** after installation

### Verify Installation
```bash
git --version
```

## Step 2: Initialize Git Repository

### Initialize Git in your project
```bash
# Navigate to your project directory
cd F:\GotoTest

# Initialize Git repository
git init

# Add all files to staging
git add .

# Create initial commit
git commit -m "Initial commit: Complete admin panel with Firebase integration"
```

## Step 3: Set Up Remote Repository (GitHub/GitLab)

### Option A: GitHub (Recommended)
1. **Create GitHub account** at https://github.com
2. **Create new repository**:
   - Repository name: `GotoTest` or `AdminPanel-App`
   - Description: "Educational platform with admin panel"
   - Set to Private (recommended for your project)
   - Don't initialize with README (since you already have files)

3. **Connect local repository to GitHub**:
```bash
# Add remote origin (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/GotoTest.git

# Push to GitHub
git push -u origin main
```

### Option B: GitLab
1. **Create GitLab account** at https://gitlab.com
2. **Create new project**
3. **Connect local repository**:
```bash
git remote add origin https://gitlab.com/YOUR_USERNAME/GotoTest.git
git push -u origin main
```

## Step 4: Configure .gitignore

Create a `.gitignore` file to exclude unnecessary files:

```gitignore
# Dependencies
node_modules/
npm-debug.log*
yarn-debug.log*
yarn-error.log*

# Expo
.expo/
dist/
web-build/

# Native
*.orig.*
*.jks
*.p8
*.p12
*.key
*.mobileprovision

# Metro
.metro-health-check*

# Debug
npm-debug.*
yarn-debug.*
yarn-error.*

# macOS
.DS_Store
*.pem

# local env files
.env*.local

# typescript
*.tsbuildinfo

# IDE
.vscode/
.idea/
*.swp
*.swo

# Logs
logs
*.log

# Runtime data
pids
*.pid
*.seed
*.pid.lock

# Coverage directory used by tools like istanbul
coverage/

# nyc test coverage
.nyc_output

# Dependency directories
jspm_packages/

# Optional npm cache directory
.npm

# Optional eslint cache
.eslintcache

# Microbundle cache
.rpt2_cache/
.rts2_cache_cjs/
.rts2_cache_es/
.rts2_cache_umd/

# Optional REPL history
.node_repl_history

# Output of 'npm pack'
*.tgz

# Yarn Integrity file
.yarn-integrity

# dotenv environment variables file
.env
.env.test

# parcel-bundler cache (https://parceljs.org/)
.cache
.parcel-cache

# Next.js build output
.next

# Nuxt.js build / generate output
.nuxt
dist

# Gatsby files
.cache/
public

# Storybook build outputs
.out
.storybook-out

# Temporary folders
tmp/
temp/

# Firebase
.firebase/
firebase-debug.log
firestore-debug.log

# Android
android/app/build/
android/build/
android/.gradle/
android/captures/
android/gradlew
android/gradlew.bat
android/local.properties
*.iml
.idea/
.gradle/
local.properties

# iOS
ios/build/
ios/Pods/
ios/*.xcworkspace
ios/*.xcuserdata
```

## Step 5: Set Up Regular Backup Workflow

### Option A: Manual Backup Commands
```bash
# Daily backup routine
git add .
git commit -m "Daily backup: $(Get-Date -Format 'yyyy-MM-dd HH:mm')"
git push origin main
```

### Option B: Automated Backup Script
Create a PowerShell script for automated backups:

```powershell
# backup.ps1
$timestamp = Get-Date -Format "yyyy-MM-dd HH:mm:ss"
$commitMessage = "Automated backup: $timestamp"

Write-Host "Starting backup process..."

# Add all changes
git add .

# Check if there are changes to commit
$status = git status --porcelain
if ($status) {
    Write-Host "Changes detected. Committing..."
    git commit -m $commitMessage
    
    # Push to remote
    Write-Host "Pushing to remote repository..."
    git push origin main
    
    Write-Host "Backup completed successfully!"
} else {
    Write-Host "No changes detected. Skipping backup."
}
```

### Option C: Git Hooks (Advanced)
Create a post-commit hook for automatic pushing:

```bash
# .git/hooks/post-commit
#!/bin/sh
git push origin main
```

## Step 6: Backup Best Practices

### Regular Backup Schedule
- **Daily**: Push changes at end of workday
- **Before major changes**: Commit before implementing new features
- **Weekly**: Full repository backup to external storage

### Commit Message Convention
```
feat: Add new feature
fix: Bug fix
docs: Documentation update
style: Code formatting
refactor: Code refactoring
test: Add tests
chore: Maintenance tasks
backup: Regular backup commit
```

### Branch Strategy
```bash
# Create feature branches for major changes
git checkout -b feature/new-admin-feature
git checkout -b bugfix/fix-content-loading

# Merge back to main when complete
git checkout main
git merge feature/new-admin-feature
git push origin main
```

## Step 7: Recovery Procedures

### Restore from Remote
```bash
# If local repository is corrupted
git clone https://github.com/YOUR_USERNAME/GotoTest.git
cd GotoTest
```

### Restore Specific Files
```bash
# Restore file from last commit
git checkout HEAD -- filename

# Restore file from specific commit
git checkout COMMIT_HASH -- filename
```

### View Backup History
```bash
# View commit history
git log --oneline

# View changes in specific commit
git show COMMIT_HASH
```

## Step 8: Security Considerations

### Private Repository
- Keep your repository private on GitHub/GitLab
- Don't commit sensitive data (API keys, passwords)
- Use environment variables for sensitive configuration

### Authentication
```bash
# Set up SSH keys for secure authentication
ssh-keygen -t rsa -b 4096 -C "your_email@example.com"

# Add SSH key to GitHub/GitLab
# Use SSH URLs instead of HTTPS
git remote set-url origin git@github.com:YOUR_USERNAME/GotoTest.git
```

## Quick Start Commands

After installing Git, run these commands in your project directory:

```bash
# Initialize repository
git init

# Add remote (replace with your repository URL)
git remote add origin https://github.com/YOUR_USERNAME/GotoTest.git

# Create .gitignore (copy content from above)
# Add and commit all files
git add .
git commit -m "Initial commit: Complete admin panel setup"

# Push to remote
git push -u origin main
```

## Daily Backup Routine

```bash
# Quick daily backup
git add .
git commit -m "Daily backup: $(Get-Date -Format 'yyyy-MM-dd')"
git push origin main
```

This setup will ensure your project is regularly backed up and you can recover from any data loss!

