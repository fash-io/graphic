import assert from 'node:assert/strict'
import test from 'node:test'
import { isAdminRole } from '../lib/admin-role.mjs'

test('only the persisted admin role is authorized for admin operations', () => {
  assert.equal(isAdminRole('admin'), true)
  assert.equal(isAdminRole('user'), false)
  assert.equal(isAdminRole('owner'), false)
  assert.equal(isAdminRole(undefined), false)
})
