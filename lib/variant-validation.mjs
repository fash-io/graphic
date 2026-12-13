export function validateVariantQuantity(availableQuantity, requestedQuantity) {
  if (!Number.isSafeInteger(requestedQuantity) || requestedQuantity < 1) {
    return { valid: false, error: 'Choose a valid quantity.' }
  }
  if (!Number.isSafeInteger(availableQuantity) || availableQuantity < 0) {
    return { valid: false, error: 'This variant is unavailable.' }
  }
  if (requestedQuantity > availableQuantity) {
    return { valid: false, error: 'The selected variant does not have enough preorder quantity.' }
  }
  return { valid: true, error: null }
}
