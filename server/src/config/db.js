import { readFileSync, mkdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import env from './env.js';

/*
 * One query() for the whole server.
 * - Production / Vercel: Supabase Postgres via DATABASE_URL.
 * - Local development without DATABASE_URL: PGlite (Postgres compiled to WASM), stored in server/.data,
 *   so the dashboard works on a laptop with no setup.
 * The schema is applied on first use; it is safe to run more than once.
 */

const here = path.dirname(fileURLToPath(import.meta.url));
const SCHEMA = readFileSync(path.resolve(here, '../../db/schema.sql'), 'utf8');

// DATE columns as "YYYY-MM-DD" strings; NUMERIC as numbers.
pg.types.setTypeParser(1082, (v) => v);
pg.types.setTypeParser(1700, (v) => (v === null ? null : Number(v)));

let ready = null;

async function connect() {
  if (env.databaseUrl) {
    const local = /@(localhost|127\.0\.0\.1)(:\d+)?\//.test(env.databaseUrl);
    const pool = new pg.Pool({
      connectionString: env.databaseUrl,
      max: env.isServerless ? 3 : 10,
      idleTimeoutMillis: 10_000,
      connectionTimeoutMillis: 10_000,
      ssl: local ? false : { rejectUnauthorized: false },
    });
    pool.on('error', (err) => console.error('[db] idle client error:', err.message));
    await pool.query(SCHEMA);
    return { query: (text, params) => pool.query(text, params) };
  }

  if (env.isServerless) {
    throw Object.assign(new Error('DATABASE_URL is not set. Add your Supabase connection string in Vercel.'), { status: 503 });
  }

  const { PGlite } = await import('@electric-sql/pglite');
  const dir = path.resolve(here, '../../.data');
  mkdirSync(dir, { recursive: true });
  const db = new PGlite(dir);
  await db.exec(SCHEMA);
  console.log('[db] using local PGlite database in server/.data');
  return {
    query: async (text, params = []) => {
      const res = await db.query(text, params);
      return { rows: res.rows, rowCount: res.affectedRows ?? res.rows.length };
    },
  };
}

const getDb = () => {
  ready ??= connect().catch((err) => {
    ready = null;
    throw err;
  });
  return ready;
};

export const query = async (text, params) => (await getDb()).query(text, params);

const camel = (s) => s.replace(/_([a-z])/g, (_, c) => c.toUpperCase());

/** snake_case row → camelCase object for the admin app. */
export const toApi = (row) => {
  if (!row) return row;
  const out = {};
  for (const [k, v] of Object.entries(row)) out[camel(k)] = v instanceof Date ? v.toISOString() : v;
  return out;
};

/** Attach to errors so the error handler replies with the right status. */
export const httpError = (status, message) => Object.assign(new Error(message), { status });

export const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
