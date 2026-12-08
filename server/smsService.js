import nodemailer from 'nodemailer';

/**
 * Real-time SMS, Order Email & Notification Dispatch Service
 * Supports Twilio, MSG91, Fast2SMS for mobile OTP, and Gmail/SMTP or Resend for order emails.
 */

export function normalizeIndianPhone(raw) {
  const digits = String(raw || '').replace(/\D/g, '');
  if (digits.length === 10 && /^[6-9]/.test(digits)) {
    return { e164: `+91${digits}`, local10: digits };
  }
  if (digits.length === 12 && digits.startsWith('91')) {
    return { e164: `+${digits}`, local10: digits.slice(2) };
  }
  if (String(raw).startsWith('+') && digits.length >= 10) {
    return { e164: `+${digits}`, local10: digits.slice(-10) };
  }
  return null;
}

export function getSmsConfigStatus() {
  const provider = (process.env.SMS_PROVIDER || 'twilio').toLowerCase();
  if (provider === 'twilio') {
    const configured = Boolean(
      process.env.TWILIO_ACCOUNT_SID &&
        process.env.TWILIO_AUTH_TOKEN &&
        process.env.TWILIO_FROM_NUMBER
    );
    return { provider: 'twilio', configured };
  }
  if (provider === 'msg91') {
    const configured = Boolean(process.env.MSG91_AUTH_KEY && process.env.MSG91_TEMPLATE_ID);
    return { provider: 'msg91', configured };
  }
  if (provider === 'fast2sms') {
    const configured = Boolean(process.env.FAST2SMS_API_KEY);
    return { provider: 'fast2sms', configured };
  }
  return { provider, configured: false };
}

export function getEmailConfigStatus() {
  const smtpConfigured = Boolean(process.env.SMTP_USER && process.env.SMTP_PASS);
  const resendConfigured = Boolean(process.env.RESEND_API_KEY);
  const ownerEmailSet = Boolean(process.env.OWNER_ALERT_EMAIL);
  return {
    transportConfigured: smtpConfigured || resendConfigured,
    provider: smtpConfigured ? 'smtp' : resendConfigured ? 'resend' : 'none',
    ownerAlertEmailConfigured: ownerEmailSet,
    ownerAlertEmail: process.env.OWNER_ALERT_EMAIL
      ? process.env.OWNER_ALERT_EMAIL.replace(/(^.).*(@.*$)/, '$1***$2')
      : null,
  };
}

function createSmtpTransporter() {
  const host = process.env.SMTP_HOST || 'smtp.gmail.com';
  const port = Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
}

async function deliverEmail({ to, subject, text, html }) {
  if (process.env.SMTP_USER && process.env.SMTP_PASS) {
    const transporter = createSmtpTransporter();
    const from = process.env.EMAIL_FROM || `Vyaparo Marketplace <${process.env.SMTP_USER}>`;
    const info = await transporter.sendMail({
      from,
      to,
      subject,
      text,
      html,
    });
    return { provider: 'smtp', messageId: info.messageId, to };
  }

  if (process.env.RESEND_API_KEY) {
    const from = process.env.EMAIL_FROM || 'Vyaparo <onboarding@resend.dev>';
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject,
        text,
        html,
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Resend email failed: ${data.message || res.statusText}`);
    }
    return { provider: 'resend', id: data.id, to };
  }

  throw new Error(
    'Email transport is not configured. Add SMTP_USER & SMTP_PASS (Gmail App Password) or RESEND_API_KEY in .env.'
  );
}

export async function sendSmsMessage({ toPhone, message, otpCode = null }) {
  const normalized = normalizeIndianPhone(toPhone);
  if (!normalized) {
    throw new Error('Invalid mobile number. Provide a 10-digit Indian number or E.164 format.');
  }

  const provider = (process.env.SMS_PROVIDER || 'twilio').toLowerCase();
  const status = getSmsConfigStatus();

  if (!status.configured) {
    throw new Error(
      `SMS provider "${provider}" is not configured yet. Add your ${provider.toUpperCase()} credentials to .env (see .env.example) to deliver real-time SMS to ${normalized.e164}.`
    );
  }

  if (provider === 'twilio') {
    const sid = process.env.TWILIO_ACCOUNT_SID;
    const token = process.env.TWILIO_AUTH_TOKEN;
    const from = process.env.TWILIO_FROM_NUMBER;

    const authHeader = Buffer.from(`${sid}:${token}`).toString('base64');
    const body = new URLSearchParams({
      To: normalized.e164,
      From: from,
      Body: message,
    });

    const res = await fetch(`https://api.twilio.com/2010-04-01/Accounts/${sid}/Messages.json`, {
      method: 'POST',
      headers: {
        Authorization: `Basic ${authHeader}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body,
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(`Twilio SMS failed: ${data.message || res.statusText}`);
    }
    return { provider: 'twilio', sid: data.sid, to: normalized.e164 };
  }

  if (provider === 'msg91') {
    const res = await fetch('https://control.msg91.com/api/v5/otp', {
      method: 'POST',
      headers: {
        authkey: process.env.MSG91_AUTH_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        template_id: process.env.MSG91_TEMPLATE_ID,
        mobile: normalized.e164.replace('+', ''),
        otp: otpCode,
      }),
    });
    const data = await res.json();
    if (!res.ok || data.type === 'error') {
      throw new Error(`MSG91 SMS failed: ${data.message || res.statusText}`);
    }
    return { provider: 'msg91', requestId: data.request_id, to: normalized.e164 };
  }

  if (provider === 'fast2sms') {
    const res = await fetch('https://www.fast2sms.com/dev/bulkV2', {
      method: 'POST',
      headers: {
        authorization: process.env.FAST2SMS_API_KEY,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        route: otpCode ? 'otp' : 'q',
        variables_values: otpCode || undefined,
        message: otpCode ? undefined : message,
        numbers: normalized.local10,
      }),
    });
    const data = await res.json();
    if (!res.ok || !data.return) {
      throw new Error(`Fast2SMS failed: ${data.message || res.statusText}`);
    }
    return { provider: 'fast2sms', requestId: data.request_id, to: normalized.e164 };
  }

  throw new Error(`Unsupported SMS_PROVIDER: ${provider}`);
}

export async function sendEmailOtp({ toEmail, otpCode, purpose }) {
  return deliverEmail({
    to: toEmail,
    subject: `Your Vyaparo Verification OTP: ${otpCode}`,
    text: `Your Vyaparo ${purpose} verification code is ${otpCode}. It expires in 5 minutes. Never share this code with anyone.`,
    html: `<div style="font-family:sans-serif;padding:16px">
      <h2 style="color:#059669;margin:0 0 8px">Vyaparo Security Verification</h2>
      <p>Your 6-digit OTP for <strong>${purpose}</strong> is:</p>
      <div style="font-size:28px;font-weight:800;letter-spacing:6px;background:#ecfdf5;color:#065f46;padding:12px 20px;border-radius:10px;display:inline-block">${otpCode}</div>
      <p style="color:#64748b;font-size:12px;margin-top:12px">Valid for 5 minutes. Never share this code.</p>
    </div>`,
  });
}

export async function sendOrderDetailsEmail(order, recipientOverride = null) {
  const to = recipientOverride || process.env.OWNER_ALERT_EMAIL;
  if (!to) {
    return { sent: false, reason: 'OWNER_ALERT_EMAIL is not configured in .env' };
  }

  const emailStatus = getEmailConfigStatus();
  if (!emailStatus.transportConfigured) {
    return {
      sent: false,
      reason: 'SMTP_USER/SMTP_PASS or RESEND_API_KEY is not configured in .env',
    };
  }

  const itemsText = order.items
    .map(
      (it, idx) =>
        `${idx + 1}. ${it.name} (${it.packSize}) — Qty: ${it.qty} × ₹${it.price} = ₹${
          it.qty * it.price
        }`
    )
    .join('\n');

  const itemsHtmlRows = order.items
    .map(
      (it) => `<tr>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0"><strong>${it.name}</strong><br/><span style="color:#64748b;font-size:12px">${it.packSize}</span></td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:center">${it.qty}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right">₹${Number(it.price).toLocaleString('en-IN')}</td>
        <td style="padding:8px;border-bottom:1px solid #e2e8f0;text-align:right"><strong>₹${Number(it.qty * it.price).toLocaleString('en-IN')}</strong></td>
      </tr>`
    )
    .join('');

  const subject = `New Vyaparo Order #${order.id} — ₹${Number(order.total).toLocaleString('en-IN')} (${order.city || 'India'})`;

  const text = [
    `New Order Received on Vyaparo!`,
    `Order ID: #${order.id}`,
    `Status: ${order.status}`,
    `Customer: ${order.buyerName || 'Verified Buyer'}`,
    `Customer Contact (OTP Verified): ${order.buyerContact || 'N/A'}`,
    `Delivery Hub / City: ${order.city || 'India'} (${order.eta || ''})`,
    `GST Invoice Requested: ${order.gstInvoice ? 'Yes' : 'No'}`,
    ``,
    `Ordered Items:`,
    itemsText,
    ``,
    `Bulk Savings: ₹${Number(order.savings || 0).toLocaleString('en-IN')}`,
    `Grand Total: ₹${Number(order.total).toLocaleString('en-IN')}`,
  ].join('\n');

  const html = `
    <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e2e8f0;border-radius:14px;overflow:hidden">
      <div style="background:#059669;color:#ffffff;padding:20px 24px">
        <p style="margin:0;font-size:12px;text-transform:uppercase;letter-spacing:1px;opacity:0.9">Vyaparo Order Alert</p>
        <h1 style="margin:4px 0 0;font-size:22px">New Order #${order.id} Placed!</h1>
      </div>
      <div style="padding:20px 24px;color:#0f172a">
        <p style="margin:0 0 12px;font-size:14px">A customer just placed an OTP-verified bulk order:</p>
        <table style="width:100%;font-size:13px;background:#f8fafc;border-radius:10px;padding:12px;margin-bottom:16px">
          <tr><td style="padding:4px 0;color:#64748b">Customer Name:</td><td style="font-weight:700">${order.buyerName || 'Verified Buyer'}</td></tr>
          <tr><td style="padding:4px 0;color:#64748b">Verified Contact:</td><td style="font-weight:700">${order.buyerContact || 'N/A'}</td></tr>
          <tr><td style="padding:4px 0;color:#64748b">Delivery City / Hub:</td><td style="font-weight:700">${order.city || 'India'} (${order.eta || ''})</td></tr>
          <tr><td style="padding:4px 0;color:#64748b">Order Status:</td><td style="font-weight:700;color:#059669">${order.status}</td></tr>
          <tr><td style="padding:4px 0;color:#64748b">GST Invoice:</td><td style="font-weight:700">${order.gstInvoice ? 'Yes (B2B)' : 'No'}</td></tr>
        </table>

        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead>
            <tr style="background:#f1f5f9;text-align:left">
              <th style="padding:8px">Product</th>
              <th style="padding:8px;text-align:center">Qty</th>
              <th style="padding:8px;text-align:right">Unit Price</th>
              <th style="padding:8px;text-align:right">Subtotal</th>
            </tr>
          </thead>
          <tbody>${itemsHtmlRows}</tbody>
        </table>

        <div style="margin-top:16px;padding-top:12px;border-top:2px solid #e2e8f0;text-align:right">
          <p style="margin:0;color:#059669;font-size:13px;font-weight:700">Customer Bulk Savings: ₹${Number(order.savings || 0).toLocaleString('en-IN')}</p>
          <p style="margin:4px 0 0;font-size:20px;font-weight:900">Grand Total: ₹${Number(order.total).toLocaleString('en-IN')}</p>
        </div>
      </div>
    </div>
  `;

  const info = await deliverEmail({ to, subject, text, html });
  return { sent: true, ...info };
}

export async function notifyOwnerExternal(order) {
  const results = { email: null, sms: null, webhook: null };
  const summary = `Vyaparo Order #${order.id} placed by ${order.buyerName || 'Buyer'} (${order.city}) for Rs.${order.total}.`;

  // 1. Send Full Order Details to Owner Email
  try {
    results.email = await sendOrderDetailsEmail(order);
  } catch (err) {
    console.error('Owner email alert failed:', err.message);
    results.email = { sent: false, reason: err.message };
  }

  // 2. Optional Webhook (Slack / Discord / Zapier / WhatsApp Cloud API bridge)
  if (process.env.OWNER_WEBHOOK_URL) {
    try {
      await fetch(process.env.OWNER_WEBHOOK_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'order.placed',
          text: summary,
          order,
        }),
      });
      results.webhook = { sent: true };
    } catch (err) {
      console.error('Owner webhook alert failed:', err.message);
      results.webhook = { sent: false, reason: err.message };
    }
  }

  // 3. Optional SMS to Owner Phone
  if (process.env.OWNER_ALERT_PHONE && getSmsConfigStatus().configured) {
    try {
      await sendSmsMessage({
        toPhone: process.env.OWNER_ALERT_PHONE,
        message: summary,
      });
      results.sms = { sent: true };
    } catch (err) {
      console.error('Owner SMS alert failed:', err.message);
      results.sms = { sent: false, reason: err.message };
    }
  }

  return results;
}
