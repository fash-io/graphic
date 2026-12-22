import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { collections } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  return NextResponse.json({ collections: await db.select().from(collections) })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const slug = typeof body?.slug === 'string' ? body.slug.trim().toLowerCase() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  const releaseYear = Number(body?.releaseYear)
  if (!slug || !name || !Number.isInteger(releaseYear)) return NextResponse.json({ error: 'Check collection fields.' }, { status: 400 })
  const [row] = await db.insert(collections).values({
    slug,
    name,
    releaseYear,
    status: body?.status === 'archived' ? 'archived' : 'active',
    campaignLine: typeof body?.campaignLine === 'string' ? body.campaignLine : '',
    description: typeof body?.description === 'string' ? body.description : '',
    coverImage: typeof body?.coverImage === 'string' ? body.coverImage : '/graphic-campaign.webp',
  }).onConflictDoUpdate({
    target: collections.slug,
    set: {
      name,
      releaseYear,
      status: body?.status === 'archived' ? 'archived' : 'active',
      campaignLine: typeof body?.campaignLine === 'string' ? body.campaignLine : '',
      description: typeof body?.description === 'string' ? body.description : '',
      coverImage: typeof body?.coverImage === 'string' ? body.coverImage : '/graphic-campaign.webp',
    },
  }).returning()
  return NextResponse.json({ collection: row })
}
