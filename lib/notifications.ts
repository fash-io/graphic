import nodemailer from "nodemailer";

type SubmissionNotice = {
  reference: string;
  name: string;
  email: string;
  social: string | null;
  title: string;
  colour: string;
  description: string | null;
  fileName: string;
  fileSize: number;
  fileType: string;
  createdAt: Date;
};

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export async function sendAdminNewUpload(row: SubmissionNotice): Promise<void> {
  const serviceId = process.env.EMAILJS_SERVICE_ID;
  const templateId = process.env.EMAILJS_TEMPLATE_ID;
  const publicKey = process.env.EMAILJS_PUBLIC_KEY;
  const privateKey = process.env.EMAILJS_PRIVATE_KEY;
  const adminEmail = process.env.GRAPHIC_ADMIN_EMAIL;
  if (!serviceId || !templateId || !publicKey || !privateKey || !adminEmail) {
    throw new Error("EmailJS admin notification environment is incomplete.");
  }

  const summary = [
    `Reference: ${row.reference}`,
    `Creator: ${row.name}`,
    `Email: ${row.email}`,
    `Design: ${row.title}`,
    `Colour: ${row.colour}`,
    `File: ${row.fileName} (${formatBytes(row.fileSize)}, ${row.fileType})`,
    row.social ? `Social/site: ${row.social}` : "",
    row.description ? `Notes: ${row.description}` : "",
  ]
    .filter(Boolean)
    .join("\n");

  const response = await fetch("https://api.emailjs.com/api/v1.0/email/send", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      service_id: serviceId,
      template_id: templateId,
      user_id: publicKey,
      accessToken: privateKey,
      template_params: {
        to_email: adminEmail,
        admin_email: adminEmail,
        from_name: "GRAPHIC.",
        reply_to: row.email,
        subject: `New GRAPHIC. upload — ${row.reference}`,
        message: summary,
        reference: row.reference,
        name: row.name,
        email: row.email,
        social: row.social ?? "",
        title: row.title,
        colour: row.colour,
        description: row.description ?? "",
        file_name: row.fileName,
        file_size: formatBytes(row.fileSize),
        file_type: row.fileType,
        received_at: row.createdAt.toISOString(),
      },
    }),
  });

  if (!response.ok) {
    throw new Error(`EmailJS admin notification failed (${response.status}).`);
  }
}

export async function sendSubmitterConfirmation(row: SubmissionNotice): Promise<void> {
  const username = process.env.EMAIL_USERNAME;
  const password = process.env.EMAIL_PASSWORD;
  const from = process.env.MAIL_FROM;
  if (!username || !password || !from) {
    throw new Error("Mailjet SMTP environment is incomplete.");
  }

  const transport = nodemailer.createTransport({
    host: "in-v3.mailjet.com",
    port: 587,
    secure: false,
    auth: { user: username, pass: password },
  });

  const safeName = escapeHtml(row.name);
  const safeTitle = escapeHtml(row.title);
  const safeReference = escapeHtml(row.reference);
  const safeFileName = escapeHtml(row.fileName);

  await transport.sendMail({
    from,
    to: row.email,
    subject: `GRAPHIC. ticket received — ${row.reference}`,
    text: [
      `Thanks, ${row.name}.`,
      "",
      `Your artwork "${row.title}" has been submitted for VOL. 001.`,
      `Ticket reference: ${row.reference}`,
      `File: ${row.fileName}`,
      "",
      "We have it and will get back to you by email.",
      "Nothing is printed, sold or licensed without a separate written agreement with you.",
      "",
      "GRAPHIC.",
    ].join("\n"),
    html: `
      <div style="margin:0;padding:32px;background:#edefea;color:#141614;font-family:Arial,Helvetica,sans-serif;">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:620px;margin:0 auto;background:#f6f7f3;border:2px solid #141614;">
          <tr><td style="padding:24px;border-bottom:2px solid #141614;">
            <div style="font-family:Arial Black,Arial,sans-serif;font-size:30px;font-weight:900;letter-spacing:-2px;">G<span style="font-family:Arial,sans-serif;font-size:24px;color:#1b2ad6;">#</span></div>
          </td></tr>
          <tr><td style="padding:32px;">
            <p style="margin:0 0 18px;font-size:18px;line-height:1.45;">Thanks, ${safeName}.</p>
            <h1 style="margin:0 0 18px;font-family:Arial Black,Arial,sans-serif;font-size:34px;line-height:1.05;text-transform:uppercase;">Your artwork has been submitted.</h1>
            <p style="margin:0 0 24px;font-size:16px;line-height:1.55;">We have <strong>${safeTitle}</strong> and will get back to you by email.</p>
            <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="border-top:2px solid #141614;border-bottom:2px solid #141614;">
              <tr><td style="padding:12px 0;border-bottom:1px solid #b8bbb7;font-size:13px;text-transform:uppercase;">Reference</td><td style="padding:12px 0;border-bottom:1px solid #b8bbb7;font-size:15px;font-weight:bold;">${safeReference}</td></tr>
              <tr><td style="padding:12px 0;border-bottom:1px solid #b8bbb7;font-size:13px;text-transform:uppercase;">Design</td><td style="padding:12px 0;border-bottom:1px solid #b8bbb7;font-size:15px;">${safeTitle}</td></tr>
              <tr><td style="padding:12px 0;font-size:13px;text-transform:uppercase;">File</td><td style="padding:12px 0;font-size:15px;">${safeFileName}</td></tr>
            </table>
            <p style="margin:24px 0 0;font-size:14px;line-height:1.55;color:#565b55;">Nothing is printed, sold or licensed without a separate written agreement with you first.</p>
          </td></tr>
          <tr><td style="padding:18px 32px;background:#1b2ad6;color:#edefea;font-size:13px;">GRAPHIC. — VOL. 001 submission desk</td></tr>
        </table>
      </div>
    `,
  });
}
