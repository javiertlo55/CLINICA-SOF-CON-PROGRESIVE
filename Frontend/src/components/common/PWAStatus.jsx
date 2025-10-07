import React from 'react';
import { usePWA } from '../../hooks/usePWA';
import { 
  WifiIcon, 
  WifiSlashIcon, 
  CloudArrowDownIcon,
  DevicePhoneMobileIcon,
  ArrowPathIcon
} from '@heroicons/react/24/outline';
import { toast } from 'react-hot-toast';

const PWAStatus = () => {
  const { 
    isOnline, 
    isInstalled, 
    canInstall, 
    needRefresh, 
    installApp, 
    updateApp 
  } = usePWA();

  const handleInstall = async () => {
    try {
      await installApp();
      toast.success('¡App instalada correctamente!');
    } catch (error) {
      toast.error('Error al instalar la app');
    }
  };

  const handleUpdate = () => {
    updateApp();
    toast.success('Actualizando app...');
  };

  return (
    <div className="fixed top-4 right-4 z-50 space-y-2">
      {/* Indicador de conexión */}
      <div className={`flex items-center gap-2 px-3 py-2 rounded-lg shadow-lg ${
        isOnline 
          ? 'bg-green-100 text-green-800 border border-green-200' 
          : 'bg-red-100 text-red-800 border border-red-200'
      }`}>
        {isOnline ? (
          <WifiIcon className="w-5 h-5" />
        ) : (
          <WifiSlashIcon className="w-5 h-5" />
        )}
        <span className="text-sm font-medium">
          {isOnline ? 'En línea' : 'Sin conexión'}
        </span>
      </div>

      {/* Botón de instalación */}
      {canInstall && !isInstalled && (
        <button
          onClick={handleInstall}
          className="flex items-center gap-2 px-3 py-2 bg-blue-100 text-blue-800 border border-blue-200 rounded-lg shadow-lg hover:bg-blue-200 transition-colors"
        >
          <DevicePhoneMobileIcon className="w-5 h-5" />
          <span className="text-sm font-medium">Instalar App</span>
        </button>
      )}

      {/* Botón de actualización */}
      {needRefresh && (
        <button
          onClick={handleUpdate}
          className="flex items-center gap-2 px-3 py-2 bg-orange-100 text-orange-800 border border-orange-200 rounded-lg shadow-lg hover:bg-orange-200 transition-colors"
        >
          <ArrowPathIcon className="w-5 h-5" />
          <span className="text-sm font-medium">Actualizar</span>
        </button>
      )}

      {/* Indicador de modo offline */}
      {!isOnline && (
        <div className="flex items-center gap-2 px-3 py-2 bg-yellow-100 text-yellow-800 border border-yellow-200 rounded-lg shadow-lg">
          <CloudArrowDownIcon className="w-5 h-5" />
          <span className="text-sm font-medium">Modo offline activo</span>
        </div>
      )}
    </div>
  );
};

export default PWAStatus;
