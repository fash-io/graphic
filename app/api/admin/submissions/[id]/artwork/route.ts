import { GetObjectCommand } from '@aws-sdk/client-s3'
import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { submissions } from '@/lib/db/schema'
import { getNeonMediaBucket, getNeonStorageClient } from '@/lib/neon-storage'

type Props = { params: Promise<{ id: string }> }

export async function GET(request: Request, { params }: Props) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError

  const { id: rawId } = await params
  const id = Number(rawId)
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: 'Invalid submission.' }, { status: 400 })
  }

  try {
    const [submission] = await db.select({
      artworkObjectKey: submissions.artworkObjectKey,
      originalFilename: submissions.originalFilename,
      artworkMimeType: submissions.artworkMimeType,
    }).from(submissions).where(eq(submissions.id, id)).limit(1)
    if (!submission?.artworkObjectKey || !submission.artworkObjectKey.startsWith('submissions/')) {
      return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 })
    }

    const result = await getNeonStorageClient().send(new GetObjectCommand({
      Bucket: getNeonMediaBucket(),
      Key: submission.artworkObjectKey,
    }))
    if (!result.Body) return NextResponse.json({ error: 'Artwork not found.' }, { status: 404 })

    const bytes = await result.Body.transformToByteArray()
    const download = new URL(request.url).searchParams.get('download') === '1'
    const safeName = (submission.originalFilename || 'submission-artwork')
      .replace(/[^\w.-]+/g, '-')
      .replace(/^-+|-+$/g, '')
      || 'submission-artwork'
    const disposition = download ? 'attachment' : 'inline'

    return new Response(bytes, {
      headers: {
        'Content-Type': submission.artworkMimeType || result.ContentType || 'application/octet-stream',
        'Content-Disposition': `${disposition}; filename="${safeName}"`,
        'Cache-Control': 'private, no-store',
      },
    })
  } catch (error) {
    console.error('Private submission artwork read failed:', error)
    return NextResponse.json({ error: 'Artwork is temporarily unavailable.' }, { status: 503 })
  }
}
