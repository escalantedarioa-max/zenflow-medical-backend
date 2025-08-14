const Administrator = require('../models/Administrator');
const Doctor = require('../models/Doctor');
const { generateToken } = require('../config/jwt');

/**
 * Controlador de autenticación
 * Maneja el login de médicos y administradores
 */
class AuthController {
  /**
   * Login de usuarios (médicos y administradores)
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async login(req, res) {
    try {
      const { email, password } = req.body;

      // Buscar primero en administradores
      let user = await Administrator.findByEmail(email);
      let userType = 'admin';

      // Si no es administrador, buscar en médicos
      if (!user) {
        user = await Doctor.findByEmail(email);
        userType = 'doctor';
      }

      // Verificar si el usuario existe
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        });
      }

      // Verificar contraseña
      const isValidPassword = await (userType === 'admin' 
        ? Administrator.verifyPassword(password, user.password_hash)
        : Doctor.verifyPassword(password, user.password_hash)
      );

      if (!isValidPassword) {
        return res.status(401).json({
          success: false,
          message: 'Credenciales inválidas'
        });
      }

      // Verificar si la cuenta del médico está activa
      if (userType === 'doctor' && user.account_status !== 'active') {
        return res.status(403).json({
          success: false,
          message: 'Cuenta suspendida o pendiente de activación'
        });
      }

      // Generar token JWT
      const tokenPayload = {
        id: user.id,
        email: user.email,
        role: userType
      };

      const token = generateToken(tokenPayload);

      // Preparar respuesta según el tipo de usuario
      const userData = {
        id: user.id,
        name: user.name,
        email: user.email,
        role: userType
      };

      // Agregar datos específicos según el tipo de usuario
      if (userType === 'doctor') {
        userData.specialty = user.specialty;
        userData.phone_number = user.phone_number;
        userData.account_status = user.account_status;
        userData.subscription_end_date = user.subscription_end_date;
      }

      res.json({
        success: true,
        message: 'Login exitoso',
        data: {
          user: userData,
          token,
          expiresIn: process.env.JWT_EXPIRES_IN || '24h'
        }
      });

    } catch (error) {
      console.error('Error en login:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Verificar token y obtener información del usuario actual
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getCurrentUser(req, res) {
    try {
      // El middleware de autenticación ya verificó el token y agregó req.user
      const user = req.user;

      res.json({
        success: true,
        data: {
          user
        }
      });

    } catch (error) {
      console.error('Error obteniendo usuario actual:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Cambiar contraseña del usuario actual
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async changePassword(req, res) {
    try {
      const { currentPassword, newPassword } = req.body;
      const user = req.user;

      // Verificar contraseña actual
      let isValidPassword;
      if (user.role === 'admin') {
        const admin = await Administrator.findByEmail(user.email);
        isValidPassword = await Administrator.verifyPassword(currentPassword, admin.password_hash);
      } else {
        const doctor = await Doctor.findByEmail(user.email);
        isValidPassword = await Doctor.verifyPassword(currentPassword, doctor.password_hash);
      }

      if (!isValidPassword) {
        return res.status(400).json({
          success: false,
          message: 'La contraseña actual es incorrecta'
        });
      }

      // Actualizar contraseña
      if (user.role === 'admin') {
        await Administrator.update(user.id, { password: newPassword });
      } else {
        await Doctor.update(user.id, { password: newPassword });
      }

      res.json({
        success: true,
        message: 'Contraseña actualizada exitosamente'
      });

    } catch (error) {
      console.error('Error cambiando contraseña:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Logout (opcional, para invalidar tokens en el cliente)
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async logout(req, res) {
    try {
      // En una implementación más avanzada, aquí se podría invalidar el token
      // Por ahora, solo devolvemos una respuesta exitosa
      res.json({
        success: true,
        message: 'Logout exitoso'
      });

    } catch (error) {
      console.error('Error en logout:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = AuthController;
