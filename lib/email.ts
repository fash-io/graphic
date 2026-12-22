export type OutgoingEmail = {
  to: string
  subject: string
  text: string
}

export async function sendEmail(message: OutgoingEmail) {
  const emailJsServiceId = process.env.EMAILJS_SERVICE_ID
  const emailJsTemplateId = process.env.EMAILJS_TEMPLATE_ID
  const emailJsPublicKey = process.env.EMAILJS_PUBLIC_KEY
  const emailJsPrivateKey = process.env.EMAILJS_PRIVATE_KEY
  if (emailJsServiceId && emailJsTemplateId && emailJsPublicKey && emailJsPrivateKey) {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        service_id: emailJsServiceId,
        template_id: emailJsTemplateId,
        user_id: emailJsPublicKey,
        accessToken: emailJsPrivateKey,
        template_params: {
          to_email: message.to,
          subject: message.subject,
          message: message.text,
        },
      }),
    })
    if (!response.ok) {
      const detail = await response.text().catch(() => '')
      throw new Error(`EmailJS delivery failed: ${response.status}${detail ? ` — ${detail}` : ''}`)
    }
    return { ok: true as const, delivered: true as const }
  }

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
