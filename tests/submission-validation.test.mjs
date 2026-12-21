import test from 'node:test'
import assert from 'node:assert/strict'
import {
  detectSubmissionType,
  validateSubmissionFile,
} from '../lib/submission-validation.mjs'

test('detects supported submission artwork signatures', () => {
  assert.equal(detectSubmissionType(new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])), 'image/png')
  assert.equal(detectSubmissionType(new Uint8Array([0xff, 0xd8, 0xff])), 'image/jpeg')
  assert.equal(detectSubmissionType(new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d])), 'application/pdf')
})

test('rejects unsupported and oversized submission artwork', () => {
  assert.match(validateSubmissionFile({ size: 4 }, new Uint8Array([1, 2, 3, 4])) ?? '', /Unsupported/)
  assert.match(validateSubmissionFile({ size: 10 * 1024 * 1024 + 1 }, new Uint8Array(10 * 1024 * 1024 + 1)) ?? '', /smaller/)
})
