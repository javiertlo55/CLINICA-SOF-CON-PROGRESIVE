// Script de pruebas PWA simple
console.log('🧪 Iniciando pruebas PWA...\n');

const results = {
  passed: 0,
  failed: 0,
  warnings: 0,
  tests: []
};

function addResult(testName, status, message) {
  results.tests.push({ testName, status, message });
  if (status === 'PASS') results.passed++;
  else if (status === 'FAIL') results.failed++;
  else if (status === 'WARN') results.warnings++;
  
  const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
  console.log(`${emoji} ${testName}: ${message}`);
}

async function runPWATests() {
  try {
    // 1. Verificar Service Worker
    console.log('🔧 Verificando Service Worker...');
    if ('serviceWorker' in navigator) {
      try {
        const registration = await navigator.serviceWorker.getRegistration();
        if (registration) {
          addResult('Service Worker', 'PASS', 'SW registrado correctamente');
        } else {
          addResult('Service Worker', 'FAIL', 'SW no registrado');
        }
      } catch (error) {
        addResult('Service Worker', 'FAIL', `Error al verificar SW: ${error.message}`);
      }
    } else {
      addResult('Service Worker', 'FAIL', 'Service Worker no soportado');
    }

    // 2. Verificar Manifest
    console.log('\n📄 Verificando Manifest...');
    try {
      const response = await fetch('/manifest.json');
      if (response.ok) {
        const manifest = await response.json();
        if (manifest.name && manifest.short_name && manifest.icons) {
          addResult('Manifest', 'PASS', 'Manifest válido y completo');
        } else {
          addResult('Manifest', 'FAIL', 'Manifest incompleto');
        }
      } else {
        addResult('Manifest', 'FAIL', 'No se pudo cargar el manifest');
      }
    } catch (error) {
      addResult('Manifest', 'FAIL', `Error al cargar manifest: ${error.message}`);
    }

    // 3. Verificar Caché
    console.log('\n💾 Verificando Caché...');
    if ('caches' in window) {
      try {
        const cacheNames = await caches.keys();
        if (cacheNames.length > 0) {
          const staticCache = await caches.open('clinicsoft-static-v1');
          const staticKeys = await staticCache.keys();
          addResult('Caché', 'PASS', `${cacheNames.length} caches creados, ${staticKeys.length} archivos en caché estático`);
        } else {
          addResult('Caché', 'WARN', 'No se encontraron caches');
        }
      } catch (error) {
        addResult('Caché', 'FAIL', `Error al verificar caché: ${error.message}`);
      }
    } else {
      addResult('Caché', 'FAIL', 'Cache API no soportada');
    }

    // 4. Verificar IndexedDB
    console.log('\n🗄️ Verificando IndexedDB...');
    if ('indexedDB' in window) {
      addResult('IndexedDB', 'PASS', 'IndexedDB disponible para almacenamiento offline');
    } else {
      addResult('IndexedDB', 'FAIL', 'IndexedDB no disponible');
    }

    // 5. Verificar Notificaciones
    console.log('\n🔔 Verificando capacidades de notificación...');
    if ('Notification' in window && 'serviceWorker' in navigator) {
      addResult('Notificaciones', 'PASS', 'APIs de notificación disponibles');
    } else {
      addResult('Notificaciones', 'WARN', 'APIs de notificación no disponibles');
    }

    // 6. Verificar Capacidades de Instalación
    console.log('\n📱 Verificando capacidades de instalación...');
    const manifestLink = document.querySelector('link[rel="manifest"]');
    const appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
    const themeColor = document.querySelector('meta[name="theme-color"]');
    
    const installScore = [manifestLink, appleTouchIcon, themeColor].filter(Boolean).length;
    if (installScore >= 2) {
      addResult('Instalación', 'PASS', `${installScore}/3 criterios de instalación cumplidos`);
    } else {
      addResult('Instalación', 'WARN', `Solo ${installScore}/3 criterios de instalación cumplidos`);
    }

    // 7. Verificar Rendimiento
    console.log('\n⚡ Verificando rendimiento...');
    const navigation = performance.getEntriesByType('navigation')[0];
    const loadTime = navigation ? navigation.loadEventEnd - navigation.navigationStart : 0;
    
    if (loadTime < 3000) {
      addResult('Rendimiento', 'PASS', `Tiempo de carga: ${Math.round(loadTime)}ms`);
    } else {
      addResult('Rendimiento', 'WARN', `Tiempo de carga lento: ${Math.round(loadTime)}ms`);
    }

    // 8. Verificar HTTPS
    console.log('\n🔒 Verificando HTTPS...');
    if (location.protocol === 'https:' || location.hostname === 'localhost') {
      addResult('HTTPS', 'PASS', 'Conexión segura detectada');
    } else {
      addResult('HTTPS', 'FAIL', 'Se requiere HTTPS para PWA');
    }

  } catch (error) {
    addResult('Error General', 'FAIL', `Error durante las pruebas: ${error.message}`);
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

// Ejecutar pruebas cuando se carga la página
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', runPWATests);
} else {
  runPWATests();
}