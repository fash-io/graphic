'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { isSize, type Size } from '@/lib/sizes'

export const MAX_QUANTITY_PER_LINE = 10
export const MAX_UNITS_PER_ORDER = 20
const STORAGE_KEY = 'graphic-bag'

export type BagProduct = { slug: string; name: string; image: string; priceUsd: number; priceNgn: number }
export type BagItem = BagProduct & { size: Size; quantity: number }

export function lineKey(item: { slug: string; size: Size }) {
  return `${item.slug}:${item.size}`
}

type BagContextValue = {
  items: BagItem[]
  units: number
  isOpen: boolean
  openBag: () => void
  closeBag: () => void
  addItem: (product: BagProduct, size: Size, quantity: number) => number
  setQuantity: (key: string, quantity: number) => void
  removeItem: (key: string) => void
  clearBag: () => void
}

const BagContext = createContext<BagContextValue | null>(null)

function clampQuantity(value: number) {
  return Math.min(MAX_QUANTITY_PER_LINE, Math.max(1, Math.floor(value)))
}

function isBagItem(value: unknown): value is BagItem {
  if (typeof value !== 'object' || value === null) return false
  const item = value as Record<string, unknown>
  return (
    typeof item.slug === 'string' &&
    typeof item.name === 'string' &&
    typeof item.image === 'string' &&
    typeof item.priceUsd === 'number' &&
    typeof item.priceNgn === 'number' &&
    isSize(item.size) &&
    typeof item.quantity === 'number' &&
    Number.isInteger(item.quantity) &&
    item.quantity >= 1 &&
    item.quantity <= MAX_QUANTITY_PER_LINE
  )
}

function readStoredBag(): BagItem[] {
  try {
    const parsed: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]')
    return Array.isArray(parsed) ? parsed.filter(isBagItem) : []
  } catch {
    return []
  }
}

export function BagProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<BagItem[]>([])
  const [isOpen, setIsOpen] = useState(false)
  const [isHydrated, setIsHydrated] = useState(false)

  useEffect(() => {
    setItems(readStoredBag())
    setIsHydrated(true)
  }, [])

  useEffect(() => {
    if (isHydrated) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items, isHydrated])

  const units = items.reduce((sum, item) => sum + item.quantity, 0)

  const openBag = useCallback(() => setIsOpen(true), [])
  const closeBag = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback(
    (product: BagProduct, size: Size, quantity: number) => {
      const key = lineKey({ slug: product.slug, size })
      const inLine = items.find((item) => lineKey(item) === key)?.quantity ?? 0
      const added = Math.max(
        0,
        Math.min(clampQuantity(quantity), MAX_QUANTITY_PER_LINE - inLine, MAX_UNITS_PER_ORDER - units),
      )
      if (added === 0) return 0

      setItems((current) =>
        inLine === 0
          ? [...current, { ...product, size, quantity: added }]
          : current.map((item) => (lineKey(item) === key ? { ...item, quantity: item.quantity + added } : item)),
      )
      return added
    },
    [items, units],
  )

  const setQuantity = useCallback(
    (key: string, quantity: number) => {
      const line = items.find((item) => lineKey(item) === key)
      if (!line) return
      const otherUnits = units - line.quantity
      const next = Math.max(1, Math.min(clampQuantity(quantity), MAX_UNITS_PER_ORDER - otherUnits))
      setItems((current) => current.map((item) => (lineKey(item) === key ? { ...item, quantity: next } : item)))
    },
    [items, units],
  )

  const removeItem = useCallback((key: string) => {
    setItems((current) => current.filter((item) => lineKey(item) !== key))
  }, [])

  const clearBag = useCallback(() => setItems([]), [])

  const value = useMemo(
    () => ({ items, units, isOpen, openBag, closeBag, addItem, setQuantity, removeItem, clearBag }),
    [items, units, isOpen, openBag, closeBag, addItem, setQuantity, removeItem, clearBag],
  )

  return <BagContext.Provider value={value}>{children}</BagContext.Provider>
}

export function useBag() {
  const context = useContext(BagContext)
  if (!context) throw new Error('useBag must be used inside BagProvider')
  return context
}
