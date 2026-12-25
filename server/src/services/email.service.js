import QRCode from 'qrcode';
import { generateQRToken } from './qr.service.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const escapeHtml = (value) => String(value ?? '')
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;')
  .replace(/'/g, '&#39;');

const formatEventDates = (eventDays = []) => {
  const dates = (eventDays || [])
    .map(d => d?.date)
    .filter(d => /^\d{4}-\d{2}-\d{2}$/.test(d || ''))
    .sort();
  if (!dates.length) return '';
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const [y1, m1, d1] = dates[0].split('-').map(Number);
  const [y2, m2, d2] = dates[dates.length - 1].split('-').map(Number);
  if (dates[0] === dates[dates.length - 1]) return `${d1} ${months[m1 - 1]} ${y1}`;
  if (y1 === y2 && m1 === m2) return `${d1}–${d2} ${months[m1 - 1]} ${y1}`;
  return `${d1} ${months[m1 - 1]} – ${d2} ${months[m2 - 1]} ${y2}`;
};

const buildPassEmailHtml = ({ pass, eventName, eventDates, venue, passUrl, siteUrl }) => {
  const daysLabel = (pass.validDays || [1, 2, 3]).map(d => `DAY ${d}`).join(' • ');
  const badgeLabel = (pass.groupSize || 1) > 1
    ? `${pass.badge || 'EVENT PASS'} • ADMIT ${pass.groupSize}`
    : (pass.badge || 'EVENT PASS');
  const logoUrl = `${siteUrl}/bengal-it-hub-logo.png`;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your Pass — ${escapeHtml(eventName)}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0b14;font-family:'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f5f5fa;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#0b0b14;padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#141424;border:2px solid #ffd60a;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="background-color:#1c1c32;padding:18px 24px;border-bottom:1px solid #2b2b46;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:18px;font-weight:800;letter-spacing:1px;color:#ffd60a;">⚡ FLASHPASS</td>
                  <td align="right">
                    <span style="display:inline-block;background-color:#ff2e88;color:#ffffff;font-size:11px;font-weight:700;padding:4px 10px;border-radius:999px;text-transform:uppercase;">
                      ${escapeHtml(badgeLabel)}
                    </span>
                  </td>
                </tr>
              </table>
              <div style="margin-top:8px;font-size:20px;font-weight:800;color:#ffffff;">${escapeHtml(eventName)}</div>
              <div style="margin-top:4px;font-size:12px;color:#b8b8d4;">
                ${[eventDates, venue].filter(Boolean).map(escapeHtml).join(' • ')}
              </div>
            </td>
          </tr>

          <tr>
            <td align="center" style="padding:24px;">
              <div style="background-color:#ffffff;padding:14px;border-radius:14px;display:inline-block;">
                <img src="cid:passqr" alt="Gate Pass QR Code" width="210" height="210" style="display:block;border:0;" />
              </div>
              <div style="margin-top:10px;font-size:11px;letter-spacing:1.2px;text-transform:uppercase;color:#a3a3c2;">
                Show this QR at the gate • High brightness recommended
              </div>

              <div style="margin-top:20px;padding:14px;background-color:#0f0f1d;border:1px solid #2b2b46;border-radius:12px;text-align:center;">
                <div style="font-size:10px;letter-spacing:1.5px;text-transform:uppercase;color:#a3a3c2;">Pass Holder</div>
                <div style="margin-top:4px;font-size:20px;font-weight:800;color:#ffffff;text-transform:uppercase;">${escapeHtml(pass.holderName)}</div>
                <div style="margin-top:6px;font-size:12px;font-weight:700;color:#22d3ee;">${escapeHtml(daysLabel)}</div>
                <div style="margin-top:8px;font-size:13px;font-weight:700;color:#ffd60a;font-family:monospace;">Pass ID: ${escapeHtml(pass.orderId)}</div>
              </div>

              <div style="margin-top:20px;">
                <a href="${escapeHtml(passUrl)}" target="_blank" rel="noopener noreferrer"
                   style="display:inline-block;background-color:#ffd60a;color:#0b0b14;text-decoration:none;font-size:14px;font-weight:800;padding:12px 24px;border-radius:10px;text-transform:uppercase;letter-spacing:0.6px;">
                  Open Digital Pass →
                </a>
              </div>
            </td>
          </tr>

          <tr>
            <td align="center" style="background-color:#090912;padding:14px 20px;border-top:1px solid #2b2b46;">
              <table role="presentation" cellspacing="0" cellpadding="0">
                <tr>
                  <td style="font-size:11px;color:#a3a3c2;padding-right:8px;text-transform:uppercase;letter-spacing:1px;">Powered by</td>
                  <td style="background-color:#ffffff;border-radius:4px;padding:2px 4px;">
                    <img src="${escapeHtml(logoUrl)}" alt="Bengal IT Hub" height="18" style="display:block;border:0;height:18px;width:auto;" />
                  </td>
                  <td style="font-size:11px;font-weight:700;color:#ffffff;padding-left:8px;letter-spacing:1px;">BENGAL IT HUB</td>
                </tr>
              </table>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
};

const sendViaZeptoMail = async ({ toEmail, toName, subject, htmlbody, qrBase64, orderId }) => {
  const rawToken = (process.env.ZEPTOMAIL_TOKEN || '').trim();
  if (!rawToken) return { skipped: true, reason: 'ZEPTOMAIL_TOKEN not set' };

  const authHeader = rawToken.startsWith('Zoho-enczapikey ')
    ? rawToken
    : `Zoho-enczapikey ${rawToken}`;
  const apiUrl = (process.env.ZEPTOMAIL_API_URL || 'https://api.zeptomail.in/v1.1/email').trim();
  const fromAddress = (process.env.MAIL_FROM || 'tickets@bengalithub.com').trim();
  const fromName = (process.env.MAIL_FROM_NAME || 'FlashPass — Bengal IT Hub').trim();
  const qrFilename = `FlashPass-QR-${orderId || 'pass'}.png`;

  const payload = {
    from: { address: fromAddress, name: fromName },
    to: [{ email_address: { address: toEmail, name: toName || toEmail } }],
    subject,
    htmlbody,
    ...(qrBase64 ? {
      inline_images: [{
        mime_type: 'image/png',
        content: qrBase64,
        cid: 'passqr',
        name: qrFilename
      }],
      attachments: [{
        name: qrFilename,
        content: qrBase64,
        mime_type: 'image/png'
      }]
    } : {})
  };

  const res = await fetch(apiUrl, {
    method: 'POST',
    headers: {
      Accept: 'application/json',
      'Content-Type': 'application/json',
      Authorization: authHeader
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    const body = await res.text().catch(() => '');
    throw new Error(`ZeptoMail HTTP ${res.status}: ${body.slice(0, 240)}`);
  }
  return { ok: true };
};

/**
 * Send each issued pass to its attendee's email address via ZeptoMail.
 * Safe no-op when ZEPTOMAIL_TOKEN is not configured; never throws to callers.
 */
export const sendTicketEmails = async ({ order, passes = [], event = null }) => {
  if (!process.env.ZEPTOMAIL_TOKEN || !Array.isArray(passes) || passes.length === 0) {
    return;
  }

  const siteUrl = (process.env.CLIENT_URL || 'https://flashpass.bengalithub.com').replace(/\/+$/, '');
  const eventName = event?.name || 'Kolkata Comics Karnival 7.0';
  const eventDates = formatEventDates(event?.eventDays);
  const venue = event?.venue || '';

  for (const pass of passes) {
    const recipientEmail = String(pass.email || order?.email || '').trim().toLowerCase();
    if (!EMAIL_REGEX.test(recipientEmail)) continue;

    try {
      const qrToken = generateQRToken(pass._id.toString(), pass.qrNonce);
      const qrDataUrl = await QRCode.toDataURL(qrToken, {
        width: 360,
        margin: 2,
        color: { dark: '#000000', light: '#FFFFFF' }
      });
      const qrBase64 = qrDataUrl.replace(/^data:image\/png;base64,/, '');
      const passUrl = `${siteUrl}/pass/${pass.orderId}`;

      const htmlbody = buildPassEmailHtml({
        pass,
        eventName,
        eventDates,
        venue,
        passUrl,
        siteUrl
      });

      await sendViaZeptoMail({
        toEmail: recipientEmail,
        toName: pass.holderName,
        subject: `Your Pass for ${eventName} (${pass.orderId})`,
        htmlbody,
        qrBase64,
        orderId: pass.orderId
      });
    } catch (err) {
      console.error(`[Email] Failed to send pass ${pass.orderId} to ${recipientEmail}:`, err.message);
    }
  }
};
