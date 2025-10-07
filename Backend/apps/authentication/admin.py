# apps/authentication/admin.py
"""
Configuración del admin para autenticación
"""
from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from django.utils.html import format_html
from .models import Usuario, Clinica, Rol, Permiso, UsuarioRol, RolPermiso


@admin.register(Clinica)
class ClinicaAdmin(admin.ModelAdmin):
    """
    Admin para clínicas
    """
    list_display = ['nombre', 'ruc', 'telefono', 'email', 'estado', 'fecha_creacion']
    list_filter = ['estado', 'fecha_creacion']
    search_fields = ['nombre', 'ruc', 'email']
    ordering = ['nombre']
    
    fieldsets = (
        ('Información Básica', {
            'fields': ('nombre', 'ruc', 'email', 'telefono')
        }),
        ('Ubicación', {
            'fields': ('direccion',)
        }),
        ('Estado', {
            'fields': ('estado',)
        }),
    )


@admin.register(Rol)
class RolAdmin(admin.ModelAdmin):
    """
    Admin para roles
    """
    list_display = ['nombre_rol', 'descripcion', 'estado', 'fecha_creacion']
    list_filter = ['estado', 'fecha_creacion']
    search_fields = ['nombre_rol', 'descripcion']
    ordering = ['nombre_rol']
    
    fieldsets = (
        ('Información del Rol', {
            'fields': ('nombre_rol', 'descripcion', 'estado')
        }),
        ('Permisos JSON', {
            'fields': ('permisos',),
            'classes': ('collapse',)
        }),
    )


@admin.register(Permiso)
class PermisoAdmin(admin.ModelAdmin):
    """
    Admin para permisos
    """
    list_display = ['nombre_permiso', 'modulo', 'nivel_acceso']
    list_filter = ['modulo', 'nivel_acceso']
    search_fields = ['nombre_permiso', 'descripcion']
    ordering = ['modulo', 'nombre_permiso']

class UsuarioRolInline(admin.TabularInline):
    model = UsuarioRol
    fk_name = 'id_usuario'  # ← ESTA LÍNEA ES CRÍTICA
    extra = 1
    fields = ['id_rol', 'estado', 'fecha_asignacion']
    readonly_fields = ['fecha_asignacion']


@admin.register(Usuario)
class UsuarioAdmin(BaseUserAdmin):
    """
    Admin personalizado para usuarios
    """
    list_display = [
        'username', 'nombre_completo', 'email', 'especialidad', 
        'clinica_display', 'estado_display', 'ultimo_acceso'
    ]
    list_filter = [
        'estado', 'especialidad', 'id_clinica', 'is_active', 
        'fecha_creacion', 'ultimo_acceso'
    ]
    search_fields = [
        'username', 'nombre_completo', 'email', 'especialidad', 
        'numero_colegiado'
    ]
    ordering = ['-fecha_creacion']
    
    # Configuración de fieldsets para el formulario
    fieldsets = (
        ('Información de Login', {
            'fields': ('username', 'password')
        }),
        ('Información Personal', {
            'fields': ('nombre_completo', 'email', 'telefono')
        }),
        ('Información Profesional', {
            'fields': ('especialidad', 'numero_colegiado', 'id_clinica')
        }),
        ('Permisos', {
            'fields': ('is_active', 'is_staff', 'is_superuser', 'groups', 'user_permissions'),
            'classes': ('collapse',)
        }),
        ('Estado del Sistema', {
            'fields': ('estado', 'intentos_fallidos', 'ultimo_acceso'),
            'classes': ('collapse',)
        }),
        ('Fechas Importantes', {
            'fields': ('last_login', 'date_joined'),
            'classes': ('collapse',)
        }),
    )
    
    # Campos para crear usuario
    add_fieldsets = (
        ('Información Básica', {
            'classes': ('wide',),
            'fields': ('username', 'email', 'nombre_completo', 'id_clinica', 'password1', 'password2'),
        }),
        ('Información Profesional', {
            'classes': ('wide',),
            'fields': ('especialidad', 'numero_colegiado', 'telefono'),
        }),
    )
    
    # Inlines
    inlines = [UsuarioRolInline]
    
    def clinica_display(self, obj):
        """Mostrar clínica con color"""
        return format_html(
            '<span style="background-color: #e3f2fd; padding: 2px 6px; border-radius: 3px;">{}</span>',
            obj.id_clinica.nombre
        )
    clinica_display.short_description = 'Clínica'
    
    def estado_display(self, obj):
        """Mostrar estado con colores"""
        color = '#4caf50' if obj.estado == 'activo' else '#f44336'
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.estado.upper()
        )
    estado_display.short_description = 'Estado'
    
    def get_queryset(self, request):
        """Optimizar consultas"""
        return super().get_queryset(request).select_related('id_clinica')


@admin.register(UsuarioRol)
class UsuarioRolAdmin(admin.ModelAdmin):
    """
    Admin para relación Usuario-Rol
    """
    list_display = [
        'usuario_display', 'rol_display', 'estado', 
        'fecha_asignacion', 'asignador_display'
    ]
    list_filter = ['estado', 'id_rol', 'fecha_asignacion']
    search_fields = [
        'id_usuario__username', 'id_usuario__nombre_completo',
        'id_rol__nombre_rol'
    ]
    ordering = ['-fecha_asignacion']
    
    def usuario_display(self, obj):
        return f"{obj.id_usuario.nombre_completo} ({obj.id_usuario.username})"
    usuario_display.short_description = 'Usuario'
    
    def rol_display(self, obj):
        return format_html(
            '<span style="background-color: #fff3e0; padding: 2px 6px; border-radius: 3px;">{}</span>',
            obj.id_rol.nombre_rol
        )
    rol_display.short_description = 'Rol'
    
    def asignador_display(self, obj):
        if obj.id_usuario_asignador:
            return obj.id_usuario_asignador.username
        return '-'
    asignador_display.short_description = 'Asignado por'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'id_usuario', 'id_rol', 'id_usuario_asignador'
        )


class RolPermisoInline(admin.TabularInline):
    """
    Inline para permisos de rol
    """
    model = RolPermiso
    extra = 1
    fields = ['id_permiso', 'estado', 'fecha_asignacion']
    readonly_fields = ['fecha_asignacion']


@admin.register(RolPermiso)
class RolPermisoAdmin(admin.ModelAdmin):
    """
    Admin para relación Rol-Permiso
    """
    list_display = [
        'rol_display', 'permiso_display', 'modulo_display', 
        'nivel_acceso_display', 'estado', 'fecha_asignacion'
    ]
    list_filter = [
        'estado', 'id_permiso__modulo', 'id_permiso__nivel_acceso', 
        'fecha_asignacion'
    ]
    search_fields = [
        'id_rol__nombre_rol', 'id_permiso__nombre_permiso',
        'id_permiso__modulo'
    ]
    ordering = ['id_rol__nombre_rol', 'id_permiso__modulo']
    
    def rol_display(self, obj):
        return obj.id_rol.nombre_rol
    rol_display.short_description = 'Rol'
    
    def permiso_display(self, obj):
        return obj.id_permiso.nombre_permiso
    permiso_display.short_description = 'Permiso'
    
    def modulo_display(self, obj):
        return obj.id_permiso.modulo or 'General'
    modulo_display.short_description = 'Módulo'
    
    def nivel_acceso_display(self, obj):
        colors = {
            'lectura': '#2196f3',
            'escritura': '#ff9800',
            'administracion': '#f44336'
        }
        color = colors.get(obj.id_permiso.nivel_acceso, '#666')
        return format_html(
            '<span style="color: {}; font-weight: bold;">{}</span>',
            color,
            obj.id_permiso.nivel_acceso.upper()
        )
    nivel_acceso_display.short_description = 'Nivel'
    
    def get_queryset(self, request):
        return super().get_queryset(request).select_related(
            'id_rol', 'id_permiso'
        )


# Personalizar el título del admin
admin.site.site_header = "Sistema de Gestión Clínica"
admin.site.site_title = "Clínica Admin"
admin.site.index_title = "Panel de Administración"
