@echo off
title FinOpsFlow Launcher

start "FinOpsFlow Backend" /D "%~dp0backend" cmd /k ""%~dp0backend\.venv\Scripts\python.exe" -m uvicorn main:app --reload"

start "FinOpsFlow Frontend" /D "%~dp0frontend" cmd /k "npm run dev"

timeout /t 5 >nul
start "" "http://localhost:5173/"