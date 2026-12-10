import { NextResponse } from 'next/server'
import { db } from '@/lib/db'
import { newsletterSubscribers } from '@/lib/db/schema'
import { isEmail, isRecord, readText } from '@/lib/input'

export async function POST(request: Request) {
  const body: unknown = await request.json().catch(() => null)
  if (!isRecord(body)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  const email = readText(body.email, 254)
  if (!isEmail(email)) return NextResponse.json({ error: 'Enter a valid email address.' }, { status: 400 })
  if (body.consented !== true) return NextResponse.json({ error: 'Please confirm newsletter consent.' }, { status: 400 })
  if (!process.env.DATABASE_URL) return NextResponse.json({ error: 'Newsletter signup is temporarily unavailable.' }, { status: 503 })

  try {
    await db.insert(newsletterSubscribers).values({
      email: email.toLowerCase(),
      consented: true,
      consentedAt: new Date(),
      source: 'homepage',
    }).onConflictDoNothing()
    return NextResponse.json({ ok: true })
  } catch (error) {
    console.error('Newsletter signup failed.', error)
    return NextResponse.json({ error: 'Newsletter signup is temporarily unavailable.' }, { status: 503 })
  }
}
