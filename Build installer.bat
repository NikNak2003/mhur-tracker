@echo off
title MHUR Tracker - build installer
cd /d "%~dp0"
where npm >nul 2>nul
if errorlevel 1 if exist "%ProgramFiles%\nodejs\npm.cmd" set "PATH=%ProgramFiles%\nodejs;%PATH%"
where npm >nul 2>nul
if errorlevel 1 (
  echo Node.js isn't installed yet. Install the LTS version from https://nodejs.org first.
  start "" https://nodejs.org/en/download
  pause
  exit /b 1
)
if not exist node_modules (
  call npm install
  if errorlevel 1 ( pause & exit /b 1 )
)
echo Building the Windows installer. This takes a few minutes the first time...
call npm run dist
if errorlevel 1 (
  echo.
  echo The build failed. If the error mentions "symbolic link", turn on Developer Mode
  echo ^(Settings, System, For developers^) or right-click this file and Run as administrator.
  pause
  exit /b 1
)
echo.
echo Done. The installer is in the dist folder.
start "" "%~dp0dist"
pause
