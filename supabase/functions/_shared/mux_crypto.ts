// The two cryptographic checks of the Mux integration, on Web Crypto only:
// - verifyMuxSignature: the `Mux-Signature: t=<unix s>,v1=<hex>` header of a webhook, an
//   HMAC-SHA-256 of `<t>.<raw body>` keyed by the webhook secret, within a time tolerance.
// - MuxSigner: RS256 JWTs for signed playback (`aud` v) and thumbnails (`aud` t), with the
//   signing key id in the header, the playback id in `sub` and the expiry in `exp`.
import { timingSafeEqual } from './codes.ts';

/** How far a webhook's timestamp may be from now, in seconds (Mux's SDKs use 5 minutes). */
export const WEBHOOK_TOLERANCE_S = 300;

const enc = new TextEncoder();

function toHex(bytes: ArrayBuffer): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, '0')).join('');
}

export async function hmacSha256Hex(secret: string, message: string): Promise<string> {
  const key = await crypto.subtle.importKey(
    'raw',
    enc.encode(secret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  return toHex(await crypto.subtle.sign('HMAC', key, enc.encode(message)));
}

/** True when the header carries a valid v1 signature of the body with a fresh timestamp. */
export async function verifyMuxSignature(
  header: string | null,
  rawBody: string,
  secret: string,
  now: Date,
  toleranceS = WEBHOOK_TOLERANCE_S,
): Promise<boolean> {
  if (!header || header.length > 1000) return false;
  let timestamp: string | null = null;
  const signatures: string[] = [];
  for (const part of header.split(',')) {
    const [key, value] = part.trim().split('=', 2);
    if (key === 't' && value) timestamp = value;
    if (key === 'v1' && value) signatures.push(value.toLowerCase());
  }
  if (!timestamp || !/^\d{1,12}$/.test(timestamp) || signatures.length === 0) return false;
  if (Math.abs(now.getTime() / 1000 - Number(timestamp)) > toleranceS) return false;
  const expected = await hmacSha256Hex(secret, `${timestamp}.${rawBody}`);
  return signatures.some((s) => timingSafeEqual(s, expected));
}

// JWT -------------------------------------------------------------------------------------------

export type MuxAudience = 'v' | 't';

export interface PlaybackSigner {
  /** A token for one playback id and audience that expires at `expiresAt`. */
  sign(playbackId: string, audience: MuxAudience, expiresAt: Date): Promise<string>;
}

function base64Url(bytes: Uint8Array): string {
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function derLength(n: number): number[] {
  if (n < 0x80) return [n];
  const out: number[] = [];
  for (let v = n; v > 0; v >>= 8) out.unshift(v & 0xff);
  return [0x80 | out.length, ...out];
}

/** Wraps a PKCS#1 RSAPrivateKey in a PKCS#8 PrivateKeyInfo, the form Web Crypto imports. */
export function pkcs1ToPkcs8(pkcs1: Uint8Array): Uint8Array<ArrayBuffer> {
  const version = [0x02, 0x01, 0x00];
  // SEQUENCE { OID 1.2.840.113549.1.1.1 rsaEncryption, NULL }
  const algorithm = [
    0x30, 0x0d, 0x06, 0x09, 0x2a, 0x86, 0x48, 0x86, 0xf7, 0x0d, 0x01, 0x01, 0x01, 0x05, 0x00,
  ];
  const octet = [0x04, ...derLength(pkcs1.length)];
  const bodyLength = version.length + algorithm.length + octet.length + pkcs1.length;
  const head = [0x30, ...derLength(bodyLength), ...version, ...algorithm, ...octet];
  const out = new Uint8Array(head.length + pkcs1.length);
  out.set(head, 0);
  out.set(pkcs1, head.length);
  return out;
}

function decodeBase64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text.replace(/\s+/g, '')), (c) => c.charCodeAt(0));
}

/**
 * Reads the signing key as Mux gives it: base64 of a PEM file. A plain PEM is accepted too.
 * Both `RSA PRIVATE KEY` (PKCS#1) and `PRIVATE KEY` (PKCS#8) blocks work.
 */
export async function importMuxPrivateKey(value: string): Promise<CryptoKey> {
  const pem = value.includes('-----BEGIN') ? value : new TextDecoder().decode(decodeBase64(value));
  const match = /-----BEGIN (RSA )?PRIVATE KEY-----([\s\S]+?)-----END (RSA )?PRIVATE KEY-----/.exec(
    pem,
  );
  if (!match?.[2]) throw new Error('The Mux signing key is not a PEM private key.');
  const der = decodeBase64(match[2]);
  const pkcs8 = match[1] ? pkcs1ToPkcs8(der) : der;
  return await crypto.subtle.importKey(
    'pkcs8',
    pkcs8,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['sign'],
  );
}

export class MuxSigner implements PlaybackSigner {
  readonly #keyId: string;
  readonly #key: Promise<CryptoKey>;

  constructor(keyId: string, privateKey: string) {
    this.#keyId = keyId;
    this.#key = importMuxPrivateKey(privateKey);
    // Report a bad key when a token is asked for, not as an unhandled rejection at start-up.
    this.#key.catch(() => undefined);
  }

  async sign(playbackId: string, audience: MuxAudience, expiresAt: Date): Promise<string> {
    const header = { alg: 'RS256', typ: 'JWT', kid: this.#keyId };
    const claims = { sub: playbackId, aud: audience, exp: Math.floor(expiresAt.getTime() / 1000) };
    const input = `${base64Url(enc.encode(JSON.stringify(header)))}.${base64Url(
      enc.encode(JSON.stringify(claims)),
    )}`;
    const signature = await crypto.subtle.sign(
      'RSASSA-PKCS1-v1_5',
      await this.#key,
      enc.encode(input),
    );
    return `${input}.${base64Url(new Uint8Array(signature))}`;
  }
}
