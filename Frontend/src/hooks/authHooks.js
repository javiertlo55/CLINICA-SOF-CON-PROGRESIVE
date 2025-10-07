import { useAuth } from './useAuth'; // Importar desde el archivo separado

// Hook adicional para verificaciones específicas
export function useAuthCheck() {
  const { isAuthenticated, isLoading, user } = useAuth();
  
  return {
    isAuthenticated,
    isLoading,
    user,
    isReady: !isLoading, // Útil para mostrar spinners
  };
}

// Hook para verificar roles específicos
export function useRole(requiredRole) {
  const { hasRole, user, isAuthenticated } = useAuth();
  
  return {
    hasRole: isAuthenticated && hasRole(requiredRole),
    user,
    isAuthenticated,
  };
}

// Hook para verificar múltiples roles
export function useRoles(requiredRoles) {
  const { hasAnyRole, user, isAuthenticated } = useAuth();
  
  return {
    hasAnyRole: isAuthenticated && hasAnyRole(requiredRoles),
    user,
    isAuthenticated,
  };
}

// Hook para verificar permisos
export function usePermission(requiredPermission) {
  const { hasPermission, user, isAuthenticated } = useAuth();
  
  return {
    hasPermission: isAuthenticated && hasPermission(requiredPermission),
    user,
    isAuthenticated,
  };
}

// Hook para verificar múltiples permisos
export function usePermissions(requiredPermissions) {
  const { hasAnyPermission, user, isAuthenticated } = useAuth();
  
  return {
    hasAnyPermission: isAuthenticated && hasAnyPermission(requiredPermissions),
    user,
    isAuthenticated,
  };
}