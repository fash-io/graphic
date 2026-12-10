import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { shippingZones } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(shippingZones)
  return NextResponse.json({ zones: rows })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const slug = typeof body?.slug === 'string' ? body.slug.trim().toLowerCase() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const feeNgn = typeof body?.feeNgn === 'number' ? body.feeNgn : Number(body?.feeNgn)
  const estimatedDelivery = typeof body?.estimatedDelivery === 'string' ? body.estimatedDelivery.trim() : ''
  if (!slug || !name || !Number.isInteger(feeNgn) || feeNgn < 0) {
    return NextResponse.json({ error: 'Check the shipping zone fields.' }, { status: 400 })
  }
  const [row] = await db.insert(shippingZones).values({
    slug,
    name,
    feeNgn,
    estimatedDelivery,
  }).onConflictDoUpdate({
    target: shippingZones.slug,
    set: { name, feeNgn, estimatedDelivery, active: true },
  }).returning()
  return NextResponse.json({ zone: row })
}

export async function PATCH(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = Number(body?.id)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid zone.' }, { status: 400 })
  const updates: Partial<typeof shippingZones.$inferInsert> = {}
  if (typeof body?.name === 'string') updates.name = body.name
  if (typeof body?.feeNgn === 'number') updates.feeNgn = body.feeNgn
  if (typeof body?.estimatedDelivery === 'string') updates.estimatedDelivery = body.estimatedDelivery
  if (typeof body?.active === 'boolean') updates.active = body.active
  if (!Object.keys(updates).length) return NextResponse.json({ error: 'No changes.' }, { status: 400 })
  await db.update(shippingZones).set(updates).where(eq(shippingZones.id, id))
  return NextResponse.json({ ok: true })
}
