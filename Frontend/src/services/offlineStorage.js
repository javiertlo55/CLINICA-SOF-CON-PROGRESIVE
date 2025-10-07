// Servicio para manejo de almacenamiento offline
class OfflineStorage {
  constructor() {
    this.dbName = 'ClinicSoftDB';
    this.version = 1;
    this.db = null;
  }

  // Inicializar IndexedDB
  async init() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(this.dbName, this.version);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => {
        this.db = request.result;
        resolve(this.db);
      };

      request.onupgradeneeded = (event) => {
        const db = event.target.result;
        
        // Crear stores para diferentes tipos de datos
        if (!db.objectStoreNames.contains('patients')) {
          db.createObjectStore('patients', { keyPath: 'id', autoIncrement: true });
        }
        
        if (!db.objectStoreNames.contains('appointments')) {
          db.createObjectStore('appointments', { keyPath: 'id', autoIncrement: true });
        }
        
        if (!db.objectStoreNames.contains('users')) {
          db.createObjectStore('users', { keyPath: 'id', autoIncrement: true });
        }
        
        if (!db.objectStoreNames.contains('pendingSync')) {
          const syncStore = db.createObjectStore('pendingSync', { keyPath: 'id', autoIncrement: true });
          syncStore.createIndex('type', 'type', { unique: false });
          syncStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Guardar datos offline
  async saveData(storeName, data) {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Obtener datos offline
  async getData(storeName, id = null) {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      
      let request;
      if (id) {
        request = store.get(id);
      } else {
        request = store.getAll();
      }

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Eliminar datos offline
  async deleteData(storeName, id) {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Agregar operación a la cola de sincronización
  async addToSyncQueue(operation) {
    if (!this.db) await this.init();
    
    const syncData = {
      type: operation.type,
      data: operation.data,
      endpoint: operation.endpoint,
      method: operation.method,
      timestamp: new Date().toISOString(),
      retryCount: 0
    };

    return this.saveData('pendingSync', syncData);
  }

  // Obtener operaciones pendientes de sincronización
  async getPendingSync() {
    if (!this.db) await this.init();
    
    return new Promise((resolve, reject) => {
      const transaction = this.db.transaction(['pendingSync'], 'readonly');
      const store = transaction.objectStore('pendingSync');
      const index = store.index('timestamp');
      const request = index.getAll();

      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  // Eliminar operación de la cola de sincronización
  async removeFromSyncQueue(id) {
    return this.deleteData('pendingSync', id);
  }

  // Limpiar datos antiguos
  async clearOldData(storeName, daysOld = 30) {
    if (!this.db) await this.init();
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysOld);
    
    const allData = await this.getData(storeName);
    const oldData = allData.filter(item => 
      new Date(item.timestamp || item.created_at) < cutoffDate
    );
    
    for (const item of oldData) {
      await this.deleteData(storeName, item.id);
    }
  }
}

// Instancia singleton
const offlineStorage = new OfflineStorage();

export default offlineStorage;
