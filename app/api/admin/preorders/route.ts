import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { orders, preorderAudit, preorders } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const [preorder] = await db.select().from(preorders).where(eq(preorders.collectionSlug, 'vol-001')).limit(1)
  const paidOrders = await db.select().from(orders)
  const paid = paidOrders.filter((order) => order.paymentStatus === 'paid')
  const quantities: Record<string, number> = {}
  for (const order of paid) {
    const items = Array.isArray(order.items) ? order.items as Array<{ slug?: string; quantity?: number }> : []
    for (const item of items) {
      if (item.slug && Number.isInteger(item.quantity)) quantities[item.slug] = (quantities[item.slug] ?? 0) + Number(item.quantity)
    }
  }
  return NextResponse.json({ preorder: preorder ?? null, quantities, paidOrderCount: paid.length })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const status = body?.status
  const opensAt = typeof body?.opensAt === 'string' && body.opensAt ? new Date(body.opensAt) : null
  const closesAt = typeof body?.closesAt === 'string' && body.closesAt ? new Date(body.closesAt) : null
  const minimumThreshold = Number(body?.minimumThreshold)
  if (!['open', 'closed'].includes(String(status))) return NextResponse.json({ error: 'Invalid preorder status.' }, { status: 400 })
  if (opensAt && Number.isNaN(opensAt.getTime())) return NextResponse.json({ error: 'Invalid opening date.' }, { status: 400 })
  if (closesAt && Number.isNaN(closesAt.getTime())) return NextResponse.json({ error: 'Invalid closing date.' }, { status: 400 })
  if (!Number.isInteger(minimumThreshold) || minimumThreshold < 0) return NextResponse.json({ error: 'Invalid minimum threshold.' }, { status: 400 })

  const [row] = await db.insert(preorders).values({
    collectionSlug: 'vol-001',
    status: String(status),
    opensAt,
    closesAt,
    minimumThreshold,
  }).onConflictDoUpdate({
    target: preorders.collectionSlug,
    set: { status: String(status), opensAt, closesAt, minimumThreshold, updatedAt: new Date() },
  }).returning()
  await db.insert(preorderAudit).values({
    collectionSlug: 'vol-001',
    action: 'configuration_updated',
    beforeValue: null,
    afterValue: row,
  })
  return NextResponse.json({ preorder: row })
}
