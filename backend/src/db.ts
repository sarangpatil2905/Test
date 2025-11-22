import { Pool, PoolClient } from 'pg';
import dotenv from 'dotenv';

dotenv.config();

/**
 * IMPORTANT:
 * For inventory operations, DO NOT use the Supabase JS client.
 * Use the Postgres connection string instead (SUPABASE_DB_URL).
 *
 * SUPABASE_DB_URL looks like:
 *
 * postgresql://postgres:<password>@db.<project>.supabase.co:5432/postgres
 *
 * This connection gives you:
 *  - BEGIN / COMMIT / ROLLBACK
 *  - SELECT ... FOR UPDATE
 *  - Real transactions (critical for stock operations)
 */

const connectionString = process.env.SUPABASE_DB_URL;

if (!connectionString) {
  throw new Error('Missing SUPABASE_DB_URL in .env — you MUST provide the Postgres connection string');
}

export const pool = new Pool({
  connectionString,
  // Some environments need SSL disabled. Uncomment if needed:
  // ssl: { rejectUnauthorized: false }
});

/**
 * Acquire a client
 */
export async function getClient(): Promise<PoolClient> {
  return pool.connect();
}

/**
 * Retry wrapper for transient Postgres errors
 *
 * Needed because stock operations may occasionally hit:
 * - 40001 serialization_failure
 * - 40P01 deadlock_detected
 */
export async function withRetry<T>(fn: () => Promise<T>, attempts = 3): Promise<T> {
  let lastErr: any = null;

  for (let i = 0; i < attempts; i++) {
    try {
      return await fn();
    } catch (err: any) {
      lastErr = err;
      const code = err?.code;

      // Retry only transient transaction errors
      if (code === '40001' || code === '40P01') {
        const delay = 100 * (i + 1);
        await new Promise((resolve) => setTimeout(resolve, delay));
        continue;
      }

      // Non-retryable error → throw immediately
      throw err;
    }
  }

  throw lastErr;
}
