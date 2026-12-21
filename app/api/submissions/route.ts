import { randomUUID } from 'node:crypto'
import { DeleteObjectCommand, PutObjectCommand } from '@aws-sdk/client-s3'
import { eq } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { adminNotifications, submissions } from '@/lib/db/schema'
import { sendEmail } from '@/lib/email'
import { getNeonMediaBucket, getNeonStorageClient } from '@/lib/neon-storage'
import { checkSubmissionRateLimit } from '@/lib/submission-rate-limit.mjs'
import {
  detectSubmissionType,
  validateSubmissionFile,
} from '@/lib/submission-validation.mjs'

function textValue(form: FormData, name: string) {
  const value = form.get(name)
  return typeof value === 'string' ? value.trim() : ''
}

function getClientKey(request: Request) {
  const forwarded = request.headers.get('x-forwarded-for')
  return forwarded?.split(',')[0]?.trim()
    || request.headers.get('x-real-ip')
    || request.headers.get('cf-connecting-ip')
    || 'unknown'
}

async function deleteUploadedArtwork(key: string) {
  try {
    await getNeonStorageClient().send(new DeleteObjectCommand({
      Bucket: getNeonMediaBucket(),
      Key: key,
    }))
  } catch (error) {
    console.error('Failed to clean up uploaded submission artwork:', error)
  }
}

async function notifySubmission(row: {
  id: number
  creatorName: string
  email: string
  title: string
  handle: string
  preferredGarmentColour: string
  originalFilename: string
}) {
  const creatorDelivery = sendEmail({
    to: row.email,
    subject: 'GRAPHIC. — your design has been received',
    text: `DESIGN RECEIVED.\n\nThanks for putting your work out there. Your submission for "${row.title}" has reached GRAPHIC. We'll review it and contact you using this email address if we'd like to take things further.\n\nVOL. 001 — THE BEGINNING.`,
  })

  const adminEmail = process.env.GRAPHIC_ADMIN_EMAIL?.trim()
  const adminDelivery = adminEmail
    ? sendEmail({
      to: adminEmail,
      subject: `New GRAPHIC. submission #${row.id}: ${row.title}`,
      text: `A new artwork submission has been received.\n\nCreator: ${row.creatorName}\nEmail: ${row.email}\nSocial: ${row.handle || 'Not provided'}\nTitle: ${row.title}\nPreferred garment colour: ${row.preferredGarmentColour || 'Not provided'}\nFile: ${row.originalFilename}\n\nReview it in the authenticated admin dashboard.`,
    })
    : Promise.resolve({ ok: false as const, delivered: false as const })

  const results = await Promise.allSettled([creatorDelivery, adminDelivery])
  let adminEmailStatus = 'pending'
  let adminEmailDetail = 'Admin email is not configured.'
  results.forEach((result, index) => {
    if (result.status === 'rejected') {
      console.error(index === 0 ? 'Creator submission email failed:' : 'Admin submission email failed:', result.reason)
      if (index === 1) {
        adminEmailStatus = 'failed'
        adminEmailDetail = 'Admin email delivery failed.'
      }
    } else if (index === 1 && result.value.delivered) {
      adminEmailStatus = 'sent'
      adminEmailDetail = 'Admin email delivered.'
    }
  })
  if (!adminEmail) console.warn('GRAPHIC_ADMIN_EMAIL is not configured; admin submission notification was skipped.')

  try {
    await db.insert(adminNotifications).values({
      event: 'submission_received',
      recipient: adminEmail || '',
      status: adminEmailStatus,
      detail: `Submission #${row.id}: ${row.title}. ${adminEmailDetail}`,
    })
  } catch (error) {
    console.error('Submission admin notification record failed:', error)
  }
}

export async function POST(request: Request) {
  if (!checkSubmissionRateLimit(getClientKey(request))) {
    return NextResponse.json({ error: 'Too many submissions. Please try again later.' }, { status: 429 })
  }

  let form: FormData
  try {
    form = await request.formData()
  } catch {
    return NextResponse.json({ error: 'The submission form could not be read.' }, { status: 400 })
  }

  if (textValue(form, 'website')) {
    return NextResponse.json({ error: 'Submission rejected.' }, { status: 400 })
  }

  const startedAt = Number(textValue(form, 'startedAt'))
  const elapsed = Date.now() - startedAt
  if (!Number.isFinite(startedAt) || elapsed < 700 || elapsed > 24 * 60 * 60 * 1000) {
    return NextResponse.json({ error: 'Please complete the form and try again.' }, { status: 400 })
  }

  const creatorName = textValue(form, 'creatorName')
  const email = textValue(form, 'email').toLowerCase()
  const title = textValue(form, 'title')
  const handle = textValue(form, 'handle')
  const description = textValue(form, 'description')
  const preferredGarmentColour = textValue(form, 'preferredGarmentColour')
  const submissionKey = textValue(form, 'submissionKey')
  const termsConfirmed = textValue(form, 'termsConfirmed') === 'true'

  if (
    creatorName.length < 2 || creatorName.length > 80 ||
    !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email) || email.length > 254 ||
    title.length < 2 || title.length > 120 ||
    handle.length > 60 ||
    description.length > 500 ||
    preferredGarmentColour.length > 80 ||
    !/^[A-Za-z0-9_-]{12,80}$/.test(submissionKey) ||
    !termsConfirmed
  ) {
    return NextResponse.json({ error: 'Check the required fields and terms confirmation.' }, { status: 400 })
  }

  const artwork = form.get('artwork')
  if (!(artwork instanceof File)) {
    return NextResponse.json({ error: 'Choose an artwork file.' }, { status: 400 })
  }

  const bytes = new Uint8Array(await artwork.arrayBuffer())
  const validationError = validateSubmissionFile(artwork, bytes)
  if (validationError) {
    return NextResponse.json({ error: validationError }, { status: 400 })
  }
  const mimeType = detectSubmissionType(bytes)
  if (!mimeType) {
    return NextResponse.json({ error: 'Unsupported artwork content.' }, { status: 400 })
  }

  try {
    const [existing] = await db.select({ id: submissions.id })
      .from(submissions)
      .where(eq(submissions.submissionKey, submissionKey))
      .limit(1)
    if (existing) return NextResponse.json({ id: existing.id })
  } catch (error) {
    console.error('Submission duplicate check failed:', error)
    return NextResponse.json({ error: 'Submission service is temporarily unavailable.' }, { status: 503 })
  }

  const extension = mimeType === 'image/png' ? 'png' : mimeType === 'image/jpeg' ? 'jpg' : 'pdf'
  const artworkObjectKey = `submissions/${randomUUID()}.${extension}`

  try {
    await getNeonStorageClient().send(new PutObjectCommand({
      Bucket: getNeonMediaBucket(),
      Key: artworkObjectKey,
      Body: bytes,
      ContentType: mimeType,
      CacheControl: 'private, no-store',
    }))
  } catch (error) {
    console.error('Submission artwork upload failed:', error)
    return NextResponse.json({ error: 'Artwork upload is temporarily unavailable.' }, { status: 503 })
  }

  try {
    const inserted = await db.insert(submissions).values({
      submissionKey,
      creatorName,
      handle,
      email,
      title,
      description,
      preferredGarmentColour,
      artworkObjectKey,
      originalFilename: artwork.name,
      artworkMimeType: mimeType,
      artworkSize: artwork.size,
      status: 'new',
      adminNotes: '',
    }).onConflictDoNothing({ target: submissions.submissionKey }).returning({ id: submissions.id })

    const row = inserted[0]
    if (!row) {
      await deleteUploadedArtwork(artworkObjectKey)
      const [existing] = await db.select({ id: submissions.id })
        .from(submissions)
        .where(eq(submissions.submissionKey, submissionKey))
        .limit(1)
      if (existing) return NextResponse.json({ id: existing.id })
      throw new Error('Submission conflict could not be resolved.')
    }

    await notifySubmission({
      id: row.id,
      creatorName,
      email,
      title,
      handle,
      preferredGarmentColour,
      originalFilename: artwork.name,
    })
    return NextResponse.json({ id: row.id })
  } catch (error) {
    await deleteUploadedArtwork(artworkObjectKey)
    console.error('Submission database write failed:', error)
    return NextResponse.json({ error: 'Submission could not be saved. Please try again.' }, { status: 503 })
  }
}
