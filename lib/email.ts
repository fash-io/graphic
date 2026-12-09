export type OutgoingEmail = {
  to: string
  subject: string
  text: string
}

// Mock sender: logs the message instead of delivering it. Replace the body with a real provider call (e.g. Resend) when ready.
export async function sendEmail(message: OutgoingEmail) {
  console.log('Mock email:', message.to, '|', message.subject)
  return { ok: true as const }
}
