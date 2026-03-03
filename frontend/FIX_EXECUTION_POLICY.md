# Fix PowerShell Execution Policy Issue

You're seeing this error because PowerShell's execution policy is blocking scripts. Here are solutions:

## Solution 1: Bypass for Current Session (Easiest - No Admin Required)

Run this command in PowerShell:

```powershell
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process
```

Then run your commands:
```powershell
npm install
.\setup.ps1
npm run dev
```

**Note:** This only affects the current PowerShell window. You'll need to run it again if you open a new window.

## Solution 2: Change Execution Policy Permanently (Requires Admin)

Open PowerShell **as Administrator** and run:

```powershell
Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser
```

This allows local scripts to run but requires remote scripts to be signed.

## Solution 3: Use Command Prompt Instead

If you prefer not to change PowerShell settings, use Command Prompt (cmd.exe):

1. Open Command Prompt (not PowerShell)
2. Navigate to the frontend folder:
   ```
   cd "D:\OneDrive - BIGTAPP PTE LTD\FMCG\frontend"
   ```
3. Run commands normally:
   ```
   npm install
   npm run dev
   ```

For the setup script, use these commands in Command Prompt:
```
mkdir public\backend
xcopy /E /I ..\backend public\backend
```

## Solution 4: Run Setup Commands Directly (No Script Needed)

Instead of running `.\setup.ps1`, run these commands directly in PowerShell:

```powershell
New-Item -ItemType Directory -Path public\backend -Force
Copy-Item -Path ..\backend\* -Destination public\backend\ -Recurse
```

## Recommended: Quick Fix

**Copy and paste this entire block into PowerShell:**

```powershell
# Fix execution policy for this session
Set-ExecutionPolicy -ExecutionPolicy Bypass -Scope Process

# Navigate to frontend
cd "D:\OneDrive - BIGTAPP PTE LTD\FMCG\frontend"

# Install dependencies
npm install

# Set up data files
New-Item -ItemType Directory -Path public\backend -Force
Copy-Item -Path ..\backend\* -Destination public\backend\ -Recurse

# Start dev server
npm run dev
```

This will fix the issue and get everything running!

