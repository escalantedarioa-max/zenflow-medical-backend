const { query } = require('../config/database');

/**
 * Modelo para pacientes
 * Maneja todas las operaciones de base de datos relacionadas con pacientes
 */
class Patient {
  /**
   * Crear un nuevo paciente
   * @param {Object} patientData - Datos del paciente
   * @returns {Promise<Object>} - Paciente creado
   */
  static async create(patientData) {
    const { doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history } = patientData;
    
    const result = await query(
      `INSERT INTO patients (doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history) 
       VALUES ($1, $2, $3, $4, $5, $6, $7) 
       RETURNING id, doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history, created_at`,
      [doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history]
    );
    
    return result.rows[0];
  }

  /**
   * Buscar paciente por ID
   * @param {string} id - ID del paciente
   * @returns {Promise<Object|null>} - Paciente encontrado o null
   */
  static async findById(id) {
    const result = await query(
      'SELECT id, doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history, created_at, updated_at FROM patients WHERE id = $1',
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Buscar paciente por número de identificación
   * @param {string} idCard - Número de identificación
   * @returns {Promise<Object|null>} - Paciente encontrado o null
   */
  static async findByIdCard(idCard) {
    const result = await query(
      'SELECT id, doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history, created_at, updated_at FROM patients WHERE id_card = $1',
      [idCard]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener pacientes de un médico específico
   * @param {string} doctorId - ID del médico
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de pacientes y metadatos
   */
  static async findByDoctor(doctorId, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE doctor_id = $1';
    let queryParams = [doctorId];
    let paramCount = 1;
    
    // Aplicar filtros adicionales
    if (filters.search) {
      paramCount++;
      whereClause += ` AND (full_name ILIKE $${paramCount} OR id_card ILIKE $${paramCount} OR email ILIKE $${paramCount})`;
      queryParams.push(`%${filters.search}%`);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM patients ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener pacientes
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT id, doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history, created_at, updated_at 
       FROM patients ${whereClause} 
       ORDER BY full_name ASC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      patients: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar paciente
   * @param {string} id - ID del paciente
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} - Paciente actualizado
   */
  static async update(id, updateData) {
    const { full_name, phone_number, email, date_of_birth, medical_history } = updateData;
    
    let queryText = 'UPDATE patients SET ';
    let queryParams = [];
    let paramCount = 0;
    
    if (full_name) {
      paramCount++;
      queryText += `full_name = $${paramCount}`;
      queryParams.push(full_name);
    }
    
    if (phone_number !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, phone_number = $${paramCount}` : `phone_number = $${paramCount}`;
      queryParams.push(phone_number);
    }
    
    if (email !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, email = $${paramCount}` : `email = $${paramCount}`;
      queryParams.push(email);
    }
    
    if (date_of_birth !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, date_of_birth = $${paramCount}` : `date_of_birth = $${paramCount}`;
      queryParams.push(date_of_birth);
    }
    
    if (medical_history !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, medical_history = $${paramCount}` : `medical_history = $${paramCount}`;
      queryParams.push(medical_history);
    }
    
    if (paramCount === 0) {
      throw new Error('No hay datos para actualizar');
    }
    
    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING id, doctor_id, full_name, id_card, phone_number, email, date_of_birth, medical_history, created_at, updated_at`;
    queryParams.push(id);
    
    const result = await query(queryText, queryParams);
    return result.rows[0] || null;
  }

  /**
   * Eliminar paciente
   * @param {string} id - ID del paciente
   * @returns {Promise<boolean>} - True si se eliminó correctamente
   */
  static async delete(id) {
    const result = await query(
      'DELETE FROM patients WHERE id = $1 RETURNING id',
      [id]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Verificar si un paciente pertenece a un médico
   * @param {string} patientId - ID del paciente
   * @param {string} doctorId - ID del médico
   * @returns {Promise<boolean>} - True si el paciente pertenece al médico
   */
  static async belongsToDoctor(patientId, doctorId) {
    const result = await query(
      'SELECT id FROM patients WHERE id = $1 AND doctor_id = $2',
      [patientId, doctorId]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Obtener estadísticas de pacientes de un médico
   * @param {string} doctorId - ID del médico
   * @returns {Promise<Object>} - Estadísticas de pacientes
   */
  static async getStats(doctorId) {
    // Total de pacientes
    const totalResult = await query(
      'SELECT COUNT(*) FROM patients WHERE doctor_id = $1',
      [doctorId]
    );
    
    // Pacientes nuevos este mes
    const newThisMonthResult = await query(
      'SELECT COUNT(*) FROM patients WHERE doctor_id = $1 AND created_at >= DATE_TRUNC(\'month\', CURRENT_DATE)',
      [doctorId]
    );
    
    // Pacientes con citas programadas
    const withAppointmentsResult = await query(
      'SELECT COUNT(DISTINCT p.id) FROM patients p INNER JOIN appointments a ON p.id = a.patient_id WHERE p.doctor_id = $1 AND a.status IN (\'scheduled\', \'confirmed\')',
      [doctorId]
    );
    
    // Pacientes por edad (aproximada)
    const ageGroupsResult = await query(
      `SELECT 
        CASE 
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) < 18 THEN 'menor_18'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 18 AND 30 THEN '18_30'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 31 AND 50 THEN '31_50'
          WHEN EXTRACT(YEAR FROM AGE(date_of_birth)) BETWEEN 51 AND 65 THEN '51_65'
          ELSE 'mayor_65'
        END as age_group,
        COUNT(*) as count
       FROM patients 
       WHERE doctor_id = $1 AND date_of_birth IS NOT NULL
       GROUP BY age_group`,
      [doctorId]
    );
    
    return {
      totalPatients: parseInt(totalResult.rows[0].count),
      newThisMonth: parseInt(newThisMonthResult.rows[0].count),
      withAppointments: parseInt(withAppointmentsResult.rows[0].count),
      ageGroups: ageGroupsResult.rows.reduce((acc, row) => {
        acc[row.age_group] = parseInt(row.count);
        return acc;
      }, {})
    };
  }
}

module.exports = Patient;
