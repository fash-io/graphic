import { randomUUID } from 'node:crypto'
import { CreateBucketCommand, ListBucketsCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { getNeonMediaBucket, getNeonStorageClient } from '@/lib/neon-storage'

const MAX_FILE_SIZE = 10 * 1024 * 1024

export async function POST(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError

  const form = await request.formData()
  const file = form.get('file')
  if (!(file instanceof File)) return NextResponse.json({ error: 'Choose an image file.' }, { status: 400 })
  if (!file.type.startsWith('image/') || file.size === 0 || file.size > MAX_FILE_SIZE) {
    return NextResponse.json({ error: 'Upload an image smaller than 10 MB.' }, { status: 400 })
  }

  try {
    const client = getNeonStorageClient()
    const bucket = getNeonMediaBucket()
    const listed = await client.send(new ListBucketsCommand({}))
    if (!listed.Buckets?.some((entry) => entry.Name === bucket)) {
      await client.send(new CreateBucketCommand({ Bucket: bucket }))
    }

    const extension = file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'jpg'
    const key = `media/${randomUUID()}.${extension}`
    await client.send(new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      Body: new Uint8Array(await file.arrayBuffer()),
      ContentType: file.type,
      CacheControl: 'public, max-age=86400',
    }))

    return NextResponse.json({ key, url: `/api/media/${key}` })
  } catch (error) {
    console.error('Neon media upload failed:', error)
    return NextResponse.json({ error: 'Media upload is temporarily unavailable.' }, { status: 503 })
  }
}
