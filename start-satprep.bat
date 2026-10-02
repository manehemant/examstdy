@echo off
cd /d "%~dp0"

rem Only start a new server if port 5500 isn't already serving
curl -s -o nul -w "%%{http_code}" http://localhost:5500/index.html > "%TEMP%\satprep_check.txt" 2>nul
set /p STATUS=<"%TEMP%\satprep_check.txt"
del "%TEMP%\satprep_check.txt" >nul 2>&1

if not "%STATUS%"=="200" (
    start "SATPrep Server" /min cmd /c "python -m http.server 5500"
    timeout /t 1 /nobreak >nul
)

start "" "http://localhost:5500"
