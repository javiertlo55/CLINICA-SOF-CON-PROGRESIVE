import React from 'react';
import { 
  WifiSlashIcon, 
  CloudArrowDownIcon,
  ArrowPathIcon,
  CheckCircleIcon 
} from '@heroicons/react/24/outline';

const OfflinePage = () => {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="mb-8">
          <WifiSlashIcon className="w-24 h-24 text-gray-400 mx-auto mb-4" />
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Sin conexión
          </h1>
          <p className="text-gray-600">
            No tienes conexión a internet, pero puedes seguir usando la aplicación
          </p>
        </div>

        <div className="bg-white rounded-lg shadow-md p-6 mb-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">
            Funciones disponibles offline
          </h2>
          
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">Ver datos guardados localmente</span>
            </div>
            
            <div className="flex items-center gap-3">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">Crear nuevos registros</span>
            </div>
            
            <div className="flex items-center gap-3">
              <CheckCircleIcon className="w-5 h-5 text-green-500" />
              <span className="text-gray-700">Editar información existente</span>
            </div>
            
            <div className="flex items-center gap-3">
              <CloudArrowDownIcon className="w-5 h-5 text-blue-500" />
              <span className="text-gray-700">Los cambios se sincronizarán automáticamente</span>
            </div>
          </div>
        </div>

        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <ArrowPathIcon className="w-5 h-5 text-blue-600" />
            <span className="font-medium text-blue-900">Sincronización automática</span>
          </div>
          <p className="text-sm text-blue-700">
            Cuando se restaure la conexión, todos los cambios se sincronizarán automáticamente con el servidor.
          </p>
        </div>

        <div className="mt-6">
          <button
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ArrowPathIcon className="w-4 h-4" />
            Reintentar conexión
          </button>
        </div>
      </div>
    </div>
  );
};

export default OfflinePage;
