const { Server } = require('socket.io');

/**
 * Configuración del servidor WebSocket
 * Maneja las conexiones en tiempo real para notificaciones
 */

let io;

/**
 * Inicializa el servidor WebSocket
 * @param {Object} server - Servidor HTTP de Express
 */
const initializeWebSocket = (server) => {
  io = new Server(server, {
    cors: {
      origin: process.env.CORS_ORIGIN || "http://localhost:3000",
      methods: ["GET", "POST"]
    },
    transports: ['websocket', 'polling']
  });

  // Manejo de conexiones
  io.on('connection', (socket) => {
    console.log('Cliente conectado:', socket.id);

    // Unirse a una sala específica del doctor
    socket.on('join_doctor_room', (doctorId) => {
      socket.join(`doctor_${doctorId}`);
      console.log(`Doctor ${doctorId} se unió a su sala de notificaciones`);
    });

    // Unirse a la sala de administradores
    socket.on('join_admin_room', () => {
      socket.join('admin_room');
      console.log('Administrador se unió a la sala de notificaciones');
    });

    // Manejo de desconexión
    socket.on('disconnect', () => {
      console.log('Cliente desconectado:', socket.id);
    });

    // Manejo de errores
    socket.on('error', (error) => {
      console.error('Error en WebSocket:', error);
    });
  });

  console.log('Servidor WebSocket inicializado');
  return io;
};

/**
 * Emite una notificación de nueva cita a un doctor específico
 * @param {string} doctorId - ID del doctor
 * @param {Object} appointmentData - Datos de la cita
 */
const emitNewAppointmentNotification = (doctorId, appointmentData) => {
  if (io) {
    io.to(`doctor_${doctorId}`).emit('new_appointment_notification', {
      type: 'new_appointment',
      data: appointmentData,
      timestamp: new Date().toISOString()
    });
    console.log(`Notificación de nueva cita enviada al doctor ${doctorId}`);
  }
};

/**
 * Emite una notificación general a todos los administradores
 * @param {string} type - Tipo de notificación
 * @param {Object} data - Datos de la notificación
 */
const emitAdminNotification = (type, data) => {
  if (io) {
    io.to('admin_room').emit('admin_notification', {
      type,
      data,
      timestamp: new Date().toISOString()
    });
    console.log(`Notificación administrativa enviada: ${type}`);
  }
};

/**
 * Emite una notificación de actualización de estado de cuenta
 * @param {string} doctorId - ID del doctor
 * @param {string} status - Nuevo estado de la cuenta
 */
const emitAccountStatusUpdate = (doctorId, status) => {
  if (io) {
    io.to(`doctor_${doctorId}`).emit('account_status_update', {
      type: 'account_status_update',
      status,
      timestamp: new Date().toISOString()
    });
    console.log(`Actualización de estado de cuenta enviada al doctor ${doctorId}`);
  }
};

/**
 * Obtiene el servidor WebSocket
 * @returns {Object} - Instancia del servidor WebSocket
 */
const getIO = () => {
  if (!io) {
    throw new Error('WebSocket no ha sido inicializado');
  }
  return io;
};

module.exports = {
  initializeWebSocket,
  emitNewAppointmentNotification,
  emitAdminNotification,
  emitAccountStatusUpdate,
  getIO
};
