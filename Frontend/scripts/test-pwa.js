// Script de pruebas automatizadas para PWA
import { chromium } from 'playwright';

const BASE_URL = 'http://localhost:3000';

async function runPWATests() {
  console.log('🧪 Iniciando pruebas PWA...\n');
  
  const browser = await chromium.launch({ headless: false });
  const context = await browser.newContext();
  const page = await context.newPage();

  const results = {
    passed: 0,
    failed: 0,
    warnings: 0,
    tests: []
  };

  // Función para agregar resultado
  function addResult(testName, status, message) {
    results.tests.push({ testName, status, message });
    if (status === 'PASS') results.passed++;
    else if (status === 'FAIL') results.failed++;
    else if (status === 'WARN') results.warnings++;
    
    const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
    console.log(`${emoji} ${testName}: ${message}`);
  }

  try {
    // 1. Cargar la aplicación
    console.log('📱 Cargando aplicación...');
    await page.goto(BASE_URL);
    await page.waitForLoadState('networkidle');

    // 2. Verificar Service Worker
    console.log('\n🔧 Verificando Service Worker...');
    const swRegistered = await page.evaluate(async () => {
      if ('serviceWorker' in navigator) {
        const registration = await navigator.serviceWorker.getRegistration();
        return !!registration;
      }
      return false;
    });
    
    if (swRegistered) {
      addResult('Service Worker', 'PASS', 'SW registrado correctamente');
    } else {
      addResult('Service Worker', 'FAIL', 'SW no registrado');
    }

    // 3. Verificar Manifest
    console.log('\n📄 Verificando Manifest...');
    const manifestValid = await page.evaluate(async () => {
      try {
        const response = await fetch('/manifest.json');
        if (response.ok) {
          const manifest = await response.json();
          return manifest.name && manifest.short_name && manifest.icons;
        }
        return false;
      } catch {
        return false;
      }
    });

    if (manifestValid) {
      addResult('Manifest', 'PASS', 'Manifest válido y completo');
    } else {
      addResult('Manifest', 'FAIL', 'Manifest inválido o incompleto');
    }

    // 4. Verificar Caché
    console.log('\n💾 Verificando Caché...');
    const cacheInfo = await page.evaluate(async () => {
      if ('caches' in window) {
        const cacheNames = await caches.keys();
        const staticCache = await caches.open('clinicsoft-static-v1');
        const staticKeys = await staticCache.keys();
        return { cacheNames, staticKeysCount: staticKeys.length };
      }
      return null;
    });

    if (cacheInfo && cacheInfo.cacheNames.length > 0) {
      addResult('Caché', 'PASS', `${cacheInfo.cacheNames.length} caches creados, ${cacheInfo.staticKeysCount} archivos en caché estático`);
    } else {
      addResult('Caché', 'FAIL', 'No se encontraron caches');
    }

    // 5. Prueba de Modo Offline
    console.log('\n📴 Probando modo offline...');
    
    // Simular offline
    await context.setOffline(true);
    await page.reload();
    await page.waitForLoadState('networkidle');

    const offlineWorking = await page.evaluate(() => {
      // Verificar que la página cargue sin errores críticos
      return !document.querySelector('[data-testid="error"]') && 
             document.body.textContent.includes('ClinicSoft');
    });

    if (offlineWorking) {
      addResult('Modo Offline', 'PASS', 'App funciona correctamente offline');
    } else {
      addResult('Modo Offline', 'FAIL', 'App no funciona offline');
    }

    // Restaurar conexión
    await context.setOffline(false);

    // 6. Verificar Indicadores PWA
    console.log('\n📊 Verificando indicadores PWA...');
    const pwaIndicators = await page.evaluate(() => {
      const statusElement = document.querySelector('[data-testid="pwa-status"]');
      const onlineIndicator = document.querySelector('[data-testid="online-indicator"]');
      return { statusElement: !!statusElement, onlineIndicator: !!onlineIndicator };
    });

    if (pwaIndicators.statusElement || pwaIndicators.onlineIndicator) {
      addResult('Indicadores PWA', 'PASS', 'Indicadores PWA presentes');
    } else {
      addResult('Indicadores PWA', 'WARN', 'Indicadores PWA no encontrados');
    }

    // 7. Verificar Capacidades de Instalación
    console.log('\n📱 Verificando capacidades de instalación...');
    const installCapabilities = await page.evaluate(() => {
      const manifestLink = document.querySelector('link[rel="manifest"]');
      const appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
      const themeColor = document.querySelector('meta[name="theme-color"]');
      
      return {
        manifest: !!manifestLink,
        appleIcon: !!appleTouchIcon,
        themeColor: !!themeColor
      };
    });

    const installScore = Object.values(installCapabilities).filter(Boolean).length;
    if (installScore >= 2) {
      addResult('Instalación', 'PASS', `${installScore}/3 criterios de instalación cumplidos`);
    } else {
      addResult('Instalación', 'WARN', `Solo ${installScore}/3 criterios de instalación cumplidos`);
    }

    // 8. Prueba de Rendimiento
    console.log('\n⚡ Verificando rendimiento...');
    const performance = await page.evaluate(() => {
      const navigation = performance.getEntriesByType('navigation')[0];
      const loadTime = navigation ? navigation.loadEventEnd - navigation.navigationStart : 0;
      
      const paintEntries = performance.getEntriesByType('paint');
      const firstPaint = paintEntries.find(entry => entry.name === 'first-paint');
      const firstContentfulPaint = paintEntries.find(entry => entry.name === 'first-contentful-paint');
      
      return {
        loadTime: Math.round(loadTime),
        firstPaint: firstPaint ? Math.round(firstPaint.startTime) : null,
        firstContentfulPaint: firstContentfulPaint ? Math.round(firstContentfulPaint.startTime) : null
      };
    });

    if (performance.loadTime < 3000) {
      addResult('Rendimiento', 'PASS', `Tiempo de carga: ${performance.loadTime}ms`);
    } else {
      addResult('Rendimiento', 'WARN', `Tiempo de carga lento: ${performance.loadTime}ms`);
    }

    // 9. Verificar IndexedDB
    console.log('\n🗄️ Verificando IndexedDB...');
    const indexedDBSupport = await page.evaluate(() => {
      return 'indexedDB' in window;
    });

    if (indexedDBSupport) {
      addResult('IndexedDB', 'PASS', 'IndexedDB disponible para almacenamiento offline');
    } else {
      addResult('IndexedDB', 'FAIL', 'IndexedDB no disponible');
    }

    // 10. Verificar Notificaciones
    console.log('\n🔔 Verificando capacidades de notificación...');
    const notificationSupport = await page.evaluate(async () => {
      return 'Notification' in window && 'serviceWorker' in navigator;
    });

    if (notificationSupport) {
      addResult('Notificaciones', 'PASS', 'APIs de notificación disponibles');
    } else {
      addResult('Notificaciones', 'WARN', 'APIs de notificación no disponibles');
    }

  } catch (error) {
    addResult('Error General', 'FAIL', `Error durante las pruebas: ${error.message}`);
  } finally {
    await browser.close();
  }

  // Resumen de resultados
  console.log('\n📊 RESUMEN DE PRUEBAS PWA');
  console.log('========================');
  console.log(`✅ Pasaron: ${results.passed}`);
  console.log(`❌ Fallaron: ${results.failed}`);
  console.log(`⚠️  Advertencias: ${results.warnings}`);
  console.log(`📈 Total: ${results.tests.length}`);

  const successRate = ((results.passed / results.tests.length) * 100).toFixed(1);
  console.log(`🎯 Tasa de éxito: ${successRate}%`);

  if (successRate >= 80) {
    console.log('\n🎉 ¡PWA implementada exitosamente!');
  } else if (successRate >= 60) {
    console.log('\n⚠️  PWA funcional pero necesita mejoras');
  } else {
    console.log('\n❌ PWA necesita trabajo adicional');
  }

  return results;
}

// Ejecutar pruebas si se llama directamente
if (import.meta.url === `file://${process.argv[1]}`) {
  runPWATests().catch(console.error);
}

export default runPWATests;
