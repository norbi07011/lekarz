@echo off
echo =========================================
echo  ChemLab AI Studio - Start All Services
echo =========================================
echo.

:: Start RDKit Python Server w tle
echo [1/2] Uruchamiam RDKit Server (port 5001)...
start "RDKit Server" cmd /c "python python_server/rdkit_server.py"

:: Poczekaj chwilę
timeout /t 2 /nobreak >nul

:: Start Frontend
echo [2/2] Uruchamiam Frontend (port 3000)...
npm run dev

pause
