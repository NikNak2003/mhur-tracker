@echo off
title MHUR Tracker
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 if exist "%ProgramFiles%\nodejs\npm.cmd" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js isn't installed yet.
  echo Install the LTS version from https://nodejs.org, then double-click Start.bat again.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules (
  echo First run: downloading Electron and the screenshot reader. This takes a minute or two...
  call npm install
  if errorlevel 1 (
    echo.
    echo The download didn't finish. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
call npm start
