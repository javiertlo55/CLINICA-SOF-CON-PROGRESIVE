"""
Excepciones personalizadas del sistema
"""
from rest_framework.views import exception_handler
from rest_framework.response import Response
from rest_framework import status


def custom_exception_handler(exc, context):
    """
    Manejador personalizado de excepciones
    """
    response = exception_handler(exc, context)
    
    if response is not None:
        custom_response_data = {
            'error': {
                'status_code': response.status_code,
                'message': 'Ha ocurrido un error',
                'details': response.data
            }
        }
        response.data = custom_response_data
    
    return response


class ClinicaBusinessException(Exception):
    """
    Excepción base para reglas de negocio de la clínica
    """
    def __init__(self, message, code=None):
        self.message = message
        self.code = code
        super().__init__(self.message)


class PacienteNotFound(ClinicaBusinessException):
    """
    Excepción cuando no se encuentra un paciente
    """
    def __init__(self, paciente_id):
        message = f"Paciente con ID {paciente_id} no encontrado"
        super().__init__(message, 'PACIENTE_NOT_FOUND')


class CitaConflict(ClinicaBusinessException):
    """
    Excepción para conflictos en citas médicas
    """
    def __init__(self, message="Conflicto en la programación de citas"):
        super().__init__(message, 'CITA_CONFLICT')