# scripts/populate_db.py
"""
Script para poblar la base de datos con datos iniciales
Ejecutar: python manage.py shell -c "exec(open('scripts/populate_db.py').read())"
o crear un management command
"""

import os
import django

# Configurar Django
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings.development')
django.setup()

from apps.authentication.models import Clinica, Rol, Permiso, Usuario, UsuarioRol, RolPermiso


def crear_permisos_base():
    """Crear permisos base del sistema"""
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
    
    permisos_creados = []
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
            permisos_creados.append(permiso)
            print(f"✓ Permiso creado: {permiso.nombre_permiso}")
    
    return permisos_creados


def crear_roles_base():
    """Crear roles base del sistema"""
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
                'ver_facturas',
                'generar_reportes'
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
                'ver_pacientes',
                'gestionar_inventario', 'dispensar_medicamentos', 'ver_inventario',
                'ver_facturas'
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
    
    roles_creados = []
    for rol_data in roles_data:
        rol, created = Rol.objects.get_or_create(
            nombre_rol=rol_data['nombre'],
            defaults={
                'descripcion': rol_data['descripcion'],
                'estado': 'activo'
            }
        )
        if created:
            roles_creados.append(rol)
            print(f"✓ Rol creado: {rol.nombre_rol}")
            
            # Asignar permisos al rol
            if rol_data['permisos'] == ['*']:
                # Asignar todos los permisos
                permisos = Permiso.objects.all()
            else:
                # Asignar permisos específicos
                permisos = Permiso.objects.filter(nombre_permiso__in=rol_data['permisos'])
            
            for permiso in permisos:
                RolPermiso.objects.get_or_create(
                    id_rol=rol,
                    id_permiso=permiso,
                    defaults={'estado': 'activo'}
                )
            
            print(f"  → {permisos.count()} permisos asignados")
    
    return roles_creados


def crear_clinica_demo():
    """Crear clínica de demostración"""
    clinica, created = Clinica.objects.get_or_create(
        nombre='Clínica Demo La Paz',
        defaults={
            'direccion': 'Av. 16 de Julio #1234, La Paz, Bolivia',
            'telefono': '2-2234567',
            'email': 'info@clinicademo.bo',
            'ruc': '1023456789012',
            'estado': 'activa'
        }
    )
    
    if created:
        print(f"✓ Clínica creada: {clinica.nombre}")
    
    return clinica


def crear_usuarios_demo(clinica):
    """Crear usuarios de demostración"""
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
    
    usuarios_creados = []
    for user_data in usuarios_data:
        # Extraer roles antes de crear el usuario
        roles_nombres = user_data.pop('roles')
        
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
            usuario.set_password(user_data['password'])
            usuario.save()
            usuarios_creados.append(usuario)
            print(f"✓ Usuario creado: {usuario.username} - {usuario.nombre_completo}")
            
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
                    print(f"  → Rol asignado: {rol_nombre}")
                except Rol.DoesNotExist:
                    print(f"  ✗ Rol no encontrado: {rol_nombre}")
    
    return usuarios_creados


def main():
    """Función principal para poblar la base de datos"""
    print("🏥 Iniciando población de base de datos...")
    print("=" * 50)
    
    try:
        # 1. Crear permisos
        print("\n1. Creando permisos base...")
        permisos = crear_permisos_base()
        
        # 2. Crear roles
        print("\n2. Creando roles base...")
        roles = crear_roles_base()
        
        # 3. Crear clínica demo
        print("\n3. Creando clínica de demostración...")
        clinica = crear_clinica_demo()
        
        # 4. Crear usuarios demo
        print("\n4. Creando usuarios de demostración...")
        usuarios = crear_usuarios_demo(clinica)
        
        print("\n" + "=" * 50)
        print("🎉 Base de datos poblada exitosamente!")
        print(f"✓ Permisos creados: {len(permisos)}")
        print(f"✓ Roles creados: {len(roles)}")
        print(f"✓ Usuarios creados: {len(usuarios)}")
        
        print("\n📋 Usuarios de prueba creados:")
        print("👨‍💼 Admin: admin / admin123")
        print("👨‍⚕️ Médico: dr.garcia / medico123")
        print("👩‍⚕️ Enfermera: enf.rodriguez / enfermera123")
        print("👨‍🔬 Farmacéutico: farm.lopez / farmacia123")
        print("👩‍💼 Recepcionista: recep.martinez / recepcion123")
        
    except Exception as e:
        print(f"\n❌ Error al poblar base de datos: {str(e)}")
        raise


if __name__ == '__main__':
    main()