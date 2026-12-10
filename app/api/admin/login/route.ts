import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'The legacy password login is disabled. Use the Better Auth login page.' },
    { status: 410 },
  )
}
