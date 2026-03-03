@echo off
echo Setting up data files...

set BACKEND_PATH=..\backend
set PUBLIC_BACKEND_PATH=public\backend

echo Backend path: %BACKEND_PATH%
echo Public backend path: %PUBLIC_BACKEND_PATH%

REM Create public directory if it doesn't exist
if not exist "public" mkdir public

REM Check if backend folder exists
if not exist "%BACKEND_PATH%" (
    echo Error: Backend folder not found at %BACKEND_PATH%
    echo Please ensure the backend folder exists in the parent directory
    pause
    exit /b 1
)

REM Remove existing public\backend if it exists
if exist "%PUBLIC_BACKEND_PATH%" (
    echo Removing existing public\backend...
    rmdir /s /q "%PUBLIC_BACKEND_PATH%"
)

REM Copy backend folder to public directory
echo Copying backend folder to public directory...
echo This may take a moment for large files...

xcopy /E /I /Y "%BACKEND_PATH%" "%PUBLIC_BACKEND_PATH%"

echo.
echo ✓ Data setup complete!
echo You can now run: npm run dev
pause

