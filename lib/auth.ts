import { drizzleAdapter } from '@better-auth/drizzle-adapter'
import { betterAuth } from 'better-auth'
import { admin } from 'better-auth/plugins'
import { authSchema } from '@/lib/db/auth-schema'
import { db } from '@/lib/db'
import { getRequiredServerEnv } from '@/lib/env'

const secret = process.env.BETTER_AUTH_SECRET ?? process.env.ADMIN_SESSION_SECRET
if (!secret || secret.length < 32) {
  throw new Error('BETTER_AUTH_SECRET must be configured with at least 32 characters.')
}

const baseURL = process.env.BETTER_AUTH_URL ?? getRequiredServerEnv('NEXT_PUBLIC_APP_URL')

export const auth = betterAuth({
  appName: 'GRAPHIC.',
  baseURL,
  secret,
  trustedOrigins: [baseURL],
  database: drizzleAdapter(db, {
    provider: 'pg',
    schema: authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    disableSignUp: true,
    minPasswordLength: 12,
  },
  session: {
    expiresIn: 60 * 60 * 8,
    updateAge: 60 * 60,
    cookieCache: { enabled: false },
  },
  plugins: [
    admin({
      defaultRole: 'user',
      adminRoles: ['admin'],
    }),
  ],
  advanced: {
    useSecureCookies: process.env.NODE_ENV === 'production',
  },
})
