export const config = {
  API_BASE_URL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1',
  APP_NAME: import.meta.env.VITE_APP_NAME || 'Sistema de Gestión Clínica',
  APP_VERSION: import.meta.env.VITE_APP_VERSION || '1.0.0',
  NODE_ENV: import.meta.env.VITE_NODE_ENV || 'development',
  DEBUG: import.meta.env.VITE_DEBUG === 'true',
  
  // Auth
  TOKEN_EXPIRY_MINUTES: parseInt(import.meta.env.VITE_TOKEN_EXPIRY_MINUTES) || 60,
  REFRESH_TOKEN_EXPIRY_DAYS: parseInt(import.meta.env.VITE_REFRESH_TOKEN_EXPIRY_DAYS) || 7,
  
  // API Endpoints
  ENDPOINTS: {
    AUTH: {
      LOGIN: '/auth/login/',
      LOGOUT: '/auth/logout/',
      REFRESH: '/auth/token/refresh/',
      PROFILE: '/auth/perfil/',
      CHANGE_PASSWORD: '/auth/cambiar-password/',
    },
    USERS: {
      BASE: '/auth/usuarios/',
      STATS: '/auth/usuarios/stats/',
      TOGGLE_STATUS: (id) => `/auth/usuarios/${id}/toggle-status/`,
      RESET_PASSWORD: (id) => `/auth/usuarios/${id}/reset-password/`,
      ROLES: (id) => `/auth/usuarios/${id}/roles/`,
    },
    CLINICAS: {
      BASE: '/auth/clinicas/',
      USERS: (id) => `/auth/clinicas/${id}/usuarios/`,
      STATS: (id) => `/auth/clinicas/${id}/stats/`,
    },
    ROLES: {
      BASE: '/auth/roles/',
      PERMISSIONS: (id) => `/auth/roles/${id}/permisos/`,
      USERS: (id) => `/auth/roles/${id}/usuarios/`,
    },
    PERMISSIONS: {
      BASE: '/auth/permisos/',
    },
  },
};

// Función helper para construir URLs completas
export const buildApiUrl = (endpoint) => {
  return `${config.API_BASE_URL}${endpoint}`;
};

// Función helper para logging en desarrollo
export const debugLog = (message, data = null) => {
  if (config.DEBUG) {
    console.log(`[${config.APP_NAME}] ${message}`, data || '');
  }
};