import axios from 'axios';

// Configuración base - USAR import.meta.env para Vite
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api/v1';

// Crear instancia de axios
const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Setear header de autorización
api.setAuthHeader = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`;
  }
};

// Remover header de autorización
api.removeAuthHeader = () => {
  delete api.defaults.headers.common['Authorization'];
};

// Función para inicializar el token (se llamará desde authService)
api.initializeAuth = (token) => {
  if (token) {
    api.setAuthHeader(token);
  }
};

api.interceptors.request.use(
  (config) => {
    // Obtener token directamente del localStorage
    const token = localStorage.getItem('accessToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['Content-Type'] = 'application/json';
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Interceptor para responses
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Si el error es 401 y no es una solicitud de refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        // Importación dinámica para evitar dependencia circular
        const { default: authService } = await import('./auth.service');
        
        // Intentar refrescar el token
        await authService.refreshToken();
        
        // Reintentar la solicitud original
        const token = authService.getAccessToken();
        originalRequest.headers.Authorization = `Bearer ${token}`;
        
        return api(originalRequest);
      } catch (refreshError) {
        console.error('Token refresh failed:', refreshError);
        
        // Importación dinámica para logout
        const { default: authService } = await import('./auth.service');
        await authService.logout();
        
        // Redirigir al login
        if (window.location.pathname !== '/login') {
          window.location.href = '/login';
        }
        
        return Promise.reject(refreshError);
      }
    }

    // Manejar otros errores
    if (error.response?.status >= 500) {
      console.error('Server error:', error.response.data);
    }

    return Promise.reject(error);
  }
);

export default api;