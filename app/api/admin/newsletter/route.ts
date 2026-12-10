import { desc } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { newsletterSubscribers } from '@/lib/db/schema'

export async function GET(request: Request) {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(newsletterSubscribers).orderBy(desc(newsletterSubscribers.createdAt))
  if (new URL(request.url).searchParams.get('format') === 'csv') {
    const csv = ['email,consented,source,created_at', ...rows.map((row) =>
      [row.email, row.consented, row.source, row.createdAt.toISOString()].map((value) => `"${String(value).replaceAll('"', '""')}"`).join(',')
    )].join('\n')
    return new NextResponse(csv, {
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': 'attachment; filename="graphic-newsletter.csv"',
      },
    })
  }
  return NextResponse.json({ subscribers: rows })
}
