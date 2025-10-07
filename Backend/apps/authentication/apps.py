from django.apps import AppConfig

class AuthenticationConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.authentication'  # ← 'apps.authentication'
    label = 'authentication'      # ← Label específico
    verbose_name = 'Authentication'