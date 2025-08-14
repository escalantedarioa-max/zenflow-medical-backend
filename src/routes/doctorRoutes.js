const express = require('express');
const DoctorController = require('../controllers/doctorController');
const { authenticateToken, requireDoctor } = require('../middleware/auth');
const { 
  patientValidation, 
  appointmentValidation, 
  medicalRecordValidation,
  uuidParamValidation, 
  paginationValidation,
  dateFilterValidation
} = require('../middleware/validation');

const router = express.Router();

/**
 * Rutas del panel de médico
 * Todas las rutas requieren autenticación y permisos de médico
 */

// Aplicar middleware de autenticación y autorización a todas las rutas
router.use(authenticateToken, requireDoctor);

/**
 * Perfil del médico
 * GET /api/doctor/profile - Obtener perfil del médico
 * PUT /api/doctor/profile - Actualizar perfil del médico
 */

// Obtener perfil del médico
router.get('/profile', DoctorController.getProfile);

// Actualizar perfil del médico
router.put('/profile', DoctorController.updateProfile);

/**
 * Gestión de pacientes
 * GET /api/doctor/patients - Obtener lista de pacientes
 * POST /api/doctor/patients - Crear un nuevo paciente
 * GET /api/doctor/patients/:id - Obtener información de un paciente
 * PUT /api/doctor/patients/:id - Actualizar paciente
 */

// Obtener lista de pacientes
router.get('/patients', paginationValidation, DoctorController.getPatients);

// Crear un nuevo paciente
router.post('/patients', patientValidation, DoctorController.createPatient);

// Obtener información de un paciente específico
router.get('/patients/:id', uuidParamValidation, DoctorController.getPatient);

// Actualizar paciente
router.put('/patients/:id', uuidParamValidation, patientValidation, DoctorController.updatePatient);

/**
 * Gestión de citas
 * GET /api/doctor/appointments - Obtener citas del médico
 * POST /api/doctor/appointments - Crear una nueva cita
 * PUT /api/doctor/appointments/:id - Actualizar cita
 * PUT /api/doctor/appointments/:id/status - Actualizar estado de cita
 * GET /api/doctor/appointments/today - Obtener citas de hoy
 */

// Obtener citas del médico
router.get('/appointments', paginationValidation, dateFilterValidation, DoctorController.getAppointments);

// Crear una nueva cita
router.post('/appointments', appointmentValidation, DoctorController.createAppointment);

// Actualizar cita
router.put('/appointments/:id', uuidParamValidation, appointmentValidation, DoctorController.updateAppointment);

// Actualizar estado de cita
router.put('/appointments/:id/status', uuidParamValidation, DoctorController.updateAppointmentStatus);

// Obtener citas de hoy
router.get('/appointments/today', DoctorController.getTodayAppointments);

/**
 * Dashboard y estadísticas
 * GET /api/doctor/dashboard/stats - Obtener estadísticas del dashboard
 */

// Obtener estadísticas del dashboard
router.get('/dashboard/stats', DoctorController.getDashboardStats);

/**
 * Gestión de expedientes médicos
 * GET /api/doctor/medical-records - Obtener expedientes médicos
 * POST /api/doctor/medical-records - Crear expediente médico
 */

// Obtener expedientes médicos
router.get('/medical-records', paginationValidation, dateFilterValidation, DoctorController.getMedicalRecords);

// Crear expediente médico
router.post('/medical-records', medicalRecordValidation, DoctorController.createMedicalRecord);

module.exports = router;
