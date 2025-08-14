const express = require('express');
const AdminController = require('../controllers/adminController');
const { authenticateToken, requireAdmin } = require('../middleware/auth');
const { 
  doctorValidation, 
  uuidParamValidation, 
  paginationValidation 
} = require('../middleware/validation');

const router = express.Router();

/**
 * Rutas del panel de administrador
 * Todas las rutas requieren autenticación y permisos de administrador
 */

// Aplicar middleware de autenticación y autorización a todas las rutas
router.use(authenticateToken, requireAdmin);

/**
 * Gestión de médicos
 * GET /api/admin/doctors - Obtener lista de médicos
 * POST /api/admin/doctors - Crear un nuevo médico
 * GET /api/admin/doctors/:id - Obtener información de un médico
 * PUT /api/admin/doctors/:id/data - Actualizar datos de un médico
 * PUT /api/admin/doctors/:id/status - Actualizar estado de cuenta de un médico
 * DELETE /api/admin/doctors/:id - Eliminar un médico
 */

// Obtener lista de médicos con filtros y paginación
router.get('/doctors', paginationValidation, AdminController.getDoctors);

// Crear un nuevo médico
router.post('/doctors', doctorValidation, AdminController.createDoctor);

// Obtener información de un médico específico
router.get('/doctors/:id', uuidParamValidation, AdminController.getDoctor);

// Actualizar datos de un médico
router.put('/doctors/:id/data', uuidParamValidation, doctorValidation, AdminController.updateDoctor);

// Actualizar estado de cuenta de un médico
router.put('/doctors/:id/status', uuidParamValidation, AdminController.updateDoctorStatus);

// Eliminar un médico
router.delete('/doctors/:id', uuidParamValidation, AdminController.deleteDoctor);

/**
 * Estadísticas y reportes
 * GET /api/admin/stats - Obtener estadísticas del sistema
 * GET /api/admin/specialties/:specialty/doctors - Buscar médicos por especialidad
 */

// Obtener estadísticas generales del sistema
router.get('/stats', AdminController.getSystemStats);

// Buscar médicos por especialidad
router.get('/specialties/:specialty/doctors', paginationValidation, AdminController.searchDoctorsBySpecialty);

module.exports = router;
