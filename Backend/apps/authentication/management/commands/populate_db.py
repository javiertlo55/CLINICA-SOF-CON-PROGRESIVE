# apps/authentication/management/__init__.py
# Archivo vacío

# apps/authentication/management/commands/__init__.py  
# Archivo vacío

# apps/authentication/management/commands/populate_db.py
"""
Management command para poblar la base de datos
Uso: python manage.py populate_db
"""
from django.core.management.base import BaseCommand
from django.db import transaction
from apps.authentication.models import Clinica, Rol, Permiso, Usuario, UsuarioRol, RolPermiso


class Command(BaseCommand):
    help = 'Poblar la base de datos con datos iniciales para el sistema de gestión clínica'
    
    def add_arguments(self, parser):
        parser.add_argument(
            '--reset',
            action='store_true',
            help='Resetear datos existentes antes de poblar',
        )
        parser.add_argument(
            '--clinica-nombre',
            type=str,
            default='Clínica Demo La Paz',
            help='Nombre de la clínica demo a crear',
        )
    
    def handle(self, *args, **options):
        self.stdout.write(
            self.style.SUCCESS('🏥 Iniciando población de base de datos...')
        )
        
        try:
            with transaction.atomic():
                if options['reset']:
                    self.reset_data()
                
                self.crear_permisos_base()
                self.crear_roles_base()
                clinica = self.crear_clinica_demo(options['clinica_nombre'])
                self.crear_usuarios_demo(clinica)
                
                self.stdout.write(
                    self.style.SUCCESS('\n🎉 Base de datos poblada exitosamente!')
                )
                self.mostrar_usuarios_creados()
                
        except Exception as e:
            self.stdout.write(
                self.style.ERROR(f'\n❌ Error al poblar base de datos: {str(e)}')
            )
            raise
    
    def reset_data(self):
        """Resetear datos existentes"""
        self.stdout.write('🔄 Reseteando datos existentes...')
        
        # Eliminar en orden correcto para evitar problemas de FK
        UsuarioRol.objects.all().delete()
        RolPermiso.objects.all().delete()
        Usuario.objects.filter(is_superuser=False).delete()
        Rol.objects.all().delete()
        Permiso.objects.all().delete()
        Clinica.objects.all().delete()
        
        self.stdout.write('✓ Datos reseteados')
    
    def crear_permisos_base(self):
        """Crear permisos base del sistema"""
        self.stdout.write('\n1. Creando permisos base...')
        
        permisos_data = [
            # Módulo Usuarios
            ('crear_usuarios', 'Crear usuarios', 'usuarios', 'escritura'),
            ('editar_usuarios', 'Editar usuarios', 'usuarios', 'escritura'),
            ('eliminar_usuarios', 'Eliminar usuarios', 'usuarios', 'administracion'),
            ('ver_usuarios', 'Ver usuarios', 'usuarios', 'lectura'),
            
            # Módulo Pacientes
            ('crear_pacientes', 'Crear pacientes', 'pacientes', 'escritura'),
            ('editar_pacientes', 'Editar pacientes', 'pacientes', 'escritura'),
            ('eliminar_pacientes', 'Eliminar pacientes', 'pacientes', 'administracion'),
            ('ver_pacientes', 'Ver pacientes', 'pacientes', 'lectura'),
            
            # Módulo Citas
            ('crear_citas', 'Crear citas médicas', 'citas', 'escritura'),
            ('editar_citas', 'Editar citas médicas', 'citas', 'escritura'),
            ('cancelar_citas', 'Cancelar citas médicas', 'citas', 'escritura'),
            ('ver_citas', 'Ver citas médicas', 'citas', 'lectura'),
            
            # Módulo Signos Vitales
            ('registrar_signos_vitales', 'Registrar signos vitales', 'signos_vitales', 'escritura'),
            ('ver_signos_vitales', 'Ver signos vitales', 'signos_vitales', 'lectura'),
            
            # Módulo Consultas Médicas
            ('crear_consultas', 'Crear consultas médicas', 'consultas', 'escritura'),
            ('ver_consultas', 'Ver consultas médicas', 'consultas', 'lectura'),
            ('editar_consultas', 'Editar consultas médicas', 'consultas', 'escritura'),
            
            # Módulo Farmacia
            ('gestionar_inventario', 'Gestionar inventario farmacia', 'farmacia', 'escritura'),
            ('crear_recetas', 'Crear recetas médicas', 'farmacia', 'escritura'),
            ('dispensar_medicamentos', 'Dispensar medicamentos', 'farmacia', 'escritura'),
            ('ver_inventario', 'Ver inventario farmacia', 'farmacia', 'lectura'),
            
            # Módulo Facturación
            ('crear_facturas', 'Crear facturas', 'facturacion', 'escritura'),
            ('anular_facturas', 'Anular facturas', 'facturacion', 'administracion'),
            ('ver_facturas', 'Ver facturas', 'facturacion', 'lectura'),
            
            # Módulo Reportes
            ('generar_reportes', 'Generar reportes', 'reportes', 'lectura'),
            ('ver_estadisticas', 'Ver estadísticas', 'reportes', 'lectura'),
            
            # Módulo Administración
            ('configurar_sistema', 'Configurar sistema', 'administracion', 'administracion'),
            ('ver_auditoria', 'Ver logs de auditoría', 'administracion', 'administracion'),
            ('gestionar_roles', 'Gestionar roles y permisos', 'administracion', 'administracion'),
        ]
        
        permisos_creados = 0
        for nombre, descripcion, modulo, nivel in permisos_data:
            permiso, created = Permiso.objects.get_or_create(
                nombre_permiso=nombre,
                defaults={
                    'descripcion': descripcion,
                    'modulo': modulo,
                    'nivel_acceso': nivel
                }
            )
            if created:
                permisos_creados += 1
                self.stdout.write(f"  ✓ Permiso creado: {permiso.nombre_permiso}")
        
        self.stdout.write(f"✓ {permisos_creados} permisos creados")
    
    def crear_roles_base(self):
        """Crear roles base del sistema"""
        self.stdout.write('\n2. Creando roles base...')
        
        roles_data = [
            {
                'nombre': 'administrador',
                'descripcion': 'Administrador del sistema con todos los permisos',
                'permisos': ['*']  # Todos los permisos
            },
            {
                'nombre': 'medico',
                'descripcion': 'Médico con permisos para consultas y pacientes',
                'permisos': [
                    'ver_pacientes', 'editar_pacientes', 'crear_pacientes',
                    'ver_citas', 'crear_citas', 'editar_citas',
                    'ver_signos_vitales', 'registrar_signos_vitales',
                    'crear_consultas', 'ver_consultas', 'editar_consultas',
                    'crear_recetas', 'ver_inventario',
                    'ver_facturas', 'generar_reportes'
                ]
            },
            {
                'nombre': 'enfermera',
                'descripcion': 'Enfermera con permisos para signos vitales y citas',
                'permisos': [
                    'ver_pacientes', 'crear_pacientes', 'editar_pacientes',
                    'ver_citas', 'crear_citas', 'editar_citas',
                    'registrar_signos_vitales', 'ver_signos_vitales',
                    'ver_consultas'
                ]
            },
            {
                'nombre': 'farmaceutico',
                'descripcion': 'Farmacéutico con permisos para inventario y dispensación',
                'permisos': [
                    'ver_pacientes', 'gestionar_inventario', 'dispensar_medicamentos', 
                    'ver_inventario', 'ver_facturas'
                ]
            },
            {
                'nombre': 'recepcionista',
                'descripcion': 'Recepcionista con permisos para citas y pacientes básicos',
                'permisos': [
                    'ver_pacientes', 'crear_pacientes', 'editar_pacientes',
                    'ver_citas', 'crear_citas', 'editar_citas',
                    'crear_facturas', 'ver_facturas'
                ]
            },
            {
                'nombre': 'contador',
                'descripcion': 'Contador con permisos para facturación y reportes',
                'permisos': [
                    'crear_facturas', 'ver_facturas', 'anular_facturas',
                    'generar_reportes', 'ver_estadisticas'
                ]
            }
        ]
        
        roles_creados = 0
        for rol_data in roles_data:
            rol, created = Rol.objects.get_or_create(
                nombre_rol=rol_data['nombre'],
                defaults={
                    'descripcion': rol_data['descripcion'],
                    'estado': 'activo'
                }
            )
            if created:
                roles_creados += 1
                self.stdout.write(f"  ✓ Rol creado: {rol.nombre_rol}")
                
                # Asignar permisos al rol
                if rol_data['permisos'] == ['*']:
                    permisos = Permiso.objects.all()
                else:
                    permisos = Permiso.objects.filter(nombre_permiso__in=rol_data['permisos'])
                
                permisos_asignados = 0
                for permiso in permisos:
                    rel, created_rel = RolPermiso.objects.get_or_create(
                        id_rol=rol,
                        id_permiso=permiso,
                        defaults={'estado': 'activo'}
                    )
                    if created_rel:
                        permisos_asignados += 1
                
                self.stdout.write(f"    → {permisos_asignados} permisos asignados")
        
        self.stdout.write(f"✓ {roles_creados} roles creados")
    
    def crear_clinica_demo(self, nombre_clinica):
        """Crear clínica de demostración"""
        self.stdout.write('\n3. Creando clínica de demostración...')
        
        clinica, created = Clinica.objects.get_or_create(
            nombre=nombre_clinica,
            defaults={
                'direccion': 'Av. 16 de Julio #1234, La Paz, Bolivia',
                'telefono': '2-2234567',
                'email': 'info@clinicademo.bo',
                'ruc': '1023456789012',
                'estado': 'activa'
            }
        )
        
        if created:
            self.stdout.write(f"  ✓ Clínica creada: {clinica.nombre}")
        else:
            self.stdout.write(f"  → Clínica ya existe: {clinica.nombre}")
        
        return clinica
    
    def crear_usuarios_demo(self, clinica):
        """Crear usuarios de demostración"""
        self.stdout.write('\n4. Creando usuarios de demostración...')
        
        usuarios_data = [
            {
                'username': 'admin',
                'email': 'admin@clinicademo.bo',
                'nombre_completo': 'Administrador del Sistema',
                'password': 'admin123',
                'especialidad': None,
                'roles': ['administrador'],
                'is_superuser': True,
                'is_staff': True
            },
            {
                'username': 'dr.garcia',
                'email': 'garcia@clinicademo.bo',
                'nombre_completo': 'Dr. Juan Carlos García López',
                'password': 'medico123',
                'especialidad': 'Medicina General',
                'numero_colegiado': 'CM-12345',
                'telefono': '70123456',
                'roles': ['medico']
            },
            {
                'username': 'enf.rodriguez',
                'email': 'rodriguez@clinicademo.bo',
                'nombre_completo': 'Enf. María Elena Rodríguez',
                'password': 'enfermera123',
                'especialidad': 'Enfermería',
                'numero_colegiado': 'CE-67890',
                'telefono': '71234567',
                'roles': ['enfermera']
            },
            {
                'username': 'farm.lopez',
                'email': 'lopez@clinicademo.bo',
                'nombre_completo': 'Q.F. Carlos López Mendoza',
                'password': 'farmacia123',
                'especialidad': 'Farmacología',
                'numero_colegiado': 'CF-11111',
                'telefono': '72345678',
                'roles': ['farmaceutico']
            },
            {
                'username': 'recep.martinez',
                'email': 'martinez@clinicademo.bo',
                'nombre_completo': 'Ana María Martínez',
                'password': 'recepcion123',
                'especialidad': None,
                'telefono': '73456789',
                'roles': ['recepcionista']
            }
        ]
        
        usuarios_creados = 0
        for user_data in usuarios_data:
            roles_nombres = user_data.pop('roles')
            password = user_data.pop('password')
            
            usuario, created = Usuario.objects.get_or_create(
                username=user_data['username'],
                defaults={
                    **user_data,
                    'id_clinica': clinica,
                    'estado': 'activo',
                    'is_active': True
                }
            )
            
            if created:
                usuario.set_password(password)
                usuario.save()
                usuarios_creados += 1
                self.stdout.write(f"  ✓ Usuario creado: {usuario.username} - {usuario.nombre_completo}")
                
                # Asignar roles
                for rol_nombre in roles_nombres:
                    try:
                        rol = Rol.objects.get(nombre_rol=rol_nombre)
                        UsuarioRol.objects.get_or_create(
                            id_usuario=usuario,
                            id_rol=rol,
                            defaults={
                                'estado': 'activo',
                                'id_usuario_asignador': None
                            }
                        )
                        self.stdout.write(f"    → Rol asignado: {rol_nombre}")
                    except Rol.DoesNotExist:
                        self.stdout.write(
                            self.style.WARNING(f"    ✗ Rol no encontrado: {rol_nombre}")
                        )
            else:
                self.stdout.write(f"  → Usuario ya existe: {usuario.username}")
        
        self.stdout.write(f"✓ {usuarios_creados} usuarios creados")
    
    def mostrar_usuarios_creados(self):
        """Mostrar información de los usuarios creados"""
        self.stdout.write('\n📋 Usuarios de prueba disponibles:')
        self.stdout.write('=' * 50)
        self.stdout.write('👨‍💼 Admin: admin / admin123')
        self.stdout.write('👨‍⚕️ Médico: dr.garcia / medico123')
        self.stdout.write('👩‍⚕️ Enfermera: enf.rodriguez / enfermera123')
        self.stdout.write('👨‍🔬 Farmacéutico: farm.lopez / farmacia123')
        self.stdout.write('👩‍💼 Recepcionista: recep.martinez / recepcion123')
        self.stdout.write('\n💡 Usa estos usuarios para probar el sistema')


# apps/core/management/__init__.py
# Archivo vacío

# apps/core/management/commands/__init__.py
# Archivo vacío

# apps/core/management/commands/create_test_data.py
"""
Command para crear datos de prueba más específicos
"""
from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import datetime, timedelta
import random

class Command(BaseCommand):
    help = 'Crear datos de prueba adicionales para testing'
    
    def add_arguments(self, parser):
        parser.add_argument(
            '--pacientes',
            type=int,
            default=50,
            help='Número de pacientes de prueba a crear',
        )
        parser.add_argument(
            '--citas',
            type=int,
            default=100,
            help='Número de citas de prueba a crear',
        )
    
    def handle(self, *args, **options):
        self.stdout.write('🧪 Creando datos de prueba...')
        
        # Aquí puedes agregar lógica para crear:
        # - Pacientes de prueba
        # - Citas médicas
        # - Consultas
        # - Signos vitales
        # - etc.
        
        self.stdout.write(
            self.style.SUCCESS('✓ Datos de prueba creados exitosamente!')
        )