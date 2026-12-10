import { S3Client } from '@aws-sdk/client-s3'

export function getNeonStorageClient() {
  const endpoint = process.env.AWS_ENDPOINT_URL_S3
  const region = process.env.AWS_REGION
  const accessKeyId = process.env.AWS_ACCESS_KEY_ID
  const secretAccessKey = process.env.AWS_SECRET_ACCESS_KEY
  if (!endpoint || !region || !accessKeyId || !secretAccessKey) {
    throw new Error('Neon Object Storage is not configured')
  }

  return new S3Client({
    region,
    endpoint,
    credentials: { accessKeyId, secretAccessKey },
    forcePathStyle: true,
  })
}

export function getNeonMediaBucket() {
  return process.env.NEON_S3_BUCKET || 'graphic-media'
}
