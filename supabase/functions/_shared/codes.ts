// One-time codes for a kid on a new device, and phone number masking.

export const CODE_TTL_MS = 10 * 60 * 1000;
export const CODE_MAX_TRIES = 5;
/** Sends of a code per kid (device-code) or per parent number (WhatsApp). */
export const CODE_SEND_LIMITS = [
  { max: 3, windowS: 15 * 60 },
  { max: 10, windowS: 24 * 60 * 60 },
] as const;

/** A uniformly random 6-digit code, from the platform's secure random source. */
export function generateCode(): string {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / 1_000_000) * 1_000_000;
  for (;;) {
    crypto.getRandomValues(buf);
    const n = buf[0] ?? 0;
    if (n < limit) return String(n % 1_000_000).padStart(6, '0');
  }
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

/**
 * HMAC-SHA-256 of the code, keyed by a server secret and bound to the kid. Only this hash is
 * stored: a plain hash of 6 digits could be reversed by trying all million codes.
 */
export async function hashCode(code: string, kidId: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(`device-code:${kidId}:${code}`)));
}

/** Compares two strings in time that does not depend on where they differ. */
export function timingSafeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/**
 * Masks a phone number for display: the country code and the last 4 digits, like
 * `+20 ••• ••• 4821`. Country codes of +1 and +7 have one digit; others are shown with two.
 */
export function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, '');
  if (digits.length < 7) return '••••';
  const cc =
    digits.startsWith('1') || digits.startsWith('7') ? digits.slice(0, 1) : digits.slice(0, 2);
  return `+${cc} ••• ••• ${digits.slice(-4)}`;
}

/** E.164 with the plus sign, as Twilio wants it. Supabase Auth stores phones without it. */
export function toE164(phone: string): string {
  return `+${phone.replace(/\D/g, '')}`;
}

/**
 * What kid_sessions stores for a device: the SHA-256 of the app's random install id. The id works
 * like a password for "the registered device", so nobody who reads the row (the kid, the parent,
 * an admin) learns a value that would let another phone pass as the registered one.
 */
export async function deviceKey(deviceId: string): Promise<string> {
  return toHex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(deviceId)));
}
