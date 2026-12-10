export function isPreorderWindowOpen(
  preorder: { status?: unknown; opensAt?: Date | string | null; closesAt?: Date | string | null } | null | undefined,
  now?: Date | number,
): boolean
