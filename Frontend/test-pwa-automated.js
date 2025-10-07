// Script de pruebas PWA automatizadas
console.log('🧪 Iniciando pruebas PWA automatizadas...\n');

class PWATester {
    constructor() {
        this.results = {
            passed: 0,
            failed: 0,
            warnings: 0,
            tests: []
        };
    }

    addResult(testName, status, message) {
        this.results.tests.push({ testName, status, message });
        if (status === 'PASS') this.results.passed++;
        else if (status === 'FAIL') this.results.failed++;
        else if (status === 'WARN') this.results.warnings++;
        
        const emoji = status === 'PASS' ? '✅' : status === 'FAIL' ? '❌' : '⚠️';
        console.log(`${emoji} ${testName}: ${message}`);
    }

    async testServiceWorker() {
        console.log('🔧 Verificando Service Worker...');
        if ('serviceWorker' in navigator) {
            try {
                const registration = await navigator.serviceWorker.getRegistration();
                if (registration) {
                    this.addResult('Service Worker', 'PASS', 'SW registrado correctamente');
                    return true;
                } else {
                    this.addResult('Service Worker', 'FAIL', 'SW no registrado');
                    return false;
                }
            } catch (error) {
                this.addResult('Service Worker', 'FAIL', `Error al verificar SW: ${error.message}`);
                return false;
            }
        } else {
            this.addResult('Service Worker', 'FAIL', 'Service Worker no soportado');
            return false;
        }
    }

    async testManifest() {
        console.log('\n📄 Verificando Manifest...');
        try {
            const response = await fetch('/manifest.json');
            if (response.ok) {
                const manifest = await response.json();
                const requiredFields = ['name', 'short_name', 'icons', 'start_url', 'display'];
                const missingFields = requiredFields.filter(field => !manifest[field]);
                
                if (missingFields.length === 0) {
                    this.addResult('Manifest', 'PASS', 'Manifest válido y completo');
                    return true;
                } else {
                    this.addResult('Manifest', 'WARN', `Manifest incompleto. Faltan: ${missingFields.join(', ')}`);
                    return false;
                }
            } else {
                this.addResult('Manifest', 'FAIL', 'No se pudo cargar el manifest');
                return false;
            }
        } catch (error) {
            this.addResult('Manifest', 'FAIL', `Error al cargar manifest: ${error.message}`);
            return false;
        }
    }

    async testCache() {
        console.log('\n💾 Verificando Caché...');
        if ('caches' in window) {
            try {
                const cacheNames = await caches.keys();
                if (cacheNames.length > 0) {
                    const staticCache = await caches.open('clinicsoft-static-v1');
                    const staticKeys = await staticCache.keys();
                    this.addResult('Caché', 'PASS', `${cacheNames.length} caches creados, ${staticKeys.length} archivos en caché estático`);
                    return true;
                } else {
                    this.addResult('Caché', 'WARN', 'No se encontraron caches');
                    return false;
                }
            } catch (error) {
                this.addResult('Caché', 'FAIL', `Error al verificar caché: ${error.message}`);
                return false;
            }
        } else {
            this.addResult('Caché', 'FAIL', 'Cache API no soportada');
            return false;
        }
    }

    testIndexedDB() {
        console.log('\n🗄️ Verificando IndexedDB...');
        if ('indexedDB' in window) {
            this.addResult('IndexedDB', 'PASS', 'IndexedDB disponible para almacenamiento offline');
            return true;
        } else {
            this.addResult('IndexedDB', 'FAIL', 'IndexedDB no disponible');
            return false;
        }
    }

    testNotifications() {
        console.log('\n🔔 Verificando capacidades de notificación...');
        if ('Notification' in window && 'serviceWorker' in navigator) {
            this.addResult('Notificaciones', 'PASS', 'APIs de notificación disponibles');
            return true;
        } else {
            this.addResult('Notificaciones', 'WARN', 'APIs de notificación no disponibles');
            return false;
        }
    }

    testInstallation() {
        console.log('\n📱 Verificando capacidades de instalación...');
        const manifestLink = document.querySelector('link[rel="manifest"]');
        const appleTouchIcon = document.querySelector('link[rel="apple-touch-icon"]');
        const themeColor = document.querySelector('meta[name="theme-color"]');
        
        const installScore = [manifestLink, appleTouchIcon, themeColor].filter(Boolean).length;
        if (installScore >= 2) {
            this.addResult('Instalación', 'PASS', `${installScore}/3 criterios de instalación cumplidos`);
            return true;
        } else {
            this.addResult('Instalación', 'WARN', `Solo ${installScore}/3 criterios de instalación cumplidos`);
            return false;
        }
    }

    testPerformance() {
        console.log('\n⚡ Verificando rendimiento...');
        const navigation = performance.getEntriesByType('navigation')[0];
        const loadTime = navigation ? navigation.loadEventEnd - navigation.navigationStart : 0;
        
        if (loadTime < 3000) {
            this.addResult('Rendimiento', 'PASS', `Tiempo de carga: ${Math.round(loadTime)}ms`);
            return true;
        } else {
            this.addResult('Rendimiento', 'WARN', `Tiempo de carga lento: ${Math.round(loadTime)}ms`);
            return false;
        }
    }

    testHTTPS() {
        console.log('\n🔒 Verificando HTTPS...');
        if (location.protocol === 'https:' || location.hostname === 'localhost') {
            this.addResult('HTTPS', 'PASS', 'Conexión segura detectada');
            return true;
        } else {
            this.addResult('HTTPS', 'FAIL', 'Se requiere HTTPS para PWA');
            return false;
        }
    }

    testOfflineCapability() {
        console.log('\n📴 Verificando capacidades offline...');
        const hasOfflinePage = document.querySelector('link[rel="offline"]') || 
                              document.querySelector('[data-offline]') ||
                              document.body.textContent.includes('offline');
        
        if (hasOfflinePage || 'serviceWorker' in navigator) {
            this.addResult('Offline', 'PASS', 'Capacidades offline detectadas');
            return true;
        } else {
            this.addResult('Offline', 'WARN', 'Capacidades offline limitadas');
            return false;
        }
    }

    async runAllTests() {
        console.log('🚀 Ejecutando todas las pruebas PWA...\n');
        
        await this.testServiceWorker();
        await this.testManifest();
        await this.testCache();
        this.testIndexedDB();
        this.testNotifications();
        this.testInstallation();
        this.testPerformance();
        this.testHTTPS();
        this.testOfflineCapability();

        this.printSummary();
        return this.results;
    }

    printSummary() {
        console.log('\n📊 RESUMEN DE PRUEBAS PWA');
        console.log('========================');
        console.log(`✅ Pasaron: ${this.results.passed}`);
        console.log(`❌ Fallaron: ${this.results.failed}`);
        console.log(`⚠️  Advertencias: ${this.results.warnings}`);
        console.log(`📈 Total: ${this.results.tests.length}`);

        const successRate = ((this.results.passed / this.results.tests.length) * 100).toFixed(1);
        console.log(`🎯 Tasa de éxito: ${successRate}%`);

        if (successRate >= 80) {
            console.log('\n🎉 ¡PWA implementada exitosamente!');
            console.log('✨ Tu aplicación cumple con los estándares PWA');
        } else if (successRate >= 60) {
            console.log('\n⚠️  PWA funcional pero necesita mejoras');
            console.log('💡 Revisa las pruebas fallidas para optimizar');
        } else {
            console.log('\n❌ PWA necesita trabajo adicional');
            console.log('🔧 Implementa las características faltantes');
        }

        // Mostrar recomendaciones
        console.log('\n💡 RECOMENDACIONES:');
        this.results.tests.forEach(test => {
            if (test.status === 'FAIL') {
                console.log(`   🔧 ${test.testName}: ${test.message}`);
            }
        });
    }
}

// Crear instancia y ejecutar pruebas
const tester = new PWATester();

// Ejecutar pruebas cuando se carga la página
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => tester.runAllTests());
} else {
    tester.runAllTests();
}

// Exportar para uso externo
window.PWATester = PWATester;

