import { useState, useEffect } from 'react';

export const usePWA = () => {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [isInstalled, setIsInstalled] = useState(false);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [needRefresh, setNeedRefresh] = useState(false);
  const [swRegistration, setSwRegistration] = useState(null);

  // Registrar Service Worker manualmente
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.register('/sw.js')
        .then((registration) => {
          console.log('PWA: Service Worker registrado exitosamente');
          setSwRegistration(registration);
          
          // Verificar si hay actualizaciones
          registration.addEventListener('updatefound', () => {
            console.log('PWA: Nueva versión encontrada');
            const newWorker = registration.installing;
            if (newWorker) {
              newWorker.addEventListener('statechange', () => {
                if (newWorker.state === 'installed') {
                  if (navigator.serviceWorker.controller) {
                    console.log('PWA: Nueva versión instalada, esperando activación');
                    setNeedRefresh(true);
                  } else {
                    console.log('PWA: Service Worker instalado por primera vez');
                  }
                }
              });
            }
          });

          // Verificar si ya hay una actualización esperando
          if (registration.waiting) {
            console.log('PWA: Hay una actualización esperando');
            setNeedRefresh(true);
          }
        })
        .catch((error) => {
          console.error('PWA: Error registrando Service Worker:', error);
        });
    } else {
      console.log('PWA: Service Worker no soportado en este navegador');
    }
  }, []);

  // Detectar estado de conexión
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Detectar si la app está instalada
  useEffect(() => {
    // Verificar si está en modo standalone (instalada)
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
    }

    // Detectar evento de instalación
    const handleBeforeInstallPrompt = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      console.log('PWA: Install prompt disponible');
    };

    // Detectar si ya está instalada
    const handleAppInstalled = () => {
      setIsInstalled(true);
      setDeferredPrompt(null);
      console.log('PWA: App instalada exitosamente');
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
    };
  }, []);

  // Función para instalar la app
  const installApp = async () => {
    if (deferredPrompt) {
      try {
        deferredPrompt.prompt();
        const { outcome } = await deferredPrompt.userChoice;
        console.log(`PWA: Usuario ${outcome === 'accepted' ? 'aceptó' : 'rechazó'} la instalación`);
        
        if (outcome === 'accepted') {
          setIsInstalled(true);
        }
        
        setDeferredPrompt(null);
      } catch (error) {
        console.error('PWA: Error durante la instalación:', error);
      }
    } else {
      console.log('PWA: No hay prompt de instalación disponible');
    }
  };

  // Función para actualizar la app
  const updateApp = () => {
    if (swRegistration && swRegistration.waiting) {
      console.log('PWA: Aplicando actualización...');
      swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      
      // Esperar un momento antes de recargar
      setTimeout(() => {
        window.location.reload();
      }, 100);
    } else {
      console.log('PWA: No hay actualizaciones pendientes');
      window.location.reload();
    }
  };

  return {
    isOnline,
    isInstalled,
    canInstall: !!deferredPrompt,
    needRefresh,
    installApp,
    updateApp,
    setNeedRefresh,
  };
};
