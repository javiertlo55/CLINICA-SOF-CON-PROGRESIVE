"""
Permisos personalizados para el sistema
"""
from rest_framework import permissions


class IsOwnerOrReadOnly(permissions.BasePermission):
    """
    Permiso personalizado que solo permite a los propietarios editar
    """
    def has_object_permission(self, request, view, obj):
        # Permisos de lectura para cualquier request
        if request.method in permissions.SAFE_METHODS:
            return True
        
        # Permisos de escritura solo para el propietario
        return obj.owner == request.user


class IsClinicaOwner(permissions.BasePermission):
    """
    Permiso que verifica que el usuario pertenezca a la clínica
    """
    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated
    
    def has_object_permission(self, request, view, obj):
        if hasattr(obj, 'id_clinica'):
            return obj.id_clinica == request.user.id_clinica
        return True


class IsMedicoOrEnfermera(permissions.BasePermission):
    """
    Permiso para médicos y enfermeras
    """
    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        
        user_roles = request.user.roles.filter(estado='activo').values_list('nombre_rol', flat=True)
        return 'medico' in user_roles or 'enfermera' in user_roles