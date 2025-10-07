"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/4.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""
# config/urls.py
"""
URLs principales del proyecto Sistema de Gestión Clínica
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView
)

urlpatterns = [
    # === ADMIN ===
    path('admin/', admin.site.urls),
    
    # === API DOCUMENTATION ===
    path('api/schema/', SpectacularAPIView.as_view(), name='schema'),
    path('api/docs/', SpectacularSwaggerView.as_view(url_name='schema'), name='swagger-ui'),
    path('api/redoc/', SpectacularRedocView.as_view(url_name='schema'), name='redoc'),
    
    # === API ENDPOINTS ===
    path('api/v1/auth/', include('apps.authentication.urls')),
    # path('api/v1/core/', include('apps.core.urls')),  # Cuando tengamos endpoints en core
    
    # === FUTUROS MÓDULOS ===
    # path('api/v1/pacientes/', include('apps.pacientes.urls')),
    # path('api/v1/citas/', include('apps.citas.urls')),
    # path('api/v1/signos-vitales/', include('apps.signos_vitales.urls')),
    # path('api/v1/farmacia/', include('apps.farmacia.urls')),
    # path('api/v1/facturacion/', include('apps.facturacion.urls')),
    # path('api/v1/compras/', include('apps.compras.urls')),
    # path('api/v1/reportes/', include('apps.reportes.urls')),
    # path('api/v1/auditoria/', include('apps.auditoria.urls')),
    # path('api/v1/configuracion/', include('apps.configuracion.urls')),
]

# Servir archivos media en desarrollo
if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    
    # Django Debug Toolbar
    if 'debug_toolbar' in settings.INSTALLED_APPS:
        import debug_toolbar
        urlpatterns = [
            path('__debug__/', include(debug_toolbar.urls)),
        ] + urlpatterns

# Configuración del admin
admin.site.site_header = "Sistema de Gestión Clínica"
admin.site.site_title = "Clínica Admin"
admin.site.index_title = "Panel de Administración"