const Doctor = require('../models/Doctor');
const { emitAdminNotification, emitAccountStatusUpdate } = require('../config/websocket');

/**
 * Controlador para administradores
 * Maneja todas las operaciones del panel administrativo
 */
class AdminController {
  /**
   * Obtener lista de médicos con filtros y paginación
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getDoctors(req, res) {
    try {
      const { page = 1, limit = 10, search, status, specialty } = req.query;
      
      const filters = {};
      if (search) filters.search = search;
      if (status) filters.status = status;
      if (specialty) filters.specialty = specialty;

      const result = await Doctor.findAll(filters, parseInt(page), parseInt(limit));

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error obteniendo médicos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Crear un nuevo médico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async createDoctor(req, res) {
    try {
      const doctorData = req.body;

      // Verificar si el email ya existe
      const existingDoctor = await Doctor.findByEmail(doctorData.email);
      if (existingDoctor) {
        return res.status(400).json({
          success: false,
          message: 'El email ya está registrado'
        });
      }

      const doctor = await Doctor.create(doctorData);

      // Emitir notificación a administradores
      emitAdminNotification('doctor_created', {
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorEmail: doctor.email
      });

      res.status(201).json({
        success: true,
        message: 'Médico creado exitosamente',
        data: {
          doctor
        }
      });

    } catch (error) {
      console.error('Error creando médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener información de un médico específico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getDoctor(req, res) {
    try {
      const { id } = req.params;

      const doctor = await Doctor.findById(id);
      if (!doctor) {
        return res.status(404).json({
          success: false,
          message: 'Médico no encontrado'
        });
      }

      res.json({
        success: true,
        data: {
          doctor
        }
      });

    } catch (error) {
      console.error('Error obteniendo médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar datos de un médico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async updateDoctor(req, res) {
    try {
      const { id } = req.params;
      const updateData = req.body;

      // Verificar si el médico existe
      const existingDoctor = await Doctor.findById(id);
      if (!existingDoctor) {
        return res.status(404).json({
          success: false,
          message: 'Médico no encontrado'
        });
      }

      // Si se está actualizando el email, verificar que no exista
      if (updateData.email && updateData.email !== existingDoctor.email) {
        const emailExists = await Doctor.findByEmail(updateData.email);
        if (emailExists) {
          return res.status(400).json({
            success: false,
            message: 'El email ya está registrado'
          });
        }
      }

      const doctor = await Doctor.update(id, updateData);

      // Emitir notificación a administradores
      emitAdminNotification('doctor_updated', {
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorEmail: doctor.email
      });

      res.json({
        success: true,
        message: 'Médico actualizado exitosamente',
        data: {
          doctor
        }
      });

    } catch (error) {
      console.error('Error actualizando médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar estado de cuenta de un médico
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async updateDoctorStatus(req, res) {
    try {
      const { id } = req.params;
      const { status } = req.body;

      // Verificar si el estado es válido
      const validStatuses = ['active', 'suspended', 'pending'];
      if (!validStatuses.includes(status)) {
        return res.status(400).json({
          success: false,
          message: 'Estado inválido'
        });
      }

      // Verificar si el médico existe
      const existingDoctor = await Doctor.findById(id);
      if (!existingDoctor) {
        return res.status(404).json({
          success: false,
          message: 'Médico no encontrado'
        });
      }

      const doctor = await Doctor.updateStatus(id, status);

      // Emitir notificación al médico
      emitAccountStatusUpdate(id, status);

      // Emitir notificación a administradores
      emitAdminNotification('doctor_status_updated', {
        doctorId: doctor.id,
        doctorName: doctor.name,
        doctorEmail: doctor.email,
        newStatus: status
      });

      res.json({
        success: true,
        message: `Estado del médico actualizado a ${status}`,
        data: {
          doctor
        }
      });

    } catch (error) {
      console.error('Error actualizando estado del médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Eliminar un médico
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async deleteDoctor(req, res) {
    try {
      const { id } = req.params;

      // Verificar si el médico existe
      const existingDoctor = await Doctor.findById(id);
      if (!existingDoctor) {
        return res.status(404).json({
          success: false,
          message: 'Médico no encontrado'
        });
      }

      const deleted = await Doctor.delete(id);
      if (!deleted) {
        return res.status(500).json({
          success: false,
          message: 'Error al eliminar el médico'
        });
      }

      // Emitir notificación a administradores
      emitAdminNotification('doctor_deleted', {
        doctorId: id,
        doctorName: existingDoctor.name,
        doctorEmail: existingDoctor.email
      });

      res.json({
        success: true,
        message: 'Médico eliminado exitosamente'
      });

    } catch (error) {
      console.error('Error eliminando médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener estadísticas generales del sistema
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async getSystemStats(req, res) {
    try {
      // Obtener estadísticas de médicos
      const activeDoctors = await Doctor.findAll({ status: 'active' }, 1, 1000);
      const suspendedDoctors = await Doctor.findAll({ status: 'suspended' }, 1, 1000);
      const pendingDoctors = await Doctor.findAll({ status: 'pending' }, 1, 1000);

      // Obtener estadísticas por especialidad
      const allDoctors = await Doctor.findAll({}, 1, 1000);
      const specialtyStats = {};
      
      allDoctors.doctors.forEach(doctor => {
        if (specialtyStats[doctor.specialty]) {
          specialtyStats[doctor.specialty]++;
        } else {
          specialtyStats[doctor.specialty] = 1;
        }
      });

      const stats = {
        doctors: {
          total: allDoctors.doctors.length,
          active: activeDoctors.doctors.length,
          suspended: suspendedDoctors.doctors.length,
          pending: pendingDoctors.doctors.length
        },
        specialties: specialtyStats,
        recentActivity: {
          // Aquí se podrían agregar estadísticas de actividad reciente
          lastUpdated: new Date().toISOString()
        }
      };

      res.json({
        success: true,
        data: {
          stats
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas del sistema:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Buscar médicos por especialidad
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async searchDoctorsBySpecialty(req, res) {
    try {
      const { specialty } = req.params;
      const { page = 1, limit = 10 } = req.query;

      const result = await Doctor.findAll(
        { specialty }, 
        parseInt(page), 
        parseInt(limit)
      );

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error buscando médicos por especialidad:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = AdminController;
