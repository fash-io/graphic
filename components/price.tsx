// Placeholder rate: update NGN_PER_USD before launch. Naira prices are rounded to the nearest 500.
const NGN_PER_USD = 1550
const NAIRA_ROUNDING = 500

const nairaFormatter = new Intl.NumberFormat('en-NG', { style: 'currency', currency: 'NGN', maximumFractionDigits: 0 })
const dollarFormatter = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 })

export default function Price({ usd, showUsd }: { usd: number; showUsd: boolean }) {
  const naira = Math.round((usd * NGN_PER_USD) / NAIRA_ROUNDING) * NAIRA_ROUNDING

  return (
    <>
      <span>{nairaFormatter.format(naira)}</span>
      {showUsd && <span className="mt-1 block text-[9px] text-[#706d66]">{dollarFormatter.format(usd)}</span>}
    </>
  )
}
