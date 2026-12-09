import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { submissions } from '@/lib/db/schema'
import { sendEmail } from '@/lib/email'
import { isEmail, isRecord, readText } from '@/lib/input'

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (!isRecord(body)) {
    return NextResponse.json({ error: 'Check the highlighted fields and try again.' }, { status: 400 })
  }

  const creatorName = readText(body.creatorName, 80)
  const handle = readText(body.handle, 60)
  const email = readText(body.email, 254)
  const title = readText(body.title, 120)
  const description = readText(body.description, 500)

  if (!creatorName || !handle || !title || !description || !isEmail(email)) {
    return NextResponse.json({ error: 'Check the highlighted fields and try again.' }, { status: 400 })
  }

  if (!process.env.DATABASE_URL) {
    return NextResponse.json({ error: 'Submissions are temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  let submission
  try {
    [submission] = await db
      .insert(submissions)
      .values({ creatorName, handle, email, title, description })
      .returning({ id: submissions.id })
  } catch {
    return NextResponse.json({ error: 'Submissions are temporarily unavailable. Please try again later.' }, { status: 503 })
  }

  await sendEmail({
    to: email,
    subject: 'We got your artwork',
    text: `Thanks ${creatorName}. Your submission #${submission.id} is in. Selected work gets a written licence before anything is printed.`,
  })

  return NextResponse.json({ id: submission.id }, { status: 201 })
}
