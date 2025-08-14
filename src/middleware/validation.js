const { body, param, query, validationResult } = require('express-validator');

/**
 * Middleware para manejar errores de validación
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Datos de entrada inválidos',
      errors: errors.array().map(error => ({
        field: error.path,
        message: error.msg,
        value: error.value
      }))
    });
  }
  next();
};

/**
 * Validaciones para autenticación
 */
const loginValidation = [
  body('email')
    .isEmail()
    .withMessage('El email debe tener un formato válido')
    .normalizeEmail(),
  body('password')
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  handleValidationErrors
];

/**
 * Validaciones para crear/actualizar médicos
 */
const doctorValidation = [
  body('name')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('El nombre debe tener entre 2 y 255 caracteres'),
  body('email')
    .isEmail()
    .withMessage('El email debe tener un formato válido')
    .normalizeEmail(),
  body('password')
    .optional()
    .isLength({ min: 6 })
    .withMessage('La contraseña debe tener al menos 6 caracteres'),
  body('specialty')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('La especialidad debe tener entre 2 y 255 caracteres'),
  body('phone_number')
    .optional()
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('El número de teléfono debe tener un formato válido'),
  body('account_status')
    .optional()
    .isIn(['active', 'suspended', 'pending'])
    .withMessage('El estado de cuenta debe ser active, suspended o pending'),
  body('subscription_end_date')
    .optional()
    .isISO8601()
    .withMessage('La fecha de fin de suscripción debe tener un formato válido'),
  handleValidationErrors
];

/**
 * Validaciones para crear/actualizar pacientes
 */
const patientValidation = [
  body('full_name')
    .trim()
    .isLength({ min: 2, max: 255 })
    .withMessage('El nombre completo debe tener entre 2 y 255 caracteres'),
  body('id_card')
    .trim()
    .isLength({ min: 5, max: 50 })
    .withMessage('El número de identificación debe tener entre 5 y 50 caracteres'),
  body('phone_number')
    .optional()
    .matches(/^\+?[\d\s\-\(\)]+$/)
    .withMessage('El número de teléfono debe tener un formato válido'),
  body('email')
    .optional()
    .isEmail()
    .withMessage('El email debe tener un formato válido')
    .normalizeEmail(),
  body('date_of_birth')
    .optional()
    .isISO8601()
    .withMessage('La fecha de nacimiento debe tener un formato válido'),
  body('medical_history')
    .optional()
    .isString()
    .withMessage('El historial médico debe ser texto'),
  handleValidationErrors
];

/**
 * Validaciones para crear/actualizar citas
 */
const appointmentValidation = [
  body('patient_id')
    .isUUID()
    .withMessage('El ID del paciente debe ser un UUID válido'),
  body('appointment_date')
    .isISO8601()
    .withMessage('La fecha de la cita debe tener un formato válido')
    .custom((value) => {
      const appointmentDate = new Date(value);
      const now = new Date();
      if (appointmentDate <= now) {
        throw new Error('La fecha de la cita debe ser futura');
      }
      return true;
    }),
  body('reason')
    .optional()
    .isString()
    .isLength({ max: 1000 })
    .withMessage('La razón de la cita debe tener máximo 1000 caracteres'),
  body('status')
    .optional()
    .isIn(['scheduled', 'confirmed', 'completed', 'cancelled', 'no_show'])
    .withMessage('El estado debe ser scheduled, confirmed, completed, cancelled o no_show'),
  handleValidationErrors
];

/**
 * Validaciones para crear/actualizar expedientes médicos
 */
const medicalRecordValidation = [
  body('patient_id')
    .isUUID()
    .withMessage('El ID del paciente debe ser un UUID válido'),
  body('date')
    .isISO8601()
    .withMessage('La fecha debe tener un formato válido'),
  body('diagnosis')
    .optional()
    .isString()
    .isLength({ max: 2000 })
    .withMessage('El diagnóstico debe tener máximo 2000 caracteres'),
  body('treatment')
    .optional()
    .isString()
    .isLength({ max: 2000 })
    .withMessage('El tratamiento debe tener máximo 2000 caracteres'),
  body('attachments_url')
    .optional()
    .isArray()
    .withMessage('Los archivos adjuntos deben ser un array'),
  body('attachments_url.*')
    .optional()
    .isURL()
    .withMessage('Cada URL de archivo adjunto debe ser válida'),
  handleValidationErrors
];

/**
 * Validaciones para parámetros de ruta (UUIDs)
 */
const uuidParamValidation = [
  param('id')
    .isUUID()
    .withMessage('El ID debe ser un UUID válido'),
  handleValidationErrors
];

/**
 * Validaciones para consultas de paginación
 */
const paginationValidation = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('La página debe ser un número entero mayor a 0'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('El límite debe ser un número entre 1 y 100'),
  query('search')
    .optional()
    .isString()
    .isLength({ max: 100 })
    .withMessage('El término de búsqueda debe tener máximo 100 caracteres'),
  handleValidationErrors
];

/**
 * Validaciones para filtros de fechas
 */
const dateFilterValidation = [
  query('start_date')
    .optional()
    .isISO8601()
    .withMessage('La fecha de inicio debe tener un formato válido'),
  query('end_date')
    .optional()
    .isISO8601()
    .withMessage('La fecha de fin debe tener un formato válido'),
  handleValidationErrors
];

module.exports = {
  handleValidationErrors,
  loginValidation,
  doctorValidation,
  patientValidation,
  appointmentValidation,
  medicalRecordValidation,
  uuidParamValidation,
  paginationValidation,
  dateFilterValidation
};
