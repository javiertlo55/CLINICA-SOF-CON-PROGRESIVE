"""
Managers personalizados para el modelo Usuario
"""
from django.contrib.auth.models import BaseUserManager


class UsuarioManager(BaseUserManager):
    """
    Manager personalizado para el modelo Usuario
    """
    
    def create_user(self, username, email, nombre_completo, id_clinica, password=None, **extra_fields):
        """
        Crear usuario regular
        """
        if not username:
            raise ValueError('El usuario debe tener un username')
        if not email:
            raise ValueError('El usuario debe tener un email')
        if not nombre_completo:
            raise ValueError('El usuario debe tener un nombre completo')
        if not id_clinica:
            raise ValueError('El usuario debe estar asociado a una clínica')
        
        email = self.normalize_email(email)
        user = self.model(
            username=username,
            email=email,
            nombre_completo=nombre_completo,
            id_clinica=id_clinica,
            **extra_fields
        )
        user.set_password(password)
        user.save(using=self._db)
        return user
    
    def create_superuser(self, username, email, nombre_completo, password=None, **extra_fields):
        """
        Crear superusuario
        """
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        extra_fields.setdefault('is_active', True)
        
        if extra_fields.get('is_staff') is not True:
            raise ValueError('Superuser must have is_staff=True.')
        if extra_fields.get('is_superuser') is not True:
            raise ValueError('Superuser must have is_superuser=True.')
        
        # Para superuser, crear una clínica por defecto si no existe
        from apps.authentication.models import Clinica
        clinica_admin, created = Clinica.objects.get_or_create(
            nombre='Clínica Administración',
            defaults={
                'direccion': 'Administración del Sistema',
                'email': email,
            }
        )
        
        return self.create_user(
            username=username,
            email=email,
            nombre_completo=nombre_completo,
            id_clinica=clinica_admin,
            password=password,
            **extra_fields
        )