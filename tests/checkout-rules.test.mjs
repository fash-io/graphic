import assert from 'node:assert/strict'
import test from 'node:test'
import {
  DEFAULT_STANDARD_TEE_PRICE_NGN,
  calculateNgnOrderTotal,
  toPaystackKobo,
} from '../lib/pricing-config.mjs'

test('Paystack amount is authoritative NGN total in kobo', () => {
  const total = calculateNgnOrderTotal(1, DEFAULT_STANDARD_TEE_PRICE_NGN, 10858)
  assert.deepEqual(total, {
    subtotalNgn: 28000,
    deliveryFeeNgn: 10858,
    amountNgn: 38858,
  })
  assert.equal(toPaystackKobo(total.amountNgn), 3885800)
})

test('invalid or unsafe order amounts are rejected', () => {
  assert.throws(() => calculateNgnOrderTotal(-1, 28000, 10858), RangeError)
  assert.throws(() => calculateNgnOrderTotal(1, 28000, -1), RangeError)
  assert.throws(() => toPaystackKobo(Number.MAX_SAFE_INTEGER), RangeError)
})
