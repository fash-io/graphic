export const SIZES = ['XS', 'S', 'M', 'L', 'XL', 'XXL'] as const

export type Size = (typeof SIZES)[number]

export function isSize(value: unknown): value is Size {
  return typeof value === 'string' && (SIZES as readonly string[]).includes(value)
}
