import { drizzle } from 'drizzle-orm/node-postgres'
import { Pool } from 'pg'
import { getRequiredServerEnv } from '@/lib/env'
import * as schema from './schema'
import * as authSchema from './auth-schema'

export const pool = new Pool({ connectionString: getRequiredServerEnv('DATABASE_URL') })
export const db = drizzle(pool, { schema: { ...schema, ...authSchema } })
