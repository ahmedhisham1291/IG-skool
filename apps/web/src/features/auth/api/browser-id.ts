// A random id of this browser, so that a parent is told only of a sign-in from one not seen before
// (docs/adr/0132). A first-party cookie the page cannot read; it names no person, opens nothing,
// and the server keeps only its hash.
import 'server-only';
import { randomUUID } from 'node:crypto';
import { cookies } from 'next/headers';

const NAME = 'ig-browser';
const UUID = /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/;

export async function browserId(): Promise<string> {
  const jar = await cookies();
  const kept = jar.get(NAME)?.value ?? '';
  const id = UUID.test(kept) ? kept : randomUUID();
  jar.set(NAME, id, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 365 * 24 * 3600,
    path: '/',
  });
  return id;
}
