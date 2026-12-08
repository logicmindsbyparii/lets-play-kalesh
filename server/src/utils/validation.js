import { config } from '../config.js';

const NAME_RE = /^[\p{L}\p{M} .'-]{2,80}$/u;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeName(raw) {
  const name = String(raw ?? '').replace(/\s+/g, ' ').trim();
  return NAME_RE.test(name) ? name : null;
}

export function normalizeEmail(raw) {
  const email = String(raw ?? '').trim().toLowerCase();
  return email.length <= 254 && EMAIL_RE.test(email) ? email : null;
}

/**
 * Normalises a mobile / WhatsApp number to +<country><number>.
 * A plain 10-digit number is treated as a local number in DEFAULT_COUNTRY_CODE (India = 91).
 */
export function normalizeMobile(raw, cc = config.defaultCountryCode) {
  let s = String(raw ?? '').replace(/[\s\-().]/g, '');
  if (s.startsWith('00')) s = `+${s.slice(2)}`;

  let e164 = null;
  if (/^\+\d{8,15}$/.test(s)) e164 = s;
  else if (/^\d{10}$/.test(s)) e164 = `+${cc}${s}`;
  else if (/^0\d{10}$/.test(s)) e164 = `+${cc}${s.slice(1)}`;
  else if (/^\d{11,15}$/.test(s) && s.startsWith(cc)) e164 = `+${s}`;
  if (!e164) return null;

  // Indian mobile numbers: 10 digits starting with 6–9.
  if (e164.startsWith('+91') && !/^\+91[6-9]\d{9}$/.test(e164)) return null;
  return e164;
}

export function validateRegistration(body = {}) {
  const errors = {};
  const name = normalizeName(body.name);
  const mobile = normalizeMobile(body.mobile);
  const email = normalizeEmail(body.email);

  if (!String(body.name ?? '').trim()) errors.name = 'Please enter your name.';
  else if (!name) errors.name = 'Please enter a valid name (letters only, 2–80 characters).';

  if (!String(body.mobile ?? '').trim()) errors.mobile = 'Please enter your mobile / WhatsApp number.';
  else if (!mobile) errors.mobile = 'Please enter a valid mobile number.';

  if (!String(body.email ?? '').trim()) errors.email = 'Please enter your email address.';
  else if (!email) errors.email = 'Please enter a valid email address.';

  return { errors, value: { name, mobile, email }, valid: Object.keys(errors).length === 0 };
}

export function escapeRegex(s) {
  return String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** "+919876543210" → "+91 98765 43210"; other countries → "+<digits>" unchanged. */
export function formatMobile(e164) {
  const m = /^\+91(\d{5})(\d{5})$/.exec(e164 || '');
  return m ? `+91 ${m[1]} ${m[2]}` : e164;
}
