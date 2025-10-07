// Frontend/src/services/auth.service.js
import api from './api';

class AuthService {
  constructor() {
    this.tokenKey = 'accessToken';
    this.refreshTokenKey = 'refreshToken';
    this.userKey = 'userData';
    this.isRefreshing = false;
    this.retryQueue = [];
    
    this.setupInterceptors();
  }

  setupInterceptors() {
    // Interceptor de respuestas
    api.interceptors.response.use(
      (response) => response,
      async (error) => {
        const originalRequest = error.config;

        // Si es error 401 y no es una solicitud de refresh
        if (error.response?.status === 401 && !originalRequest._retry) {
          originalRequest._retry = true;

          try {
            const newToken = await this.refreshToken();
            originalRequest.headers.Authorization = `Bearer ${newToken}`;
            return api(originalRequest);
          } catch (refreshError) {
            // Si el refresh falla, limpiar todo
            this.removeTokens();
            window.location.href = '/login';
            return Promise.reject(refreshError);
          }
        }

        return Promise.reject(error);
      }
    );
  }

  // Métodos de manejo de tokens
  setTokens(accessToken, refreshToken) {
    if (accessToken) {
      localStorage.setItem(this.tokenKey, accessToken);
    }
    if (refreshToken) {
      localStorage.setItem(this.refreshTokenKey, refreshToken);
    }
  }

  getAccessToken() {
    return localStorage.getItem(this.tokenKey);
  }

  getRefreshToken() {
    return localStorage.getItem(this.refreshTokenKey);
  }

  removeTokens() {
    localStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.refreshTokenKey);
    localStorage.removeItem(this.userKey);
  }

  isAuthenticated() {
    return !!this.getAccessToken();
  }

  // Método para verificar si el token es válido
  isTokenValid() {
    const token = this.getAccessToken();
    if (!token) return false;

    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      return payload.exp * 1000 > Date.now() + 60000; // 1 minuto de margen
    } catch {
      return false;
    }
  }

  // === AUTENTICACIÓN ===
  async login(credentials) {
    try {
      const response = await api.post('/auth/login/', credentials);
      const { access, refresh, user } = response.data;

      this.setTokens(access, refresh);
      this.setUserData(user);

      return { user, permissions: user.permissions || [], roles: user.roles || [] };
    } catch (error) {
      this.removeTokens();
      throw error;
    }
  }

  async logout() {
    try {
      const refreshToken = this.getRefreshToken();
      if (refreshToken) {
        await api.post('/auth/logout/', { refresh: refreshToken });
      }
    } catch (error) {
      console.warn('Logout error:', error);
    } finally {
      this.removeTokens();
    }
  }

  // === PERFIL ===
  async getProfile() {
    try {
      const response = await api.get('/auth/perfil/');
      const user = response.data;
      this.setUserData(user);
      return user;
    } catch (error) {
      console.error('Error getting profile:', error);
      throw error;
    }
  }

  // Método seguro para obtener perfil


  async updateProfile(profileData) {
    try {
      const response = await api.patch('/auth/perfil/', profileData);
      const user = response.data;
      this.setUserData(user);
      return user;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw error;
    }
  }

  async changePassword(passwordData) {
    try {
      return await api.post('/auth/cambiar-password/', passwordData);
    } catch (error) {
      console.error('Error changing password:', error);
      throw error;
    }
  }

  // === TOKENS ===
  async refreshToken() {
    if (this.isRefreshing) {
      return new Promise((resolve, reject) => {
        this.retryQueue.push({ resolve, reject });
      });
    }

    try {
      this.isRefreshing = true;
      const refreshToken = this.getRefreshToken();
      
      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await api.post('/auth/token/refresh/', { 
        refresh: refreshToken 
      });
      
      const { access } = response.data;
      this.setTokens(access, null);
      
      this.retryQueue.forEach(({ resolve }) => resolve(access));
      this.retryQueue = [];
      
      return access;
    } catch (error) {
      console.error('Token refresh failed:', error);
      this.retryQueue.forEach(({ reject }) => reject(error));
      this.retryQueue = [];
      this.removeTokens();
      throw error;
    } finally {
      this.isRefreshing = false;
    }
  }

  // === MANEJO DE DATOS DE USUARIO ===
  setUserData(user) {
    if (user) {
      localStorage.setItem(this.userKey, JSON.stringify(user));
    }
  }

  getUserData() {
    try {
      const userData = localStorage.getItem(this.userKey);
      return userData ? JSON.parse(userData) : null;
    } catch (error) {
      console.error('Error parsing user data:', error);
      this.removeTokens();
      return null;
    }
  }

  // === ROLES Y PERMISOS ===
  getPermissions() {
    const user = this.getUserData();
    return user?.permissions || [];
  }

getRoles() {
  const user = this.getUserData();
  if (!user?.roles) return [];
  return user.roles.map(r => r.nombre_rol); 
}


  hasRole(role) {
    const roles = this.getRoles();
    return roles.includes(role);
  }

  hasAnyRole(rolesToCheck) {
    const userRoles = this.getRoles();
    return rolesToCheck.some(role => userRoles.includes(role));
  }

  hasPermission(permission) {
    const permissions = this.getPermissions();
    return permissions.includes(permission);
  }

  hasAnyPermission(permissionsToCheck) {
    const userPermissions = this.getPermissions();
    return permissionsToCheck.some(perm => userPermissions.includes(perm));
  }
}

export default new AuthService();