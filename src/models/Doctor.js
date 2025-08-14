const { query } = require('../config/database');
const bcrypt = require('bcrypt');

/**
 * Modelo para médicos
 * Maneja todas las operaciones de base de datos relacionadas con médicos
 */
class Doctor {
  /**
   * Crear un nuevo médico
   * @param {Object} doctorData - Datos del médico
   * @returns {Promise<Object>} - Médico creado
   */
  static async create(doctorData) {
    const { name, email, password, specialty, phone_number, subscription_end_date } = doctorData;
    
    // Hash de la contraseña
    const saltRounds = 12;
    const passwordHash = await bcrypt.hash(password, saltRounds);
    
    const result = await query(
      `INSERT INTO doctors (name, email, password_hash, specialty, phone_number, subscription_end_date) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, name, email, specialty, phone_number, account_status, subscription_end_date, created_at`,
      [name, email, passwordHash, specialty, phone_number, subscription_end_date]
    );
    
    return result.rows[0];
  }

  /**
   * Buscar médico por email
   * @param {string} email - Email del médico
   * @returns {Promise<Object|null>} - Médico encontrado o null
   */
  static async findByEmail(email) {
    const result = await query(
      'SELECT id, name, email, password_hash, specialty, phone_number, account_status, subscription_end_date, created_at FROM doctors WHERE email = $1',
      [email]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Buscar médico por ID
   * @param {string} id - ID del médico
   * @returns {Promise<Object|null>} - Médico encontrado o null
   */
  static async findById(id) {
    const result = await query(
      'SELECT id, name, email, specialty, phone_number, account_status, subscription_end_date, created_at, updated_at FROM doctors WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener todos los médicos con paginación y filtros
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de médicos y metadatos
   */
  static async findAll(filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = '';
    let queryParams = [];
    let paramCount = 0;
    
    // Aplicar filtros
    if (filters.status) {
      paramCount++;
      whereClause += `WHERE account_status = $${paramCount}`;
      queryParams.push(filters.status);
    }
    
    if (filters.specialty) {
      paramCount++;
      whereClause += whereClause ? ` AND specialty ILIKE $${paramCount}` : `WHERE specialty ILIKE $${paramCount}`;
      queryParams.push(`%${filters.specialty}%`);
    }
    
    if (filters.search) {
      paramCount++;
      const searchCondition = `(name ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
      whereClause += whereClause ? ` AND ${searchCondition}` : `WHERE ${searchCondition}`;
      queryParams.push(`%${filters.search}%`);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM doctors ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener médicos
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT id, name, email, specialty, phone_number, account_status, subscription_end_date, created_at, updated_at 
       FROM doctors ${whereClause} 
       ORDER BY created_at DESC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      doctors: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar médico
   * @param {string} id - ID del médico
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} - Médico actualizado
   */
  static async update(id, updateData) {
    const { name, email, password, specialty, phone_number, account_status, subscription_end_date } = updateData;
    
    let queryText = 'UPDATE doctors SET ';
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
    
    if (specialty) {
      paramCount++;
      queryText += paramCount > 1 ? `, specialty = $${paramCount}` : `specialty = $${paramCount}`;
      queryParams.push(specialty);
    }
    
    if (phone_number !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, phone_number = $${paramCount}` : `phone_number = $${paramCount}`;
      queryParams.push(phone_number);
    }
    
    if (account_status) {
      paramCount++;
      queryText += paramCount > 1 ? `, account_status = $${paramCount}` : `account_status = $${paramCount}`;
      queryParams.push(account_status);
    }
    
    if (subscription_end_date !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, subscription_end_date = $${paramCount}` : `subscription_end_date = $${paramCount}`;
      queryParams.push(subscription_end_date);
    }
    
    if (paramCount === 0) {
      throw new Error('No hay datos para actualizar');
    }
    
    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING id, name, email, specialty, phone_number, account_status, subscription_end_date, created_at, updated_at`;
    queryParams.push(id);
    
    const result = await query(queryText, queryParams);
    return result.rows[0] || null;
  }

  /**
   * Actualizar estado de cuenta del médico
   * @param {string} id - ID del médico
   * @param {string} status - Nuevo estado
   * @returns {Promise<Object|null>} - Médico actualizado
   */
  static async updateStatus(id, status) {
    const result = await query(
      'UPDATE doctors SET account_status = $1 WHERE id = $2 RETURNING id, name, email, account_status, updated_at',
      [status, id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Eliminar médico
   * @param {string} id - ID del médico
   * @returns {Promise<boolean>} - True si se eliminó correctamente
   */
  static async delete(id) {
    const result = await query(
      'DELETE FROM doctors WHERE id = $1 RETURNING id',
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
   * Obtener estadísticas del médico
   * @param {string} doctorId - ID del médico
   * @returns {Promise<Object>} - Estadísticas del médico
   */
  static async getStats(doctorId) {
    // Total de pacientes
    const patientsResult = await query(
      'SELECT COUNT(*) FROM patients WHERE doctor_id = $1',
      [doctorId]
    );
    
    // Total de citas
    const appointmentsResult = await query(
      'SELECT COUNT(*) FROM appointments WHERE doctor_id = $1',
      [doctorId]
    );
    
    // Citas por estado
    const appointmentsByStatusResult = await query(
      'SELECT status, COUNT(*) FROM appointments WHERE doctor_id = $1 GROUP BY status',
      [doctorId]
    );
    
    // Citas de hoy
    const todayAppointmentsResult = await query(
      'SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND DATE(appointment_date) = CURRENT_DATE',
      [doctorId]
    );
    
    // Citas de esta semana
    const weekAppointmentsResult = await query(
      'SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND appointment_date >= CURRENT_DATE AND appointment_date < CURRENT_DATE + INTERVAL \'7 days\'',
      [doctorId]
    );
    
    // Expedientes médicos
    const medicalRecordsResult = await query(
      'SELECT COUNT(*) FROM medical_records WHERE doctor_id = $1',
      [doctorId]
    );
    
    return {
      totalPatients: parseInt(patientsResult.rows[0].count),
      totalAppointments: parseInt(appointmentsResult.rows[0].count),
      appointmentsByStatus: appointmentsByStatusResult.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, {}),
      todayAppointments: parseInt(todayAppointmentsResult.rows[0].count),
      weekAppointments: parseInt(weekAppointmentsResult.rows[0].count),
      totalMedicalRecords: parseInt(medicalRecordsResult.rows[0].count)
    };
  }

  /**
   * Verificar si la suscripción del médico está activa
   * @param {string} doctorId - ID del médico
   * @returns {Promise<boolean>} - True si la suscripción está activa
   */
  static async isSubscriptionActive(doctorId) {
    const result = await query(
      'SELECT subscription_end_date FROM doctors WHERE id = $1',
      [doctorId]
    );
    
    if (result.rows.length === 0) {
      return false;
    }
    
    const subscriptionEndDate = result.rows[0].subscription_end_date;
    if (!subscriptionEndDate) {
      return true; // Sin fecha de fin = suscripción permanente
    }
    
    return new Date(subscriptionEndDate) > new Date();
  }
}

module.exports = Doctor;
