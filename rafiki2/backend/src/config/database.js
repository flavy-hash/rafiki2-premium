const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host:     process.env.DB_HOST     || 'localhost',
  port:     Number(process.env.DB_PORT) || 3306,
  database: process.env.DB_NAME     || 'rafiki2_db',
  user:     process.env.DB_USER     || 'root',
  password: process.env.DB_PASSWORD || '',
  waitForConnections: true,
  connectionLimit: 10,
  timezone: '+03:00',
});

const testConnection = async () => {
  const conn = await pool.getConnection();
  console.log('✅ MySQL connected');
  conn.release();
};

module.exports = { pool, testConnection };