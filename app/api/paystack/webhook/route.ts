import { createHmac, timingSafeEqual } from 'node:crypto'
import { and, eq, ne } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { adminNotifications, orders, paymentEvents } from '@/lib/db/schema'
import { sendEmail } from '@/lib/email'

export async function POST(request: Request) {
  const secret = process.env.PAYSTACK_SECRET_KEY
  if (!secret) return NextResponse.json({ error: 'Payment webhook is not configured.' }, { status: 503 })

  const rawBody = await request.text()
  const signature = request.headers.get('x-paystack-signature')
  const expected = createHmac('sha256', secret).update(rawBody).digest('hex')
  const actual = Buffer.from(signature ?? '')
  const expectedBuffer = Buffer.from(expected)
  if (!signature || actual.length !== expectedBuffer.length || !timingSafeEqual(actual, expectedBuffer)) {
    return NextResponse.json({ error: 'Invalid signature.' }, { status: 401 })
  }

  let payload: {
    event?: string
    data?: { reference?: string; status?: string; currency?: string; amount?: number }
  }
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 })
  }
  const reference = payload.data?.reference
  if (!reference) return NextResponse.json({ error: 'Missing transaction reference.' }, { status: 400 })

  const [order] = await db.select().from(orders).where(eq(orders.paystackReference, reference)).limit(1)
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })

  const isSuccessfulCharge =
    payload.event === 'charge.success' && payload.data?.status === 'success'
  if (isSuccessfulCharge) {
    const expectedAmount = (order.totalNgn + order.deliveryFeeNgn) * 100
    if (payload.data?.currency !== 'NGN' || payload.data.amount !== expectedAmount) {
      return NextResponse.json({ error: 'Payment amount or currency mismatch.' }, { status: 400 })
    }
  }

  let notificationId: number | undefined
  await db.transaction(async (tx) => {
    const [insertedEvent] = await tx.insert(paymentEvents).values({
      orderId: order.id,
      reference,
      event: payload.event ?? 'unknown',
      payload,
    }).onConflictDoNothing().returning({ id: paymentEvents.id })
    if (!insertedEvent || !isSuccessfulCharge) return

    const [paidOrder] = await tx.update(orders).set({
      paymentStatus: 'paid',
      paidAt: new Date(),
      status: 'paid',
      updatedAt: new Date(),
    }).where(and(eq(orders.id, order.id), ne(orders.paymentStatus, 'paid'))).returning({ id: orders.id })
    if (!paidOrder) return

    const [notification] = await tx.insert(adminNotifications).values({
        event: 'payment.paid',
        recipient: order.email,
        status: 'pending',
        detail: `Paid order ${order.reference}`,
      }).returning({ id: adminNotifications.id })
    notificationId = notification?.id
  })

  if (notificationId) {
    try {
      await sendEmail({
        to: order.email,
        subject: `Payment confirmed — ${order.reference}`,
        text: `Your payment for order ${order.reference} was confirmed. We will send fulfilment updates as your preorder progresses.`,
      })
      await db.update(adminNotifications).set({ status: 'sent' }).where(eq(adminNotifications.id, notificationId))
    } catch (error) {
      console.error('Payment confirmation email delivery failed.', error)
      await db.update(adminNotifications).set({
        status: 'failed',
        detail: `Paid order ${order.reference}; customer email delivery failed`,
      }).where(eq(adminNotifications.id, notificationId))
    }
  }

  return NextResponse.json({ ok: true })
}
