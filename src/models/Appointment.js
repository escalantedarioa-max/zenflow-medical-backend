const { query } = require('../config/database');

/**
 * Modelo para citas médicas
 * Maneja todas las operaciones de base de datos relacionadas con citas
 */
class Appointment {
  /**
   * Crear una nueva cita
   * @param {Object} appointmentData - Datos de la cita
   * @returns {Promise<Object>} - Cita creada
   */
  static async create(appointmentData) {
    const { doctor_id, patient_id, appointment_date, reason, status = 'scheduled' } = appointmentData;
    
    const result = await query(
      `INSERT INTO appointments (doctor_id, patient_id, appointment_date, reason, status) 
       VALUES ($1, $2, $3, $4, $5) 
       RETURNING id, doctor_id, patient_id, appointment_date, reason, status, created_at`,
      [doctor_id, patient_id, appointment_date, reason, status]
    );
    
    return result.rows[0];
  }

  /**
   * Buscar cita por ID
   * @param {string} id - ID de la cita
   * @returns {Promise<Object|null>} - Cita encontrada o null
   */
  static async findById(id) {
    const result = await query(
      `SELECT a.id, a.doctor_id, a.patient_id, a.appointment_date, a.reason, a.status, a.created_at, a.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card, p.phone_number as patient_phone,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM appointments a
       INNER JOIN patients p ON a.patient_id = p.id
       INNER JOIN doctors d ON a.doctor_id = d.id
       WHERE a.id = $1`,
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener citas de un médico específico
   * @param {string} doctorId - ID del médico
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de citas y metadatos
   */
  static async findByDoctor(doctorId, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE a.doctor_id = $1';
    let queryParams = [doctorId];
    let paramCount = 1;
    
    // Aplicar filtros adicionales
    if (filters.status) {
      paramCount++;
      whereClause += ` AND a.status = $${paramCount}`;
      queryParams.push(filters.status);
    }
    
    if (filters.start_date) {
      paramCount++;
      whereClause += ` AND a.appointment_date >= $${paramCount}`;
      queryParams.push(filters.start_date);
    }
    
    if (filters.end_date) {
      paramCount++;
      whereClause += ` AND a.appointment_date <= $${paramCount}`;
      queryParams.push(filters.end_date);
    }
    
    if (filters.search) {
      paramCount++;
      whereClause += ` AND (p.full_name ILIKE $${paramCount} OR p.id_card ILIKE $${paramCount})`;
      queryParams.push(`%${filters.search}%`);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM appointments a
       INNER JOIN patients p ON a.patient_id = p.id
       ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener citas
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT a.id, a.doctor_id, a.patient_id, a.appointment_date, a.reason, a.status, a.created_at, a.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card, p.phone_number as patient_phone,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM appointments a
       INNER JOIN patients p ON a.patient_id = p.id
       INNER JOIN doctors d ON a.doctor_id = d.id
       ${whereClause}
       ORDER BY a.appointment_date ASC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      appointments: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Obtener citas de un paciente específico
   * @param {string} patientId - ID del paciente
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de citas y metadatos
   */
  static async findByPatient(patientId, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE a.patient_id = $1';
    let queryParams = [patientId];
    let paramCount = 1;
    
    // Aplicar filtros adicionales
    if (filters.status) {
      paramCount++;
      whereClause += ` AND a.status = $${paramCount}`;
      queryParams.push(filters.status);
    }
    
    if (filters.start_date) {
      paramCount++;
      whereClause += ` AND a.appointment_date >= $${paramCount}`;
      queryParams.push(filters.start_date);
    }
    
    if (filters.end_date) {
      paramCount++;
      whereClause += ` AND a.appointment_date <= $${paramCount}`;
      queryParams.push(filters.end_date);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM appointments a ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener citas
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT a.id, a.doctor_id, a.patient_id, a.appointment_date, a.reason, a.status, a.created_at, a.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card, p.phone_number as patient_phone,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM appointments a
       INNER JOIN patients p ON a.patient_id = p.id
       INNER JOIN doctors d ON a.doctor_id = d.id
       ${whereClause}
       ORDER BY a.appointment_date DESC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      appointments: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar cita
   * @param {string} id - ID de la cita
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} - Cita actualizada
   */
  static async update(id, updateData) {
    const { appointment_date, reason, status } = updateData;
    
    let queryText = 'UPDATE appointments SET ';
    let queryParams = [];
    let paramCount = 0;
    
    if (appointment_date) {
      paramCount++;
      queryText += `appointment_date = $${paramCount}`;
      queryParams.push(appointment_date);
    }
    
    if (reason !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, reason = $${paramCount}` : `reason = $${paramCount}`;
      queryParams.push(reason);
    }
    
    if (status) {
      paramCount++;
      queryText += paramCount > 1 ? `, status = $${paramCount}` : `status = $${paramCount}`;
      queryParams.push(status);
    }
    
    if (paramCount === 0) {
      throw new Error('No hay datos para actualizar');
    }
    
    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING id, doctor_id, patient_id, appointment_date, reason, status, created_at, updated_at`;
    queryParams.push(id);
    
    const result = await query(queryText, queryParams);
    return result.rows[0] || null;
  }

  /**
   * Actualizar estado de la cita
   * @param {string} id - ID de la cita
   * @param {string} status - Nuevo estado
   * @returns {Promise<Object|null>} - Cita actualizada
   */
  static async updateStatus(id, status) {
    const result = await query(
      'UPDATE appointments SET status = $1 WHERE id = $2 RETURNING id, doctor_id, patient_id, appointment_date, reason, status, updated_at',
      [status, id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Eliminar cita
   * @param {string} id - ID de la cita
   * @returns {Promise<boolean>} - True si se eliminó correctamente
   */
  static async delete(id) {
    const result = await query(
      'DELETE FROM appointments WHERE id = $1 RETURNING id',
      [id]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Verificar si una cita pertenece a un médico
   * @param {string} appointmentId - ID de la cita
   * @param {string} doctorId - ID del médico
   * @returns {Promise<boolean>} - True si la cita pertenece al médico
   */
  static async belongsToDoctor(appointmentId, doctorId) {
    const result = await query(
      'SELECT id FROM appointments WHERE id = $1 AND doctor_id = $2',
      [appointmentId, doctorId]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Verificar disponibilidad de horario para un médico
   * @param {string} doctorId - ID del médico
   * @param {Date} appointmentDate - Fecha y hora de la cita
   * @param {string} excludeAppointmentId - ID de cita a excluir (para actualizaciones)
   * @returns {Promise<boolean>} - True si el horario está disponible
   */
  static async isTimeSlotAvailable(doctorId, appointmentDate, excludeAppointmentId = null) {
    let queryText = 'SELECT id FROM appointments WHERE doctor_id = $1 AND appointment_date = $2 AND status IN (\'scheduled\', \'confirmed\')';
    let queryParams = [doctorId, appointmentDate];
    
    if (excludeAppointmentId) {
      queryText += ' AND id != $3';
      queryParams.push(excludeAppointmentId);
    }
    
    const result = await query(queryText, queryParams);
    return result.rows.length === 0;
  }

  /**
   * Obtener citas de hoy para un médico
   * @param {string} doctorId - ID del médico
   * @returns {Promise<Array>} - Lista de citas de hoy
   */
  static async getTodayAppointments(doctorId) {
    const result = await query(
      `SELECT a.id, a.appointment_date, a.reason, a.status,
              p.full_name as patient_name, p.phone_number as patient_phone
       FROM appointments a
       INNER JOIN patients p ON a.patient_id = p.id
       WHERE a.doctor_id = $1 AND DATE(a.appointment_date) = CURRENT_DATE
       ORDER BY a.appointment_date ASC`,
      [doctorId]
    );
    
    return result.rows;
  }

  /**
   * Obtener estadísticas de citas de un médico
   * @param {string} doctorId - ID del médico
   * @returns {Promise<Object>} - Estadísticas de citas
   */
  static async getStats(doctorId) {
    // Citas por estado
    const byStatusResult = await query(
      'SELECT status, COUNT(*) FROM appointments WHERE doctor_id = $1 GROUP BY status',
      [doctorId]
    );
    
    // Citas por mes (últimos 6 meses)
    const byMonthResult = await query(
      `SELECT DATE_TRUNC('month', appointment_date) as month, COUNT(*) as count
       FROM appointments 
       WHERE doctor_id = $1 AND appointment_date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month DESC`,
      [doctorId]
    );
    
    // Citas de esta semana
    const thisWeekResult = await query(
      'SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND appointment_date >= CURRENT_DATE AND appointment_date < CURRENT_DATE + INTERVAL \'7 days\'',
      [doctorId]
    );
    
    // Citas de este mes
    const thisMonthResult = await query(
      'SELECT COUNT(*) FROM appointments WHERE doctor_id = $1 AND appointment_date >= DATE_TRUNC(\'month\', CURRENT_DATE)',
      [doctorId]
    );
    
    return {
      byStatus: byStatusResult.rows.reduce((acc, row) => {
        acc[row.status] = parseInt(row.count);
        return acc;
      }, {}),
      byMonth: byMonthResult.rows.map(row => ({
        month: row.month,
        count: parseInt(row.count)
      })),
      thisWeek: parseInt(thisWeekResult.rows[0].count),
      thisMonth: parseInt(thisMonthResult.rows[0].count)
    };
  }
}

module.exports = Appointment;
