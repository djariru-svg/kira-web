const mysql = require('mysql2/promise');
const logger = require('../utils/logger');

let pool;

const createPool = () => {
  return mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    database: process.env.DB_NAME || 'kira_clinic',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
};

const getPool = () => {
  if (!pool) {
    pool = createPool();
  }
  return pool;
};

const initializeDb = async () => {
  try {
    const connection = await getPool().getConnection();
    await connection.ping();
    connection.release();
    logger.info('✅ Database connection successful');
    return true;
  } catch (error) {
    logger.error('Database connection failed:', error.message);
    throw error;
  }
};

const query = async (sql, values) => {
  const connection = await getPool().getConnection();
  try {
    const [results] = await connection.execute(sql, values);
    return results;
  } finally {
    connection.release();
  }
};

const closePool = async () => {
  if (pool) {
    await pool.end();
    pool = null;
    logger.info('Database pool closed');
  }
};

module.exports = {
  getPool,
  initializeDb,
  query,
  closePool
};
