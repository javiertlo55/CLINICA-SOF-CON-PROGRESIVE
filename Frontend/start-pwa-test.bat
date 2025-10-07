@echo off
echo ========================================
echo    INICIANDO PRUEBA PWA - ClinicSoft
echo ========================================
echo.

echo [1/4] Verificando Node.js...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ❌ Node.js no encontrado. Instala Node.js primero.
    pause
    exit /b 1
)
echo ✅ Node.js encontrado

echo.
echo [2/4] Verificando archivos PWA...
node verify-pwa-complete.js
if %errorlevel% neq 0 (
    echo ❌ Error en verificación PWA
    pause
    exit /b 1
)

echo.
echo [3/4] Instalando dependencias...
if not exist node_modules (
    echo 📦 Instalando dependencias...
    npm install
    if %errorlevel% neq 0 (
        echo ❌ Error instalando dependencias
        pause
        exit /b 1
    )
) else (
    echo ✅ Dependencias ya instaladas
)

echo.
echo [4/4] Iniciando servidor de desarrollo...
echo.
echo 🚀 Servidor iniciando en http://localhost:3000
echo 📱 Abre http://localhost:3000/test-pwa-live.html para probar PWA
echo.
echo Presiona Ctrl+C para detener el servidor
echo.

npm run dev
