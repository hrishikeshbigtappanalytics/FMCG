# PowerShell script to set up data files for Windows
# Run this script from the frontend directory

Write-Host "Setting up data files..." -ForegroundColor Cyan

$backendPath = Join-Path $PSScriptRoot "..\backend"
$publicBackendPath = Join-Path $PSScriptRoot "public\backend"

Write-Host "Backend path: $backendPath"
Write-Host "Public backend path: $publicBackendPath"

# Create public directory if it doesn't exist
$publicDir = Join-Path $PSScriptRoot "public"
if (-not (Test-Path $publicDir)) {
    New-Item -ItemType Directory -Path $publicDir -Force | Out-Null
    Write-Host "Created public directory" -ForegroundColor Green
}

# Check if backend folder exists
if (-not (Test-Path $backendPath)) {
    Write-Host "Error: Backend folder not found at $backendPath" -ForegroundColor Red
    Write-Host "Please ensure the backend folder exists in the parent directory" -ForegroundColor Red
    exit 1
}

# Remove existing public/backend if it exists
if (Test-Path $publicBackendPath) {
    Write-Host "Removing existing public\backend..." -ForegroundColor Yellow
    Remove-Item -Path $publicBackendPath -Recurse -Force
}

# Copy backend folder to public directory
Write-Host "Copying backend folder to public directory..." -ForegroundColor Yellow
Write-Host "This may take a moment for large files..." -ForegroundColor Yellow

Copy-Item -Path $backendPath -Destination $publicBackendPath -Recurse -Force

Write-Host "✓ Data setup complete!" -ForegroundColor Green
Write-Host "You can now run: npm run dev" -ForegroundColor Cyan

