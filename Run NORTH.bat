@echo off
setlocal
cd /d "%~dp0"
set "PORT=8765"
set "PY="

rem `if errorlevel` is used instead of %errorlevel% because a parenthesised block
rem expands %errorlevel% before any of its commands run.
where py >nul 2>nul
if not errorlevel 1 set "PY=py"

if not defined PY (
  where python >nul 2>nul
  if not errorlevel 1 set "PY=python"
)

if not defined PY (
  where python3 >nul 2>nul
  if not errorlevel 1 set "PY=python3"
)

if not defined PY (
  echo.
  echo Python 3 was not found on this computer.
  echo Install it from https://www.python.org/downloads/ and run this file again,
  echo or see the "Run it" section of README.md for other options.
  echo.
  pause
  exit /b 1
)

echo Starting NORTH on http://127.0.0.1:%PORT%
echo Keep this window open while you use NORTH. Press Ctrl+C to stop.
echo.
start "" /min cmd /c "timeout /t 2 /nobreak >nul & start http://127.0.0.1:%PORT%"
"%PY%" -m http.server %PORT% --bind 127.0.0.1

if errorlevel 1 (
  echo.
  echo NORTH could not start. Port %PORT% may already be in use by another program.
  echo.
  pause
)
endlocal
