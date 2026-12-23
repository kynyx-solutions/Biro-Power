// Server settings, read from the environment (server/.env locally, Vercel env vars in production).
const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isServerless: Boolean(process.env.VERCEL),

  // Supabase Postgres connection string (use the transaction pooler, port 6543, on Vercel).
  // Leave empty locally to use the built-in PGlite database in server/.data.
  databaseUrl: process.env.DATABASE_URL || '',

  // The single admin account.
  adminEmail: (process.env.ADMIN_EMAIL || '').trim().toLowerCase(),
  adminPassword: process.env.ADMIN_PASSWORD || '',
  // At least 32 random characters. Changing it signs everyone out.
  adminSessionSecret: process.env.ADMIN_SESSION_SECRET || '',
  adminSessionHours: Number(process.env.ADMIN_SESSION_HOURS || 12),
};

export default env;
