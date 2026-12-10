import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { creators } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  return NextResponse.json({ creators: await db.select().from(creators) })
}

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const slug = typeof body?.slug === 'string' ? body.slug.trim().toLowerCase() : ''
  const name = typeof body?.name === 'string' ? body.name.trim() : ''
  if (!slug || !name) return NextResponse.json({ error: 'Check creator fields.' }, { status: 400 })
  const [row] = await db.insert(creators).values({
    slug,
    name,
    handle: typeof body?.handle === 'string' ? body.handle : '',
    medium: typeof body?.medium === 'string' ? body.medium : '',
    portraitImage: typeof body?.portraitImage === 'string' ? body.portraitImage : '/placeholder-user.jpg',
    introduction: typeof body?.introduction === 'string' ? body.introduction : '',
  }).onConflictDoUpdate({
    target: creators.slug,
    set: {
      name,
      handle: typeof body?.handle === 'string' ? body.handle : '',
      medium: typeof body?.medium === 'string' ? body.medium : '',
      portraitImage: typeof body?.portraitImage === 'string' ? body.portraitImage : '/placeholder-user.jpg',
      introduction: typeof body?.introduction === 'string' ? body.introduction : '',
    },
  }).returning()
  return NextResponse.json({ creator: row })
}
