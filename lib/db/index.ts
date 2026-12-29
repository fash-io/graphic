import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const globalForDb = globalThis as unknown as { graphicPool?: Pool };

function createPool() {
  return new Pool({
    connectionString: process.env.DATABASE_URL,
    max: 3,
    idleTimeoutMillis: 10_000,
  });
}

export const pool = globalForDb.graphicPool ?? createPool();

if (process.env.NODE_ENV !== "production") {
  globalForDb.graphicPool = pool;
}

export const db = drizzle(pool, { schema });
