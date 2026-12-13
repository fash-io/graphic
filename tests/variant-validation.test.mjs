import assert from 'node:assert/strict'
import test from 'node:test'
import { validateVariantQuantity } from '../lib/variant-validation.mjs'

test('caps variant quantities by available preorder stock', () => {
  assert.equal(validateVariantQuantity(2, 3).valid, false)
  assert.equal(validateVariantQuantity(2, 2).valid, true)
  assert.equal(validateVariantQuantity(0, 1).valid, false)
  assert.equal(validateVariantQuantity(10, 0).valid, false)
})
