import os
import django
import sys
from decouple import config

# Agregar el directorio base al path
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
sys.path.append(BASE_DIR)

# Configurar el módulo de settings según el entorno
environment = config('DJANGO_ENV', 'development')
os.environ.setdefault('DJANGO_SETTINGS_MODULE', f'config.settings.{environment}')
django.setup()

from apps.authentication.models import Usuario
from apps.authentication.models import Clinica

def create_superuser():
    # Obtener valores de variables de entorno
    clinica_nombre = config('CLINICA_NOMBRE', 'Clínica Principal')
    admin_username = config('SUPERUSER_USERNAME', 'admin')
    admin_password = config('SUPERUSER_PASSWORD', 'admin123')
    admin_email = config('SUPERUSER_EMAIL', 'admin@clinica.com')
    admin_nombre = config('SUPERUSER_NOMBRE', 'Administrador del Sistema')
    
    # Crear clínica si no existe
    clinica, created = Clinica.objects.get_or_create(
        nombre=clinica_nombre,
        defaults={
            'direccion': config('CLINICA_DIRECCION', 'Av. Principal #123'),
            'telefono': config('CLINICA_TELEFONO', '2-2345678'),
            'email': config('CLINICA_EMAIL', 'info@clinica.com'),
            'ruc': config('CLINICA_RUC', '12345678901'),
            'estado': 'activa'
        }
    )
    
    # Crear superusuario si no existe
    if not Usuario.objects.filter(username=admin_username).exists():
        user = Usuario.objects.create_superuser(
            username=admin_username,
            email=admin_email,
            password=admin_password,
            nombre_completo=admin_nombre,
            id_clinica=clinica
        )
        print(f"✅ Superusuario creado: {user.username}")
        print(f"📧 Email: {admin_email}")
    else:
        print(f"ℹ️  El superusuario '{admin_username}' ya existe")

if __name__ == '__main__':
    create_superuser()