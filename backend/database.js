const { Pool } = require('pg');
const dotenv = require('dotenv');

dotenv.config();

const pool = new Pool({
  connectionString: process.env.DATABASE_URL
});

// Initialize tables
const initDb = async () => {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS organizations (
        id SERIAL PRIMARY KEY,
        name TEXT UNIQUE NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        email TEXT UNIQUE NOT NULL,
        password TEXT NOT NULL,
        organization_id INTEGER,
        role TEXT NOT NULL,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY(organization_id) REFERENCES organizations(id)
      )
    `);

    await pool.query(`
      CREATE TABLE IF NOT EXISTS feature_flags (
        id SERIAL PRIMARY KEY,
        organization_id INTEGER NOT NULL,
        feature_key TEXT NOT NULL,
        enabled BOOLEAN NOT NULL DEFAULT false,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        UNIQUE(organization_id, feature_key),
        FOREIGN KEY(organization_id) REFERENCES organizations(id)
      )
    `);
    console.log("PostgreSQL tables initialized.");
  } catch (err) {
    console.error("Error initializing PostgreSQL tables:", err);
  }
};

initDb();

// Helper functions modified to work like the old SQLite wrappers but with pg
const dbRun = async (sql, params = []) => {
  const result = await pool.query(sql, params);
  // dbRun usually expects something like { lastID, changes }
  // With postgres, if we use RETURNING id, result.rows[0].id is the ID.
  // result.rowCount is the number of changes.
  return {
    lastID: result.rows.length > 0 ? result.rows[0].id : null,
    changes: result.rowCount
  };
};

const dbGet = async (sql, params = []) => {
  const result = await pool.query(sql, params);
  return result.rows[0];
};

const dbAll = async (sql, params = []) => {
  const result = await pool.query(sql, params);
  return result.rows;
};

module.exports = {
  pool,
  dbRun,
  dbGet,
  dbAll
};
