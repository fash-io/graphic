import { fileURLToPath } from 'node:url'
import nextEnv from '@next/env'
import { Pool } from 'pg'
import { drizzle } from 'drizzle-orm/node-postgres'
import { migrate } from 'drizzle-orm/node-postgres/migrator'

nextEnv.loadEnvConfig(process.cwd())

if (!process.env.DATABASE_URL) {
  throw new Error('DATABASE_URL is not configured')
}

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
})

try {
  await migrate(drizzle(pool), {
    migrationsFolder: fileURLToPath(new URL('../drizzle', import.meta.url)),
  })
  console.log('Database migrations are up to date.')
} catch (error) {
  console.error('Database migration failed:', error instanceof Error ? error.message : 'Unknown error')
  process.exitCode = 1
} finally {
  await pool.end()
}
