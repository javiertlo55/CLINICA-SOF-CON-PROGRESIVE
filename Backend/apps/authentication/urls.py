# apps/authentication/urls.py
"""
URLs para autenticación y gestión de usuarios
"""
from django.urls import path, include
from rest_framework.routers import DefaultRouter
from rest_framework_simplejwt.views import TokenRefreshView
from . import views

# Router para ViewSets
router = DefaultRouter()
router.register(r'usuarios', views.UsuarioViewSet, basename='usuario')
router.register(r'clinicas', views.ClinicaViewSet, basename='clinica')
router.register(r'roles', views.RolViewSet, basename='rol')
router.register(r'permisos', views.PermisoViewSet, basename='permiso')

app_name = 'authentication'

urlpatterns = [
    # === AUTENTICACIÓN ===
    path('login/', views.LoginView.as_view(), name='login'),
    path('logout/', views.LogoutView.as_view(), name='logout'),
    path('token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # === PERFIL DE USUARIO ===
    path('perfil/', views.PerfilUsuarioView.as_view(), name='perfil'),
    path('cambiar-password/', views.CambiarPasswordView.as_view(), name='cambiar_password'),
    
    # === CRUD ENDPOINTS ===
    path('', include(router.urls)),
    
    # Roles
    path('roles/', views.RolListView.as_view(), name='rol-list'),
    path('roles/crear/', views.RolCreateView.as_view(), name='rol-create'),
    path('roles/<int:pk>/', views.RolDetailView.as_view(), name='rol-detail'),
    
    # Rol-Permiso
    path('roles/<int:rol_id>/permisos/', views.RolPermisoListView.as_view(), name='rol-permiso-list'),
    path('roles/<int:rol_id>/permisos/asignar/', views.asignar_permisos_rol, name='rol-permiso-asignar'),
    path('rol-permisos/crear/', views.RolPermisoCreateView.as_view(), name='rol-permiso-create'),
    
    # Módulos
    path('permisos/modulos/', views.obtener_modulos, name='permiso-modulos'),
]

# URLs disponibles después de configurar:
"""
POST /api/v1/auth/login/                     - Iniciar sesión
POST /api/v1/auth/logout/                    - Cerrar sesión
POST /api/v1/auth/token/refresh/             - Refrescar token JWT

GET  /api/v1/auth/perfil/                    - Obtener perfil usuario
PATCH /api/v1/auth/perfil/                   - Actualizar perfil
POST /api/v1/auth/cambiar-password/          - Cambiar contraseña

# === USUARIOS ===
GET    /api/v1/auth/usuarios/                - Listar usuarios
POST   /api/v1/auth/usuarios/                - Crear usuario
GET    /api/v1/auth/usuarios/{id}/           - Obtener usuario específico
PUT    /api/v1/auth/usuarios/{id}/           - Actualizar usuario completo
PATCH  /api/v1/auth/usuarios/{id}/           - Actualizar usuario parcial
DELETE /api/v1/auth/usuarios/{id}/           - Eliminar usuario

# Acciones personalizadas de usuarios:
POST /api/v1/auth/usuarios/{id}/toggle-status/   - Activar/desactivar
POST /api/v1/auth/usuarios/{id}/reset-password/  - Resetear contraseña
GET  /api/v1/auth/usuarios/{id}/roles/           - Obtener roles del usuario
POST /api/v1/auth/usuarios/{id}/roles/           - Asignar/quitar roles
GET  /api/v1/auth/usuarios/stats/                - Estadísticas de usuarios

# === CLÍNICAS ===
GET    /api/v1/auth/clinicas/                - Listar clínicas
POST   /api/v1/auth/clinicas/                - Crear clínica
GET    /api/v1/auth/clinicas/{id}/           - Obtener clínica específica
PUT    /api/v1/auth/clinicas/{id}/           - Actualizar clínica
PATCH  /api/v1/auth/clinicas/{id}/           - Actualizar clínica parcial
DELETE /api/v1/auth/clinicas/{id}/           - Eliminar clínica

GET  /api/v1/auth/clinicas/{id}/usuarios/    - Usuarios de la clínica
GET  /api/v1/auth/clinicas/{id}/stats/       - Estadísticas de la clínica

# === ROLES ===
GET    /api/v1/auth/roles/                   - Listar roles
POST   /api/v1/auth/roles/                   - Crear rol
GET    /api/v1/auth/roles/{id}/              - Obtener rol específico
PUT    /api/v1/auth/roles/{id}/              - Actualizar rol
PATCH  /api/v1/auth/roles/{id}/              - Actualizar rol parcial
DELETE /api/v1/auth/roles/{id}/              - Eliminar rol

GET  /api/v1/auth/roles/{id}/permisos/       - Permisos del rol
POST /api/v1/auth/roles/{id}/permisos/       - Asignar/quitar permisos
GET  /api/v1/auth/roles/{id}/usuarios/       - Usuarios con este rol

# === PERMISOS ===
GET  /api/v1/auth/permisos/                  - Listar permisos agrupados por módulo
GET  /api/v1/auth/permisos/{id}/             - Obtener permiso específico
"""