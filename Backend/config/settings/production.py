# Backend/config/settings/production.py - VERSIÓN LIMPIA
from .base import *
from decouple import config
import dj_database_url
import os

# Security settings
DEBUG = False

# ⚠️ CAMBIAR por tu URL real de Render
ALLOWED_HOSTS = [
    'https://sistema-clinica-backend-sxm3.onrender.com',  # Tu URL de backend
    '.onrender.com',  # Permite cualquier subdominio de Render
    'localhost',
    '127.0.0.1',
]

# SSL y Security settings para Render
SECURE_SSL_REDIRECT = False  # Render maneja SSL automáticamente
SECURE_PROXY_SSL_HEADER = ('HTTP_X_FORWARDED_PROTO', 'https')
SESSION_COOKIE_SECURE = True
CSRF_COOKIE_SECURE = True
SECURE_BROWSER_XSS_FILTER = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_HSTS_SECONDS = 31536000
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True

# Database - CONFIGURACIÓN SIMPLIFICADA
DATABASE_URL = config('DATABASE_URL', default=None)
if DATABASE_URL:
    DATABASES = {
        'default': dj_database_url.parse(DATABASE_URL)
    }
    # Solo configuraciones básicas válidas
    DATABASES['default']['CONN_MAX_AGE'] = 600

# Static files configuration
STATIC_URL = '/static/'
STATIC_ROOT = os.path.join(BASE_DIR, 'staticfiles')

# Media files
MEDIA_URL = '/media/'
MEDIA_ROOT = os.path.join(BASE_DIR, 'media')

# Middleware limpio para producción
MIDDLEWARE = [
    'corsheaders.middleware.CorsMiddleware',
    'django.middleware.security.SecurityMiddleware',
    'whitenoise.middleware.WhiteNoiseMiddleware',
    'django.contrib.sessions.middleware.SessionMiddleware',
    'django.middleware.common.CommonMiddleware',
    'django.middleware.csrf.CsrfViewMiddleware',
    'django.contrib.auth.middleware.AuthenticationMiddleware',
    'django.contrib.messages.middleware.MessageMiddleware',
    'django.middleware.clickjacking.XFrameOptionsMiddleware',
]

# Static files with Whitenoise
STATICFILES_STORAGE = 'whitenoise.storage.CompressedManifestStaticFilesStorage'

# CORS settings - ⚠️ ACTUALIZAR con tu URL real de frontend
CORS_ALLOWED_ORIGINS = [
    "https://clinica-frontend-gvi0.onrender.com",  # Tu URL de frontend
    "http://localhost:3000",
    "http://localhost:5173",
]

CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_ALL_ORIGINS = False

# Secret Key desde variable de entorno
SECRET_KEY = config('SECRET_KEY')

# Apps instaladas - sin debug_toolbar en producción
INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third party apps
    'rest_framework',
    'rest_framework.authtoken',
    'rest_framework_simplejwt',
    'corsheaders',
    'django_filters',
    'drf_spectacular',
    
    # Local apps
    'apps.core',
    'apps.authentication',
    #'apps.clinicas',
   # 'apps.pacientes',
   # 'apps.citas',
   # 'apps.signos_vitales',
   # 'apps.farmacia',
   # 'apps.facturacion',
   # 'apps.compras',
   # 'apps.reportes',
   # 'apps.auditoria',
   # 'apps.configuracion',
]

# Logging simplificado para Render
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'formatters': {
        'verbose': {
            'format': '{levelname} {asctime} {module} {process:d} {thread:d} {message}',
            'style': '{',
        },
        'simple': {
            'format': '{levelname} {message}',
            'style': '{',
        },
    },
    'handlers': {
        'console': {
            'class': 'logging.StreamHandler',
            'formatter': 'simple',
        },
    },
    'root': {
        'handlers': ['console'],
        'level': 'INFO',
    },
    'loggers': {
        'django': {
            'handlers': ['console'],
            'level': 'INFO',
            'propagate': False,
        },
    },
}

# Configuración de tiempo de zona
USE_TZ = True
TIME_ZONE = 'America/La_Paz'

# Configuración de internacionalización
LANGUAGE_CODE = 'es-bo'