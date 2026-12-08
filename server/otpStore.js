import crypto from 'crypto';
import { sendSmsMessage, sendEmailOtp, normalizeIndianPhone } from './smsService.js';

const CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const CAPTCHA_TTL_MS = 5 * 60 * 1000;
const OTP_TTL_MS = 5 * 60 * 1000;
const OTP_COOLDOWN_MS = 30 * 1000;
const MAX_OTP_ATTEMPTS = 5;

const captchaStore = new Map();
const otpStore = new Map();
const verifiedTokens = new Map();

function randomCode(len = 6) {
  let out = '';
  for (let i = 0; i < len; i += 1) {
    out += CHARS[crypto.randomInt(0, CHARS.length)];
  }
  return out;
}

function hashOtp(contact, otp) {
  return crypto.createHash('sha256').update(`${contact}:${otp}`).digest('hex');
}

function renderCaptchaSvg(code) {
  const width = 186;
  const height = 48;
  const palette = ['#065f46', '#0f766e', '#1e40af', '#9a3412', '#3730a3'];

  const lines = Array.from({ length: 4 }, (_, i) => {
    const y1 = crypto.randomInt(6, height - 6);
    const y2 = crypto.randomInt(6, height - 6);
    const cy1 = crypto.randomInt(2, height - 2);
    const cy2 = crypto.randomInt(2, height - 2);
    const stroke = i % 2 === 0 ? 'rgba(16,185,129,0.4)' : 'rgba(245,158,11,0.4)';
    return `<path d="M0 ${y1} C 60 ${cy1}, 125 ${cy2}, ${width} ${y2}" fill="none" stroke="${stroke}" stroke-width="1.5"/>`;
  }).join('');

  const dots = Array.from({ length: 28 }, () => {
    const cx = crypto.randomInt(4, width - 4);
    const cy = crypto.randomInt(4, height - 4);
    const r = (crypto.randomInt(6, 18) / 10).toFixed(1);
    return `<circle cx="${cx}" cy="${cy}" r="${r}" fill="rgba(15,118,110,0.22)"/>`;
  }).join('');

  const chars = code
    .split('')
    .map((ch, idx) => {
      const x = 18 + idx * 27;
      const y = crypto.randomInt(26, 34);
      const rot = crypto.randomInt(-18, 19);
      const color = palette[idx % palette.length];
      return `<text x="${x}" y="${y}" fill="${color}" font-family="monospace" font-size="22" font-weight="800" transform="rotate(${rot} ${x} ${y})">${ch}</text>`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="#f0fdf4"/>
        <stop offset="50%" stop-color="#ecfeff"/>
        <stop offset="100%" stop-color="#fefce8"/>
      </linearGradient>
    </defs>
    <rect width="${width}" height="${height}" fill="url(#bg)"/>
    ${dots}
    ${lines}
    ${chars}
  </svg>`;
}

export function createCaptchaChallenge() {
  const now = Date.now();
  for (const [id, entry] of captchaStore.entries()) {
    if (entry.expiresAt < now) captchaStore.delete(id);
  }

  const code = randomCode(6);
  const captchaId = crypto.randomUUID();
  captchaStore.set(captchaId, {
    code,
    expiresAt: now + CAPTCHA_TTL_MS,
  });

  return {
    captchaId,
    svg: renderCaptchaSvg(code),
    expiresInSeconds: CAPTCHA_TTL_MS / 1000,
  };
}

export function consumeCaptchaChallenge(captchaId, userInput) {
  if (!captchaId || !userInput) return false;
  const entry = captchaStore.get(captchaId);
  if (!entry) return false;
  captchaStore.delete(captchaId); // One-time use
  if (entry.expiresAt < Date.now()) return false;
  return entry.code === String(userInput).trim().toUpperCase();
}

export async function issueRealTimeOtp({
  contact,
  channel = 'phone',
  purpose = 'account',
  captchaId,
  captchaInput,
}) {
  if (!consumeCaptchaChallenge(captchaId, captchaInput)) {
    const err = new Error('CAPTCHA verification failed or expired. Please refresh and try again.');
    err.statusCode = 400;
    throw err;
  }

  const cleanContact =
    channel === 'phone'
      ? normalizeIndianPhone(contact)?.e164
      : String(contact || '').trim().toLowerCase();

  if (!cleanContact) {
    const err = new Error('Please enter a valid 10-digit Indian mobile number.');
    err.statusCode = 400;
    throw err;
  }

  const existing = otpStore.get(cleanContact);
  if (existing && Date.now() - existing.issuedAt < OTP_COOLDOWN_MS) {
    const wait = Math.ceil((OTP_COOLDOWN_MS - (Date.now() - existing.issuedAt)) / 1000);
    const err = new Error(`Please wait ${wait}s before requesting another OTP.`);
    err.statusCode = 429;
    throw err;
  }

  const otpCode = String(crypto.randomInt(100000, 1000000));
  const smsBody = `Your Vyaparo ${purpose} verification OTP is ${otpCode}. Valid for 5 minutes. Do not share with anyone.`;

  let delivery;
  try {
    if (channel === 'email') {
      delivery = await sendEmailOtp({ toEmail: cleanContact, otpCode, purpose });
    } else {
      delivery = await sendSmsMessage({
        toPhone: cleanContact,
        message: smsBody,
        otpCode,
      });
    }
  } catch (sendErr) {
    sendErr.statusCode = 503;
    throw sendErr;
  }

  otpStore.set(cleanContact, {
    hash: hashOtp(cleanContact, otpCode),
    expiresAt: Date.now() + OTP_TTL_MS,
    issuedAt: Date.now(),
    attempts: 0,
    channel,
  });

  // Security: NEVER return otpCode to the browser!
  return {
    sent: true,
    channel,
    destination: cleanContact,
    provider: delivery.provider,
    expiresInSeconds: OTP_TTL_MS / 1000,
  };
}

export function verifyRealTimeOtp({ contact, channel = 'phone', otp }) {
  const cleanContact =
    channel === 'phone'
      ? normalizeIndianPhone(contact)?.e164 || String(contact || '').trim()
      : String(contact || '').trim().toLowerCase();

  const record = otpStore.get(cleanContact);
  if (!record) {
    const err = new Error('No active OTP found for this number. Please request a new OTP.');
    err.statusCode = 400;
    throw err;
  }

  if (record.expiresAt < Date.now()) {
    otpStore.delete(cleanContact);
    const err = new Error('OTP has expired. Please request a fresh OTP.');
    err.statusCode = 400;
    throw err;
  }

  if (record.attempts >= MAX_OTP_ATTEMPTS) {
    otpStore.delete(cleanContact);
    const err = new Error('Too many failed attempts. Please request a new OTP.');
    err.statusCode = 429;
    throw err;
  }

  record.attempts += 1;
  const candidateHash = hashOtp(cleanContact, String(otp || '').trim());

  if (candidateHash !== record.hash) {
    const remaining = MAX_OTP_ATTEMPTS - record.attempts;
    const err = new Error(`Invalid OTP code. ${remaining} attempt(s) remaining.`);
    err.statusCode = 400;
    throw err;
  }

  otpStore.delete(cleanContact);
  const verificationToken = crypto.randomBytes(24).toString('hex');
  verifiedTokens.set(verificationToken, {
    contact: cleanContact,
    expiresAt: Date.now() + 30 * 60 * 1000,
  });

  return {
    verified: true,
    contact: cleanContact,
    verificationToken,
  };
}

export function validateVerificationToken(token) {
  if (!token) return null;
  const entry = verifiedTokens.get(token);
  if (!entry || entry.expiresAt < Date.now()) return null;
  return entry;
}
