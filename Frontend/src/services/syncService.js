import api from './api';
import offlineStorage from './offlineStorage';
import { toast } from 'react-hot-toast';

class SyncService {
  constructor() {
    this.isOnline = navigator.onLine;
    this.syncInProgress = false;
    this.setupEventListeners();
  }

  setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncPendingData();
      toast.success('Conexión restaurada. Sincronizando datos...');
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
      toast.error('Sin conexión. Los datos se guardarán localmente.');
    });
  }

  // Sincronizar datos pendientes
  async syncPendingData() {
    if (!this.isOnline || this.syncInProgress) return;

    this.syncInProgress = true;
    
    try {
      const pendingOperations = await offlineStorage.getPendingSync();
      
      for (const operation of pendingOperations) {
        try {
          await this.syncOperation(operation);
          await offlineStorage.removeFromSyncQueue(operation.id);
        } catch (error) {
          console.error('Error syncing operation:', error);
          // Incrementar contador de reintentos
          operation.retryCount = (operation.retryCount || 0) + 1;
          
          // Si ha fallado muchas veces, eliminarlo de la cola
          if (operation.retryCount > 3) {
            await offlineStorage.removeFromSyncQueue(operation.id);
            toast.error(`Error sincronizando ${operation.type}. Operación descartada.`);
          }
        }
      }
      
      toast.success('Datos sincronizados correctamente');
    } catch (error) {
      console.error('Error in sync process:', error);
      toast.error('Error al sincronizar datos');
    } finally {
      this.syncInProgress = false;
    }
  }

  // Sincronizar una operación específica
  async syncOperation(operation) {
    const { method, endpoint, data } = operation;
    
    switch (method) {
      case 'POST':
        return api.post(endpoint, data);
      case 'PUT':
        return api.put(endpoint, data);
      case 'PATCH':
        return api.patch(endpoint, data);
      case 'DELETE':
        return api.delete(endpoint);
      default:
        throw new Error(`Unsupported method: ${method}`);
    }
  }

  // Guardar datos offline y agregar a cola de sincronización
  async saveOffline(storeName, data, operation = null) {
    // Guardar en almacenamiento local
    await offlineStorage.saveData(storeName, {
      ...data,
      timestamp: new Date().toISOString(),
      isOffline: true
    });

    // Si hay operación de red, agregar a cola de sincronización
    if (operation && this.isOnline) {
      try {
        await this.syncOperation(operation);
      } catch (error) {
        // Si falla, agregar a cola para reintentar más tarde
        await offlineStorage.addToSyncQueue(operation);
      }
    } else if (operation) {
      // Si está offline, agregar a cola
      await offlineStorage.addToSyncQueue(operation);
    }
  }

  // Obtener datos (online primero, luego offline)
  async getData(storeName, apiEndpoint = null) {
    if (this.isOnline && apiEndpoint) {
      try {
        const response = await api.get(apiEndpoint);
        // Guardar en almacenamiento local para uso offline
        if (response.data) {
          await offlineStorage.saveData(storeName, {
            ...response.data,
            timestamp: new Date().toISOString(),
            isOffline: false
          });
        }
        return response.data;
      } catch (error) {
        console.warn('API call failed, falling back to offline data:', error);
      }
    }

    // Fallback a datos offline
    return offlineStorage.getData(storeName);
  }

  // Crear paciente offline
  async createPatient(patientData) {
    const operation = {
      type: 'create_patient',
      method: 'POST',
      endpoint: '/api/v1/patients/',
      data: patientData
    };

    return this.saveOffline('patients', patientData, operation);
  }

  // Crear cita offline
  async createAppointment(appointmentData) {
    const operation = {
      type: 'create_appointment',
      method: 'POST',
      endpoint: '/api/v1/appointments/',
      data: appointmentData
    };

    return this.saveOffline('appointments', appointmentData, operation);
  }

  // Obtener pacientes (online/offline)
  async getPatients() {
    return this.getData('patients', '/api/v1/patients/');
  }

  // Obtener citas (online/offline)
  async getAppointments() {
    return this.getData('appointments', '/api/v1/appointments/');
  }

  // Limpiar datos antiguos
  async cleanup() {
    await offlineStorage.clearOldData('patients', 30);
    await offlineStorage.clearOldData('appointments', 30);
    await offlineStorage.clearOldData('pendingSync', 7);
  }
}

// Instancia singleton
const syncService = new SyncService();

export default syncService;
