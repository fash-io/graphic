'use client'

import { useState, type FormEvent } from 'react'

type Props = {
  section: 'products' | 'variants' | 'orders' | 'fulfilment' | 'newsletter' | 'shipping' | 'preorders' | 'collections' | 'creators' | 'submissions' | 'customers' | 'content' | 'notifications' | 'media'
  initial: unknown
}

export default function AdminManagement({ section, initial }: Props) {
  const [message, setMessage] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [submissionFilter, setSubmissionFilter] = useState('all')
  const [submissionStatuses, setSubmissionStatuses] = useState<Record<string, string>>({})
  const [submissionNotes, setSubmissionNotes] = useState<Record<string, string>>({})

  async function send(path: string, method: 'POST' | 'PATCH', body: Record<string, unknown>) {
    if (submitting) return false
    setSubmitting(true)
    setMessage('')
    try {
      const response = await fetch(path, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      })
      const payload = await response.json().catch(() => ({})) as { error?: string }
      if (!response.ok) {
        setMessage(payload.error ?? 'Update failed.')
        return false
      }
      setMessage('Saved.')
      return true
    } finally {
      setSubmitting(false)
    }
  }

  async function submitShipping(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await send('/api/admin/shipping', 'POST', {
      slug: form.get('slug'),
      name: form.get('name'),
      feeNgn: Number(form.get('feeNgn')),
      estimatedDelivery: form.get('estimatedDelivery'),
    })
  }

  async function submitStandardPrice(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await send('/api/admin/pricing', 'PATCH', {
      priceNgn: Number(form.get('priceNgn')),
    })
  }

  async function submitPreorder(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await send('/api/admin/preorders', 'POST', {
      status: form.get('status'),
      opensAt: form.get('opensAt') || null,
      closesAt: form.get('closesAt') || null,
      minimumThreshold: Number(form.get('minimumThreshold')),
    })
  }

  async function submitVariant(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const form = new FormData(event.currentTarget)
    await send('/api/admin/variants', 'POST', {
      productId: Number(form.get('productId')),
      size: form.get('size'),
      colour: form.get('colour'),
      sku: form.get('sku'),
      preorderQuantity: Number(form.get('preorderQuantity')),
    })
  }

  if (section === 'shipping') {
    const zones = (initial as { zones?: Array<Record<string, unknown>> })?.zones ?? []
    return (
      <div className="flex flex-col gap-8">
        <form onSubmit={submitShipping} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <input name="slug" required placeholder="Zone slug" className="border border-ink bg-paper px-3 py-2" />
          <input name="name" required placeholder="Zone name" className="border border-ink bg-paper px-3 py-2" />
          <input name="feeNgn" required type="number" min="0" placeholder="Fee in NGN" className="border border-ink bg-paper px-3 py-2" />
          <input name="estimatedDelivery" placeholder="Estimated delivery" className="border border-ink bg-paper px-3 py-2" />
          <button className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper md:col-span-2">Save zone</button>
        </form>
        <div className="grid gap-2">
          {zones.map((zone) => (
            <article key={String(zone.id)} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-[1fr_120px_1fr_auto] md:items-center">
              <strong>{String(zone.name)}</strong>
              <span>NGN {Number(zone.feeNgn).toLocaleString('en-NG')}</span>
              <span className="text-sm text-[#706d66]">{String(zone.estimatedDelivery ?? '')}</span>
              <button type="button" onClick={() => send('/api/admin/shipping', 'PATCH', { id: zone.id, active: !zone.active })} className="border border-ink px-3 py-2 text-[10px] uppercase">
                {zone.active ? 'Disable' : 'Enable'}
              </button>
            </article>
          ))}
        </div>
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'preorders') {
    const data = initial as { preorder?: Record<string, unknown> | null; quantities?: Array<{ product: string; size: string; colour: string; quantity: number }>; paidOrderCount?: number }
    const preorder = data?.preorder
    const toLocalInput = (value: unknown) => value ? new Date(String(value)).toISOString().slice(0, 16) : ''
    return (
      <div className="grid gap-8">
        <p className="text-sm text-[#706d66]">Paid orders: {data?.paidOrderCount ?? 0}</p>
        <form onSubmit={submitPreorder} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <select name="status" defaultValue={String(preorder?.status ?? 'closed')} className="border border-ink bg-paper px-3 py-2">
            <option value="open">Open manually</option>
            <option value="closed">Closed</option>
          </select>
          <input name="minimumThreshold" type="number" min="0" defaultValue={Number(preorder?.minimumThreshold ?? 1)} className="border border-ink bg-paper px-3 py-2" />
          <input name="opensAt" type="datetime-local" defaultValue={toLocalInput(preorder?.opensAt)} className="border border-ink bg-paper px-3 py-2" />
          <input name="closesAt" type="datetime-local" defaultValue={toLocalInput(preorder?.closesAt)} className="border border-ink bg-paper px-3 py-2" />
          <button className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper md:col-span-2">Save preorder</button>
        </form>
        <div className="grid gap-2">
          {(data?.quantities ?? []).map((row) => (
            <div key={`${row.product}:${row.size}:${row.colour}`} className="grid grid-cols-[1fr_100px_100px_auto] gap-3 border-b border-[#bbb7aa] py-3">
              <span>{row.product}</span><span>{row.size}</span><span>{row.colour}</span><strong>{row.quantity}</strong>
            </div>
          ))}
        </div>
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'orders' || section === 'fulfilment') {
    const data = initial as { orders?: Array<Record<string, unknown>> }
    const stages = ['order_confirmed', 'preorder_closed', 'in_production', 'ready_for_dispatch', 'dispatched', 'delivered']
    return (
      <div className="grid gap-3">
        {(data?.orders ?? []).map((order) => (
          <article key={String(order.id)} className="grid gap-3 border border-[#bbb7aa] p-4">
            <div className="flex flex-wrap justify-between gap-2">
              <strong>{String(order.reference)}</strong>
              <span className="text-sm">{String(order.paymentStatus)} / NGN {(Number(order.totalNgn) + Number(order.deliveryFeeNgn)).toLocaleString('en-NG')}</span>
            </div>
            <p className="text-sm">{String(order.name)} — {String(order.email)} — {String(order.phone)}</p>
            <p className="text-xs uppercase tracking-widest text-[#706d66]">
              Refund: {String(order.refundStatus ?? 'none')} — NGN {Number(order.refundedAmountNgn ?? 0).toLocaleString('en-NG')}
            </p>
            {section === 'orders' && (
              <div className="flex flex-wrap gap-2">
                {order.paymentStatus === 'paid' && order.refundStatus !== 'pending' && Number(order.refundedAmountNgn ?? 0) < Number(order.totalNgn) + Number(order.deliveryFeeNgn) && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm('Submit a full refund for this paid order?')) return
                      void send('/api/admin/orders', 'PATCH', { id: order.id, action: 'refund' })
                    }}
                    className="border border-ink px-3 py-2 text-[10px] uppercase"
                  >
                    Refund
                  </button>
                )}
                {order.paymentStatus !== 'paid' && order.status !== 'cancelled' && (
                  <button
                    type="button"
                    onClick={() => {
                      if (!window.confirm('Cancel this order?')) return
                      void send('/api/admin/orders', 'PATCH', { id: order.id, action: 'cancel', reason: 'Cancelled by administrator' })
                    }}
                    className="border border-ink px-3 py-2 text-[10px] uppercase"
                  >
                    Cancel
                  </button>
                )}
              </div>
            )}
            {section === 'fulfilment' && (
              <form onSubmit={async (event) => {
                event.preventDefault()
                const form = new FormData(event.currentTarget)
                await send('/api/admin/orders', 'PATCH', {
                  id: order.id,
                  fulfilmentStatus: form.get('fulfilmentStatus'),
                  trackingCarrier: form.get('trackingCarrier'),
                  trackingReference: form.get('trackingReference'),
                  fulfilmentNotes: form.get('fulfilmentNotes'),
                })
              }} className="grid gap-2 md:grid-cols-2">
                <select name="fulfilmentStatus" defaultValue={String(order.fulfilmentStatus)} className="border border-ink bg-paper px-3 py-2">
                  {stages.map((stage) => <option key={stage} value={stage}>{stage.replaceAll('_', ' ')}</option>)}
                </select>
                <input name="trackingCarrier" defaultValue={String(order.trackingCarrier ?? '')} placeholder="Courier" className="border border-ink bg-paper px-3 py-2" />
                <input name="trackingReference" defaultValue={String(order.trackingReference ?? '')} placeholder="Tracking reference" className="border border-ink bg-paper px-3 py-2" />
                <input name="fulfilmentNotes" defaultValue={String(order.fulfilmentNotes ?? '')} placeholder="Fulfilment notes" className="border border-ink bg-paper px-3 py-2" />
                <button type="submit" className="bg-ink px-3 py-2 text-[10px] uppercase text-paper md:col-span-2">Update fulfilment</button>
              </form>
            )}
          </article>
        ))}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'variants') {
    const data = initial as {
      products?: Array<Record<string, unknown>>
      variants?: Array<Record<string, unknown>>
    }
    return (
      <div className="grid gap-6">
        <form onSubmit={submitVariant} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <select name="productId" required className="border border-ink bg-paper px-3 py-2">
            <option value="" disabled>Choose product</option>
            {(data.products ?? []).map((product) => (
              <option key={String(product.id)} value={String(product.id)}>{String(product.name)}</option>
            ))}
          </select>
          <select name="size" required className="border border-ink bg-paper px-3 py-2">
            {['XS', 'S', 'M', 'L', 'XL', 'XXL'].map((size) => <option key={size}>{size}</option>)}
          </select>
          <input name="colour" required placeholder="Colour" className="border border-ink bg-paper px-3 py-2" />
          <input name="sku" placeholder="SKU" className="border border-ink bg-paper px-3 py-2" />
          <input name="preorderQuantity" required type="number" min="0" step="1" placeholder="Preorder quantity" className="border border-ink bg-paper px-3 py-2" />
          <button type="submit" className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper">Save variant</button>
        </form>
        <div className="grid gap-2">
          {(data.variants ?? []).map((variant) => (
            <article key={String(variant.id)} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-[1fr_70px_1fr_1fr_140px_auto] md:items-center">
              <strong>{String((data.products ?? []).find((product) => product.id === variant.productId)?.name ?? variant.productId)}</strong>
              <span>{String(variant.size)}</span>
              <span>{String(variant.colour)}</span>
              <input
                type="text"
                defaultValue={String(variant.sku || '')}
                placeholder="SKU"
                className="border border-ink bg-paper px-3 py-2"
                aria-label="Variant SKU"
                onBlur={(event) => send('/api/admin/variants', 'PATCH', { id: variant.id, sku: event.target.value })}
              />
              <input
                id={`variant-quantity-${String(variant.id)}`}
                type="number"
                min="0"
                step="1"
                defaultValue={Number(variant.preorderQuantity)}
                className="border border-ink bg-paper px-3 py-2"
                aria-label="Preorder quantity"
                onBlur={(event) => {
                  const quantity = Number(event.target.value)
                  if (Number.isInteger(quantity) && quantity >= 0) {
                    void send('/api/admin/variants', 'PATCH', { id: variant.id, preorderQuantity: quantity })
                  }
                }}
              />
              <button type="button" onClick={() => send('/api/admin/variants', 'PATCH', { id: variant.id, active: !variant.active })} className="border border-ink px-3 py-2 text-[10px] uppercase">
                {variant.active ? 'Deactivate' : 'Activate'}
              </button>
            </article>
          ))}
        </div>
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'newsletter') {
    const data = initial as { subscribers?: Array<Record<string, unknown>> }
    return (
      <div className="grid gap-4">
        <a href="/api/admin/newsletter?format=csv" className="w-fit bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper">Export CSV</a>
        {(data?.subscribers ?? []).map((subscriber) => (
          <div key={String(subscriber.id)} className="grid grid-cols-[1fr_auto] border-b border-[#bbb7aa] py-3 text-sm">
            <span>{String(subscriber.email)}</span>
            <span>{subscriber.consented ? 'consented' : 'unsubscribed'}</span>
          </div>
        ))}
      </div>
    )
  }

  if (section === 'products') {
    const data = initial as { products?: Array<Record<string, unknown>>; standardPriceNgn?: number }
    return (
      <div className="grid gap-3">
        <form onSubmit={submitStandardPrice} className="grid gap-3 border border-ink p-4 sm:grid-cols-[1fr_auto] sm:items-end">
          <label className="grid gap-2 text-[11px] tracking-widest">
            Standard tee price (NGN) — applies to every regular tee
            <input name="priceNgn" type="number" min="1" step="1" required defaultValue={data.standardPriceNgn ?? 28000} className="border border-ink bg-paper px-3 py-2 text-sm tracking-normal" />
          </label>
          <button type="submit" className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper">Save standard price</button>
        </form>
        {(data?.products ?? []).map((product) => (
          <form key={String(product.id)} onSubmit={async (event) => {
            event.preventDefault()
            const form = new FormData(event.currentTarget)
            await send('/api/products', 'PATCH', {
              id: product.id,
              name: form.get('name'),
              availability: form.get('availability'),
            })
          }} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-[1.5fr_1fr_auto] md:items-center">
            <input name="name" defaultValue={String(product.name)} className="border border-ink bg-paper px-3 py-2" />
            <select name="availability" defaultValue={String(product.availability)} className="border border-ink bg-paper px-3 py-2">
              <option value="preorder_open">Preorder open</option>
              <option value="preorder_closed">Preorder closed</option>
            </select>
            <button type="submit" className="bg-ink px-3 py-2 text-[10px] uppercase text-paper">Save</button>
          </form>
        ))}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'collections') {
    const data = initial as { collections?: Array<Record<string, unknown>> }
    return (
      <div className="grid gap-4">
        <form onSubmit={async (event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          await send('/api/admin/collections', 'POST', {
            slug: form.get('slug'),
            name: form.get('name'),
            releaseYear: Number(form.get('releaseYear')),
            status: form.get('status'),
            campaignLine: form.get('campaignLine'),
            description: form.get('description'),
            coverImage: form.get('coverImage'),
          })
        }} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <input name="slug" required placeholder="Collection slug" className="border border-ink bg-paper px-3 py-2" />
          <input name="name" required placeholder="Collection name" className="border border-ink bg-paper px-3 py-2" />
          <input name="releaseYear" required type="number" placeholder="Release year" className="border border-ink bg-paper px-3 py-2" />
          <select name="status" className="border border-ink bg-paper px-3 py-2">
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
          <input name="campaignLine" placeholder="Campaign line" className="border border-ink bg-paper px-3 py-2" />
          <input name="coverImage" placeholder="Cover image URL" className="border border-ink bg-paper px-3 py-2" />
          <textarea name="description" placeholder="Description" className="border border-ink bg-paper px-3 py-2 md:col-span-2" />
          <button type="submit" className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper md:col-span-2">Save collection</button>
        </form>
        {(data?.collections ?? []).map((collection) => (
          <div key={String(collection.id)} className="flex justify-between border-b border-[#bbb7aa] py-3 text-sm">
            <strong>{String(collection.name)}</strong>
            <span>{String(collection.status)}</span>
          </div>
        ))}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'creators') {
    const data = initial as { creators?: Array<Record<string, unknown>> }
    return (
      <div className="grid gap-4">
        <form onSubmit={async (event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          await send('/api/admin/creators', 'POST', {
            slug: form.get('slug'),
            name: form.get('name'),
            handle: form.get('handle'),
            medium: form.get('medium'),
            portraitImage: form.get('portraitImage'),
            introduction: form.get('introduction'),
          })
        }} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <input name="slug" required placeholder="Creator slug" className="border border-ink bg-paper px-3 py-2" />
          <input name="name" required placeholder="Creator name" className="border border-ink bg-paper px-3 py-2" />
          <input name="handle" placeholder="Social handle" className="border border-ink bg-paper px-3 py-2" />
          <input name="medium" placeholder="Medium" className="border border-ink bg-paper px-3 py-2" />
          <input name="portraitImage" placeholder="Portrait image URL" className="border border-ink bg-paper px-3 py-2 md:col-span-2" />
          <textarea name="introduction" placeholder="Approved biography" className="border border-ink bg-paper px-3 py-2 md:col-span-2" />
          <button type="submit" className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper md:col-span-2">Save creator</button>
        </form>
        {(data?.creators ?? []).map((creator) => (
          <div key={String(creator.id)} className="flex justify-between border-b border-[#bbb7aa] py-3 text-sm">
            <strong>{String(creator.name)}</strong>
            <span>{String(creator.handle)}</span>
          </div>
        ))}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'submissions') {
    const data = initial as { submissions?: Array<Record<string, unknown>> }
    const statusOptions = ['new', 'reviewing', 'needs_changes', 'approved', 'rejected', 'published', 'pending']
    const filtered = (data?.submissions ?? []).filter((submission) =>
      submissionFilter === 'all' || submission.status === submissionFilter,
    )
    return (
      <div className="grid gap-5">
        <label className="grid w-fit gap-2 text-[10px] uppercase tracking-widest">
          Filter by status
          <select value={submissionFilter} onChange={(event) => setSubmissionFilter(event.target.value)} className="border border-ink bg-paper px-3 py-2 text-sm tracking-normal">
            <option value="all">All submissions</option>
            {statusOptions.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
          </select>
        </label>
        {filtered.map((submission) => (
          <article key={String(submission.id)} className="grid gap-4 border border-[#bbb7aa] p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <strong className="text-lg">{String(submission.title)}</strong>
                <p className="text-sm text-[#706d66]">{String(submission.creatorName)} / {String(submission.email)}</p>
              </div>
              <span className="text-[10px] uppercase tracking-widest">{String(submission.status)}</span>
            </div>
            <div className="grid gap-2 text-sm md:grid-cols-2">
              <p><strong>Social:</strong> {String(submission.handle || 'Not provided')}</p>
              <p><strong>Preferred colour:</strong> {String(submission.preferredGarmentColour || 'Not provided')}</p>
              <p><strong>Submitted:</strong> {submission.createdAt ? new Date(String(submission.createdAt)).toLocaleString() : 'Unknown'}</p>
              <p><strong>File:</strong> {String(submission.originalFilename || 'Not available')} ({String(submission.artworkMimeType || 'unknown')}, {Number(submission.artworkSize || 0).toLocaleString()} bytes)</p>
            </div>
            <p className="text-sm leading-relaxed">{String(submission.description || 'No description provided.')}</p>
            {submission.artworkObjectKey ? (
              <div className="flex flex-wrap gap-2">
                <a href={`/api/admin/submissions/${String(submission.id)}/artwork`} target="_blank" rel="noreferrer" className="border border-ink px-3 py-2 text-[10px] uppercase">
                  Preview artwork
                </a>
                <a href={`/api/admin/submissions/${String(submission.id)}/artwork?download=1`} className="border border-ink px-3 py-2 text-[10px] uppercase">
                  Download original
                </a>
              </div>
            ) : (
              <p className="text-sm text-[#706d66]">Original artwork is not available for this record.</p>
            )}
            <div className="grid gap-3 md:grid-cols-[180px_1fr]">
              <label className="grid gap-2 text-[10px] uppercase tracking-widest">
                Status
                <select
                  value={submissionStatuses[String(submission.id)] ?? String(submission.status)}
                  onChange={(event) => {
                    const status = event.target.value
                    setSubmissionStatuses((current) => ({ ...current, [String(submission.id)]: status }))
                    void send('/api/admin/submissions', 'PATCH', {
                      id: submission.id,
                      status,
                      adminNotes: submissionNotes[String(submission.id)] ?? String(submission.adminNotes ?? ''),
                    })
                  }}
                  className="border border-ink bg-paper px-3 py-2 text-sm tracking-normal"
                >
                  {statusOptions.map((status) => <option key={status} value={status}>{status.replaceAll('_', ' ')}</option>)}
                </select>
              </label>
              <label className="grid gap-2 text-[10px] uppercase tracking-widest">
                Internal notes
                <textarea
                  value={submissionNotes[String(submission.id)] ?? String(submission.adminNotes ?? '')}
                  maxLength={4000}
                  onChange={(event) => setSubmissionNotes((current) => ({
                    ...current,
                    [String(submission.id)]: event.target.value,
                  }))}
                  onBlur={(event) => void send('/api/admin/submissions', 'PATCH', {
                    id: submission.id,
                    status: submissionStatuses[String(submission.id)] ?? String(submission.status),
                    adminNotes: event.target.value,
                  })}
                  className="min-h-24 border border-ink bg-paper px-3 py-2 text-sm tracking-normal"
                />
              </label>
            </div>
          </article>
        ))}
        {filtered.length === 0 && <p className="text-sm text-[#706d66]">No submissions match this filter.</p>}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'customers') {
    const data = initial as { customers?: Array<Record<string, unknown>> }
    return (
      <div className="grid gap-2">
        {(data?.customers ?? []).map((customer) => (
          <article key={String(customer.email)} className="grid gap-2 border-b border-[#bbb7aa] py-4 md:grid-cols-[1.5fr_1fr_120px_160px]">
            <div>
              <strong>{String(customer.name)}</strong>
              <p className="text-sm text-[#706d66]">{String(customer.email)} / {String(customer.phone)}</p>
            </div>
            <span className="text-sm">{String(customer.orderCount)} order(s)</span>
            <span className="text-sm">{String(customer.paidOrderCount)} paid</span>
            <span className="text-sm">NGN {Number(customer.totalPaidNgn).toLocaleString('en-NG')} paid</span>
          </article>
        ))}
      </div>
    )
  }

  if (section === 'content') {
    const data = initial as { settings?: Record<string, unknown> }
    const hero = (data?.settings?.homepageHero as Record<string, unknown> | undefined) ?? {}
    return (
      <form onSubmit={async (event) => {
        event.preventDefault()
        const form = new FormData(event.currentTarget)
        await send('/api/admin/content', 'POST', {
          key: 'homepageHero',
          value: {
            headline: form.get('headline'),
            supportingHeadline: form.get('supportingHeadline'),
            supportingCopy: form.get('supportingCopy'),
            primaryCta: form.get('primaryCta'),
            primaryHref: form.get('primaryHref'),
          },
        })
      }} className="grid gap-3">
        <input name="headline" defaultValue={String(hero.headline ?? 'THE WORLD IS THE DESIGNER.')} placeholder="Hero headline" className="border border-ink bg-paper px-3 py-2" />
        <input name="supportingHeadline" defaultValue={String(hero.supportingHeadline ?? 'WE JUST PUT IT ON A TEE.')} placeholder="Supporting headline" className="border border-ink bg-paper px-3 py-2" />
        <textarea name="supportingCopy" defaultValue={String(hero.supportingCopy ?? 'Different ideas. Different perspectives. Not another plain tee.')} placeholder="Supporting copy" className="border border-ink bg-paper px-3 py-2" />
        <div className="grid gap-3 md:grid-cols-2">
          <input name="primaryCta" defaultValue={String(hero.primaryCta ?? 'SHOP VOL. 001')} placeholder="Primary CTA" className="border border-ink bg-paper px-3 py-2" />
          <input name="primaryHref" defaultValue={String(hero.primaryHref ?? '/shop')} placeholder="Primary CTA link" className="border border-ink bg-paper px-3 py-2" />
        </div>
        <button type="submit" className="w-fit bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper">Save homepage content</button>
        <p aria-live="polite" className="text-sm">{message}</p>
      </form>
    )
  }

  if (section === 'notifications') {
    const data = initial as { notifications?: Array<Record<string, unknown>> }
    return (
      <div className="grid gap-4">
        <form onSubmit={async (event) => {
          event.preventDefault()
          const form = new FormData(event.currentTarget)
          await send('/api/admin/notifications', 'POST', {
            event: form.get('event'),
            recipient: form.get('recipient'),
            status: form.get('status'),
            detail: form.get('detail'),
          })
        }} className="grid gap-3 border border-[#bbb7aa] p-4 md:grid-cols-2">
          <input name="event" required placeholder="Event" className="border border-ink bg-paper px-3 py-2" />
          <input name="recipient" placeholder="Recipient" className="border border-ink bg-paper px-3 py-2" />
          <select name="status" className="border border-ink bg-paper px-3 py-2">
            <option value="pending">Pending</option>
            <option value="sent">Sent</option>
            <option value="failed">Failed</option>
          </select>
          <input name="detail" placeholder="Detail" className="border border-ink bg-paper px-3 py-2" />
          <button type="submit" className="bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper md:col-span-2">Add notification</button>
        </form>
        {(data?.notifications ?? []).map((notification) => (
          <article key={String(notification.id)} className="grid gap-1 border-b border-[#bbb7aa] py-3">
            <strong>{String(notification.event)}</strong>
            <span className="text-sm text-[#706d66]">{String(notification.status)} / {String(notification.recipient)} / {String(notification.detail)}</span>
          </article>
        ))}
        <p aria-live="polite" className="text-sm">{message}</p>
      </div>
    )
  }

  if (section === 'media') {
    return (
      <form onSubmit={async (event) => {
        event.preventDefault()
        setMessage('')
        const form = event.currentTarget
        const file = new FormData(form).get('file')
        if (!(file instanceof File)) {
          setMessage('Choose an image file.')
          return
        }
        const body = new FormData()
        body.set('file', file)
        const response = await fetch('/api/admin/media', { method: 'POST', body })
        const payload = await response.json().catch(() => ({})) as { url?: string; key?: string; error?: string }
        if (!response.ok) {
          setMessage(payload.error ?? 'Upload failed.')
          return
        }
        setMessage(`${payload.url} (${payload.key})`)
        form.reset()
      }} className="grid max-w-2xl gap-3">
        <input name="file" type="file" accept="image/*" required className="border border-ink bg-paper px-3 py-2" />
        <button type="submit" className="w-fit bg-ink px-4 py-3 text-[10px] uppercase tracking-widest text-paper">Upload to Neon Object Storage</button>
        <p aria-live="polite" className="break-all text-sm">{message}</p>
      </form>
    )
  }

  return null
}
