// Verifies an RS256 JWT with a public key, as Mux does, so the tests check real signatures.

function fromBase64Url(text: string): Uint8Array<ArrayBuffer> {
  const b64 = text.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(b64 + '='.repeat((4 - (b64.length % 4)) % 4)), (c) =>
    c.charCodeAt(0),
  );
}

export async function verifyJwt(
  token: string,
  publicKeyPem: string,
): Promise<{ header: Record<string, unknown>; claims: Record<string, unknown> }> {
  const [h, c, s] = token.split('.');
  if (!h || !c || !s) throw new Error('not a JWT');
  const der = fromBase64Url(
    publicKeyPem.replace(/-----(BEGIN|END) PUBLIC KEY-----/g, '').replace(/\s+/g, ''),
  );
  const key = await crypto.subtle.importKey(
    'spki',
    der,
    { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' },
    false,
    ['verify'],
  );
  const ok = await crypto.subtle.verify(
    'RSASSA-PKCS1-v1_5',
    key,
    fromBase64Url(s),
    new TextEncoder().encode(`${h}.${c}`),
  );
  if (!ok) throw new Error('bad signature');
  const decode = (part: string) => JSON.parse(new TextDecoder().decode(fromBase64Url(part)));
  return { header: decode(h), claims: decode(c) };
}
