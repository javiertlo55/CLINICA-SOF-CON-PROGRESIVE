# Script PowerShell para iniciar PWA ClinicSoft
Write-Host "🚀 Iniciando PWA ClinicSoft..." -ForegroundColor Green
Write-Host ""

# Cambiar al directorio Frontend
Set-Location "Frontend"
Write-Host "📁 Cambiando al directorio Frontend..." -ForegroundColor Yellow
Write-Host ""

Write-Host "🌐 Servidor se iniciará en: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🧪 Pruebas PWA en: http://localhost:3000/auto-test.html" -ForegroundColor Cyan
Write-Host "⚡ Pruebas rápidas en: http://localhost:3000/quick-test.html" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Red
Write-Host ""

# Ejecutar el servidor Python
python start-server.py
