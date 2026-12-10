export function isPreorderWindowOpen(preorder, now = Date.now()) {
  if (preorder?.status !== 'open') return false

  const timestamp = now instanceof Date ? now.getTime() : now
  if (!Number.isFinite(timestamp)) return false

  const opensAt = preorder.opensAt == null ? null : new Date(preorder.opensAt).getTime()
  const closesAt = preorder.closesAt == null ? null : new Date(preorder.closesAt).getTime()
  if (opensAt !== null && (!Number.isFinite(opensAt) || timestamp < opensAt)) return false
  if (closesAt !== null && (!Number.isFinite(closesAt) || timestamp >= closesAt)) return false
  return true
}
