import { and, eq, inArray, sql } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, preorders, productVariants, products, shippingZones } from '@/lib/db/schema'
import { isEmail, isRecord, readText } from '@/lib/input'
import { isSize, type Size } from '@/lib/sizes'
import { getStandardTeePriceNgn } from '@/lib/pricing'
import { calculateNgnOrderTotal, toPaystackKobo } from '@/lib/pricing-config.mjs'
import { isPreorderWindowOpen } from '@/lib/preorder-window.mjs'
import { validateVariantQuantity } from '@/lib/variant-validation.mjs'
import { getSafePaystackInitError } from '@/lib/paystack-init.mjs'

const MAX_LINES = 10
const MAX_QUANTITY_PER_LINE = 10
const MAX_UNITS_PER_ORDER = 20

type OrderLine = { slug: string; size: Size; quantity: number; variantId?: number; colour?: string }

function readLines(value: unknown): OrderLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LINES) return null

  const lines: OrderLine[] = []
  for (const entry of value) {
    if (!isRecord(entry)) return null
    const slug = readText(entry.slug, 100)
    const size = entry.size
    const quantity = entry.quantity
    const variantId = entry.variantId
    const colour = readText(entry.colour, 100)
    if (!slug || !isSize(size) || !Number.isInteger(quantity) || typeof quantity !== 'number') return null
    if (quantity < 1 || quantity > MAX_QUANTITY_PER_LINE) return null
    if (variantId !== undefined && (!Number.isInteger(variantId) || Number(variantId) <= 0)) return null
    lines.push({ slug, size, quantity, variantId: typeof variantId === 'number' ? variantId : undefined, colour: colour ?? undefined })
  }

  const units = lines.reduce((sum, line) => sum + line.quantity, 0)
  return units <= MAX_UNITS_PER_ORDER ? lines : null
}

function invalid(error: string) {
  return NextResponse.json({ error }, { status: 400 })
}

export async function POST(request: Request) {
  if (!process.env.PAYSTACK_SECRET_KEY) {
    return NextResponse.json(
      { error: 'Secure payment is not configured yet. No order or charge was created.' },
      { status: 503 },
    )
  }

  const body: unknown = await request.json().catch(() => null)
  if (!isRecord(body)) return invalid('Check your details and try again.')

  const name = readText(body.name, 120)
  const email = readText(body.email, 254)
  const address = readText(body.address, 300)
  const phone = readText(body.phone, 30)
  const zone = readText(body.zone, 30)
  const state = readText(body.state, 100)
  const deliveryInstructions = readText(body.deliveryInstructions, 300) ?? ''
  if (!name || !address || !isEmail(email)) return invalid('Check your details and try again.')
  if (!phone) return invalid('Add a contact phone number.')
  if (!zone || !state) return invalid('Choose a delivery zone and state.')

  const lines = readLines(body.items)
  if (!lines) return invalid('Check your bag. Each order allows up to 20 shirts.')

  let rows
  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  try {
    rows = await db
      .select()
      .from(products)
      .where(inArray(products.slug, lines.map((line) => line.slug)))
  } catch {
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again later.' }, { status: 503 })
  }
  const productsBySlug = new Map(rows.map((row) => [row.slug, row]))
  const standardPriceNgn = await getStandardTeePriceNgn()

  const priced: Array<{
    slug: string
    name: string
    size: Size
    quantity: number
    variantId?: number
    colour?: string
    unitUsd: number
    unitNgn: number
  }> = []
  for (const line of lines) {
    const product = productsBySlug.get(line.slug)
    if (!product) return invalid('One of the shirts in your bag is no longer available.')
    if (product.availability === 'preorder_closed') return invalid('One of the shirts in your bag is currently unavailable.')
    let colour: string | undefined
    const [matchingVariants] = await db.select({ id: productVariants.id }).from(productVariants).where(and(eq(productVariants.productId, product.id), eq(productVariants.active, true))).limit(1)
    if (matchingVariants) {
      if (line.variantId === undefined) return invalid('Choose a size and colour for one of the shirts in your bag.')
    }
    if (line.variantId !== undefined) {
      const [variant] = await db
        .select()
        .from(productVariants)
        .where(and(
          eq(productVariants.id, line.variantId),
          eq(productVariants.productId, product.id),
          eq(productVariants.size, line.size),
          eq(productVariants.active, true),
        ))
        .limit(1)
      if (!variant) return invalid('One selected size or colour is no longer available.')
      const quantityCheck = validateVariantQuantity(variant.preorderQuantity, line.quantity)
      if (!quantityCheck.valid) return invalid(quantityCheck.error!)
      colour = variant.colour
    }
    priced.push({
      slug: product.slug,
      name: product.name,
      size: line.size,
      ...(colour ? { colour } : {}),
      ...(line.variantId ? { variantId: line.variantId } : {}),
      quantity: line.quantity,
      unitUsd: product.priceUsd,
      unitNgn: standardPriceNgn,
    })
  }

  const totalUsd = priced.reduce((sum, line) => sum + line.unitUsd * line.quantity, 0)
  const totalQuantity = priced.reduce((sum, line) => sum + line.quantity, 0)

  let shipping
  try {
    const [zoneRow] = await db
      .select()
      .from(shippingZones)
      .where(and(eq(shippingZones.slug, zone), eq(shippingZones.active, true)))
      .limit(1)
    if (!zoneRow) return NextResponse.json({ error: 'Delivery is not configured for this zone. Please contact us.' }, { status: 503 })
    shipping = zoneRow
  } catch {
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  try {
    const [preorder] = await db.select().from(preorders).where(eq(preorders.collectionSlug, 'vol-001')).limit(1)
    if (!preorder) return NextResponse.json({ error: 'The preorder is not currently open.' }, { status: 409 })
    if (!isPreorderWindowOpen(preorder)) {
      return NextResponse.json({ error: 'The preorder is currently closed.' }, { status: 409 })
    }
  } catch {
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  const deliveryFeeNgn = shipping.feeNgn
  const totals = calculateNgnOrderTotal(
    totalQuantity,
    standardPriceNgn,
    deliveryFeeNgn,
  )
  const totalNgn = totals.subtotalNgn
  const amountNgn = totals.amountNgn
  const reference = `GRP-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`

  const callbackUrl = process.env.PAYSTACK_CALLBACK_URL
    ?? (process.env.NEXT_PUBLIC_APP_URL ? `${process.env.NEXT_PUBLIC_APP_URL.replace(/\/$/, '')}/checkout/verify` : null)
  if (!callbackUrl) {
    return NextResponse.json({ error: 'Secure payment is not configured yet.' }, { status: 503 })
  }

  let orderId: number | undefined
  try {
    await db.transaction(async (tx) => {
      for (const line of priced) {
        if (line.variantId) {
          const [reserved] = await tx.update(productVariants).set({
            preorderQuantity: sql`preorder_quantity - ${line.quantity}`,
            updatedAt: new Date(),
          }).where(and(
            eq(productVariants.id, line.variantId),
            eq(productVariants.active, true),
            sql`${productVariants.preorderQuantity} >= ${line.quantity}`,
          )).returning({ id: productVariants.id })
          if (!reserved) throw new RangeError('The selected variant quantity is no longer available.')
        }
      }
      const [order] = await tx.insert(orders).values({
        reference,
        email,
        name,
        address,
        phone,
        deliveryZone: zone,
        state,
        deliveryInstructions,
        items: priced,
        totalUsd,
        totalNgn,
        deliveryFeeNgn,
        paymentStatus: 'pending',
        fulfilmentStatus: 'order_confirmed',
        status: 'received',
      }).returning({ id: orders.id })
      orderId = order.id
    })
  } catch (error) {
    if (error instanceof RangeError) return invalid(error.message)
    console.error('Checkout reservation failed.')
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again.' }, { status: 503 })
  }
  if (orderId === undefined) {
    return NextResponse.json({ error: 'Checkout is temporarily unavailable. Please try again.' }, { status: 503 })
  }
  const confirmedOrderId = orderId

  let initialized: Response
  let payload: { status?: boolean; data?: { authorization_url?: string; access_code?: string }; message?: string } | null = null
  try {
    initialized = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.PAYSTACK_SECRET_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email,
        amount: toPaystackKobo(amountNgn),
        currency: 'NGN',
        reference,
        callback_url: callbackUrl,
        metadata: { orderId, orderReference: reference },
      }),
    })
    payload = await initialized.json().catch(() => null)
  } catch (error) {
    console.error('Paystack initialization request failed.', error instanceof Error ? error.name : 'Unknown error')
    await db.transaction(async (tx) => {
      for (const line of priced) {
        if (line.variantId) {
          await tx.update(productVariants).set({
            preorderQuantity: sql`preorder_quantity + ${line.quantity}`,
            updatedAt: new Date(),
          }).where(eq(productVariants.id, line.variantId))
        }
      }
      await tx.delete(orders).where(eq(orders.id, confirmedOrderId))
    })
    return NextResponse.json(
      { error: 'The secure payment service is temporarily unavailable. Please try again.' },
      { status: 502 },
    )
  }
  if (!initialized.ok || !payload?.status || !payload.data?.authorization_url) {
    const safeError = getSafePaystackInitError(initialized.status, payload)
    const safeMessage = safeError?.message ?? 'Paystack could not start this payment. Please try again.'
    console.error('Paystack initialization failed.', {
      httpStatus: initialized.status,
      paystackStatus: payload?.status,
      paystackMessage: typeof payload?.message === 'string' ? payload.message : 'No Paystack message',
      reference,
    })
    await db.transaction(async (tx) => {
      for (const line of priced) {
        if (line.variantId) {
          await tx.update(productVariants).set({
            preorderQuantity: sql`preorder_quantity + ${line.quantity}`,
            updatedAt: new Date(),
          }).where(eq(productVariants.id, line.variantId))
        }
      }
      await tx.delete(orders).where(eq(orders.id, confirmedOrderId))
    })
    return NextResponse.json({ error: safeMessage }, { status: initialized.status >= 500 ? 502 : 502 })
  }

  await db.update(orders).set({ paystackReference: reference, updatedAt: new Date() }).where(eq(orders.id, orderId))

  return NextResponse.json({
    id: orderId,
    reference,
    authorizationUrl: payload.data.authorization_url,
    totalUsd,
    totalNgn,
    deliveryFeeNgn,
    amountNgn,
  }, { status: 201 })
}
