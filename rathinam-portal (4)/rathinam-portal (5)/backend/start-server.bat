@echo off
cd /d "%~dp0"
start "Backend Server Port 3001" node server.js
echo Backend server started on port 3001
timeout /t 2 /nobreak
