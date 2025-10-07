# apps/authentication/views.py
"""
Views para el sistema de autenticación
"""
from django.contrib.auth import authenticate, login, logout
from django.utils import timezone
from rest_framework import viewsets, status, permissions
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView
from rest_framework_simplejwt.tokens import RefreshToken
from django_filters.rest_framework import DjangoFilterBackend
from rest_framework.filters import SearchFilter, OrderingFilter

from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response
from .models import Permiso, Rol, RolPermiso
from .serializers import (
    PermisoSerializer, PermisoCreateSerializer,
    RolSerializer, RolCreateSerializer, RolDetailSerializer,
    RolPermisoSerializer, RolPermisoCreateSerializer,
    AsignarPermisosSerializer
)

from .models import Usuario, Clinica, Rol, UsuarioRol, Permiso
from .serializers import (
    UsuarioSerializer, UsuarioCreateSerializer, ClinicaSerializer,
    RolSerializer, CustomTokenObtainPairSerializer, LoginSerializer
)
from apps.core.permissions import IsClinicaOwner


class LoginView(TokenObtainPairView):
    """
    Vista personalizada para login con JWT
    """
    serializer_class = CustomTokenObtainPairSerializer
    
    def post(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        
        try:
            serializer.is_valid(raise_exception=True)
        except Exception as e:
            # Registrar intento de login fallido
            username = request.data.get('username')
            if username:
                try:
                    user = Usuario.objects.get(username=username)
                    user.intentos_fallidos += 1
                    user.save(update_fields=['intentos_fallidos'])
                except Usuario.DoesNotExist:
                    pass
            
            return Response({
                'error': 'Credenciales inválidas',
                'detail': str(e)
            }, status=status.HTTP_401_UNAUTHORIZED)
        
        return Response(serializer.validated_data, status=status.HTTP_200_OK)


class LogoutView(APIView):
    """
    Vista para logout - invalida el refresh token
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        try:
            refresh_token = request.data.get('refresh')
            if refresh_token:
                token = RefreshToken(refresh_token)
                token.blacklist()
            
            return Response({
                'message': 'Sesión cerrada exitosamente'
            }, status=status.HTTP_200_OK)
        except Exception as e:
            return Response({
                'error': 'Error al cerrar sesión',
                'detail': str(e)
            }, status=status.HTTP_400_BAD_REQUEST)


class PerfilUsuarioView(APIView):
    """
    Vista para obtener y actualizar el perfil del usuario autenticado
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def get(self, request):
        """Obtener perfil del usuario actual"""
        serializer = UsuarioSerializer(request.user)
        return Response(serializer.data)
    
    def patch(self, request):
        """Actualizar perfil del usuario actual"""
        serializer = UsuarioSerializer(
            request.user, 
            data=request.data, 
            partial=True
        )
        
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        
        return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


class CambiarPasswordView(APIView):
    """
    Vista para cambiar contraseña del usuario autenticado
    """
    permission_classes = [permissions.IsAuthenticated]
    
    def post(self, request):
        current_password = request.data.get('current_password')
        new_password = request.data.get('new_password')
        confirm_password = request.data.get('confirm_password')
        
        # Validaciones
        if not all([current_password, new_password, confirm_password]):
            return Response({
                'error': 'Todos los campos son requeridos'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if new_password != confirm_password:
            return Response({
                'error': 'Las contraseñas no coinciden'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        if len(new_password) < 8:
            return Response({
                'error': 'La contraseña debe tener al menos 8 caracteres'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Verificar contraseña actual
        if not request.user.check_password(current_password):
            return Response({
                'error': 'Contraseña actual incorrecta'
            }, status=status.HTTP_400_BAD_REQUEST)
        
        # Cambiar contraseña
        request.user.set_password(new_password)
        request.user.save()
        
        return Response({
            'message': 'Contraseña cambiada exitosamente'
        })


class UsuarioViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de usuarios
    """
    queryset = Usuario.objects.all()
    serializer_class = UsuarioSerializer
    permission_classes = [permissions.IsAuthenticated, IsClinicaOwner]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['estado', 'especialidad', 'id_clinica']
    search_fields = ['username', 'nombre_completo', 'email', 'especialidad']
    ordering_fields = ['fecha_creacion', 'nombre_completo', 'ultimo_acceso']
    ordering = ['-fecha_creacion']
    
    def get_serializer_class(self):
        """Usar serializer diferente para creación"""
        if self.action == 'create':
            return UsuarioCreateSerializer
        return UsuarioSerializer
    
    def get_queryset(self):
        """Filtrar usuarios por clínica del usuario autenticado"""
        if self.request.user.is_superuser:
            return Usuario.objects.all()
        return Usuario.objects.filter(id_clinica=self.request.user.id_clinica)
    
    def perform_create(self, serializer):
        """Asignar clínica al crear usuario"""
        if not self.request.user.is_superuser:
            serializer.save(id_clinica=self.request.user.id_clinica)
        else:
            serializer.save()
    
    @action(detail=True, methods=['post'], url_path='toggle-status')
    def toggle_status(self, request, pk=None):
        """Activar/desactivar usuario"""
        user = self.get_object()
        user.estado = 'inactivo' if user.estado == 'activo' else 'activo'
        user.is_active = user.estado == 'activo'
        user.save()
        
        return Response({
            'message': f'Usuario {user.username} {"activado" if user.is_active else "desactivado"}',
            'estado': user.estado
        })
    
    @action(detail=True, methods=['post'], url_path='reset-password')
    def reset_password(self, request, pk=None):
        """Resetear contraseña de usuario"""
        user = self.get_object()
        new_password = request.data.get('new_password', 'temporal123')
        
        user.set_password(new_password)
        user.intentos_fallidos = 0
        user.save()
        
        return Response({
            'message': f'Contraseña reseteada para {user.username}',
            'new_password': new_password  # En producción, enviar por email
        })
    
    @action(detail=True, methods=['get', 'post'], url_path='roles')
    def manage_roles(self, request, pk=None):
        """Gestionar roles de usuario"""
        user = self.get_object()
        
        if request.method == 'GET':
            # Obtener roles del usuario
            user_roles = user.usuario_roles.filter(estado='activo').select_related('id_rol')
            roles_data = [{
                'id': ur.id_rol.id,
                'nombre_rol': ur.id_rol.nombre_rol,
                'fecha_asignacion': ur.fecha_asignacion
            } for ur in user_roles]
            
            return Response(roles_data)
        
        elif request.method == 'POST':
            # Asignar/quitar roles
            role_ids = request.data.get('role_ids', [])
            action_type = request.data.get('action', 'assign')  # assign o remove
            
            if action_type == 'assign':
                # Asignar nuevos roles
                for role_id in role_ids:
                    try:
                        rol = Rol.objects.get(id=role_id)
                        UsuarioRol.objects.get_or_create(
                            id_usuario=user,
                            id_rol=rol,
                            defaults={
                                'id_usuario_asignador': request.user,
                                'estado': 'activo'
                            }
                        )
                    except Rol.DoesNotExist:
                        continue
                
                return Response({'message': 'Roles asignados exitosamente'})
            
            elif action_type == 'remove':
                # Remover roles
                UsuarioRol.objects.filter(
                    id_usuario=user,
                    id_rol__id__in=role_ids
                ).update(estado='inactivo')
                
                return Response({'message': 'Roles removidos exitosamente'})
    
    @action(detail=False, methods=['get'], url_path='stats')
    def user_stats(self, request):
        """Estadísticas de usuarios"""
        queryset = self.get_queryset()
        
        stats = {
            'total_usuarios': queryset.count(),
            'usuarios_activos': queryset.filter(estado='activo').count(),
            'usuarios_inactivos': queryset.filter(estado='inactivo').count(),
            'por_especialidad': {}
        }
        
        # Usuarios por especialidad
        especialidades = queryset.values('especialidad').distinct()
        for esp in especialidades:
            if esp['especialidad']:
                count = queryset.filter(especialidad=esp['especialidad']).count()
                stats['por_especialidad'][esp['especialidad']] = count
        
        return Response(stats)


class ClinicaViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de clínicas
    """
    queryset = Clinica.objects.all()
    serializer_class = ClinicaSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['estado']
    search_fields = ['nombre', 'ruc', 'email']
    ordering_fields = ['fecha_creacion', 'nombre']
    ordering = ['nombre']
    
    def get_queryset(self):
        """Filtrar clínicas según permisos del usuario"""
        if self.request.user.is_superuser:
            return Clinica.objects.all()
        # Los usuarios normales solo ven su clínica
        return Clinica.objects.filter(id=self.request.user.id_clinica.id)
    
    @action(detail=True, methods=['get'], url_path='usuarios')
    def usuarios_clinica(self, request, pk=None):
        """Obtener usuarios de una clínica"""
        clinica = self.get_object()
        usuarios = Usuario.objects.filter(id_clinica=clinica)
        serializer = UsuarioSerializer(usuarios, many=True)
        return Response(serializer.data)
    
    @action(detail=True, methods=['get'], url_path='stats')
    def clinica_stats(self, request, pk=None):
        """Estadísticas de una clínica"""
        clinica = self.get_object()
        
        stats = {
            'total_usuarios': clinica.usuarios.count(),
            'usuarios_activos': clinica.usuarios.filter(estado='activo').count(),
            'usuarios_por_especialidad': {}
        }
        
        # Usuarios por especialidad en la clínica
        especialidades = clinica.usuarios.values('especialidad').distinct()
        for esp in especialidades:
            if esp['especialidad']:
                count = clinica.usuarios.filter(especialidad=esp['especialidad']).count()
                stats['usuarios_por_especialidad'][esp['especialidad']] = count
        
        return Response(stats)


class RolViewSet(viewsets.ModelViewSet):
    """
    ViewSet para gestión de roles
    """
    queryset = Rol.objects.all()
    serializer_class = RolSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['estado']
    search_fields = ['nombre_rol', 'descripcion']
    ordering_fields = ['fecha_creacion', 'nombre_rol']
    ordering = ['nombre_rol']
    
    @action(detail=True, methods=['get', 'post'], url_path='permisos')
    def manage_permisos(self, request, pk=None):
        """Gestionar permisos de un rol"""
        rol = self.get_object()
        
        if request.method == 'GET':
            # Obtener permisos del rol
            permisos = rol.rol_permisos.filter(estado='activo').select_related('id_permiso')
            permisos_data = [{
                'id': rp.id_permiso.id,
                'nombre_permiso': rp.id_permiso.nombre_permiso,
                'modulo': rp.id_permiso.modulo,
                'nivel_acceso': rp.id_permiso.nivel_acceso
            } for rp in permisos]
            
            return Response(permisos_data)
        
        elif request.method == 'POST':
            # Asignar/quitar permisos
            from .models import RolPermiso
            
            permiso_ids = request.data.get('permiso_ids', [])
            action_type = request.data.get('action', 'assign')
            
            if action_type == 'assign':
                for permiso_id in permiso_ids:
                    try:
                        permiso = Permiso.objects.get(id=permiso_id)
                        RolPermiso.objects.get_or_create(
                            id_rol=rol,
                            id_permiso=permiso,
                            defaults={'estado': 'activo'}
                        )
                    except Permiso.DoesNotExist:
                        continue
                
                return Response({'message': 'Permisos asignados exitosamente'})
            
            elif action_type == 'remove':
                RolPermiso.objects.filter(
                    id_rol=rol,
                    id_permiso__id__in=permiso_ids
                ).update(estado='inactivo')
                
                return Response({'message': 'Permisos removidos exitosamente'})
    
    @action(detail=True, methods=['get'], url_path='usuarios')
    def usuarios_con_rol(self, request, pk=None):
        """Obtener usuarios que tienen este rol"""
        rol = self.get_object()
        usuarios_rol = UsuarioRol.objects.filter(
            id_rol=rol, 
            estado='activo'
        ).select_related('id_usuario')
        
        usuarios = [ur.id_usuario for ur in usuarios_rol]
        serializer = UsuarioSerializer(usuarios, many=True)
        return Response(serializer.data)


# apps/authentication/views.py

class PermisoViewSet(viewsets.ModelViewSet):
    """
    ViewSet completo para permisos
    """
    queryset = Permiso.objects.all()
    serializer_class = PermisoSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [DjangoFilterBackend, SearchFilter, OrderingFilter]
    filterset_fields = ['modulo', 'nivel_acceso']
    search_fields = ['nombre_permiso', 'descripcion']
    ordering_fields = ['nombre_permiso', 'modulo', 'fecha_creacion']  # Ahora funcionará
    ordering = ['modulo', 'nombre_permiso']
    
    def get_serializer_class(self):
        if self.action == 'create':
            return PermisoCreateSerializer
        return PermisoSerializer
    
    def list(self, request, *args, **kwargs):
        """Mantener el formato original de lista simple"""
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        
        serializer = self.get_serializer(queryset, many=True)
        return Response(serializer.data)

# Views para Permisos
class PermisoListView(generics.ListAPIView):
    queryset = Permiso.objects.all()
    serializer_class = PermisoSerializer
    permission_classes = [permissions.IsAuthenticated]

class PermisoCreateView(generics.CreateAPIView):
    queryset = Permiso.objects.all()
    serializer_class = PermisoCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

class PermisoDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Permiso.objects.all()
    serializer_class = PermisoSerializer
    permission_classes = [permissions.IsAuthenticated]

# Views para Roles
class RolListView(generics.ListAPIView):
    queryset = Rol.objects.all()
    serializer_class = RolSerializer
    permission_classes = [permissions.IsAuthenticated]

class RolCreateView(generics.CreateAPIView):
    queryset = Rol.objects.all()
    serializer_class = RolCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

class RolDetailView(generics.RetrieveUpdateDestroyAPIView):
    queryset = Rol.objects.all()
    serializer_class = RolDetailSerializer
    permission_classes = [permissions.IsAuthenticated]

# Views para Rol-Permiso
class RolPermisoListView(generics.ListAPIView):
    serializer_class = RolPermisoSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        rol_id = self.kwargs['rol_id']
        return RolPermiso.objects.filter(id_rol_id=rol_id)

class RolPermisoCreateView(generics.CreateAPIView):
    queryset = RolPermiso.objects.all()
    serializer_class = RolPermisoCreateSerializer
    permission_classes = [permissions.IsAuthenticated]

@api_view(['POST'])
@permission_classes([permissions.IsAuthenticated])
def asignar_permisos_rol(request, rol_id):
    """
    Endpoint para asignar múltiples permisos a un rol
    """
    try:
        rol = Rol.objects.get(id=rol_id)
    except Rol.DoesNotExist:
        return Response({'error': 'Rol no encontrado'}, status=status.HTTP_404_NOT_FOUND)

    serializer = AsignarPermisosSerializer(data=request.data)
    if serializer.is_valid():
        permisos_ids = serializer.validated_data['permisos']
        
        # Crear relaciones Rol-Permiso
        for permiso_id in permisos_ids:
            RolPermiso.objects.get_or_create(
                id_rol=rol,
                id_permiso_id=permiso_id,
                defaults={'estado': 'activo'}
            )
        
        return Response({'message': 'Permisos asignados correctamente'})
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)

@api_view(['GET'])
@permission_classes([permissions.IsAuthenticated])
def obtener_modulos(request):
    """
    Endpoint para obtener módulos disponibles
    """
    modulos = Permiso.objects.exclude(modulo__isnull=True).exclude(modulo='').values_list('modulo', flat=True).distinct()
    return Response(list(modulos))