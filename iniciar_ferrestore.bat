@echo off
cd /d "%~dp0"
chcp 65001 >nul
title FerreStore Global — Backend + Frontend (ACA Ingeniería Web)
echo =====================================================================
echo   INICIANDO FERRESTORE GLOBAL (PostgreSQL + API Express + React)
echo =====================================================================
echo.
echo [1/3] Iniciando PostgreSQL (puerto 5433) si estaba apagado...
if exist "%~dp0..\ACA_BasesDeDatos\scripts_dba\dba_manager.ps1" (
    powershell -ExecutionPolicy Bypass -File "%~dp0..\ACA_BasesDeDatos\scripts_dba\dba_manager.ps1" -Action start >nul
)
echo [2/3] Verificando datos en ferrestore_db...
call npm --prefix "%~dp0backend" run seed
echo [3/3] Abriendo Backend (http://localhost:4100) y Frontend (http://localhost:5175)...
start "FerreStore API Backend" cmd /k "cd /d %~dp0backend && npm start"
timeout /t 2 /nobreak >nul
start "" "http://localhost:5175"
start "" "http://localhost:4100/api-docs"
cd /d "%~dp0frontend"
npm run dev
