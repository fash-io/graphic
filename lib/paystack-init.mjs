export function getSafePaystackInitError(httpStatus, payload) {
  if (httpStatus === 401) {
    return { status: 502, message: 'Secure payment is not available right now.' }
  }
  if (!payload?.status || !payload?.data?.authorization_url) {
    return { status: 502, message: 'Paystack could not start this payment. Please try again.' }
  }
  return null
}
