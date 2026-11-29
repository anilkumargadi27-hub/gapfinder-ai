@echo off
echo ==========================================================
echo    GapFinder AI -- Find What the Student Doesn't Know
echo ==========================================================
echo Starting FastAPI Backend and Vite Frontend...

cd /d "%~dp0backend"
start "GapFinder AI Backend" cmd /k "python -m uvicorn app.main:app --host 127.0.0.1 --port 8000 --reload"

cd /d "%~dp0frontend"
start "GapFinder AI Frontend" cmd /k "npm run dev -- --host 127.0.0.1 --port 5173"

echo.
echo Services launched in separate windows:
echo   - Frontend: http://localhost:5173
echo   - Backend:  http://localhost:8000
echo   - Swagger:  http://localhost:8000/api/docs
echo   - Demo:     student@demo.com / demo123
echo ==========================================================
