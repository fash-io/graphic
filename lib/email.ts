export type OutgoingEmail = {
  to: string
  subject: string
  text: string
}

// Mock sender: logs the message instead of delivering it. Replace the body with a real provider call (e.g. Resend) when ready.
export async function sendEmail(message: OutgoingEmail) {
  const apiKey = process.env.RESEND_API_KEY
  const from = process.env.RESEND_FROM
  if (!apiKey || !from) {
    if (process.env.NODE_ENV === 'production') {
      throw new Error('Email delivery is not configured')
    }
    console.log('Email delivery skipped in development:', message.to, '|', message.subject)
    return { ok: true as const, delivered: false as const }
  }

  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from,
      to: [message.to],
      subject: message.subject,
      text: message.text,
    }),
  })
  if (!response.ok) throw new Error(`Email delivery failed: ${response.status}`)
  return { ok: true as const, delivered: true as const }
}
