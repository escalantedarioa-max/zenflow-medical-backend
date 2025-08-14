const { verifyToken } = require('../config/jwt');
const { query } = require('../config/database');

/**
 * Middleware de autenticación JWT
 * Verifica el token JWT y extrae la información del usuario
 */
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

    if (!token) {
      return res.status(401).json({
        success: false,
        message: 'Token de acceso requerido'
      });
    }

    // Verificar el token
    const decoded = verifyToken(token);
    
    // Determinar el tipo de usuario y obtener información adicional
    let user;
    if (decoded.role === 'admin') {
      const result = await query(
        'SELECT id, name, email, created_at FROM administrators WHERE id = $1',
        [decoded.id]
      );
      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Usuario administrador no encontrado'
        });
      }
      user = { ...result.rows[0], role: 'admin' };
    } else if (decoded.role === 'doctor') {
      const result = await query(
        'SELECT id, name, email, specialty, phone_number, account_status, subscription_end_date, created_at, updated_at FROM doctors WHERE id = $1',
        [decoded.id]
      );
      if (result.rows.length === 0) {
        return res.status(401).json({
          success: false,
          message: 'Usuario médico no encontrado'
        });
      }
      user = { ...result.rows[0], role: 'doctor' };
    } else {
      return res.status(401).json({
        success: false,
        message: 'Rol de usuario inválido'
      });
    }

    // Verificar si la cuenta del doctor está activa
    if (user.role === 'doctor' && user.account_status !== 'active') {
      return res.status(403).json({
        success: false,
        message: 'Cuenta suspendida o pendiente de activación'
      });
    }

    // Agregar información del usuario al request
    req.user = user;
    next();
  } catch (error) {
    console.error('Error en autenticación:', error);
    return res.status(401).json({
      success: false,
      message: error.message || 'Token inválido'
    });
  }
};

/**
 * Middleware para verificar que el usuario es administrador
 */
const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de administrador'
    });
  }
  next();
};

/**
 * Middleware para verificar que el usuario es médico
 */
const requireDoctor = (req, res, next) => {
  if (!req.user || req.user.role !== 'doctor') {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de médico'
    });
  }
  next();
};

/**
 * Middleware para verificar que el usuario es médico o administrador
 */
const requireDoctorOrAdmin = (req, res, next) => {
  if (!req.user || (req.user.role !== 'doctor' && req.user.role !== 'admin')) {
    return res.status(403).json({
      success: false,
      message: 'Acceso denegado. Se requieren permisos de médico o administrador'
    });
  }
  next();
};

module.exports = {
  authenticateToken,
  requireAdmin,
  requireDoctor,
  requireDoctorOrAdmin
};
