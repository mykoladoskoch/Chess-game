@echo off
REM Chess Game Launcher - Windows Batch File
REM Double-click this file to start the chess game

echo.
echo ========================================
echo    Fantasy Chess Game Launcher
echo ========================================
echo.
echo Starting local server...
echo.

REM Check if Python is installed
python --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: Python is not installed or not in PATH
    echo Please install Python from https://www.python.org/
    echo.
    pause
    exit /b 1
)

REM Run the Python launcher
python run_chess.py

REM If the script exits, pause so user can see any error messages
pause
