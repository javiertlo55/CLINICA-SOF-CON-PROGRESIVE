"""
Serializers para autenticación
"""
from rest_framework import serializers
from django.contrib.auth import authenticate
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer
from .models import Usuario, Clinica, Rol, UsuarioRol , Permiso, RolPermiso


class ClinicaSerializer(serializers.ModelSerializer):
    """
    Serializer para clínicas
    """
    class Meta:
        model = Clinica
        fields = ['id', 'nombre', 'direccion', 'telefono', 'email', 'ruc', 'estado']
        read_only_fields = ['id']


class RolSerializer(serializers.ModelSerializer):
    """
    Serializer para roles
    """
    class Meta:
        model = Rol
        fields = ['id', 'nombre_rol', 'descripcion', 'permisos', 'estado']
        read_only_fields = ['id']


class UsuarioSerializer(serializers.ModelSerializer):
    """
    Serializer para usuarios
    """
    clinica = ClinicaSerializer(source='id_clinica', read_only=True)
    roles = serializers.SerializerMethodField()
    
    class Meta:
        model = Usuario
        fields = [
            'id', 'username', 'email', 'nombre_completo', 'especialidad',
            'numero_colegiado', 'telefono', 'is_active', 'ultimo_acceso',
            'clinica', 'roles', 'fecha_creacion'
        ]
        read_only_fields = ['id', 'ultimo_acceso', 'fecha_creacion']
    
    def get_roles(self, obj):
        """Obtener roles del usuario"""
        roles = obj.roles.all()
        return [{'id': rol.id_rol.id, 'nombre': rol.id_rol.nombre_rol} for rol in roles]


class UsuarioCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear usuarios
    """
    password = serializers.CharField(write_only=True, min_length=8)
    password_confirm = serializers.CharField(write_only=True)
    id_clinica = serializers.PrimaryKeyRelatedField(
     queryset=Clinica.objects.all(),
     #   queryset=Clinica.objects.filter(estado='activa'),
     #   write_only=True
    )
    
    class Meta:
        model = Usuario
        fields = [
            'username', 'email', 'password', 'password_confirm',
            'nombre_completo', 'especialidad', 'numero_colegiado',
            'telefono', 'id_clinica', 'is_active'
        ]
    
    def validate(self, attrs):
        if attrs['password'] != attrs['password_confirm']:
            raise serializers.ValidationError("Las contraseñas no coinciden")
        return attrs
    
    def create(self, validated_data):
        validated_data.pop('password_confirm')
        password = validated_data.pop('password')
        user = Usuario.objects.create_user(password=password, **validated_data)
        return user
class CustomTokenObtainPairSerializer(TokenObtainPairSerializer):
    """
    Serializer personalizado para JWT tokens
    """
    
    def validate(self, attrs):
        data = super().validate(attrs)
        
        # Agregar información adicional al token
        user = self.user
        data['user'] = {
            'id': user.id,
            'username': user.username,
            'nombre_completo': user.nombre_completo,
            'email': user.email,
            'clinica': {
                'id': user.id_clinica.id,
                'nombre': user.id_clinica.nombre
            },
            'roles': [rol.id_rol.nombre_rol for rol in user.roles.all()]
        }
        
        # Actualizar último acceso
        from django.utils import timezone
        user.ultimo_acceso = timezone.now()
        user.intentos_fallidos = 0
        user.save(update_fields=['ultimo_acceso', 'intentos_fallidos'])
        
        return data


class PermisoSerializer(serializers.ModelSerializer):
    """
    Serializer para permisos
    """
    class Meta:
        model = Permiso
        fields = ['id', 'nombre_permiso', 'descripcion', 'modulo', 'nivel_acceso']
        read_only_fields = ['id']

# authentication/serializers.py - Agrega estos serializers
class RolCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear roles
    """
    class Meta:
        model = Rol
        fields = ['nombre_rol', 'descripcion', 'permisos', 'estado']

    def validate_nombre_rol(self, value):
        """Validar que el nombre del rol sea único"""
        if Rol.objects.filter(nombre_rol=value).exists():
            raise serializers.ValidationError("Ya existe un rol con este nombre")
        return value

class RolDetailSerializer(serializers.ModelSerializer):
    """
    Serializer para roles con información detallada de permisos
    """
    permisos_detalle = PermisoSerializer(many=True, read_only=True, source='rol_permisos.id_permiso')
    total_permisos = serializers.SerializerMethodField()
    
    class Meta:
        model = Rol
        fields = ['id', 'nombre_rol', 'descripcion', 'permisos', 'permisos_detalle', 'total_permisos', 'estado']
        read_only_fields = ['id']

    def get_total_permisos(self, obj):
        """Obtener cantidad total de permisos"""
        return obj.rol_permisos.count()


# authentication/serializers.py - Agrega estos serializers
class AsignarPermisosSerializer(serializers.Serializer):
    """
    Serializer para asignar permisos a un rol
    """
    permisos = serializers.ListField(
        child=serializers.IntegerField(),
        required=True
    )

    def validate_permisos(self, value):
        """Validar que los permisos existan"""
        permisos_existentes = Permiso.objects.filter(id__in=value)
        if len(permisos_existentes) != len(value):
            raise serializers.ValidationError("Algunos permisos no existen")
        return value

class UsuarioRolSerializer(serializers.ModelSerializer):
    """
    Serializer para relación Usuario-Rol
    """
    usuario = UsuarioSerializer(source='id_usuario', read_only=True)
    rol = RolSerializer(source='id_rol', read_only=True)
    
    class Meta:
        model = UsuarioRol
        fields = ['id', 'usuario', 'rol', 'fecha_asignacion', 'id_usuario_asignador']
        read_only_fields = ['id', 'fecha_asignacion']

class UsuarioRolCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear relación Usuario-Rol
    """
    class Meta:
        model = UsuarioRol
        fields = ['id_usuario', 'id_rol', 'id_usuario_asignador']

    def validate(self, attrs):
        """Validar que no exista duplicado"""
        if UsuarioRol.objects.filter(
            id_usuario=attrs['id_usuario'], 
            id_rol=attrs['id_rol']
        ).exists():
            raise serializers.ValidationError("Este rol ya está asignado al usuario")
        return attrs

class PermisoCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear permisos
    """
    class Meta:
        model = Permiso
        fields = ['nombre_permiso', 'descripcion', 'modulo', 'nivel_acceso']

    def validate_nombre_permiso(self, value):
        """Validar que el nombre del permiso sea único"""
        if Permiso.objects.filter(nombre_permiso=value).exists():
            raise serializers.ValidationError("Ya existe un permiso con este nombre")
        return value

class RolPermisoSerializer(serializers.ModelSerializer):
    """
    Serializer para relación Rol-Permiso
    """
    permiso = PermisoSerializer(source='id_permiso', read_only=True)
    rol = RolSerializer(source='id_rol', read_only=True)
    
    class Meta:
        model = RolPermiso
        fields = ['id', 'rol', 'permiso', 'fecha_asignacion', 'estado']
        read_only_fields = ['id', 'fecha_asignacion']

class RolPermisoCreateSerializer(serializers.ModelSerializer):
    """
    Serializer para crear relación Rol-Permiso
    """
    class Meta:
        model = RolPermiso
        fields = ['id_rol', 'id_permiso', 'estado']

    def validate(self, attrs):
        """Validar que no exista duplicado"""
        if RolPermiso.objects.filter(
            id_rol=attrs['id_rol'], 
            id_permiso=attrs['id_permiso']
        ).exists():
            raise serializers.ValidationError("Este permiso ya está asignado al rol")
        return attrs
class LoginSerializer(serializers.Serializer):
    """
    Serializer para login
    """
    username = serializers.CharField()
    password = serializers.CharField()
    
    def validate(self, attrs):
        username = attrs.get('username')
        password = attrs.get('password')
        
        if username and password:
            user = authenticate(username=username, password=password)
            
            if not user:
                # Incrementar intentos fallidos
                try:
                    usuario = Usuario.objects.get(username=username)
                    usuario.intentos_fallidos += 1
                    usuario.save(update_fields=['intentos_fallidos'])
                except Usuario.DoesNotExist:
                    pass
                
                raise serializers.ValidationError('Credenciales inválidas')
            
            if not user.is_active:
                raise serializers.ValidationError('Usuario inactivo')
            
            attrs['user'] = user
            return attrs
        else:
            raise serializers.ValidationError('Debe proporcionar username y password')