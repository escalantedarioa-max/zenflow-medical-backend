const Patient = require('../models/Patient');
const Appointment = require('../models/Appointment');
const MedicalRecord = require('../models/MedicalRecord');
const Doctor = require('../models/Doctor');
const { emitNewAppointmentNotification } = require('../config/websocket');

/**
 * Controlador para médicos
 * Maneja todas las operaciones del panel médico
 */
class DoctorController {
  /**
   * Obtener perfil del médico actual
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const doctor = await Doctor.findById(doctorId);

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
      console.error('Error obteniendo perfil del médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar perfil del médico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async updateProfile(req, res) {
    try {
      const doctorId = req.user.id;
      const updateData = req.body;

      // No permitir actualizar campos sensibles
      delete updateData.account_status;
      delete updateData.subscription_end_date;

      const doctor = await Doctor.update(doctorId, updateData);

      res.json({
        success: true,
        message: 'Perfil actualizado exitosamente',
        data: {
          doctor
        }
      });

    } catch (error) {
      console.error('Error actualizando perfil del médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener lista de pacientes del médico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getPatients(req, res) {
    try {
      const doctorId = req.user.id;
      const { page = 1, limit = 10, search } = req.query;

      const filters = {};
      if (search) filters.search = search;

      const result = await Patient.findByDoctor(doctorId, filters, parseInt(page), parseInt(limit));

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error obteniendo pacientes:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Crear un nuevo paciente
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async createPatient(req, res) {
    try {
      const doctorId = req.user.id;
      const patientData = { ...req.body, doctor_id: doctorId };

      // Verificar si el número de identificación ya existe
      const existingPatient = await Patient.findByIdCard(patientData.id_card);
      if (existingPatient) {
        return res.status(400).json({
          success: false,
          message: 'El número de identificación ya está registrado'
        });
      }

      const patient = await Patient.create(patientData);

      res.status(201).json({
        success: true,
        message: 'Paciente creado exitosamente',
        data: {
          patient
        }
      });

    } catch (error) {
      console.error('Error creando paciente:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener información de un paciente específico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getPatient(req, res) {
    try {
      const doctorId = req.user.id;
      const { id } = req.params;

      const patient = await Patient.findById(id);
      if (!patient) {
        return res.status(404).json({
          success: false,
          message: 'Paciente no encontrado'
        });
      }

      // Verificar que el paciente pertenece al médico
      const belongsToDoctor = await Patient.belongsToDoctor(id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado'
        });
      }

      res.json({
        success: true,
        data: {
          patient
        }
      });

    } catch (error) {
      console.error('Error obteniendo paciente:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar paciente
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async updatePatient(req, res) {
    try {
      const doctorId = req.user.id;
      const { id } = req.params;
      const updateData = req.body;

      // Verificar que el paciente pertenece al médico
      const belongsToDoctor = await Patient.belongsToDoctor(id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado'
        });
      }

      const patient = await Patient.update(id, updateData);

      res.json({
        success: true,
        message: 'Paciente actualizado exitosamente',
        data: {
          patient
        }
      });

    } catch (error) {
      console.error('Error actualizando paciente:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener citas del médico
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async getAppointments(req, res) {
    try {
      const doctorId = req.user.id;
      const { page = 1, limit = 10, status, start_date, end_date, search } = req.query;

      const filters = {};
      if (status) filters.status = status;
      if (start_date) filters.start_date = start_date;
      if (end_date) filters.end_date = end_date;
      if (search) filters.search = search;

      const result = await Appointment.findByDoctor(doctorId, filters, parseInt(page), parseInt(limit));

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error obteniendo citas:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Crear una nueva cita
   * @param {Object} req - Request de Express
   * @param {Object} res - Response de Express
   */
  static async createAppointment(req, res) {
    try {
      const doctorId = req.user.id;
      const appointmentData = { ...req.body, doctor_id: doctorId };

      // Verificar que el paciente pertenece al médico
      const belongsToDoctor = await Patient.belongsToDoctor(appointmentData.patient_id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'El paciente no pertenece a su lista de pacientes'
        });
      }

      // Verificar disponibilidad del horario
      const isAvailable = await Appointment.isTimeSlotAvailable(doctorId, appointmentData.appointment_date);
      if (!isAvailable) {
        return res.status(400).json({
          success: false,
          message: 'El horario seleccionado no está disponible'
        });
      }

      const appointment = await Appointment.create(appointmentData);

      // Emitir notificación de nueva cita
      emitNewAppointmentNotification(doctorId, {
        appointmentId: appointment.id,
        patientId: appointment.patient_id,
        appointmentDate: appointment.appointment_date,
        reason: appointment.reason
      });

      res.status(201).json({
        success: true,
        message: 'Cita creada exitosamente',
        data: {
          appointment
        }
      });

    } catch (error) {
      console.error('Error creando cita:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar cita
   * @param {Object} req - Request de Express
   * @param {Object} res - Response of Express
   */
  static async updateAppointment(req, res) {
    try {
      const doctorId = req.user.id;
      const { id } = req.params;
      const updateData = req.body;

      // Verificar que la cita pertenece al médico
      const belongsToDoctor = await Appointment.belongsToDoctor(id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado'
        });
      }

      // Si se está actualizando la fecha, verificar disponibilidad
      if (updateData.appointment_date) {
        const isAvailable = await Appointment.isTimeSlotAvailable(doctorId, updateData.appointment_date, id);
        if (!isAvailable) {
          return res.status(400).json({
            success: false,
            message: 'El horario seleccionado no está disponible'
          });
        }
      }

      const appointment = await Appointment.update(id, updateData);

      res.json({
        success: true,
        message: 'Cita actualizada exitosamente',
        data: {
          appointment
        }
      });

    } catch (error) {
      console.error('Error actualizando cita:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Actualizar estado de una cita
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async updateAppointmentStatus(req, res) {
    try {
      const doctorId = req.user.id;
      const { id } = req.params;
      const { status } = req.body;

      // Verificar que la cita pertenece al médico
      const belongsToDoctor = await Appointment.belongsToDoctor(id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'Acceso denegado'
        });
      }

      const appointment = await Appointment.updateStatus(id, status);

      res.json({
        success: true,
        message: `Estado de la cita actualizado a ${status}`,
        data: {
          appointment
        }
      });

    } catch (error) {
      console.error('Error actualizando estado de la cita:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener citas de hoy
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async getTodayAppointments(req, res) {
    try {
      const doctorId = req.user.id;
      const appointments = await Appointment.getTodayAppointments(doctorId);

      res.json({
        success: true,
        data: {
          appointments
        }
      });

    } catch (error) {
      console.error('Error obteniendo citas de hoy:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener estadísticas del dashboard
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async getDashboardStats(req, res) {
    try {
      const doctorId = req.user.id;

      // Obtener estadísticas de diferentes modelos
      const doctorStats = await Doctor.getStats(doctorId);
      const patientStats = await Patient.getStats(doctorId);
      const appointmentStats = await Appointment.getStats(doctorId);
      const medicalRecordStats = await MedicalRecord.getStats(doctorId);

      const stats = {
        doctor: doctorStats,
        patients: patientStats,
        appointments: appointmentStats,
        medicalRecords: medicalRecordStats
      };

      res.json({
        success: true,
        data: {
          stats
        }
      });

    } catch (error) {
      console.error('Error obteniendo estadísticas del dashboard:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Obtener expedientes médicos
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async getMedicalRecords(req, res) {
    try {
      const doctorId = req.user.id;
      const { page = 1, limit = 10, patient_id, start_date, end_date, search } = req.query;

      const filters = {};
      if (patient_id) filters.patient_id = patient_id;
      if (start_date) filters.start_date = start_date;
      if (end_date) filters.end_date = end_date;
      if (search) filters.search = search;

      const result = await MedicalRecord.findByDoctor(doctorId, filters, parseInt(page), parseInt(limit));

      res.json({
        success: true,
        data: result
      });

    } catch (error) {
      console.error('Error obteniendo expedientes médicos:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }

  /**
   * Crear expediente médico
   * @param {Object} req - Request of Express
   * @param {Object} res - Response of Express
   */
  static async createMedicalRecord(req, res) {
    try {
      const doctorId = req.user.id;
      const recordData = { ...req.body, doctor_id: doctorId };

      // Verificar que el paciente pertenece al médico
      const belongsToDoctor = await Patient.belongsToDoctor(recordData.patient_id, doctorId);
      if (!belongsToDoctor) {
        return res.status(403).json({
          success: false,
          message: 'El paciente no pertenece a su lista de pacientes'
        });
      }

      const medicalRecord = await MedicalRecord.create(recordData);

      res.status(201).json({
        success: true,
        message: 'Expediente médico creado exitosamente',
        data: {
          medicalRecord
        }
      });

    } catch (error) {
      console.error('Error creando expediente médico:', error);
      res.status(500).json({
        success: false,
        message: 'Error interno del servidor'
      });
    }
  }
}

module.exports = DoctorController;
