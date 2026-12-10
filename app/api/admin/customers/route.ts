import { desc } from 'drizzle-orm'
import { NextResponse } from 'next/server'
import { authorizeAdminApiRequest } from '@/lib/admin-auth'
import { db } from '@/lib/db'
import { orders } from '@/lib/db/schema'

export async function GET() {
  const authError = await authorizeAdminApiRequest()
  if (authError) return authError
  const rows = await db.select().from(orders).orderBy(desc(orders.createdAt))
  const customers = new Map<string, {
    email: string
    name: string
    phone: string
    orderCount: number
    paidOrderCount: number
    totalPaidNgn: number
    latestOrderAt: Date
  }>()
  for (const order of rows) {
    const email = order.email.toLowerCase()
    const existing = customers.get(email)
    const isPaid = order.paymentStatus === 'paid'
    const next = {
      email,
      name: order.name,
      phone: order.phone,
      orderCount: (existing?.orderCount ?? 0) + 1,
      paidOrderCount: (existing?.paidOrderCount ?? 0) + (isPaid ? 1 : 0),
      totalPaidNgn: (existing?.totalPaidNgn ?? 0) + (isPaid ? order.totalNgn + order.deliveryFeeNgn : 0),
      latestOrderAt: existing?.latestOrderAt && existing.latestOrderAt > order.createdAt ? existing.latestOrderAt : order.createdAt,
    }
    customers.set(email, next)
  }
  return NextResponse.json({ customers: [...customers.values()] })
}
