"""
Middleware personalizado para auditoría
"""
import json
import logging
from django.utils.deprecation import MiddlewareMixin
from django.contrib.auth.models import AnonymousUser

logger = logging.getLogger(__name__)


class AuditMiddleware(MiddlewareMixin):
    """
    Middleware para registrar todas las acciones del usuario
    """
    
    def process_request(self, request):
        # Guardar información del request para auditoría
        request.audit_data = {
            'ip_address': self.get_client_ip(request),
            'user_agent': request.META.get('HTTP_USER_AGENT', ''),
            'method': request.method,
            'path': request.path,
        }
        return None
    
    def process_response(self, request, response):
        # Registrar la acción si el usuario está autenticado
        if hasattr(request, 'user') and not isinstance(request.user, AnonymousUser):
            self.log_user_action(request, response)
        
        return response
    
    def get_client_ip(self, request):
        """Obtener la IP real del cliente"""
        x_forwarded_for = request.META.get('HTTP_X_FORWARDED_FOR')
        if x_forwarded_for:
            ip = x_forwarded_for.split(',')[0]
        else:
            ip = request.META.get('REMOTE_ADDR')
        return ip
    
    def log_user_action(self, request, response):
        """Registrar la acción del usuario en los logs"""
        if response.status_code < 400:  # Solo acciones exitosas
            logger.info(f"Usuario {request.user.username} - {request.method} {request.path} - IP: {request.audit_data['ip_address']}")