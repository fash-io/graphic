import { desc } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { adminNotifications } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(adminNotifications).orderBy(desc(adminNotifications.createdAt)).limit(100)
  return NextResponse.json({ notifications: rows })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const event = typeof body?.event === 'string' ? body.event.trim() : ''
  if (!event) return NextResponse.json({ error: 'Enter an event name.' }, { status: 400 })
  const [row] = await db.insert(adminNotifications).values({
    event,
    recipient: typeof body?.recipient === 'string' ? body.recipient : '',
    status: typeof body?.status === 'string' ? body.status : 'pending',
    detail: typeof body?.detail === 'string' ? body.detail : '',
  }).returning()
  return NextResponse.json({ notification: row })
}
