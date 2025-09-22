@echo off
echo 🚀 Starting Trading Journal Application...

REM Get the directory of this script
set SCRIPT_DIR=%~dp0
set BACKEND_DIR=%SCRIPT_DIR%..\backend

REM Check if backend directory exists
if not exist "%BACKEND_DIR%" (
    echo ❌ Backend directory not found at %BACKEND_DIR%
    echo Please ensure the backend is located at ..\backend relative to this script
    pause
    exit /b 1
)

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo ❌ Node.js is not installed. Please install Node.js first.
    pause
    exit /b 1
)

REM Check if npm is installed
npm --version >nul 2>&1
if errorlevel 1 (
    echo ❌ npm is not installed. Please install npm first.
    pause
    exit /b 1
)

echo 📦 Installing dependencies...
npm install

echo 🔧 Starting backend server...
cd /d "%BACKEND_DIR%"
npm install

REM Start backend in background
start /b npm start

REM Wait a moment for backend to start
timeout /t 3 /nobreak >nul

echo 🖥️  Starting Electron app...
cd /d "%SCRIPT_DIR%"
npm start

echo ✅ Application closed.
pause