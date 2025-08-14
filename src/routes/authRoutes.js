const express = require('express');
const AuthController = require('../controllers/authController');
const { authenticateToken } = require('../middleware/auth');
const { loginValidation } = require('../middleware/validation');

const router = express.Router();

/**
 * Rutas de autenticación
 * POST /api/auth/login - Login de usuarios
 * GET /api/auth/me - Obtener usuario actual
 * POST /api/auth/change-password - Cambiar contraseña
 * POST /api/auth/logout - Logout
 */

// Login de usuarios (médicos y administradores)
router.post('/login', loginValidation, AuthController.login);

// Obtener información del usuario actual (requiere autenticación)
router.get('/me', authenticateToken, AuthController.getCurrentUser);

// Cambiar contraseña del usuario actual (requiere autenticación)
router.post('/change-password', authenticateToken, AuthController.changePassword);

// Logout (requiere autenticación)
router.post('/logout', authenticateToken, AuthController.logout);

module.exports = router;
