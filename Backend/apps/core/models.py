"""
Modelos base para el sistema de gestión clínica
"""
from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils import timezone


class TimeStampedModel(models.Model):
    """
    Modelo base abstracto que proporciona campos de auditoría
    """
    fecha_creacion = models.DateTimeField(
        auto_now_add=True,
        verbose_name="Fecha de creación"
    )
    fecha_actualizacion = models.DateTimeField(
        auto_now=True,
        verbose_name="Fecha de actualización"
    )
    
    class Meta:
        abstract = True


class EstadoModel(models.Model):
    """
    Modelo base para entidades que manejan estados
    """
    ESTADO_CHOICES = [
        ('activo', 'Activo'),
        ('inactivo', 'Inactivo'),
    ]
    
    estado = models.CharField(
        max_length=10,
        choices=ESTADO_CHOICES,
        default='activo',
        verbose_name="Estado"
    )
    
    class Meta:
        abstract = True


class BaseModel(TimeStampedModel, EstadoModel):
    """
    Modelo base que combina timestamps y estados
    """
    class Meta:
        abstract = True