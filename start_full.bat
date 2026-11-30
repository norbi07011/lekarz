@echo off
REM ====================================================
REM  ChemLab AI Studio - FULL STACK LAUNCHER
REM ====================================================
REM Uruchamia wszystkie serwery Python + Frontend
REM ====================================================

echo.
echo ============================================
echo   ChemLab AI Studio - FULL STACK
echo ============================================
echo.

REM Sprawdź czy Python jest zainstalowany
python --version >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Python nie jest zainstalowany!
    echo Zainstaluj Python 3.10+ z https://python.org
    pause
    exit /b 1
)

REM Sprawdź czy Ollama działa
curl -s http://localhost:11434/api/tags >nul 2>&1
if errorlevel 1 (
    echo [WARN] Ollama nie jest uruchomiona!
    echo Uruchom Ollama Desktop lub: ollama serve
    echo.
)

echo [1/4] Uruchamiam BioLab Server (RAG + DuckDB)...
start "BioLab Server (5002)" cmd /k "cd /d E:\chemlab-ai-studio\python_server && python biolab_server.py"
timeout /t 2 >nul

echo [2/4] Uruchamiam RDKit Server (Wizualizacja)...
start "RDKit Server (5001)" cmd /k "cd /d E:\chemlab-ai-studio\python_server && python rdkit_server.py"
timeout /t 2 >nul

echo [3/4] Uruchamiam Image Generator Server (5003)...
start "Image Server (5003)" cmd /k "cd /d E:\chemlab-ai-studio && python local_image_server.py"
timeout /t 2 >nul

echo [4/4] Uruchamiam Frontend (Vite)...
start "Frontend (5173)" cmd /k "cd /d E:\chemlab-ai-studio && npm run dev"
timeout /t 3 >nul

echo.
echo ============================================
echo   WSZYSTKIE SERWERY URUCHOMIONE!
echo ============================================
echo.
echo  Frontend:    http://localhost:5173
echo  BioLab API:  http://localhost:5002
echo  RDKit API:   http://localhost:5001
echo  Ollama:      http://localhost:11434
echo.
echo  Zamknij okna terminali aby zatrzymac.
echo ============================================

REM Otwórz przeglądarkę
timeout /t 2 >nul
start http://localhost:5173

pause
