import { createHmac, timingSafeEqual } from 'node:crypto'
import { and, eq, ne, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { adminNotifications, orders, paymentEvents, productVariants } from '@/lib/db/schema'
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
    data?: {
      reference?: string
      status?: string
      currency?: string
      amount?: number
      transaction?: { reference?: string }
      transaction_reference?: string
    }
  }
  try {
    payload = JSON.parse(rawBody)
  } catch {
    return NextResponse.json({ error: 'Invalid payload.' }, { status: 400 })
  }
  const reference = payload.data?.transaction?.reference
    ?? payload.data?.transaction_reference
    ?? payload.data?.reference
  if (!reference) return NextResponse.json({ error: 'Missing transaction reference.' }, { status: 400 })

  let [order] = await db.select().from(orders).where(eq(orders.paystackReference, reference)).limit(1)
  if (!order && payload.data?.reference) {
    ;[order] = await db.select().from(orders).where(eq(orders.refundReference, payload.data.reference)).limit(1)
  }
  if (!order) return NextResponse.json({ error: 'Order not found.' }, { status: 404 })

  if (payload.event === 'refund.processed') {
    await db.transaction(async (tx) => {
      const refundEventReference = payload.data?.reference ?? reference
      const [inserted] = await tx.insert(paymentEvents).values({
        orderId: order.id,
        reference: refundEventReference,
        event: payload.event ?? 'refund.processed',
        payload,
      }).onConflictDoNothing().returning({ id: paymentEvents.id })
      if (inserted) {
        const processedAmountNgn = payload.data?.amount
          ? Math.floor(payload.data.amount / 100)
          : 0
        const pendingAmountNgn = order.pendingRefundAmountNgn
        const cumulativeAmountNgn = pendingAmountNgn > 0
          ? order.refundedAmountNgn + processedAmountNgn
          : (order.refundedAmountNgn >= processedAmountNgn ? order.refundedAmountNgn : order.refundedAmountNgn + processedAmountNgn)
        const payableAmountNgn = order.totalNgn + order.deliveryFeeNgn
        const isFullRefund = cumulativeAmountNgn >= payableAmountNgn
        await tx.update(orders).set({
          refundStatus: 'processed',
          refundReference: payload.data?.reference ?? order.refundReference,
          refundedAmountNgn: cumulativeAmountNgn,
          pendingRefundAmountNgn: 0,
          paymentStatus: isFullRefund ? 'refunded' : 'paid',
          status: isFullRefund ? 'refunded' : order.status,
          updatedAt: new Date(),
        }).where(eq(orders.id, order.id))
        if (isFullRefund) {
          const items = Array.isArray(order.items) ? order.items as Array<{ variantId?: number; quantity?: number }> : []
          for (const item of items) {
            if (Number.isInteger(item.variantId) && Number.isInteger(item.quantity) && Number(item.quantity) > 0) {
              await tx.update(productVariants).set({
                preorderQuantity: sql`preorder_quantity + ${Number(item.quantity)}`,
                updatedAt: new Date(),
              }).where(eq(productVariants.id, Number(item.variantId)))
            }
          }
        }
      }
    })
    return NextResponse.json({ ok: true })
  }
  if (payload.event === 'refund.pending' || payload.event === 'refund.failed') {
    await db.update(orders).set({
      refundStatus: payload.event === 'refund.failed' ? 'failed' : 'pending',
      pendingRefundAmountNgn: payload.event === 'refund.failed' ? 0 : order.pendingRefundAmountNgn,
      updatedAt: new Date(),
    }).where(eq(orders.id, order.id))
  }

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
