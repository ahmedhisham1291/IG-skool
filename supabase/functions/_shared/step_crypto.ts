// Authenticator secrets at rest: AES-256-GCM under SECOND_STEP_KEY (32 random bytes, base64),
// with a fresh random 96-bit nonce per record. The stored text is `v1.<nonce>.<ciphertext>` in
// base64. The user id is bound as additional data, so a row copied to another user does not open.

function toB64(bytes: Uint8Array): string {
  let text = '';
  for (const b of bytes) text += String.fromCharCode(b);
  return btoa(text);
}

function fromB64(text: string): Uint8Array<ArrayBuffer> {
  return Uint8Array.from(atob(text), (c) => c.charCodeAt(0));
}

/** The key from its base64 form; throws when it is not 32 bytes. */
export async function importStepKey(base64: string): Promise<CryptoKey> {
  let raw: Uint8Array<ArrayBuffer>;
  try {
    raw = fromB64(base64.trim());
  } catch {
    throw new Error('step_crypto.key: SECOND_STEP_KEY is not base64');
  }
  if (raw.byteLength !== 32) throw new Error('step_crypto.key: SECOND_STEP_KEY must be 32 bytes');
  return await crypto.subtle.importKey('raw', raw, { name: 'AES-GCM' }, false, [
    'encrypt',
    'decrypt',
  ]);
}

export async function sealSecret(
  key: CryptoKey,
  userId: string,
  secret: Uint8Array<ArrayBuffer>,
): Promise<string> {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const data = new TextEncoder().encode(userId);
  const sealed = await crypto.subtle.encrypt(
    { name: 'AES-GCM', iv, additionalData: data },
    key,
    secret,
  );
  return `v1.${toB64(iv)}.${toB64(new Uint8Array(sealed))}`;
}

export async function openSecret(
  key: CryptoKey,
  userId: string,
  stored: string,
): Promise<Uint8Array<ArrayBuffer>> {
  const [version, iv, body] = stored.split('.');
  if (version !== 'v1' || !iv || !body) throw new Error('step_crypto.open: unknown format');
  const plain = await crypto.subtle.decrypt(
    { name: 'AES-GCM', iv: fromB64(iv), additionalData: new TextEncoder().encode(userId) },
    key,
    fromB64(body),
  );
  return new Uint8Array(plain);
}
