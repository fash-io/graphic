export function calculateRefundState({ payableAmountNgn, refundedAmountNgn, requestedAmountNgn, status }) {
  if (!Number.isSafeInteger(payableAmountNgn) || payableAmountNgn <= 0) {
    throw new RangeError('Invalid payable amount.')
  }
  if (!Number.isSafeInteger(refundedAmountNgn) || refundedAmountNgn < 0) {
    throw new RangeError('Invalid refunded amount.')
  }
  if (!Number.isSafeInteger(requestedAmountNgn) || requestedAmountNgn <= 0) {
    throw new RangeError('Invalid refund amount.')
  }
  if (refundedAmountNgn >= payableAmountNgn) {
    return { accepted: false, reason: 'fully_refunded', cumulativeAmountNgn: refundedAmountNgn, classification: 'full' }
  }
  if (status === 'pending') {
    return { accepted: false, reason: 'refund_pending', cumulativeAmountNgn: refundedAmountNgn, classification: null }
  }
  const remainingAmountNgn = payableAmountNgn - refundedAmountNgn
  if (requestedAmountNgn > remainingAmountNgn) {
    return { accepted: false, reason: 'amount_exceeds_remaining', cumulativeAmountNgn: refundedAmountNgn, classification: null }
  }
  const cumulativeAmountNgn = refundedAmountNgn + requestedAmountNgn
  return {
    accepted: true,
    reason: null,
    cumulativeAmountNgn,
    classification: cumulativeAmountNgn === payableAmountNgn ? 'full' : 'partial',
  }
}
