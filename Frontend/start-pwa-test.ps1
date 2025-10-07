# Script PowerShell para iniciar prueba PWA
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "    INICIANDO PRUEBA PWA - ClinicSoft" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "[1/4] Verificando Node.js..." -ForegroundColor Yellow
try {
    $nodeVersion = node --version
    Write-Host "✅ Node.js encontrado: $nodeVersion" -ForegroundColor Green
} catch {
    Write-Host "❌ Node.js no encontrado. Instala Node.js primero." -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host ""
Write-Host "[2/4] Verificando archivos PWA..." -ForegroundColor Yellow
try {
    node verify-pwa-complete.js
    if ($LASTEXITCODE -ne 0) {
        throw "Error en verificación PWA"
    }
} catch {
    Write-Host "❌ Error en verificación PWA" -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
    exit 1
}

Write-Host ""
Write-Host "[3/4] Verificando dependencias..." -ForegroundColor Yellow
if (-not (Test-Path "node_modules")) {
    Write-Host "📦 Instalando dependencias..." -ForegroundColor Blue
    try {
        npm install
        if ($LASTEXITCODE -ne 0) {
            throw "Error instalando dependencias"
        }
    } catch {
        Write-Host "❌ Error instalando dependencias" -ForegroundColor Red
        Read-Host "Presiona Enter para salir"
        exit 1
    }
} else {
    Write-Host "✅ Dependencias ya instaladas" -ForegroundColor Green
}

Write-Host ""
Write-Host "[4/4] Iniciando servidor de desarrollo..." -ForegroundColor Yellow
Write-Host ""
Write-Host "🚀 Servidor iniciando en http://localhost:3000" -ForegroundColor Green
Write-Host "📱 Abre http://localhost:3000/test-pwa-live.html para probar PWA" -ForegroundColor Cyan
Write-Host ""
Write-Host "Presiona Ctrl+C para detener el servidor" -ForegroundColor Yellow
Write-Host ""

try {
    npm run dev
} catch {
    Write-Host "❌ Error iniciando servidor" -ForegroundColor Red
    Read-Host "Presiona Enter para salir"
}
