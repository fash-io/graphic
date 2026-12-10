import assert from 'node:assert/strict'
import test from 'node:test'
import { isPreorderWindowOpen } from '../lib/preorder-window.mjs'

const now = new Date('2026-12-10T12:00:00.000Z')

test('preorder must be manually open and within its configured window', () => {
  assert.equal(isPreorderWindowOpen({ status: 'closed' }, now), false)
  assert.equal(isPreorderWindowOpen({ status: 'open', opensAt: '2026-12-10T12:00:01.000Z' }, now), false)
  assert.equal(isPreorderWindowOpen({ status: 'open', closesAt: '2026-12-10T12:00:00.000Z' }, now), false)
  assert.equal(isPreorderWindowOpen({ status: 'open', opensAt: '2026-12-10T12:00:00.000Z', closesAt: '2026-12-10T12:01:00.000Z' }, now), true)
  assert.equal(isPreorderWindowOpen({ status: 'open' }, now), true)
})
