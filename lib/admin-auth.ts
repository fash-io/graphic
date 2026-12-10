import { headers } from 'next/headers'
import { NextResponse } from 'next/server'
import { auth } from '@/lib/auth'
import { isAdminRole } from '@/lib/admin-role.mjs'

export async function getAdminSession() {
  const session = await auth.api.getSession({ headers: await headers() })
  return session && isAdminRole(session.user.role) ? session : null
}

export async function authorizeAdminApiRequest(): Promise<NextResponse | null> {
  try {
    if (await getAdminSession()) return null
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  } catch (error) {
    console.error('Admin session validation failed:', error)
    return NextResponse.json({ error: 'Authorization is temporarily unavailable.' }, { status: 503 })
  }
}
