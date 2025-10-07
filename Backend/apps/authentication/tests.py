# apps/authentication/tests.py
"""
Tests para el módulo de autenticación
"""
from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse
from rest_framework.test import APITestCase, APIClient
from rest_framework import status
from rest_framework_simplejwt.tokens import RefreshToken

from .models import Clinica, Rol, Permiso, UsuarioRol, RolPermiso

Usuario = get_user_model()


class ClinicaModelTest(TestCase):
    """Tests para el modelo Clinica"""
    
    def setUp(self):
        self.clinica_data = {
            'nombre': 'Clínica Test',
            'direccion': 'Dirección de prueba',
            'telefono': '2-2234567',
            'email': 'test@clinica.bo',
            'ruc': '1234567890123'
        }
    
    def test_crear_clinica(self):
        """Test crear clínica"""
        clinica = Clinica.objects.create(**self.clinica_data)
        self.assertEqual(clinica.nombre, 'Clínica Test')
        self.assertEqual(clinica.estado, 'activa')  # valor por defecto
        self.assertIsNotNone(clinica.fecha_creacion)
    
    def test_str_clinica(self):
        """Test método __str__ de clínica"""
        clinica = Clinica.objects.create(**self.clinica_data)
        self.assertEqual(str(clinica), 'Clínica Test')


class RolModelTest(TestCase):
    """Tests para el modelo Rol"""
    
    def setUp(self):
        self.rol_data = {
            'nombre_rol': 'medico_test',
            'descripcion': 'Médico de prueba'
        }
    
    def test_crear_rol(self):
        """Test crear rol"""
        rol = Rol.objects.create(**self.rol_data)
        self.assertEqual(rol.nombre_rol, 'medico_test')
        self.assertEqual(rol.estado, 'activo')
    
    def test_str_rol(self):
        """Test método __str__ de rol"""
        rol = Rol.objects.create(**self.rol_data)
        self.assertEqual(str(rol), 'medico_test')


class UsuarioModelTest(TestCase):
    """Tests para el modelo Usuario personalizado"""
    
    def setUp(self):
        self.clinica = Clinica.objects.create(
            nombre='Clínica Test',
            email='test@clinica.bo'
        )
        
        self.usuario_data = {
            'username': 'test_user',
            'email': 'test@example.com',
            'nombre_completo': 'Usuario Test',
            'id_clinica': self.clinica,
            'password': 'test123456'
        }
    
    def test_crear_usuario(self):
        """Test crear usuario"""
        usuario = Usuario.objects.create_user(**self.usuario_data)
        self.assertEqual(usuario.username, 'test_user')
        self.assertEqual(usuario.id_clinica, self.clinica)
        self.assertTrue(usuario.check_password('test123456'))
        self.assertEqual(usuario.estado, 'activo')
    
    def test_crear_superusuario(self):
        """Test crear superusuario"""
        superuser = Usuario.objects.create_superuser(
            username='admin',
            email='admin@example.com',
            nombre_completo='Admin Test',
            password='admin123456'
        )
        self.assertTrue(superuser.is_superuser)
        self.assertTrue(superuser.is_staff)
        self.assertIsNotNone(superuser.id_clinica)  # Se crea automáticamente
    
    def test_str_usuario(self):
        """Test método __str__ de usuario"""
        usuario = Usuario.objects.create_user(**self.usuario_data)
        expected = f"{usuario.nombre_completo} ({usuario.username})"
        self.assertEqual(str(usuario), expected)
    
    def test_property_roles(self):
        """Test property roles del usuario"""
        usuario = Usuario.objects.create_user(**self.usuario_data)
        rol = Rol.objects.create(nombre_rol='test_role')
        
        # Asignar rol
        UsuarioRol.objects.create(
            id_usuario=usuario,
            id_rol=rol,
            estado='activo'
        )
        
        roles = usuario.roles
        self.assertEqual(roles.count(), 1)
        self.assertEqual(roles.first().id_rol, rol)


class AuthenticationAPITest(APITestCase):
    """Tests para las APIs de autenticación"""
    
    def setUp(self):
        self.client = APIClient()
        
        # Crear clínica
        self.clinica = Clinica.objects.create(
            nombre='Clínica API Test',
            email='api@clinica.bo'
        )
        
        # Crear usuario de prueba
        self.usuario = Usuario.objects.create_user(
            username='api_user',
            email='api@example.com',
            nombre_completo='API Test User',
            id_clinica=self.clinica,
            password='apitest123'
        )
        
        # Datos de login
        self.login_data = {
            'username': 'api_user',
            'password': 'apitest123'
        }
    
    def test_login_exitoso(self):
        """Test login exitoso"""
        url = reverse('authentication:login')
        response = self.client.post(url, self.login_data)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('access', response.data)
        self.assertIn('refresh', response.data)
        self.assertIn('user', response.data)
        self.assertEqual(response.data['user']['username'], 'api_user')
    
    def test_login_credenciales_invalidas(self):
        """Test login con credenciales inválidas"""
        url = reverse('authentication:login')
        invalid_data = {
            'username': 'api_user',
            'password': 'wrong_password'
        }
        response = self.client.post(url, invalid_data)
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
        self.assertIn('error', response.data)
    
    def test_obtener_perfil_autenticado(self):
        """Test obtener perfil de usuario autenticado"""
        # Autenticar usuario
        self.client.force_authenticate(user=self.usuario)
        
        url = reverse('authentication:perfil')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertEqual(response.data['username'], 'api_user')
        self.assertEqual(response.data['nombre_completo'], 'API Test User')
    
    def test_obtener_perfil_no_autenticado(self):
        """Test obtener perfil sin autenticación"""
        url = reverse('authentication:perfil')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_cambiar_password(self):
        """Test cambiar contraseña"""
        # Autenticar usuario
        self.client.force_authenticate(user=self.usuario)
        
        url = reverse('authentication:cambiar_password')
        password_data = {
            'current_password': 'apitest123',
            'new_password': 'newpassword123',
            'confirm_password': 'newpassword123'
        }
        response = self.client.post(url, password_data)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Verificar que la contraseña cambió
        self.usuario.refresh_from_db()
        self.assertTrue(self.usuario.check_password('newpassword123'))
    
    def test_cambiar_password_incorrecta(self):
        """Test cambiar contraseña con password actual incorrecta"""
        self.client.force_authenticate(user=self.usuario)
        
        url = reverse('authentication:cambiar_password')
        password_data = {
            'current_password': 'wrong_password',
            'new_password': 'newpassword123',
            'confirm_password': 'newpassword123'
        }
        response = self.client.post(url, password_data)
        
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertIn('error', response.data)


class UsuarioViewSetTest(APITestCase):
    """Tests para UsuarioViewSet"""
    
    def setUp(self):
        self.client = APIClient()
        
        # Crear clínica
        self.clinica = Clinica.objects.create(
            nombre='Clínica ViewSet Test',
            email='viewset@clinica.bo'
        )
        
        # Crear usuario admin
        self.admin_user = Usuario.objects.create_user(
            username='admin_user',
            email='admin@example.com',
            nombre_completo='Admin User',
            id_clinica=self.clinica,
            password='admin123',
            is_staff=True,
            is_superuser=True
        )
        
        # Crear usuario normal
        self.normal_user = Usuario.objects.create_user(
            username='normal_user',
            email='normal@example.com',
            nombre_completo='Normal User',
            id_clinica=self.clinica,
            password='normal123'
        )
    
    def test_listar_usuarios_autenticado(self):
        """Test listar usuarios como usuario autenticado"""
        self.client.force_authenticate(user=self.admin_user)
        
        url = reverse('authentication:usuario-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertIn('results', response.data)
    
    def test_listar_usuarios_no_autenticado(self):
        """Test listar usuarios sin autenticación"""
        url = reverse('authentication:usuario-list')
        response = self.client.get(url)
        
        self.assertEqual(response.status_code, status.HTTP_401_UNAUTHORIZED)
    
    def test_crear_usuario(self):
        """Test crear usuario"""
        self.client.force_authenticate(user=self.admin_user)
        
        url = reverse('authentication:usuario-list')
        user_data = {
            'username': 'new_user',
            'email': 'new@example.com',
            'nombre_completo': 'New User',
            'password': 'newuser123',
            'password_confirm': 'newuser123',
            'id_clinica': self.clinica.id
        }
        response = self.client.post(url, user_data)
        
        self.assertEqual(response.status_code, status.HTTP_201_CREATED)
        self.assertTrue(Usuario.objects.filter(username='new_user').exists())
    
    def test_toggle_status_usuario(self):
        """Test activar/desactivar usuario"""
        self.client.force_authenticate(user=self.admin_user)
        
        url = reverse('authentication:usuario-toggle-status', kwargs={'pk': self.normal_user.id})
        response = self.client.post(url)
        
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        
        # Verificar que el estado cambió
        self.normal_user.refresh_from_db()
        self.assertEqual(self.normal_user.estado, 'inactivo')


class PermisosTest(TestCase):
    """Tests para el sistema de permisos"""
    
    def setUp(self):
        # Crear datos de prueba
        self.clinica = Clinica.objects.create(
            nombre='Clínica Permisos Test',
            email='permisos@clinica.bo'
        )
        
        self.usuario = Usuario.objects.create_user(
            username='permiso_user',
            email='permiso@example.com',
            nombre_completo='Permiso User',
            id_clinica=self.clinica,
            password='permiso123'
        )
        
        self.rol = Rol.objects.create(
            nombre_rol='rol_test',
            descripcion='Rol de prueba'
        )
        
        self.permiso = Permiso.objects.create(
            nombre_permiso='test_permiso',
            descripcion='Permiso de prueba',
            modulo='test',
            nivel_acceso='lectura'
        )
    
    def test_asignar_rol_a_usuario(self):
        """Test asignar rol a usuario"""
        usuario_rol = UsuarioRol.objects.create(
            id_usuario=self.usuario,
            id_rol=self.rol,
            estado='activo'
        )
        
        self.assertEqual(usuario_rol.id_usuario, self.usuario)
        self.assertEqual(usuario_rol.id_rol, self.rol)
        self.assertEqual(usuario_rol.estado, 'activo')
    
    def test_asignar_permiso_a_rol(self):
        """Test asignar permiso a rol"""
        rol_permiso = RolPermiso.objects.create(
            id_rol=self.rol,
            id_permiso=self.permiso,
            estado='activo'
        )
        
        self.assertEqual(rol_permiso.id_rol, self.rol)
        self.assertEqual(rol_permiso.id_permiso, self.permiso)
        self.assertEqual(rol_permiso.estado, 'activo')
    
    def test_usuario_tiene_rol(self):
        """Test verificar que usuario tiene rol asignado"""
        # Asignar rol al usuario
        UsuarioRol.objects.create(
            id_usuario=self.usuario,
            id_rol=self.rol,
            estado='activo'
        )
        
        # Verificar que el usuario tiene el rol
        roles = self.usuario.roles.all()
        self.assertEqual(roles.count(), 1)
        self.assertEqual(roles.first().id_rol, self.rol)