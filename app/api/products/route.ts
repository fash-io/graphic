import { asc, eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { products, productVariants } from '@/lib/db/schema'
import { catalog } from '@/lib/catalog'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { getStandardTeePriceNgn } from '@/lib/pricing'

export async function GET() {
  if (!process.env.DATABASE_URL) {
    return process.env.NODE_ENV === 'development'
      ? NextResponse.json({ products: catalog })
      : NextResponse.json({ error: 'Product catalogue is unavailable.' }, { status: 503 })
  }

  try {
    const standardPriceNgn = await getStandardTeePriceNgn()
    const rows = await db.select().from(products).orderBy(asc(products.id))
    const variants = await db.select().from(productVariants).where(eq(productVariants.active, true)).orderBy(asc(productVariants.id))
    const variantsByProduct = new Map<number, typeof variants>()
    for (const variant of variants) {
      variantsByProduct.set(variant.productId, [...(variantsByProduct.get(variant.productId) ?? []), variant])
    }
    return NextResponse.json({
      products: rows.map((row) => ({
        ...row,
        priceNgn: standardPriceNgn,
        variants: (variantsByProduct.get(row.id) ?? []).map(({ id, size, colour, preorderQuantity, sku }) => ({
          id, size, colour, preorderQuantity, sku,
        })),
      })),
    })
  } catch (error) {
    console.error('Product catalogue query failed.', error)
    return NextResponse.json({ error: 'Product catalogue is unavailable.' }, { status: 503 })
  }
}

export async function POST(request: Request) {
    const authError = await authorizeAdminApiRequest()
    if (authError) return authError
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const slug = typeof body?.slug === 'string' ? body.slug.trim().toLowerCase() : ''
    const name = typeof body?.name === 'string' ? body.name.trim() : ''
    if (!slug || !name) {
      return NextResponse.json({ error: 'Check product fields.' }, { status: 400 })
    }
    const priceNgn = await getStandardTeePriceNgn()
    const [row] = await db.insert(products).values({
      slug,
      name,
      category: typeof body?.category === 'string' ? body.category : 'RAW',
      priceUsd: 0,
      priceNgn,
      note: typeof body?.note === 'string' ? body.note : '',
      image: typeof body?.image === 'string' ? body.image : '/placeholder.jpg',
      imageAlt: typeof body?.imageAlt === 'string' ? body.imageAlt : name,
      edition: typeof body?.edition === 'string' ? body.edition : '',
      availability: body?.availability === 'preorder_closed' ? 'preorder_closed' : 'preorder_open',
    }).onConflictDoUpdate({
      target: products.slug,
      set: {
        name,
        priceNgn,
        availability: body?.availability === 'preorder_closed' ? 'preorder_closed' : 'preorder_open',
      },
    }).returning()
    return NextResponse.json({ product: row })
}

export async function PATCH(request: Request) {
    const authError = await authorizeAdminApiRequest()
    if (authError) return authError
    const body = await request.json().catch(() => null) as Record<string, unknown> | null
    const id = Number(body?.id)
    if (!Number.isInteger(id)) return NextResponse.json({ error: 'Invalid product.' }, { status: 400 })
    if (body && ('priceNgn' in body || 'priceUsd' in body)) {
      return NextResponse.json(
        { error: 'T-shirt pricing is collection-wide. Update the standard price instead.' },
        { status: 400 },
      )
    }
    const updates: Partial<typeof products.$inferInsert> = {}
    if (typeof body?.name === 'string') updates.name = body.name
    if (body?.availability === 'preorder_open' || body?.availability === 'preorder_closed') updates.availability = body.availability
    if (!Object.keys(updates).length) return NextResponse.json({ error: 'No changes.' }, { status: 400 })
    await db.update(products).set(updates).where(eq(products.id, id))
    return NextResponse.json({ ok: true })
}
