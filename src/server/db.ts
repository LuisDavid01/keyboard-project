import { drizzle } from 'drizzle-orm/neon-http';

import { neon } from '@neondatabase/serverless';
import { env } from '#/env';


const globalForDb = globalThis as unknown as {
	conn: ReturnType<typeof neon> | undefined
}

const conn = globalForDb.conn ?? neon(env.DATABASE_URL);
if (!globalForDb.conn) globalForDb.conn = conn
export const db = drizzle({ client: conn });
