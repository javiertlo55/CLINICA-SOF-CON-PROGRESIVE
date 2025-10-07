"""
Utilidades generales del sistema
"""
import re
from datetime import datetime, date
from django.core.exceptions import ValidationError


def validar_ci_boliviano(ci):
    """
    Validar formato de Carnet de Identidad boliviano
    """
    if not ci:
        return False
    
    # Remover espacios y guiones
    ci_clean = re.sub(r'[- ]', '', str(ci))
    
    # Verificar que solo contenga números y tenga entre 6 y 8 dígitos
    if not re.match(r'^\d{6,8}$', ci_clean):
        return False
    
    return True


def calcular_edad(fecha_nacimiento):
    """
    Calcular edad basada en fecha de nacimiento
    """
    if not fecha_nacimiento:
        return None
    
    hoy = date.today()
    if isinstance(fecha_nacimiento, str):
        fecha_nacimiento = datetime.strptime(fecha_nacimiento, '%Y-%m-%d').date()
    
    edad = hoy.year - fecha_nacimiento.year
    if hoy.month < fecha_nacimiento.month or (hoy.month == fecha_nacimiento.month and hoy.day < fecha_nacimiento.day):
        edad -= 1
    
    return edad


def generar_codigo_unico(prefijo, modelo, campo='codigo'):
    """
    Generar un código único para cualquier modelo
    """
    from django.utils import timezone
    
    # Generar código basado en timestamp
    timestamp = timezone.now().strftime('%Y%m%d%H%M%S')
    codigo = f"{prefijo}{timestamp}"
    
    # Verificar que no exista
    contador = 1
    codigo_original = codigo
    
    while modelo.objects.filter(**{campo: codigo}).exists():
        codigo = f"{codigo_original}{contador:02d}"
        contador += 1
    
    return codigo


def formatear_telefono_boliviano(telefono):
    """
    Formatear número de teléfono boliviano
    """
    if not telefono:
        return None
    
    # Limpiar el número
    telefono_clean = re.sub(r'[^\d]', '', str(telefono))
    
    # Validar longitud (7-8 dígitos para fijos, 8 para celulares)
    if len(telefono_clean) == 7:
        return f"{telefono_clean[:3]}-{telefono_clean[3:]}"
    elif len(telefono_clean) == 8:
        if telefono_clean.startswith(('6', '7')):  # Celular
            return f"{telefono_clean[:4]}-{telefono_clean[4:]}"
        else:  # Fijo con área
            return f"{telefono_clean[:2]}-{telefono_clean[2:5]}-{telefono_clean[5:]}"
    
    return telefono_clean


class ClinicaValidators:
    """
    Validadores específicos para el dominio clínico
    """
    
    @staticmethod
    def validar_presion_arterial(presion):
        """
        Validar formato de presión arterial (ej: 120/80)
        """
        if not presion:
            return True
        
        patron = r'^\d{2,3}/\d{2,3}$'
        if not re.match(patron, str(presion)):
            raise ValidationError('Formato de presión arterial inválido. Usar formato: 120/80')
        
        sistolica, diastolica = map(int, presion.split('/'))
        
        if not (60 <= sistolica <= 300) or not (40 <= diastolica <= 200):
            raise ValidationError('Valores de presión arterial fuera del rango normal')
        
        if sistolica <= diastolica:
            raise ValidationError('La presión sistólica debe ser mayor que la diastólica')
        
        return True
    
    @staticmethod
    def validar_frecuencia_cardiaca(frecuencia):
        """
        Validar frecuencia cardíaca
        """
        if frecuencia and not (30 <= frecuencia <= 220):
            raise ValidationError('Frecuencia cardíaca debe estar entre 30 y 220 bpm')
        return True
    
    @staticmethod
    def validar_temperatura(temperatura):
        """
        Validar temperatura corporal
        """
        if temperatura and not (32.0 <= temperatura <= 45.0):
            raise ValidationError('Temperatura debe estar entre 32°C y 45°C')
        return True