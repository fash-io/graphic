import Link from 'next/link'
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { orders } from '@/lib/db/schema'

type Props = { searchParams: Promise<{ reference?: string; verification?: string }> }

export default async function ConfirmationPage({ searchParams }: Props) {
  const params = await searchParams
  const reference = params.reference ?? ''
  const verification = params.verification?.toLowerCase() ?? ''
  let order: typeof orders.$inferSelect | null = null
  let lookupUnavailable = false

  if (process.env.DATABASE_URL && reference) {
    try {
      const [row] = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1)
      if (row && (row.email.toLowerCase() === verification || row.phone === verification)) order = row
    } catch (error) {
      console.error('Order confirmation lookup failed:', error)
      lookupUnavailable = true
    }
  }

  return (
    <main className="overflow-hidden bg-paper">
      <section className="min-h-135 px-[7%] py-17.5 max-md:px-[5%] max-md:py-14.5">
        {lookupUnavailable ? (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">PAYMENT STATUS</p>
            <h1 className="mt-5 max-w-220 font-display text-[clamp(64px,8vw,112px)] leading-[.84] tracking-[-.075em]">
              Status temporarily unavailable.
            </h1>
            <p className="mt-6 max-w-150 leading-relaxed">
              Your payment has not been confirmed on this page. Please try again shortly or use order tracking.
            </p>
            <Link href="/track" className="mt-8 inline-flex min-h-13 items-center bg-ink px-5 text-[11px] uppercase tracking-widest text-paper">
              Check order status
            </Link>
          </>
        ) : order?.paymentStatus === 'paid' ? (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">PAYMENT CONFIRMED</p>
            <h1 className="mt-5 max-w-220 font-display text-[clamp(64px,8vw,112px)] leading-[.84] tracking-[-.075em]">
              It&apos;s in.
            </h1>
            <div className="mt-10 grid max-w-220 gap-8 border-t border-ink pt-6 md:grid-cols-2">
              <div>
                <p className="text-[9px] uppercase tracking-widest">Order reference</p>
                <p className="mt-2 font-display text-3xl">{order.reference}</p>
              </div>
              <div>
                <p className="text-[9px] uppercase tracking-widest">Amount paid</p>
                <p className="mt-2 font-display text-3xl">NGN {(order.totalNgn + order.deliveryFeeNgn).toLocaleString('en-NG')}</p>
              </div>
            </div>
            <Link href={`/track/result?reference=${encodeURIComponent(order.reference)}&verification=${encodeURIComponent(order.email)}`} className="mt-10 inline-flex min-h-13 items-center bg-ink px-5 text-[11px] uppercase tracking-widest text-paper">
              Track this order
            </Link>
          </>
        ) : (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">PAYMENT STATUS</p>
            <h1 className="mt-5 max-w-220 font-display text-[clamp(64px,8vw,112px)] leading-[.84] tracking-[-.075em]">
              We couldn&apos;t confirm that payment.
            </h1>
            <Link href="/track" className="mt-10 inline-flex min-h-13 items-center bg-ink px-5 text-[11px] uppercase tracking-widest text-paper">
              Check order status
            </Link>
          </>
        )}
      </section>
    </main>
  )
}
