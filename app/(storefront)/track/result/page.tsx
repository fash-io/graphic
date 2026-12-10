import Link from "next/link";
import { eq } from 'drizzle-orm'
import { db } from '@/lib/db'
import { orders } from '@/lib/db/schema'

type Props = { searchParams: Promise<{ reference?: string; verification?: string }> }

export default async function TrackingResultPage({ searchParams }: Props) {
  const params = await searchParams
  const reference = params.reference?.trim().toUpperCase() ?? ''
  const verification = params.verification?.trim().toLowerCase() ?? ''
  let order: typeof orders.$inferSelect | null = null
  let lookupUnavailable = false

  if (process.env.DATABASE_URL && reference && verification) {
    try {
      const [row] = await db.select().from(orders).where(eq(orders.reference, reference)).limit(1)
      if (row && (row.email.toLowerCase() === verification || row.phone === verification)) order = row
    } catch (error) {
      console.error('Order tracking lookup failed:', error)
      lookupUnavailable = true
    }
  }

  return (
    <main className="overflow-hidden bg-paper">
      <section className="min-h-135 px-[7%] py-17.5 max-md:px-[5%] max-md:py-14.5">
        {lookupUnavailable ? (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">SECURE LOOKUP</p>
            <h1 className="max-w-225 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
              Tracking is temporarily unavailable.
            </h1>
            <p className="mb-7 mt-6.5 max-w-155 leading-relaxed">
              Your order details have not been changed. Please retry in a few minutes.
            </p>
          </>
        ) : order ? (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">SECURE LOOKUP / {order.reference}</p>
            <h1 className="mt-5 max-w-225 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
              {order.paymentStatus === 'paid' ? 'Payment confirmed.' : 'Payment pending.'}
            </h1>
            <div className="mt-10 max-w-220 border-y border-ink py-6">
              {[
                ['order_confirmed', 'Order confirmed'],
                ['preorder_closed', 'Preorder closed'],
                ['in_production', 'In production'],
                ['ready_for_dispatch', 'Ready for dispatch'],
                ['dispatched', 'Dispatched'],
                ['delivered', 'Delivered'],
              ].map(([value, label], index) => {
                const stages = ['order_confirmed', 'preorder_closed', 'in_production', 'ready_for_dispatch', 'dispatched', 'delivered']
                const active = stages.indexOf(order.fulfilmentStatus) >= index
                return (
                  <div key={value} className="grid grid-cols-[32px_1fr] border-b border-[#bbb7aa] py-3 last:border-0">
                    <span className={active ? 'text-purple' : 'text-[#aaa79e]'}>{String(index + 1).padStart(2, '0')}</span>
                    <span className={active ? 'font-medium' : 'text-[#706d66]'}>{label}</span>
                  </div>
                )
              })}
            </div>
            {order.trackingReference && (
              <p className="mt-6 text-sm">Tracking: {order.trackingCarrier ? `${order.trackingCarrier} — ` : ''}{order.trackingReference}</p>
            )}
          </>
        ) : (
          <>
            <p className="text-[9px] tracking-[.12em] text-purple">SECURE LOOKUP</p>
            <h1 className="max-w-225 font-display text-[clamp(64px,8vw,112px)] font-normal leading-[.84] tracking-[-.075em] max-md:text-[clamp(54px,14vw,72px)]">
              No verified order was found.
            </h1>
            <p className="mb-7 mt-6.5 max-w-155 leading-relaxed">
              Check the reference and use the email or phone number used at checkout.
            </p>
          </>
        )}
        <Link href="/track" className="mt-8 inline-flex min-h-13 items-center justify-between gap-9 border border-current bg-ink px-5 text-[11px] font-bold uppercase tracking-[.08em] text-paper">
          Try another lookup
        </Link>
      </section>
    </main>
  );
}
