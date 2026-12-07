import { createApiApp } from '../server/app.ts';
import { seedDatabase } from '../server/db/seed.ts';

let initialized = false;
const app = createApiApp();

export default function handler(req: Parameters<typeof app>[0], res: Parameters<typeof app>[1]) {
  if (!initialized) {
    // Note: On ephemeral serverless runtimes, set DATABASE_URL (PostgreSQL/Supabase)
    // for persistent cross-invocation state; SQLite in /tmp acts as demo fallback.
    if (!process.env.SQLITE_DB_PATH) {
      process.env.SQLITE_DB_PATH = '/tmp/ghi.sqlite';
    }
    seedDatabase(false);
    initialized = true;
  }
  return app(req, res);
}
