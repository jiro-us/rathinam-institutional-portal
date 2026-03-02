$backendPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $backendPath
Write-Host "Starting Backend Server on Port 3001..." -ForegroundColor Green
node server.js
