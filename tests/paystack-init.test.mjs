import assert from 'node:assert/strict'
import test from 'node:test'
import { getSafePaystackInitError } from '../lib/paystack-init.mjs'

test('Paystack initialization returns safe useful errors', () => {
  assert.deepEqual(getSafePaystackInitError(401, null), {
    status: 502,
    message: 'Secure payment is not available right now.',
  })
  assert.equal(getSafePaystackInitError(400, { status: false, message: 'secret detail' })?.message,
    'Paystack could not start this payment. Please try again.')
  assert.equal(getSafePaystackInitError(200, {
    status: true,
    data: { authorization_url: 'https://checkout.paystack.com/test' },
  }), null)
})
