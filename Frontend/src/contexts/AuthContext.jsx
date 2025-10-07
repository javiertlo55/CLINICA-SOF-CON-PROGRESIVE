import React, { createContext, useReducer, useEffect, useRef  } from 'react';
import authService from '../services/auth.service';
import { toast } from 'react-hot-toast';
import { initialState, AUTH_ACTIONS, authReducer } from './authConstants';

// Crear contexto
const AuthContext = createContext();

// Provider del contexto
export const AuthProvider = ({ children }) => {
  const [state, dispatch] = useReducer(authReducer, initialState);
  const isMounted = useRef(true);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      isMounted.current = false;
    };
  }, []);
  // Verificar autenticación al cargar la app
  useEffect(() => {
    checkAuthStatus();
  }, []);

  // Verificar estado de autenticación --- falta arreglar esta funcion
  const checkAuthStatus = async () => {
    if (!isMounted.current) return;

    try {
      dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: { isLoading: true } });
      
      // Usar el método seguro que verifica el token primero
      if (authService.isAuthenticated()) {
        try {
          const user = await authService.getProfilesafe();
          const permissions = authService.getPermissions();
          const roles = authService.getRoles();
          
          if (isMounted.current) {
            dispatch({ 
              type: AUTH_ACTIONS.LOGIN_SUCCESS, 
              payload: { user, permissions, roles } 
            });
          }
        } catch (error) {
          console.warn('Auth check failed:', error);
          if (isMounted.current) {
            dispatch({ type: AUTH_ACTIONS.LOGOUT });
          }
        }
      } else {
        if (isMounted.current) {
          dispatch({ type: AUTH_ACTIONS.LOGOUT });
        }
      }
    } catch (error) {
      console.error('Error in checkAuthStatus:', error);
      if (isMounted.current) {
        dispatch({ type: AUTH_ACTIONS.LOGOUT });
      }
    } finally {
      if (isMounted.current) {
        dispatch({ type: AUTH_ACTIONS.SET_LOADING, payload: { isLoading: false } });
      }
    }
  };


  // Iniciar sesión
  const login = async (credentials) => {
    try {
      dispatch({ type: AUTH_ACTIONS.LOGIN_START });
      
      const { user, permissions, roles } = await authService.login(credentials);
      
      dispatch({ 
        type: AUTH_ACTIONS.LOGIN_SUCCESS, 
        payload: { user, permissions, roles } 
      });
      
      toast.success(`¡Bienvenido, ${user.nombre_completo || user.username}!`);
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Error al iniciar sesión';
      
      dispatch({ 
        type: AUTH_ACTIONS.LOGIN_FAILURE, 
        payload: { error: errorMessage } 
      });
      
      toast.error(errorMessage);
      
      return { success: false, error: errorMessage };
    }
  };

  // Cerrar sesión
  const logout = async () => {
    try {
      await authService.logout();
    } catch (error) {
      console.error('Error during logout:', error);
    } finally {
      dispatch({ type: AUTH_ACTIONS.LOGOUT });
      toast.success('Sesión cerrada correctamente');
    }
  };

  // Actualizar perfil
  const updateProfile = async (profileData) => {
    try {
      const updatedUser = await authService.updateProfile(profileData);
      
      dispatch({ 
        type: AUTH_ACTIONS.UPDATE_USER, 
        payload: { user: updatedUser } 
      });
      
      toast.success('Perfil actualizado correctamente');
      
      return { success: true, user: updatedUser };
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Error al actualizar perfil';
      toast.error(errorMessage);
      
      return { success: false, error: errorMessage };
    }
  };

  // Cambiar contraseña
  const changePassword = async (passwordData) => {
    try {
      await authService.changePassword(passwordData);
      toast.success('Contraseña cambiada correctamente');
      
      return { success: true };
    } catch (error) {
      const errorMessage = error.response?.data?.detail || error.message || 'Error al cambiar contraseña';
      toast.error(errorMessage);
      
      return { success: false, error: errorMessage };
    }
  };

  // Refrescar token
  const refreshToken = async () => {
    try {
      const user = await authService.refreshToken();
      dispatch({
        type: AUTH_ACTIONS.REFRESH_TOKEN,
        payload: { user }
      });
      return true;
    } catch (error) {
      console.error('Token refresh failed:', error);
      await logout();
      return false;
    }
  };

  // Verificar roles
  const hasRole = (role) => {
    return state.roles.includes(role);
  };

  const hasAnyRole = (roles) => {
    return roles.some(role => state.roles.includes(role));
  };

  // Verificar permisos
  const hasPermission = (permission) => {
    return state.permissions.includes(permission);
  };

  const hasAnyPermission = (permissions) => {
    return permissions.some(perm => state.permissions.includes(perm));
  };

  // Limpiar errores
  const clearError = () => {
    dispatch({ type: AUTH_ACTIONS.CLEAR_ERROR });
  };

  // Valor del contexto
  const contextValue = {
    // Estado
    ...state,
    
    // Acciones
    login,
    logout,
    updateProfile,
    changePassword,
    refreshToken,
    
    // Utilidades
    hasRole,
    hasAnyRole,
    hasPermission,
    hasAnyPermission,
    clearError,
    checkAuthStatus,
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};



export default AuthContext;