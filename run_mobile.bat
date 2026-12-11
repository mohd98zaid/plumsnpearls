@echo off
title Plums and Pearls - Mobile App
cd /d "%~dp0mobile"
echo ========================================================
echo  Plums and Pearls FZE LLC - Mobile Application Server
echo ========================================================
echo.
echo Starting Expo Development Server...
call npx expo start
pause
