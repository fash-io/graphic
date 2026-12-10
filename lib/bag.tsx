'use client'

import { createContext, useCallback, useContext, useEffect, useMemo, useState, useSyncExternalStore, type ReactNode } from 'react'
import { isSize, type Size } from '@/lib/sizes'

export const MAX_QUANTITY_PER_LINE = 10
export const MAX_UNITS_PER_ORDER = 20
const STORAGE_KEY = 'graphic-bag'

export type BagProduct = {
  slug: string
  name: string
  image: string
  priceNgn: number
  variants?: Array<{ id: number; size: Size; colour: string; preorderQuantity: number }>
}
export type BagItem = BagProduct & { size: Size; quantity: number; variantId?: number; colour?: string }
const EMPTY_BAG: BagItem[] = []

export function lineKey(item: { slug: string; size: Size; variantId?: number; colour?: string }) {
  return `${item.slug}:${item.variantId ?? 'legacy'}:${item.size}:${item.colour ?? ''}`
}

type BagContextValue = {
  items: BagItem[]
  units: number
  isOpen: boolean
  openBag: () => void
  closeBag: () => void
  addItem: (product: BagProduct, size: Size, quantity: number, variant?: { id: number; colour: string }) => number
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
    typeof item.priceNgn === 'number' &&
    isSize(item.size) &&
    (item.variantId === undefined || (typeof item.variantId === 'number' && Number.isInteger(item.variantId))) &&
    (item.colour === undefined || typeof item.colour === 'string') &&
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

let storedItems: BagItem[] | null = null
const bagListeners = new Set<() => void>()

function getStoredBagSnapshot() {
  if (typeof window === 'undefined') return EMPTY_BAG
  if (storedItems === null) storedItems = readStoredBag()
  return storedItems
}

function notifyBagListeners() {
  for (const listener of bagListeners) listener()
}

function subscribeToBag(listener: () => void) {
  bagListeners.add(listener)
  const onStorage = (event: StorageEvent) => {
    if (event.key !== STORAGE_KEY && event.key !== null) return
    storedItems = readStoredBag()
    notifyBagListeners()
  }
  window.addEventListener('storage', onStorage)
  return () => {
    bagListeners.delete(listener)
    window.removeEventListener('storage', onStorage)
  }
}

function updateStoredBag(update: (current: BagItem[]) => BagItem[]) {
  const next = update(getStoredBagSnapshot())
  storedItems = next
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
  } catch (error) {
    console.error('Unable to persist the shopping bag.', error)
  }
  notifyBagListeners()
}

function subscribeToHydration() {
  return () => {}
}

export function BagProvider({ children }: { children: ReactNode }) {
  const items = useSyncExternalStore(subscribeToBag, getStoredBagSnapshot, () => EMPTY_BAG)
  const [isOpen, setIsOpen] = useState(false)
  const isHydrated = useSyncExternalStore(subscribeToHydration, () => true, () => false)

  useEffect(() => {
    if (!isHydrated || items.length === 0) return

    async function refreshPrices() {
      const response = await fetch('/api/products')
      if (!response.ok) throw new Error('Could not refresh product prices.')
      const payload: { products?: Array<{ slug: string; priceNgn: number }> } = await response.json()
      if (!Array.isArray(payload.products)) throw new Error('Product prices were unavailable.')
      const prices = new Map(payload.products.map((product) => [product.slug, product.priceNgn]))
      updateStoredBag((current) => current.map((item) => {
        const priceNgn = prices.get(item.slug)
        return priceNgn === undefined ? item : { ...item, priceNgn }
      }))
    }

    refreshPrices().catch((error: unknown) => {
      console.error('Unable to refresh shopping bag prices.', error)
    })
  }, [isHydrated, items.length])

  const units = items.reduce((sum, item) => sum + item.quantity, 0)

  const openBag = useCallback(() => setIsOpen(true), [])
  const closeBag = useCallback(() => setIsOpen(false), [])

  const addItem = useCallback(
    (product: BagProduct, size: Size, quantity: number, variant?: { id: number; colour: string }) => {
      const key = lineKey({ slug: product.slug, size, variantId: variant?.id, colour: variant?.colour })
      const inLine = items.find((item) => lineKey(item) === key)?.quantity ?? 0
      const added = Math.max(
        0,
        Math.min(clampQuantity(quantity), MAX_QUANTITY_PER_LINE - inLine, MAX_UNITS_PER_ORDER - units),
      )
      if (added === 0) return 0

      updateStoredBag((current) =>
        inLine === 0
          ? [...current, { ...product, size, quantity: added, variantId: variant?.id, colour: variant?.colour }]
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
      updateStoredBag((current) => current.map((item) => (lineKey(item) === key ? { ...item, quantity: next } : item)))
    },
    [items, units],
  )

  const removeItem = useCallback((key: string) => {
    updateStoredBag((current) => current.filter((item) => lineKey(item) !== key))
  }, [])

  const clearBag = useCallback(() => updateStoredBag(() => []), [])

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
