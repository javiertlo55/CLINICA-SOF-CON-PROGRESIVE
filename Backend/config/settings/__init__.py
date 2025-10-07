# config/settings/__init__.py
from .base import *

# Opcional: Sobrescribir configuraciones según el entorno
import os
from decouple import config

if config('DJANGO_ENV', default='development') == 'production':
    from .production import *
else:
    from .development import *