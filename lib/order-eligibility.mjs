export function isEligiblePreorderOrder(order) {
  if (!order || typeof order !== 'object') return false
  return order.paymentStatus === 'paid'
    && order.status !== 'cancelled'
    && order.status !== 'refunded'
    && order.refundStatus !== 'processed'
}

export function aggregatePreorderItems(orders) {
  const totals = new Map()
  for (const order of orders ?? []) {
    if (!isEligiblePreorderOrder(order)) continue
    if (!Array.isArray(order.items)) continue
    for (const item of order.items) {
      if (!item?.slug || !Number.isInteger(item.quantity) || item.quantity <= 0) continue
      const product = item.name ?? item.slug
      const size = item.size ?? 'Unspecified'
      const colour = item.colour ?? 'Unspecified'
      const key = JSON.stringify([product, size, colour])
      const current = totals.get(key)
      totals.set(key, current
        ? { ...current, quantity: current.quantity + item.quantity }
        : { product, size, colour, quantity: item.quantity })
    }
  }
  return [...totals.values()]
}
