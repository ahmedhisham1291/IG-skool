// One-time kid sign-in codes (adr 0025), constant-time comparison, and phone number masking.

/** Codes made by device-code per kid. */
export const CODE_SEND_LIMITS = [
  { max: 3, windowS: 15 * 60 },
  { max: 10, windowS: 24 * 60 * 60 },
] as const;

const KID_CODE_SPACE = 100_000_000;

/**
 * A uniformly random 8-digit kid code from the platform's secure random source. Values at or
 * above the largest multiple of 10^8 below 2^32 are drawn again, so no code is more likely.
 * `random` is for tests of the bounds.
 */
export function generateKidCode(
  random: (buf: Uint32Array) => void = (buf) => crypto.getRandomValues(buf),
): string {
  const buf = new Uint32Array(1);
  const limit = Math.floor(0x100000000 / KID_CODE_SPACE) * KID_CODE_SPACE;
  for (;;) {
    random(buf);
    const n = buf[0] ?? 0;
    if (n < limit) return String(n % KID_CODE_SPACE).padStart(8, '0');
  }
}

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

async function hmac(key: BufferSource, message: string): Promise<ArrayBuffer> {
  const k = await crypto.subtle.importKey('raw', key, { name: 'HMAC', hash: 'SHA-256' }, false, [
    'sign',
  ]);
  return crypto.subtle.sign('HMAC', k, new TextEncoder().encode(message));
}

/**
 * The stored form of a kid code: HMAC-SHA-256 keyed by a key derived from a server secret the
 * functions already hold (the service role key), never stored in the database. It is the same
 * for the same code, so a code can be found by itself; without the key the 10^8 codes cannot be
 * tried against a leaked table. When the secret rotates, live codes (10 minutes at most) stop
 * working and the parent makes a new one.
 */
export async function kidCodeHash(code: string, secret: string): Promise<string> {
  const key = await hmac(new TextEncoder().encode(secret), 'ig-skool kid code key v1');
  return toHex(await hmac(key, `kid-code:v1:${code}`));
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
