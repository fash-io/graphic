import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { submissions } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'

const statuses = ['new', 'reviewing', 'needs_changes', 'approved', 'rejected', 'published', 'pending']

export async function PATCH(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError

  const body = await request.json().catch(() => null) as Record<string, unknown> | null
  const id = Number(body?.id)
  const status = typeof body?.status === 'string' ? body.status : ''
  const adminNotes = typeof body?.adminNotes === 'string' ? body.adminNotes.slice(0, 4000) : undefined

  if (!Number.isInteger(id) || id <= 0 || !statuses.includes(status) || adminNotes === undefined) {
    return NextResponse.json({ error: 'Check submission status and notes.' }, { status: 400 })
  }

  try {
    const [row] = await db.update(submissions).set({
      status,
      adminNotes,
      updatedAt: new Date(),
    }).where(eq(submissions.id, id)).returning({ id: submissions.id })
    if (!row) return NextResponse.json({ error: 'Submission not found.' }, { status: 404 })
    return NextResponse.json({ submission: row })
  } catch (error) {
    console.error('Submission update failed:', error)
    return NextResponse.json({ error: 'Submission update is temporarily unavailable.' }, { status: 503 })
  }
}
