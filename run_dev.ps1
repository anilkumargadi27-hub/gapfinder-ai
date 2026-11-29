# GapFinder AI — Local Development Startup Script (PowerShell)
# Tagline: Discover Your Gaps. Master Your Knowledge.

Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "   GapFinder AI — Find What the Student Doesn't Know" -ForegroundColor Cyan
Write-Host "==========================================================" -ForegroundColor Cyan
Write-Host "Starting FastAPI Backend and Vite Frontend servers..." -ForegroundColor Green

$ScriptDir = Split-Path -Parent $MyInvocation.MyCommand.Path

# 1. Start Backend in new PowerShell window
Write-Host "Launching Backend on http://127.0.0.1:8000 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir\backend'; python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

# 2. Start Frontend in new PowerShell window
Write-Host "Launching Frontend on http://127.0.0.1:5173 ..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$ScriptDir\frontend'; npm run dev -- --host 127.0.0.1 --port 5173"

Write-Host ""
Write-Host "Services starting up:" -ForegroundColor Green
Write-Host "  -> Frontend App:       http://localhost:5173" -ForegroundColor White
Write-Host "  -> Backend API:        http://localhost:8000" -ForegroundColor White
Write-Host "  -> Swagger Docs:       http://localhost:8000/api/docs" -ForegroundColor White
Write-Host "  -> Demo Credentials:   student@demo.com / demo123 (or 1-click 'Try Judge Demo')" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Cyan
