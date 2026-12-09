'use client'

import { useId, useState } from 'react'
import { MAX_QUANTITY_PER_LINE, MAX_UNITS_PER_ORDER, useBag, type BagProduct } from '@/lib/bag'
import { SIZES, type Size } from '@/lib/sizes'

export default function AddToBagForm({ product }: { product: BagProduct }) {
  const { items, units, addItem, openBag } = useBag()
  const [size, setSize] = useState<Size | null>(null)
  const [quantity, setQuantity] = useState(1)
  const [message, setMessage] = useState('')
  const quantityId = useId()
  const sizeGroupName = useId()

  const inLine = items.find((item) => item.slug === product.slug && item.size === size)?.quantity ?? 0
  const maxSelectable = Math.max(0, Math.min(MAX_QUANTITY_PER_LINE - inLine, MAX_UNITS_PER_ORDER - units))
  const selected = Math.min(quantity, maxSelectable)
  const quantityOptions = Array.from({ length: maxSelectable }, (_, index) => index + 1)

  function handleAddToBag() {
    if (!size) {
      setMessage('Choose a size first.')
      return
    }
    const added = addItem(product, size, selected)
    if (added === 0) {
      setMessage(`Your bag is full. Each order holds up to ${MAX_UNITS_PER_ORDER} shirts.`)
      return
    }
    setMessage(
      added === selected
        ? `${added} ${size} added to your bag.`
        : `Only ${added} ${size} added. Each order holds up to ${MAX_UNITS_PER_ORDER} shirts.`,
    )
    openBag()
  }

  return (
    <div className="flex flex-col gap-5">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-[11px] tracking-[0.1em] text-ink">Size</legend>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((option) => (
            <label key={option} className="cursor-pointer">
              <input
                type="radio"
                name={sizeGroupName}
                value={option}
                checked={size === option}
                onChange={() => setSize(option)}
                className="peer sr-only"
              />
              <span className="flex h-11 min-w-11 items-center justify-center border border-ink px-3 text-sm text-ink transition-colors peer-checked:bg-ink peer-checked:text-paper peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-purple">
                {option}
              </span>
            </label>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-2">
        <label htmlFor={quantityId} className="text-[11px] tracking-[0.1em] text-ink">
          Quantity
        </label>
        <select
          id={quantityId}
          value={selected}
          onChange={(event) => setQuantity(Number(event.target.value))}
          disabled={maxSelectable === 0}
          className="w-28 border border-ink bg-paper px-3 py-2 text-sm text-ink"
        >
          {quantityOptions.map((value) => (
            <option key={value} value={value}>
              {value}
            </option>
          ))}
        </select>
      </div>

      <button
        type="button"
        onClick={handleAddToBag}
        disabled={maxSelectable === 0}
        className="flex items-center justify-between bg-purple px-5 py-4 text-left text-[12px] tracking-[0.12em] text-paper transition-colors hover:bg-ink disabled:opacity-60"
      >
        <span>Add to bag</span>
        <span aria-hidden="true">&rarr;</span>
      </button>

      <p role="status" aria-live="polite" className="min-h-5 text-sm text-ink">
        {message}
      </p>
    </div>
  )
}
