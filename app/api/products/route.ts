import { asc } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { products } from '@/lib/db/schema'
import { catalog } from '@/lib/catalog'

export async function GET() {
  if (!process.env.DATABASE_URL) return NextResponse.json({ products: catalog })

  try {
    const rows = await db.select().from(products).orderBy(asc(products.id))
    return NextResponse.json({ products: rows.length ? rows : catalog })
  } catch {
    return NextResponse.json({ products: catalog })
  }
}
