// Script para reiniciar y verificar PWA
console.log('🔄 Reiniciando PWA...');

// Limpiar todos los caches
if ('caches' in window) {
    caches.keys().then(cacheNames => {
        console.log('🗑️ Limpiando caches:', cacheNames);
        return Promise.all(
            cacheNames.map(cacheName => {
                console.log('Eliminando cache:', cacheName);
                return caches.delete(cacheName);
            })
        );
    }).then(() => {
        console.log('✅ Caches limpiados');
        
        // Desregistrar service worker
        if ('serviceWorker' in navigator) {
            navigator.serviceWorker.getRegistrations().then(registrations => {
                console.log('📝 Service Workers registrados:', registrations.length);
                
                return Promise.all(
                    registrations.map(registration => {
                        console.log('Desregistrando SW:', registration.scope);
                        return registration.unregister();
                    })
                );
            }).then(() => {
                console.log('✅ Service Workers desregistrados');
                
                // Recargar página para registrar nuevo SW
                console.log('🔄 Recargando página...');
                setTimeout(() => {
                    window.location.reload();
                }, 1000);
            });
        } else {
            console.log('❌ Service Worker no soportado');
            window.location.reload();
        }
    });
} else {
    console.log('❌ Cache API no soportado');
    window.location.reload();
}
