import assert from 'node:assert/strict'
import test from 'node:test'
import { aggregatePreorderItems, isEligiblePreorderOrder } from '../lib/order-eligibility.mjs'

test('only paid, uncancelled, unrefunded orders contribute to preorder production', () => {
  assert.equal(isEligiblePreorderOrder({ paymentStatus: 'paid', status: 'paid', refundStatus: 'none' }), true)
  assert.equal(isEligiblePreorderOrder({ paymentStatus: 'pending', status: 'received', refundStatus: 'none' }), false)
  assert.equal(isEligiblePreorderOrder({ paymentStatus: 'paid', status: 'cancelled', refundStatus: 'none' }), false)
  assert.equal(isEligiblePreorderOrder({ paymentStatus: 'refunded', status: 'refunded', refundStatus: 'processed' }), false)
})

test('preorder quantities aggregate by design, size and configurable colour', () => {
  const rows = [
    {
      paymentStatus: 'paid',
      status: 'paid',
      refundStatus: 'none',
      items: [
        { slug: 'shirt-a', name: 'Shirt A', size: 'M', colour: 'Ocean', quantity: 2 },
        { slug: 'shirt-a', name: 'Shirt A', size: 'M', colour: 'Ocean', quantity: 1 },
      ],
    },
    {
      paymentStatus: 'paid',
      status: 'paid',
      refundStatus: 'none',
      items: [{ slug: 'shirt-a', name: 'Shirt A', size: 'M', colour: 'Sand', quantity: 3 }],
    },
  ]
  assert.deepEqual(aggregatePreorderItems(rows), [
    { product: 'Shirt A', size: 'M', colour: 'Ocean', quantity: 3 },
    { product: 'Shirt A', size: 'M', colour: 'Sand', quantity: 3 },
  ])
})
