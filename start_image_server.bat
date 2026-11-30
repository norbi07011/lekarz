@echo off
echo ============================================================
echo    ChemLab AI Studio - Lokalny Serwer Generowania Obrazow
echo    Stable Diffusion 2.1 na RTX 3090
echo ============================================================
echo.
echo Uruchamiam serwer na http://localhost:5002 ...
echo (Pierwsze generowanie moze trwac dluzej - ladowanie modelu ~5GB)
echo.
cd /d "%~dp0"
python local_image_server.py
pause
