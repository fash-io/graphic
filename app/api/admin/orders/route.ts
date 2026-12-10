import { desc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { orders } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt)).limit(100)
  return NextResponse.json({ orders: rows })
}

export async function PATCH(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = Number(body?.id)
  if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid order.' }, { status: 400 })

  const stages = ['order_confirmed', 'preorder_closed', 'in_production', 'ready_for_dispatch', 'dispatched', 'delivered']
  const fulfilmentStatus = typeof body?.fulfilmentStatus === 'string' ? body.fulfilmentStatus : null
  if (fulfilmentStatus && !stages.includes(fulfilmentStatus)) return NextResponse.json({ error: 'Invalid fulfilment status.' }, { status: 400 })
  const updates: Partial<typeof orders.$inferInsert> = { updatedAt: new Date() }
  if (fulfilmentStatus) updates.fulfilmentStatus = fulfilmentStatus
  if (typeof body?.trackingCarrier === 'string') updates.trackingCarrier = body.trackingCarrier
  if (typeof body?.trackingReference === 'string') updates.trackingReference = body.trackingReference
  if (typeof body?.fulfilmentNotes === 'string') updates.fulfilmentNotes = body.fulfilmentNotes
  await db.update(orders).set(updates).where(eq(orders.id, id))
  return NextResponse.json({ ok: true })
}
