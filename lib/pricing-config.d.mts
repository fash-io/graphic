export const DEFAULT_STANDARD_TEE_PRICE_NGN: number;
export function calculateNgnOrderTotal(
  quantity: number,
  unitPriceNgn: number,
  deliveryFeeNgn: number,
): {
  subtotalNgn: number;
  deliveryFeeNgn: number;
  amountNgn: number;
};
export function toPaystackKobo(amountNgn: number): number;
