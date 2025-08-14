const { query } = require('../config/database');

/**
 * Modelo para expedientes médicos
 * Maneja todas las operaciones de base de datos relacionadas con expedientes médicos
 */
class MedicalRecord {
  /**
   * Crear un nuevo expediente médico
   * @param {Object} recordData - Datos del expediente
   * @returns {Promise<Object>} - Expediente creado
   */
  static async create(recordData) {
    const { doctor_id, patient_id, date, diagnosis, treatment, attachments_url = [] } = recordData;
    
    const result = await query(
      `INSERT INTO medical_records (doctor_id, patient_id, date, diagnosis, treatment, attachments_url) 
       VALUES ($1, $2, $3, $4, $5, $6) 
       RETURNING id, doctor_id, patient_id, date, diagnosis, treatment, attachments_url, created_at`,
      [doctor_id, patient_id, date, diagnosis, treatment, attachments_url]
    );
    
    return result.rows[0];
  }

  /**
   * Buscar expediente por ID
   * @param {string} id - ID del expediente
   * @returns {Promise<Object|null>} - Expediente encontrado o null
   */
  static async findById(id) {
    const result = await query(
      `SELECT mr.id, mr.doctor_id, mr.patient_id, mr.date, mr.diagnosis, mr.treatment, mr.attachments_url, mr.created_at, mr.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM medical_records mr
       INNER JOIN patients p ON mr.patient_id = p.id
       INNER JOIN doctors d ON mr.doctor_id = d.id
       WHERE mr.id = $1`,
      [id]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener expedientes de un médico específico
   * @param {string} doctorId - ID del médico
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de expedientes y metadatos
   */
  static async findByDoctor(doctorId, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE mr.doctor_id = $1';
    let queryParams = [doctorId];
    let paramCount = 1;
    
    // Aplicar filtros adicionales
    if (filters.patient_id) {
      paramCount++;
      whereClause += ` AND mr.patient_id = $${paramCount}`;
      queryParams.push(filters.patient_id);
    }
    
    if (filters.start_date) {
      paramCount++;
      whereClause += ` AND mr.date >= $${paramCount}`;
      queryParams.push(filters.start_date);
    }
    
    if (filters.end_date) {
      paramCount++;
      whereClause += ` AND mr.date <= $${paramCount}`;
      queryParams.push(filters.end_date);
    }
    
    if (filters.search) {
      paramCount++;
      whereClause += ` AND (p.full_name ILIKE $${paramCount} OR mr.diagnosis ILIKE $${paramCount} OR mr.treatment ILIKE $${paramCount})`;
      queryParams.push(`%${filters.search}%`);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM medical_records mr
       INNER JOIN patients p ON mr.patient_id = p.id
       ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener expedientes
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT mr.id, mr.doctor_id, mr.patient_id, mr.date, mr.diagnosis, mr.treatment, mr.attachments_url, mr.created_at, mr.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM medical_records mr
       INNER JOIN patients p ON mr.patient_id = p.id
       INNER JOIN doctors d ON mr.doctor_id = d.id
       ${whereClause}
       ORDER BY mr.date DESC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      medicalRecords: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Obtener expedientes de un paciente específico
   * @param {string} patientId - ID del paciente
   * @param {Object} filters - Filtros de búsqueda
   * @param {number} page - Número de página
   * @param {number} limit - Límite de resultados por página
   * @returns {Promise<Object>} - Lista de expedientes y metadatos
   */
  static async findByPatient(patientId, filters = {}, page = 1, limit = 10) {
    const offset = (page - 1) * limit;
    let whereClause = 'WHERE mr.patient_id = $1';
    let queryParams = [patientId];
    let paramCount = 1;
    
    // Aplicar filtros adicionales
    if (filters.doctor_id) {
      paramCount++;
      whereClause += ` AND mr.doctor_id = $${paramCount}`;
      queryParams.push(filters.doctor_id);
    }
    
    if (filters.start_date) {
      paramCount++;
      whereClause += ` AND mr.date >= $${paramCount}`;
      queryParams.push(filters.start_date);
    }
    
    if (filters.end_date) {
      paramCount++;
      whereClause += ` AND mr.date <= $${paramCount}`;
      queryParams.push(filters.end_date);
    }
    
    // Obtener total de registros
    const countResult = await query(
      `SELECT COUNT(*) FROM medical_records mr ${whereClause}`,
      queryParams
    );
    const total = parseInt(countResult.rows[0].count);
    
    // Obtener expedientes
    paramCount++;
    paramCount++;
    const result = await query(
      `SELECT mr.id, mr.doctor_id, mr.patient_id, mr.date, mr.diagnosis, mr.treatment, mr.attachments_url, mr.created_at, mr.updated_at,
              p.full_name as patient_name, p.id_card as patient_id_card,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM medical_records mr
       INNER JOIN patients p ON mr.patient_id = p.id
       INNER JOIN doctors d ON mr.doctor_id = d.id
       ${whereClause}
       ORDER BY mr.date DESC LIMIT $${paramCount - 1} OFFSET $${paramCount}`,
      [...queryParams, limit, offset]
    );
    
    return {
      medicalRecords: result.rows,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
  }

  /**
   * Actualizar expediente médico
   * @param {string} id - ID del expediente
   * @param {Object} updateData - Datos a actualizar
   * @returns {Promise<Object|null>} - Expediente actualizado
   */
  static async update(id, updateData) {
    const { date, diagnosis, treatment, attachments_url } = updateData;
    
    let queryText = 'UPDATE medical_records SET ';
    let queryParams = [];
    let paramCount = 0;
    
    if (date) {
      paramCount++;
      queryText += `date = $${paramCount}`;
      queryParams.push(date);
    }
    
    if (diagnosis !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, diagnosis = $${paramCount}` : `diagnosis = $${paramCount}`;
      queryParams.push(diagnosis);
    }
    
    if (treatment !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, treatment = $${paramCount}` : `treatment = $${paramCount}`;
      queryParams.push(treatment);
    }
    
    if (attachments_url !== undefined) {
      paramCount++;
      queryText += paramCount > 1 ? `, attachments_url = $${paramCount}` : `attachments_url = $${paramCount}`;
      queryParams.push(attachments_url);
    }
    
    if (paramCount === 0) {
      throw new Error('No hay datos para actualizar');
    }
    
    paramCount++;
    queryText += ` WHERE id = $${paramCount} RETURNING id, doctor_id, patient_id, date, diagnosis, treatment, attachments_url, created_at, updated_at`;
    queryParams.push(id);
    
    const result = await query(queryText, queryParams);
    return result.rows[0] || null;
  }

  /**
   * Eliminar expediente médico
   * @param {string} id - ID del expediente
   * @returns {Promise<boolean>} - True si se eliminó correctamente
   */
  static async delete(id) {
    const result = await query(
      'DELETE FROM medical_records WHERE id = $1 RETURNING id',
      [id]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Verificar si un expediente pertenece a un médico
   * @param {string} recordId - ID del expediente
   * @param {string} doctorId - ID del médico
   * @returns {Promise<boolean>} - True si el expediente pertenece al médico
   */
  static async belongsToDoctor(recordId, doctorId) {
    const result = await query(
      'SELECT id FROM medical_records WHERE id = $1 AND doctor_id = $2',
      [recordId, doctorId]
    );
    
    return result.rows.length > 0;
  }

  /**
   * Agregar archivo adjunto a un expediente
   * @param {string} recordId - ID del expediente
   * @param {string} fileUrl - URL del archivo
   * @returns {Promise<Object|null>} - Expediente actualizado
   */
  static async addAttachment(recordId, fileUrl) {
    const result = await query(
      'UPDATE medical_records SET attachments_url = array_append(attachments_url, $1) WHERE id = $2 RETURNING id, attachments_url, updated_at',
      [fileUrl, recordId]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Remover archivo adjunto de un expediente
   * @param {string} recordId - ID del expediente
   * @param {string} fileUrl - URL del archivo a remover
   * @returns {Promise<Object|null>} - Expediente actualizado
   */
  static async removeAttachment(recordId, fileUrl) {
    const result = await query(
      'UPDATE medical_records SET attachments_url = array_remove(attachments_url, $1) WHERE id = $2 RETURNING id, attachments_url, updated_at',
      [fileUrl, recordId]
    );
    
    return result.rows[0] || null;
  }

  /**
   * Obtener estadísticas de expedientes de un médico
   * @param {string} doctorId - ID del médico
   * @returns {Promise<Object>} - Estadísticas de expedientes
   */
  static async getStats(doctorId) {
    // Total de expedientes
    const totalResult = await query(
      'SELECT COUNT(*) FROM medical_records WHERE doctor_id = $1',
      [doctorId]
    );
    
    // Expedientes por mes (últimos 6 meses)
    const byMonthResult = await query(
      `SELECT DATE_TRUNC('month', date) as month, COUNT(*) as count
       FROM medical_records 
       WHERE doctor_id = $1 AND date >= CURRENT_DATE - INTERVAL '6 months'
       GROUP BY month
       ORDER BY month DESC`,
      [doctorId]
    );
    
    // Expedientes de este mes
    const thisMonthResult = await query(
      'SELECT COUNT(*) FROM medical_records WHERE doctor_id = $1 AND date >= DATE_TRUNC(\'month\', CURRENT_DATE)',
      [doctorId]
    );
    
    // Expedientes con archivos adjuntos
    const withAttachmentsResult = await query(
      'SELECT COUNT(*) FROM medical_records WHERE doctor_id = $1 AND array_length(attachments_url, 1) > 0',
      [doctorId]
    );
    
    return {
      totalRecords: parseInt(totalResult.rows[0].count),
      byMonth: byMonthResult.rows.map(row => ({
        month: row.month,
        count: parseInt(row.count)
      })),
      thisMonth: parseInt(thisMonthResult.rows[0].count),
      withAttachments: parseInt(withAttachmentsResult.rows[0].count)
    };
  }

  /**
   * Obtener historial médico completo de un paciente
   * @param {string} patientId - ID del paciente
   * @returns {Promise<Array>} - Lista completa de expedientes del paciente
   */
  static async getPatientHistory(patientId) {
    const result = await query(
      `SELECT mr.id, mr.date, mr.diagnosis, mr.treatment, mr.attachments_url, mr.created_at,
              d.name as doctor_name, d.specialty as doctor_specialty
       FROM medical_records mr
       INNER JOIN doctors d ON mr.doctor_id = d.id
       WHERE mr.patient_id = $1
       ORDER BY mr.date DESC`,
      [patientId]
    );
    
    return result.rows;
  }
}

module.exports = MedicalRecord;
