import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { contentSettings } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(contentSettings)
  return NextResponse.json({ settings: Object.fromEntries(rows.map((row) => [row.key, row.value])) })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  if (!body || typeof body.key !== 'string' || !body.key.trim()) {
    return NextResponse.json({ error: 'Invalid content key.' }, { status: 400 })
  }
  const key = body.key.trim()
  await db.insert(contentSettings).values({ key, value: body.value ?? {} }).onConflictDoUpdate({
    target: contentSettings.key,
    set: { value: body.value ?? {}, updatedAt: new Date() },
  })
  return NextResponse.json({ ok: true })
}
