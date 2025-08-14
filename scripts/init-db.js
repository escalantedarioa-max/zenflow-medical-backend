const { Pool } = require('pg');
const bcrypt = require('bcrypt');
require('dotenv').config();

/**
 * Script de inicialización de la base de datos
 * Crea las tablas y datos de ejemplo para ZenFlow Medical Platform
 */

const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
});

async function initDatabase() {
  const client = await pool.connect();
  
  try {
    console.log('🚀 Iniciando inicialización de la base de datos...');

    // Leer y ejecutar el esquema SQL
    const fs = require('fs');
    const path = require('path');
    const schemaPath = path.join(__dirname, '../src/config/schema.sql');
    const schema = fs.readFileSync(schemaPath, 'utf8');
    
    console.log('📋 Ejecutando esquema de la base de datos...');
    await client.query(schema);
    console.log('✅ Esquema ejecutado correctamente');

    // Generar hash para contraseñas de ejemplo
    const saltRounds = 12;
    const adminPasswordHash = await bcrypt.hash('admin123', saltRounds);
    const doctorPasswordHash = await bcrypt.hash('doctor123', saltRounds);

    // Insertar administrador de ejemplo
    console.log('👤 Creando administrador de ejemplo...');
    await client.query(`
      INSERT INTO administrators (name, email, password_hash) 
      VALUES ($1, $2, $3)
      ON CONFLICT (email) DO NOTHING
    `, ['Administrador Principal', 'admin@zenflow.com', adminPasswordHash]);

    // Insertar médicos de ejemplo
    console.log('👨‍⚕️ Creando médicos de ejemplo...');
    const doctors = [
      {
        name: 'Dr. Juan Pérez',
        email: 'juan.perez@zenflow.com',
        specialty: 'Cardiología',
        phone_number: '+1234567890'
      },
      {
        name: 'Dra. María García',
        email: 'maria.garcia@zenflow.com',
        specialty: 'Pediatría',
        phone_number: '+1234567891'
      },
      {
        name: 'Dr. Carlos López',
        email: 'carlos.lopez@zenflow.com',
        specialty: 'Dermatología',
        phone_number: '+1234567892'
      }
    ];

    for (const doctor of doctors) {
      await client.query(`
        INSERT INTO doctors (name, email, password_hash, specialty, phone_number, account_status) 
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (email) DO NOTHING
      `, [doctor.name, doctor.email, doctorPasswordHash, doctor.specialty, doctor.phone_number, 'active']);
    }

    // Obtener IDs de médicos para crear pacientes
    const doctorsResult = await client.query('SELECT id FROM doctors LIMIT 3');
    const doctorIds = doctorsResult.rows.map(row => row.id);

    // Insertar pacientes de ejemplo
    console.log('👥 Creando pacientes de ejemplo...');
    const patients = [
      {
        full_name: 'Ana Rodríguez',
        id_card: 'A123456789',
        phone_number: '+1234567893',
        email: 'ana.rodriguez@email.com',
        date_of_birth: '1985-03-15'
      },
      {
        full_name: 'Luis Martínez',
        id_card: 'B987654321',
        phone_number: '+1234567894',
        email: 'luis.martinez@email.com',
        date_of_birth: '1978-07-22'
      },
      {
        full_name: 'Carmen Silva',
        id_card: 'C456789123',
        phone_number: '+1234567895',
        email: 'carmen.silva@email.com',
        date_of_birth: '1992-11-08'
      },
      {
        full_name: 'Roberto Torres',
        id_card: 'D789123456',
        phone_number: '+1234567896',
        email: 'roberto.torres@email.com',
        date_of_birth: '1980-05-12'
      }
    ];

    for (let i = 0; i < patients.length; i++) {
      const patient = patients[i];
      const doctorId = doctorIds[i % doctorIds.length]; // Distribuir pacientes entre médicos
      
      await client.query(`
        INSERT INTO patients (doctor_id, full_name, id_card, phone_number, email, date_of_birth) 
        VALUES ($1, $2, $3, $4, $5, $6)
        ON CONFLICT (id_card) DO NOTHING
      `, [doctorId, patient.full_name, patient.id_card, patient.phone_number, patient.email, patient.date_of_birth]);
    }

    // Obtener IDs de pacientes para crear citas
    const patientsResult = await client.query('SELECT id, doctor_id FROM patients LIMIT 4');
    const patientIds = patientsResult.rows;

    // Insertar citas de ejemplo
    console.log('📅 Creando citas de ejemplo...');
    const appointments = [
      {
        appointment_date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Mañana
        reason: 'Consulta de rutina',
        status: 'scheduled'
      },
      {
        appointment_date: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000), // En 2 días
        reason: 'Seguimiento de tratamiento',
        status: 'confirmed'
      },
      {
        appointment_date: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // En 1 semana
        reason: 'Revisión de resultados',
        status: 'scheduled'
      }
    ];

    for (let i = 0; i < appointments.length; i++) {
      const appointment = appointments[i];
      const patient = patientIds[i % patientIds.length];
      
      await client.query(`
        INSERT INTO appointments (doctor_id, patient_id, appointment_date, reason, status) 
        VALUES ($1, $2, $3, $4, $5)
      `, [patient.doctor_id, patient.id, appointment.appointment_date, appointment.reason, appointment.status]);
    }

    // Insertar expedientes médicos de ejemplo
    console.log('📋 Creando expedientes médicos de ejemplo...');
    const medicalRecords = [
      {
        date: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000), // Hace 30 días
        diagnosis: 'Hipertensión arterial',
        treatment: 'Enalapril 10mg diario, dieta baja en sodio, ejercicio moderado'
      },
      {
        date: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // Hace 15 días
        diagnosis: 'Diabetes tipo 2',
        treatment: 'Metformina 500mg dos veces al día, control de glucosa'
      }
    ];

    for (let i = 0; i < medicalRecords.length; i++) {
      const record = medicalRecords[i];
      const patient = patientIds[i % patientIds.length];
      
      await client.query(`
        INSERT INTO medical_records (doctor_id, patient_id, date, diagnosis, treatment) 
        VALUES ($1, $2, $3, $4, $5)
      `, [patient.doctor_id, patient.id, record.date, record.diagnosis, record.treatment]);
    }

    console.log('✅ Base de datos inicializada correctamente');
    console.log('\n📊 Datos de ejemplo creados:');
    console.log('- 1 Administrador');
    console.log('- 3 Médicos');
    console.log('- 4 Pacientes');
    console.log('- 3 Citas');
    console.log('- 2 Expedientes médicos');
    
    console.log('\n🔑 Credenciales de acceso:');
    console.log('Administrador: admin@zenflow.com / admin123');
    console.log('Médicos: juan.perez@zenflow.com / doctor123');
    console.log('         maria.garcia@zenflow.com / doctor123');
    console.log('         carlos.lopez@zenflow.com / doctor123');

  } catch (error) {
    console.error('❌ Error inicializando la base de datos:', error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Ejecutar si este archivo se ejecuta directamente
if (require.main === module) {
  initDatabase()
    .then(() => {
      console.log('🎉 Inicialización completada exitosamente');
      process.exit(0);
    })
    .catch((error) => {
      console.error('💥 Error durante la inicialización:', error);
      process.exit(1);
    });
}

module.exports = { initDatabase };
