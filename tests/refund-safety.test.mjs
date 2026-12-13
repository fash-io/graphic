import assert from 'node:assert/strict'
import test from 'node:test'
import { calculateRefundState } from '../lib/refund-calculation.mjs'

test('blocks duplicate pending refunds and fully refunded orders', () => {
  assert.equal(calculateRefundState({
    payableAmountNgn: 38858,
    refundedAmountNgn: 0,
    requestedAmountNgn: 38858,
    status: 'pending',
  }).reason, 'refund_pending')
  assert.equal(calculateRefundState({
    payableAmountNgn: 38858,
    refundedAmountNgn: 38858,
    requestedAmountNgn: 38858,
    status: 'processed',
  }).reason, 'fully_refunded')
})

test('supports partial and full refund calculations', () => {
  assert.deepEqual(calculateRefundState({
    payableAmountNgn: 38858,
    refundedAmountNgn: 10000,
    requestedAmountNgn: 5000,
    status: 'processed',
  }), {
    accepted: true,
    reason: null,
    cumulativeAmountNgn: 15000,
    classification: 'partial',
  })
  assert.equal(calculateRefundState({
    payableAmountNgn: 38858,
    refundedAmountNgn: 30000,
    requestedAmountNgn: 8858,
    status: 'processed',
  }).classification, 'full')
})

test('rejects refunds exceeding remaining amount', () => {
  assert.equal(calculateRefundState({
    payableAmountNgn: 38858,
    refundedAmountNgn: 30000,
    requestedAmountNgn: 8859,
    status: 'processed',
  }).reason, 'amount_exceeds_remaining')
})
