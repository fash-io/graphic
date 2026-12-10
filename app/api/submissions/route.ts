import { NextResponse } from 'next/server'

export async function POST() {
  return NextResponse.json(
    { error: 'Creator submissions are closed for VOL. 001.' },
    { status: 410 },
  )
}
