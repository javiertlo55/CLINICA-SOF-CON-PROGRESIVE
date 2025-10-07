// Roles del sistema
export const ROLES = {
  ADMINISTRADOR: 'administrador',
  MEDICO: 'medico',
  ENFERMERA: 'enfermera',
  FARMACEUTICO: 'farmaceutico',
  RECEPCIONISTA: 'recepcionista',
  CONTADOR: 'contador',
};

// Estados generales
export const ESTADOS = {
  ACTIVO: 'activo',
  INACTIVO: 'inactivo',
};

// Estados de citas
export const ESTADOS_CITA = {
  PROGRAMADA: 'programada',
  CONFIRMADA: 'confirmada',
  COMPLETADA: 'completada',
  CANCELADA: 'cancelada',
};

// Tipos de notificación
export const NOTIFICATION_TYPES = {
  SUCCESS: 'success',
  ERROR: 'error',
  WARNING: 'warning',
  INFO: 'info',
};

// Especialidades médicas comunes
export const ESPECIALIDADES = [
  'Medicina General',
  'Cardiología',
  'Pediatría',
  'Ginecología',
  'Traumatología',
  'Dermatología',
  'Neurología',
  'Oftalmología',
  'Otorrinolaringología',
  'Psiquiatría',
  'Urología',
  'Endocrinología',
  'Neumología',
  'Gastroenterología',
  'Oncología',
  'Radiología',
  'Anestesiología',
  'Cirugía General',
  'Enfermería',
  'Farmacología',
];

// Configuración de paginación
export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  PAGE_SIZE_OPTIONS: [10, 20, 50, 100],
};

// Formatos de fecha
export const DATE_FORMATS = {
  DISPLAY: 'dd/MM/yyyy',
  DISPLAY_WITH_TIME: 'dd/MM/yyyy HH:mm',
  API: 'yyyy-MM-dd',
  API_WITH_TIME: "yyyy-MM-dd'T'HH:mm:ss",
};

// Mensajes de error comunes
export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Error de conexión. Por favor, verifique su conexión a internet.',
  UNAUTHORIZED: 'Su sesión ha expirado. Por favor, inicie sesión nuevamente.',
  FORBIDDEN: 'No tiene permisos para realizar esta acción.',
  NOT_FOUND: 'El recurso solicitado no fue encontrado.',
  SERVER_ERROR: 'Error interno del servidor. Por favor, intente nuevamente.',
  VALIDATION_ERROR: 'Por favor, verifique los datos ingresados.',
};

// Mensajes de éxito
export const SUCCESS_MESSAGES = {
  LOGIN: 'Sesión iniciada correctamente',
  LOGOUT: 'Sesión cerrada correctamente',
  CREATE: 'Registro creado exitosamente',
  UPDATE: 'Registro actualizado exitosamente',
  DELETE: 'Registro eliminado exitosamente',
  PASSWORD_CHANGED: 'Contraseña cambiada exitosamente',
};

// Configuración de la aplicación
export const APP_CONFIG = {
  NAME: 'Sistema de Gestión Clínica',
  VERSION: '1.0.0',
  DESCRIPTION: 'Sistema integral para la gestión de clínicas médicas',
  COMPANY: 'Tu Empresa',
  SUPPORT_EMAIL: 'soporte@tuempresa.com',
  SUPPORT_PHONE: '+591 2 2234567',
};

// Rutas de la aplicación
export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  CHANGE_PASSWORD: '/change-password',
  
  // Usuarios
  USERS: '/users',
  USER_DETAILS: '/users/:id',
  CREATE_USER: '/users/create',
  EDIT_USER: '/users/:id/edit',
  
  // Pacientes (para futuras implementaciones)
  PATIENTS: '/patients',
  PATIENT_DETAILS: '/patients/:id',
  CREATE_PATIENT: '/patients/create',
  EDIT_PATIENT: '/patients/:id/edit',
  
  // Citas
  APPOINTMENTS: '/appointments',
  APPOINTMENT_DETAILS: '/appointments/:id',
  CREATE_APPOINTMENT: '/appointments/create',
  CALENDAR: '/calendar',
  
  // Configuraciones
  SETTINGS: '/settings',
  CLINIC_SETTINGS: '/settings/clinic',
  ROLES_PERMISSIONS: '/settings/roles',
  
  // Otros
  NOT_FOUND: '/404',
};