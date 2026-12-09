import { inArray } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { orders, products } from '@/lib/db/schema'
import { sendEmail } from '@/lib/email'
import { isEmail, isRecord, readText } from '@/lib/input'
import { isSize, type Size } from '@/lib/sizes'

const MAX_LINES = 10
const MAX_QUANTITY_PER_LINE = 10
const MAX_UNITS_PER_ORDER = 20

type OrderLine = { slug: string; size: Size; quantity: number }

function readLines(value: unknown): OrderLine[] | null {
  if (!Array.isArray(value) || value.length === 0 || value.length > MAX_LINES) return null

  const lines: OrderLine[] = []
  for (const entry of value) {
    if (!isRecord(entry)) return null
    const slug = readText(entry.slug, 100)
    const size = entry.size
    const quantity = entry.quantity
    if (!slug || !isSize(size) || !Number.isInteger(quantity) || typeof quantity !== 'number') return null
    if (quantity < 1 || quantity > MAX_QUANTITY_PER_LINE) return null
    lines.push({ slug, size, quantity })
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
  if (!name || !address || !isEmail(email)) return invalid('Check your details and try again.')
  if (!phone) return invalid('Add a contact phone number.')
  if (!['lagos', 'other-nigeria', 'pickup'].includes(zone)) return invalid('Choose a delivery zone.')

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

  const priced = []
  for (const line of lines) {
    const product = productsBySlug.get(line.slug)
    if (!product) return invalid('One of the shirts in your bag is no longer available.')
    priced.push({
      slug: product.slug,
      name: product.name,
      size: line.size,
      quantity: line.quantity,
      unitUsd: product.priceUsd,
      unitNgn: product.priceNgn,
    })
  }

  const totalUsd = priced.reduce((sum, line) => sum + line.unitUsd * line.quantity, 0)
  const totalNgn = priced.reduce((sum, line) => sum + line.unitNgn * line.quantity, 0)

  const [order] = await db
    .insert(orders)
    .values({ email, name, address, phone, deliveryZone: zone, items: priced, totalUsd, totalNgn })
    .returning({ id: orders.id })

  await sendEmail({
    to: email,
    subject: `Order #${order.id} received`,
    text: `Thanks ${name}. We received order #${order.id} for ${priced.length} line(s). Total: NGN ${totalNgn.toLocaleString('en-NG')} (USD ${totalUsd}). Shipping is confirmed separately.`,
  })

  return NextResponse.json({ id: order.id, totalUsd, totalNgn }, { status: 201 })
}
