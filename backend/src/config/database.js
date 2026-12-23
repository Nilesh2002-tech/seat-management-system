const { Pool } = require('pg');
require('dotenv').config();

const pool = new Pool(process.env.DATABASE_URL ? {
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.NODE_ENV === 'production' ? { rejectUnauthorized: false } : undefined,
  max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000,
} : {
  host: process.env.DB_HOST || 'localhost', port: Number(process.env.DB_PORT || 5432),
  database: process.env.DB_NAME || 'seat_management', user: process.env.DB_USER || 'postgres', password: process.env.DB_PASSWORD,
  max: 10, idleTimeoutMillis: 30000, connectionTimeoutMillis: 10000,
});
pool.on('error', err => console.error('Unexpected PostgreSQL pool error:', err));
module.exports = pool;
