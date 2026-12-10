export const DEFAULT_STANDARD_TEE_PRICE_NGN = 28000;

export function calculateNgnOrderTotal(quantity, unitPriceNgn, deliveryFeeNgn) {
  if (
    !Number.isSafeInteger(quantity) ||
    quantity < 0 ||
    !Number.isSafeInteger(unitPriceNgn) ||
    unitPriceNgn <= 0 ||
    !Number.isSafeInteger(deliveryFeeNgn) ||
    deliveryFeeNgn < 0
  ) {
    throw new RangeError("Invalid NGN order amount.");
  }

  const subtotalNgn = quantity * unitPriceNgn;
  const amountNgn = subtotalNgn + deliveryFeeNgn;
  if (!Number.isSafeInteger(subtotalNgn) || !Number.isSafeInteger(amountNgn)) {
    throw new RangeError("NGN order amount exceeds safe integer range.");
  }
  return { subtotalNgn, deliveryFeeNgn, amountNgn };
}

export function toPaystackKobo(amountNgn) {
  if (!Number.isSafeInteger(amountNgn) || amountNgn <= 0) {
    throw new RangeError("Invalid Paystack amount.");
  }
  const amountKobo = amountNgn * 100;
  if (!Number.isSafeInteger(amountKobo)) {
    throw new RangeError("Paystack amount exceeds safe integer range.");
  }
  return amountKobo;
}
