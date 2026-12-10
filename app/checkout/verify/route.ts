import { and, eq, ne, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, paymentEvents, productVariants } from '@/lib/db/schema'

function confirmationRedirect(request: Request, order: { reference: string; email: string }) {
  const confirmation = new URL('/checkout/confirmation', request.url)
  confirmation.searchParams.set('reference', order.reference)
  confirmation.searchParams.set('verification', order.email)
  return NextResponse.redirect(confirmation)
}

export async function GET(request: Request) {
  const url = new URL(request.url)
  const reference = url.searchParams.get('reference')
  if (!reference) return NextResponse.redirect(new URL('/checkout?payment=missing', request.url))
  if (!process.env.PAYSTACK_SECRET_KEY) return NextResponse.redirect(new URL('/checkout?payment=unavailable', request.url))

  const [order] = await db.select().from(orders).where(eq(orders.paystackReference, reference)).limit(1)
  if (!order) return NextResponse.redirect(new URL('/checkout?payment=invalid', request.url))
  if (order.paymentStatus === 'paid') return confirmationRedirect(request, order)

  const response = await fetch(`https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}` },
  })
  const payload = await response.json().catch(() => null) as {
    status?: boolean
    data?: { status?: string; currency?: string; amount?: number }
  } | null

  const expectedAmount = (order.totalNgn + order.deliveryFeeNgn) * 100
  if (
    !response.ok ||
    !payload?.status ||
    payload.data?.status !== 'success' ||
    payload.data.currency !== 'NGN' ||
    payload.data.amount !== expectedAmount
  ) {
    await db.update(orders).set({ paymentStatus: 'failed', status: 'payment_failed', updatedAt: new Date() })
      .where(and(eq(orders.id, order.id), ne(orders.paymentStatus, 'paid')))
    await db.insert(paymentEvents).values({
      orderId: order.id,
      reference,
      event: 'verification_failed',
      payload: payload ?? {},
    }).onConflictDoNothing()
    const [currentOrder] = await db
      .select({ paymentStatus: orders.paymentStatus })
      .from(orders)
      .where(eq(orders.id, order.id))
      .limit(1)
    if (currentOrder?.paymentStatus === 'paid') return confirmationRedirect(request, order)
    return NextResponse.redirect(new URL(`/track/result?reference=${encodeURIComponent(order.reference)}&payment=failed`, request.url))
  }

  await db.transaction(async (tx) => {
    await tx.insert(paymentEvents).values({
      orderId: order.id,
      reference,
      event: 'verification_success',
      payload: payload ?? {},
    }).onConflictDoNothing()
    const paidRows = await tx.update(orders).set({
      paymentStatus: 'paid',
      paidAt: new Date(),
      status: 'paid',
      updatedAt: new Date(),
    }).where(and(eq(orders.id, order.id), ne(orders.paymentStatus, 'paid'))).returning({ id: orders.id })
    if (paidRows.length) {
      const items = Array.isArray(order.items) ? order.items as Array<{ variantId?: number; quantity?: number }> : []
      for (const item of items) {
        if (Number.isInteger(item.variantId) && Number.isInteger(item.quantity) && Number(item.quantity) > 0) {
          await tx.update(productVariants).set({
            preorderQuantity: sql`GREATEST(preorder_quantity - ${Number(item.quantity)}, 0)`,
            updatedAt: new Date(),
          }).where(eq(productVariants.id, Number(item.variantId)))
        }
      }
    }
  })

  return confirmationRedirect(request, order)
}
