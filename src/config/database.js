const { Pool } = require('pg');
require('dotenv').config();

/**
 * Configuración de la conexión a PostgreSQL
 * Maneja la conexión a la base de datos con configuración de pool
 */
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  database: process.env.DB_NAME,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  max: 20, // máximo número de conexiones en el pool
  idleTimeoutMillis: 30000, // tiempo máximo que una conexión puede estar inactiva
  connectionTimeoutMillis: 2000, // tiempo máximo para establecer una conexión
});

// Evento para manejar errores de conexión
pool.on('error', (err) => {
  console.error('Error inesperado en el pool de PostgreSQL:', err);
  process.exit(-1);
});

// Evento para confirmar conexión exitosa
pool.on('connect', () => {
  console.log('Conectado a PostgreSQL exitosamente');
});

/**
 * Función para ejecutar consultas SQL
 * @param {string} text - Consulta SQL
 * @param {Array} params - Parámetros para la consulta
 * @returns {Promise} - Resultado de la consulta
 */
const query = async (text, params) => {
  const start = Date.now();
  try {
    const res = await pool.query(text, params);
    const duration = Date.now() - start;
    console.log('Consulta ejecutada:', { text, duration, rows: res.rowCount });
    return res;
  } catch (error) {
    console.error('Error en consulta:', error);
    throw error;
  }
};

/**
 * Función para obtener un cliente del pool para transacciones
 * @returns {Promise} - Cliente de PostgreSQL
 */
const getClient = async () => {
  return await pool.connect();
};

module.exports = {
  query,
  getClient,
  pool
};
