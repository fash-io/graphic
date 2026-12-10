import { GetObjectCommand } from '@aws-sdk/client-s3'
import { NextResponse } from 'next/server'
import { getNeonMediaBucket, getNeonStorageClient } from '@/lib/neon-storage'

type Props = { params: Promise<{ key: string[] }> }

export async function GET(_request: Request, { params }: Props) {
  const { key } = await params
  if (!key.length || key[0] !== 'media' || key.some((part) => !part || part === '..' || part.includes('\\'))) {
    return NextResponse.json({ error: 'Invalid media key.' }, { status: 400 })
  }

  try {
    const client = getNeonStorageClient()
    const result = await client.send(new GetObjectCommand({
      Bucket: getNeonMediaBucket(),
      Key: key.join('/'),
    }))
    if (!result.Body) return NextResponse.json({ error: 'Media not found.' }, { status: 404 })
    const bytes = await result.Body.transformToByteArray()
    return new Response(bytes, {
      headers: {
        'Content-Type': result.ContentType || 'application/octet-stream',
        'Cache-Control': 'public, max-age=86400',
      },
    })
  } catch (error) {
    console.error('Neon media read failed:', error)
    return NextResponse.json({ error: 'Media unavailable.' }, { status: 404 })
  }
}
