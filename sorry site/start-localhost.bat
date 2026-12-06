@echo off
setlocal
cd /d "%~dp0"
echo Starting local server for MARINE site...
echo Open: http://localhost:8000
echo Press Ctrl+C to stop.
echo.
REM Try Python 3
where python >nul 2>nul
if %ERRORLEVEL%==0 (
  python -m http.server 8000
  goto :eof
)
REM Try Python launcher
where py >nul 2>nul
if %ERRORLEVEL%==0 (
  py -m http.server 8000
  goto :eof
)
echo Python not found. Install Python or use Node: npx serve -l 8000
pause
