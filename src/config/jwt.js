const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Configuración de JWT para autenticación
 * Maneja la generación y verificación de tokens JWT
 */

const JWT_SECRET = process.env.JWT_SECRET;
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '24h';

/**
 * Genera un token JWT para un usuario
 * @param {Object} payload - Datos del usuario (id, email, role)
 * @returns {string} - Token JWT generado
 */
const generateToken = (payload) => {
  try {
    return jwt.sign(payload, JWT_SECRET, {
      expiresIn: JWT_EXPIRES_IN,
      issuer: 'zenflow-medical',
      audience: 'medical-platform'
    });
  } catch (error) {
    console.error('Error generando token JWT:', error);
    throw new Error('Error al generar token de autenticación');
  }
};

/**
 * Verifica y decodifica un token JWT
 * @param {string} token - Token JWT a verificar
 * @returns {Object} - Payload decodificado del token
 */
const verifyToken = (token) => {
  try {
    return jwt.verify(token, JWT_SECRET, {
      issuer: 'zenflow-medical',
      audience: 'medical-platform'
    });
  } catch (error) {
    if (error.name === 'TokenExpiredError') {
      throw new Error('Token expirado');
    } else if (error.name === 'JsonWebTokenError') {
      throw new Error('Token inválido');
    } else {
      throw new Error('Error al verificar token');
    }
  }
};

/**
 * Decodifica un token JWT sin verificar (solo para obtener información)
 * @param {string} token - Token JWT a decodificar
 * @returns {Object} - Payload decodificado del token
 */
const decodeToken = (token) => {
  try {
    return jwt.decode(token);
  } catch (error) {
    console.error('Error decodificando token JWT:', error);
    throw new Error('Error al decodificar token');
  }
};

module.exports = {
  generateToken,
  verifyToken,
  decodeToken,
  JWT_SECRET,
  JWT_EXPIRES_IN
};
