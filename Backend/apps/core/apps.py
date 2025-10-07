from django.apps import AppConfig

class CoreConfig(AppConfig):
    default_auto_field = 'django.db.models.BigAutoField'
    name = 'apps.core'  # ← Esto debe ser EXACTAMENTE 'apps.core'
    label = 'core'      # ← Opcional: define un label específico
    verbose_name = 'Core'