const { query } = require('../config/database');
const bcrypt = require('bcrypt');

/**
 * Modelo para administradores
 * Maneja todas las operaciones de base de datos relacionadas con administradores
 */
class Administrator {
  /**
   * Crear un nuevo administrador
   * @param {Object} adminData - Datos del administrador
   * @returns {Promise<Object>} - Administrador creado
   */
  static async create(adminData) {
    const { name, email, password } = adminData;
    
    // Hash de la contraseña
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    const result = await query(
      'INSERT INTO administrators (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email, created_at',
      [name, email, passwordHash]
    );
    
    return result.rows[0];
  }

  /**
   * Buscar administrador por email
   * @param {string} email - Email del administrador
   * @returns {Promise<Object|null>} - Administrador encontrado o null
   */
  static async findByEmail(email) {
    const result = await query(
      'SELECT id, name, email, password_hash, created_at FROM administrators WHERE email = $1',
      [email]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Buscar administrador por ID
   * @param {string} id - ID del administrador
   * @returns {Promise<Object|null>} - Administrador encontrado o null
   */
  static async findById(id) {
    const result = await query(
      'SELECT id, name, email, created_at FROM administrators WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener todos los administradores con paginación
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de administradores y metadatos
   */
  static async findAll(page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    
    // Obtener total de registros
    const countResult = await query('SELECT COUNT(*) FROM administrators');
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener administradores
    const result = await query(
      'SELECT id, name, email, created_at FROM administrators ORDER BY created_at DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    
    return {
      administrators: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar administrador
   * @param {string} id - ID del administrador
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} - Administrador actualizado
   */
  static async update(id, updateData) {
    const { name, email, password } = updateData;
    
    let queryText = 'UPDATE administrators SET ';
    let queryParams = [];
    let paramCount = 0;
    
    if (name) {
      paramCount++;
      queryText += `name = $${paramCount}`;
      queryParams.push(name);
    }
    
    if (email) {
      paramCount++;
      queryText += paramCount > 1 ? `, email = $${paramCount}` : `email = $${paramCount}`;
      queryParams.push(email);
    }
    
    if (password) {
      paramCount++;
      const saltRounds = 12;
      const passwordHash = await bcrypt.hash(password, saltRounds);
      queryText += paramCount > 1 ? `, password_hash = $${paramCount}` : `password_hash = $${paramCount}`;
      queryParams.push(passwordHash);
    }
    
    if (paramCount === 0) {
      throw new Error('No hay datos para actualizar');
    }
    
    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING id, name, email, created_at`;
    queryParams.push(id);
    
    const result = await query(queryText, queryParams);
    return result.rows[0] || null;
  }

  /**
   * Eliminar administrador
   * @param {string} id - ID del administrador
   * @returns {Promise<boolean>} - True si se eliminó correctamente
   */
  static async delete(id) {
    const result = await query(
      'DELETE FROM administrators WHERE id = $1 RETURNING id',
      [id]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Verificar contraseña
   * @param {string} password - Contraseña en texto plano
   * @param {string} passwordHash - Hash de la contraseña
   * @returns {Promise<boolean>} - True si la contraseña es correcta
   */
  static async verifyPassword(password, passwordHash) {
    return await bcrypt.compare(password, passwordHash);
  }

  /**
   * Buscar administradores por nombre (búsqueda)
   * @param {string} searchTerm - Término de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de administradores filtrados
   */
  static async searchByName(searchTerm, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    const searchPattern = `%${searchTerm}%`;
    
    // Obtener total de registros
    const countResult = await query(
      'SELECT COUNT(*) FROM administrators WHERE name ILIKE $1',
      [searchPattern]
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener administradores
    const result = await query(
      'SELECT id, name, email, created_at FROM administrators WHERE name ILIKE $1 ORDER BY created_at DESC LIMIT $2 OFFSET $3',
      [searchPattern, limit, offset]
    );
    
    return {
      administrators: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }
}

module.exports = Administrator;
