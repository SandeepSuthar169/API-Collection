import { Pool } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const maxRetries = 5;
let attempt = 0;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl:
    process.env.NODE_ENV === 'production'
      ? { rejectUnauthorized: true }
      : false,
});

pool.on('connect', () => {
  console.log('✅ PostgreSQL client connected successfully');
});

pool.on('error', (err: Error) => {
  console.error('Unexpected PostgreSQL pool error:', err.message);
});

export const checkDatabaseConnection = async (): Promise<unknown> => {
  try {
    const result = await pool.query('SELECT NOW()');
    return result.rows[0];

  } catch (error: any) {
    attempt++;
    console.error(
      `❌ Database connection failed (Attempt ${attempt}/${maxRetries}):`,
      error.message,
    );

    if (attempt < maxRetries) {
      const dalay = attempt * 2000;
      console.log(`🔄Retrying is ${dalay / 1000} seconds...`);

      await new Promise((require) => setTimeout(require, dalay));
      return checkDatabaseConnection();
    } else {
      console.error(
        `🚨 Database connection failed after multiple attempts. Exiting...`,
      );
      process.exit(1);
    }
  }
};

export default pool;
