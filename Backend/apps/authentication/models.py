"""
Modelos de autenticación y gestión de usuarios
"""
from django.contrib.auth.models import AbstractUser
from django.db import models
from apps.core.models import BaseModel


class Clinica(BaseModel):
    """
    Modelo para las clínicas
    """
    nombre = models.CharField(max_length=200, verbose_name="Nombre de la clínica")
    direccion = models.TextField(blank=True, null=True, verbose_name="Dirección")
    telefono = models.CharField(max_length=20, blank=True, null=True)
    email = models.EmailField(max_length=100, blank=True, null=True)
    ruc = models.CharField(max_length=20, blank=True, null=True, verbose_name="RUC")
    
    class Meta:
        verbose_name = "Clínica"
        verbose_name_plural = "Clínicas"
        db_table = "clinicas"
    
    def __str__(self):
        return self.nombre


class Rol(BaseModel):
    """
    Modelo para roles de usuario
    """
    nombre_rol = models.CharField(max_length=50, unique=True)
    descripcion = models.TextField(blank=True, null=True)
    permisos = models.JSONField(default=dict, blank=True)
    
    class Meta:
        verbose_name = "Rol"
        verbose_name_plural = "Roles"
        db_table = "roles"
    
    def __str__(self):
        return self.nombre_rol


class Permiso(BaseModel):  # ← Cambiar de models.Model a BaseModel
    """
    Modelo para permisos específicos
    """
    NIVEL_ACCESO_CHOICES = [
        ('lectura', 'Lectura'),
        ('escritura', 'Escritura'),
        ('administracion', 'Administración'),
    ]
    
    nombre_permiso = models.CharField(max_length=100, unique=True)
    descripcion = models.TextField(blank=True, null=True)
    modulo = models.CharField(max_length=50, blank=True, null=True)
    nivel_acceso = models.CharField(
        max_length=20,
        choices=NIVEL_ACCESO_CHOICES,
        default='lectura'
    )
    
    class Meta:
        verbose_name = "Permiso"
        verbose_name_plural = "Permisos"
        db_table = "permisos"
    
    def __str__(self):
        return f"{self.nombre_permiso} ({self.nivel_acceso})"

class Usuario(AbstractUser, BaseModel):
    """
    Modelo personalizado de usuario
    """
    id_clinica = models.ForeignKey(
        Clinica,
        on_delete=models.CASCADE,
        related_name='usuarios',
        verbose_name="Clínica"
    )
    nombre_completo = models.CharField(max_length=200)
    especialidad = models.CharField(max_length=100, blank=True, null=True)
    numero_colegiado = models.CharField(max_length=50, blank=True, null=True)
    telefono = models.CharField(max_length=20, blank=True, null=True)
    ultimo_acceso = models.DateTimeField(blank=True, null=True)
    intentos_fallidos = models.IntegerField(default=0)
    
    # Campos requeridos por AbstractUser
    USERNAME_FIELD = 'username'
    REQUIRED_FIELDS = ['email', 'nombre_completo', 'id_clinica']
    
    class Meta:
        verbose_name = "Usuario"
        verbose_name_plural = "Usuarios"
        db_table = "usuarios"
    
    def __str__(self):
        return f"{self.nombre_completo} ({self.username})"
    
    @property
    def roles(self):
        """Obtener roles activos del usuario"""
        return self.usuario_roles.filter(estado='activo').select_related('id_rol')


class UsuarioRol(BaseModel):
    """
    Tabla intermedia para usuarios y roles
    """
    id_usuario = models.ForeignKey(
        Usuario,
        on_delete=models.CASCADE,
        related_name='usuario_roles'
    )
    id_rol = models.ForeignKey(
        Rol,
        on_delete=models.CASCADE,
        related_name='rol_usuarios'
    )
    fecha_asignacion = models.DateTimeField(auto_now_add=True)
    id_usuario_asignador = models.ForeignKey(
        Usuario,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name='roles_asignados'
    )
    
    class Meta:
        verbose_name = "Usuario Rol"
        verbose_name_plural = "Usuario Roles"
        db_table = "usuarios_roles"
        unique_together = ['id_usuario', 'id_rol']
    
    def __str__(self):
        return f"{self.id_usuario.nombre_completo} - {self.id_rol.nombre_rol}"


class RolPermiso(models.Model):
    """
    Tabla intermedia para roles y permisos
    """
    id_rol = models.ForeignKey(
        Rol,
        on_delete=models.CASCADE,
        related_name='rol_permisos'
    )
    id_permiso = models.ForeignKey(
        Permiso,
        on_delete=models.CASCADE,
        related_name='permiso_roles'
    )
    fecha_asignacion = models.DateTimeField(auto_now_add=True)
    estado = models.CharField(
        max_length=20,
        choices=[('activo', 'Activo'), ('inactivo', 'Inactivo')],
        default='activo'
    )
    
    class Meta:
        verbose_name = "Rol Permiso"
        verbose_name_plural = "Rol Permisos"
        db_table = "Rol_Permiso"
        unique_together = ['id_rol', 'id_permiso']
    
    def __str__(self):
        return f"{self.id_rol.nombre_rol} - {self.id_permiso.nombre_permiso}"