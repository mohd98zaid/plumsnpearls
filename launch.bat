@echo off
setlocal
title Plums and Pearls - Web Application Launcher
cd /d "%~dp0"

echo ========================================================
echo   Plums and Pearls FZE LLC - Web Application Launcher
echo ========================================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo [ERROR] Node.js was not found in PATH.
    echo Please install Node.js LTS from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

if not exist "node_modules\vite\bin\vite.js" (
    echo [1/3] Installing dependencies...
    call npm.cmd install
    if errorlevel 1 (
        echo [ERROR] Failed to install dependencies.
        pause
        exit /b 1
    )
) else (
    echo [1/3] Dependencies ready.
)

echo [2/3] Syncing catalog and SEO manifests...
node "scripts\build-catalog.mjs"
if errorlevel 1 (
    echo [ERROR] Catalog build failed.
    pause
    exit /b 1
)

echo [3/3] Starting application server and opening browser...
echo       Local URL: http://127.0.0.1:5173/
echo       Press Ctrl+C to stop the server.
echo.

node "node_modules\vite\bin\vite.js" --host 127.0.0.1 --port 5173 --open
if errorlevel 1 (
    echo.
    echo [ERROR] Application server exited with an error.
    pause
    exit /b 1
)

endlocal
