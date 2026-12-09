const nairaFormatter = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
const dollarFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export function formatNgn(amount: number) {
  return nairaFormatter.format(amount)
}

export function formatUsd(amount: number) {
  return dollarFormatter.format(amount)
}
