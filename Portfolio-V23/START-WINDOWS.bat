@echo off
cd /d "%~dp0"
where py >nul 2>&1
if not errorlevel 1 (
  py -3 server.py --open
  if not errorlevel 1 exit /b
)
where python >nul 2>&1
if not errorlevel 1 (
  python server.py --open
  if not errorlevel 1 exit /b
)
echo Python 3 is unavailable or the server could not start.
echo Opening the offline portfolio instead.
start "" "%~dp0index.html"
pause
