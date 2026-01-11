@echo off
title CoperVault Launcher
color 0A

echo ===================================================
echo   CoperVault - Secure Local Drive
echo   Lancement et Installation automatique...
echo ===================================================
echo.

:: Vérification de Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERREUR] Node.js n'est pas installe !
    echo Veuillez installer Node.js depuis https://nodejs.org/
    pause
    exit
)

echo [1/3] Installation des dependances...
if not exist "node_modules" (
    call npm install
) else (
    echo Dependances deja installees.
)

echo [2/2] Lancement de l'application (Mode Dev)...
echo L'application sera accessible sur http://localhost:3000
echo Ctrl+C pour arreter le serveur.

:: Ouvrir le navigateur après 5 secondes
timeout /t 5 >nul
start http://localhost:3000

call npm run dev
pause
