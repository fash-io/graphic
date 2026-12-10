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
  if (body?.action === 'cancel') {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    if (order.paymentStatus === 'paid' && order.refundStatus !== 'processed') {
      return NextResponse.json({ error: 'A paid order must be refunded before cancellation.' }, { status: 409 })
    }
    const reason = typeof body?.reason === 'string' ? body.reason.trim().slice(0, 300) : ''
    await db.update(orders).set({
      status: 'cancelled',
      fulfilmentStatus: 'cancelled',
      cancellationReason: reason,
      updatedAt: new Date(),
    }).where(eq(orders.id, id))
    return NextResponse.json({ ok: true, status: 'cancelled' })
  }
  if (body?.action === 'refund') {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1)
    if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })
    if (order.paymentStatus !== 'paid' || !order.paystackReference) {
      return NextResponse.json({ error: 'Only a verified paid order can be refunded.' }, { status: 409 })
    }
    if (!process.env.PAYSTACK_SECRET_KEY) {
      return NextResponse.json({ error: 'Secure refund is not configured.' }, { status: 503 })
    }
    const amountNgn = body?.amountNgn === undefined ? order.totalNgn + order.deliveryFeeNgn : Number(body.amountNgn)
    if (!Number.isSafeInteger(amountNgn) || amountNgn <= 0 || amountNgn > order.totalNgn + order.deliveryFeeNgn) {
      return NextResponse.json({ error: 'Invalid refund amount.' }, { status: 400 })
    }
    let refundResponse: Response
    let refundPayload: { status?: boolean; data?: { status?: string; reference?: string }; message?: string } | null = null
    try {
      refundResponse = await fetch('https://api.paystack.co/refund', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          transaction: order.paystackReference,
          amount: amountNgn * 100,
        }),
      })
      refundPayload = await refundResponse.json().catch(() => null)
    } catch (error) {
      console.error('Paystack refund request failed.', error instanceof Error ? error.name : 'Unknown error')
      return NextResponse.json({ error: 'Refund could not be submitted. Please try again.' }, { status: 502 })
    }
    if (!refundResponse.ok || !refundPayload?.status) {
      await db.update(orders).set({
        refundStatus: 'failed',
        updatedAt: new Date(),
      }).where(eq(orders.id, id))
      return NextResponse.json({ error: 'Paystack did not accept the refund request.' }, { status: 502 })
    }
    const refundStatus = refundPayload.data?.status === 'processed' ? 'processed' : 'pending'
    await db.update(orders).set({
      refundStatus,
      refundReference: refundPayload.data?.reference ?? null,
      refundedAmountNgn: refundStatus === 'processed' ? amountNgn : 0,
      paymentStatus: refundStatus === 'processed' ? 'refunded' : order.paymentStatus,
      status: refundStatus === 'processed' ? 'refunded' : order.status,
      updatedAt: new Date(),
    }).where(eq(orders.id, id))
    return NextResponse.json({ ok: true, refundStatus })
  }
  if (fulfilmentStatus) updates.fulfilmentStatus = fulfilmentStatus
  if (typeof body?.trackingCarrier === 'string') updates.trackingCarrier = body.trackingCarrier
  if (typeof body?.trackingReference === 'string') updates.trackingReference = body.trackingReference
  if (typeof body?.fulfilmentNotes === 'string') updates.fulfilmentNotes = body.fulfilmentNotes
  await db.update(orders).set(updates).where(eq(orders.id, id))
  return NextResponse.json({ ok: true })
}
