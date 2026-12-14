// Inquiry endpoint: validates the form, forwards it by email and (optionally) sends
// an acknowledgement to the buyer. Requires these Vercel environment variables:
//   RESEND_API_KEY      - API key from resend.com
//   INQUIRY_TO_EMAIL    - sales inbox that receives inquiries
//   INQUIRY_FROM_EMAIL  - verified sender, e.g. "SUNSHINE PARTS <inquiry@sphyd.com>"
//   INQUIRY_AUTO_REPLY  - "true" to send the buyer a confirmation email

const MAX_ATTACHMENT_BYTES = 3 * 1024 * 1024;

const escapeHtml = (value = '') =>
  String(value).replace(/[&<>"']/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[char]));

const isEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());

function normalizeAttachment(attachment) {
  if (!attachment || !attachment.data || !attachment.name) return null;
  const base64 = String(attachment.data).replace(/^data:[^;]+;base64,/, '');
  const bytes = Math.floor((base64.length * 3) / 4);
  if (bytes > MAX_ATTACHMENT_BYTES) return { tooLarge: true };
  return {
    filename: String(attachment.name).slice(0, 120),
    content: base64,
    contentType: attachment.type || 'image/jpeg'
  };
}

function buildHtml(body) {
  const rows = [
    ['Reference', body.reference],
    ['Product / model', body.product],
    ['Name', body.name],
    ['Company', body.company],
    ['Email', body.email],
    ['WhatsApp / phone', body.phone],
    ['Quantity', body.quantity],
    ['Destination', body.destination],
    ['Requirement', body.message],
    ['Page', body.page],
    ['Received', new Date().toISOString()]
  ];
  return `<div style="font:14px/1.6 -apple-system,Segoe UI,Arial,sans-serif;color:#10243a">
  <h2 style="margin:0 0 16px">New website inquiry${body.product ? ` · ${escapeHtml(body.product)}` : ''}</h2>
  <table cellpadding="6" cellspacing="0" style="border-collapse:collapse;width:100%">
    ${rows
      .filter(([, value]) => value)
      .map(
        ([label, value]) =>
          `<tr><td style="border:1px solid #dbe3e8;background:#f6f9fb;width:170px"><strong>${label}</strong></td><td style="border:1px solid #dbe3e8">${escapeHtml(
            value
          ).replace(/\n/g, '<br />')}</td></tr>`
      )
      .join('')}
  </table>
  <p style="color:#65717b;margin-top:16px">Reply directly to this email to answer the buyer.</p>
</div>`;
}

function buildAckHtml(body) {
  return `<div style="font:14px/1.7 -apple-system,Segoe UI,Arial,sans-serif;color:#10243a">
  <p>Dear ${escapeHtml(body.name || 'buyer')},</p>
  <p>Thank you for contacting SUNSHINE PARTS. We have received your request${
    body.product ? ` for <strong>${escapeHtml(body.product)}</strong>` : ''
  } and our team is reviewing it.</p>
  <p>To speed up matching, you can reply with a photo of the nameplate, the machine model or a drawing.</p>
  <p>We normally reply within one business day. For anything urgent, message us on WhatsApp: +86 133 8223 0654.</p>
  <p style="margin-top:24px">SUNSHINE PARTS<br />Sunshinepower (Wuxi) Co., Ltd.</p>
</div>`;
}

async function sendEmail({ to, subject, html, replyTo, attachments }) {
  const response = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: process.env.INQUIRY_FROM_EMAIL || 'SUNSHINE PARTS <onboarding@resend.dev>',
      to: [to],
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
      ...(attachments && attachments.length ? { attachments } : {})
    })
  });
  if (!response.ok) {
    const detail = await response.text();
    throw new Error(`Resend error ${response.status}: ${detail.slice(0, 300)}`);
  }
  return response.json();
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const body = typeof req.body === 'string' ? safeParse(req.body) : req.body || {};

  // Honeypot: real users never fill this hidden field.
  if (body.website) return res.status(200).json({ ok: true, reference: 'ignored' });

  const name = String(body.name || '').trim();
  const email = String(body.email || '').trim();
  const message = String(body.message || '').trim();
  const reference = `SP-${Date.now().toString().slice(-8)}`;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email and requirement are required.' });
  }
  if (!isEmail(email)) {
    return res.status(400).json({ error: 'Please provide a valid work email address.' });
  }
  if (message.length > 5000) body.message = message.slice(0, 5000);

  if (!process.env.RESEND_API_KEY || !process.env.INQUIRY_TO_EMAIL) {
    // The client falls back to mailto / WhatsApp so a lead is never silently lost.
    return res.status(503).json({ error: 'MAIL_NOT_CONFIGURED', reference });
  }

  const attachment = normalizeAttachment(body.attachment);
  if (attachment && attachment.tooLarge) {
    return res.status(413).json({ error: 'ATTACHMENT_TOO_LARGE', reference });
  }

  const subject = `[${reference}] ${body.product ? `${body.product} · ` : ''}${name}${body.company ? ` (${body.company})` : ''}`;

  try {
    await sendEmail({
      to: process.env.INQUIRY_TO_EMAIL,
      subject,
      html: buildHtml({ ...body, reference }),
      replyTo: email,
      attachments: attachment ? [attachment] : undefined
    });

    if (String(process.env.INQUIRY_AUTO_REPLY).toLowerCase() === 'true') {
      await sendEmail({
        to: email,
        subject: `We received your inquiry ${reference} · SUNSHINE PARTS`,
        html: buildAckHtml(body)
      }).catch(() => {});
    }

    return res.status(200).json({ ok: true, reference });
  } catch (error) {
    console.error('inquiry delivery failed', error && error.message);
    return res.status(502).json({ error: 'DELIVERY_FAILED', reference });
  }
}

function safeParse(raw) {
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export const config = { api: { bodyParser: { sizeLimit: '4mb' } } };