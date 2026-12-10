import assert from 'node:assert/strict'
import test from 'node:test'
import { detectImageType, validateImageUpload } from '../lib/media-validation.mjs'

test('detects supported image signatures', () => {
  assert.equal(detectImageType(Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png')
  assert.equal(detectImageType(Uint8Array.from([0xff, 0xd8, 0xff, 0xe0])), 'image/jpeg')
  assert.equal(detectImageType(Uint8Array.from([0x47, 0x49, 0x46, 0x38, 0x39, 0x61])), 'image/gif')
  assert.equal(detectImageType(Uint8Array.from([0x52, 0x49, 0x46, 0x46, 0, 0, 0, 0, 0x57, 0x45, 0x42, 0x50])), 'image/webp')
  assert.equal(detectImageType(Uint8Array.from([0x25, 0x50, 0x44, 0x46])), null)
})

test('rejects empty, oversized and mismatched uploads', () => {
  const png = Uint8Array.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
  assert.equal(validateImageUpload({ size: 0, type: 'image/png' }, png), 'Upload an image smaller than 10 MB.')
  assert.equal(validateImageUpload({ size: 10 * 1024 * 1024 + 1, type: 'image/png' }, png), 'Upload an image smaller than 10 MB.')
  assert.equal(validateImageUpload({ size: 8, type: 'text/plain' }, png), 'The file MIME type does not match its content.')
  assert.equal(validateImageUpload({ size: 8, type: 'image/png' }, png), null)
})
