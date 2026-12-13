import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { productVariants, products } from '@/lib/db/schema'
import { SIZES } from '@/lib/sizes'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const [productRows, variantRows] = await Promise.all([
    db.select({ id: products.id, slug: products.slug, name: products.name }).from(products),
    db.select().from(productVariants),
  ])
  return NextResponse.json({ products: productRows, variants: variantRows })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const productId = Number(body?.productId)
  const size = typeof body?.size === 'string' ? body.size.trim().toUpperCase() : ''
  const colour = typeof body?.colour === 'string' ? body.colour.trim() : ''
  const sku = typeof body?.sku === 'string' ? body.sku.trim() : ''
  const preorderQuantity = Number(body?.preorderQuantity)
  if (!Number.isInteger(productId) || !SIZES.includes(size as typeof SIZES[number]) || !colour) {
    return NextResponse.json({ error: 'Choose a product, size and colour.' }, { status: 400 })
  }
  if (!Number.isInteger(preorderQuantity) || preorderQuantity < 0) {
    return NextResponse.json({ error: 'Preorder quantity must be zero or more.' }, { status: 400 })
  }
  const [product] = await db.select({ id: products.id }).from(products).where(eq(products.id, productId)).limit(1)
  if (!product) return NextResponse.json({ error: 'Product not found.' }, { status: 404 })
  const [variant] = await db.insert(productVariants).values({
    productId,
    size,
    colour,
    sku,
    preorderQuantity,
  }).onConflictDoUpdate({
    target: [productVariants.productId, productVariants.size, productVariants.colour],
    set: { sku, preorderQuantity, active: true, updatedAt: new Date() },
  }).returning()
  return NextResponse.json({ variant })
}

export async function PATCH(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = Number(body?.id)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid variant.' }, { status: 400 })
  }
  const updates: Partial<typeof productVariants.$inferInsert> = { updatedAt: new Date() }
  if (typeof body?.sku === 'string') updates.sku = body.sku.trim()
  if (body?.preorderQuantity !== undefined) {
    const preorderQuantity = Number(body.preorderQuantity)
    if (!Number.isInteger(preorderQuantity) || preorderQuantity < 0) {
      return NextResponse.json({ error: 'Preorder quantity must be zero or more.' }, { status: 400 })
    }
    updates.preorderQuantity = preorderQuantity
  }
  if (typeof body?.active === 'boolean') updates.active = body.active
  if (Object.keys(updates).length === 1) {
    return NextResponse.json({ error: 'No changes supplied.' }, { status: 400 })
  }
  const [variant] = await db.update(productVariants).set(updates).where(eq(productVariants.id, id)).returning()
  if (!variant) return NextResponse.json({ error: 'Variant not found.' }, { status: 404 })
  return NextResponse.json({ variant })
}
