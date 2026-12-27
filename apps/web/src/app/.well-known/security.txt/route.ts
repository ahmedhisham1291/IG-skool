// Where to report a security flaw (RFC 9116). Public by name: the proxy skips this path, so no
// session is read. The text is made on request so that its expiry never lapses.

import { connection } from 'next/server';

import { securityTxt } from '@/lib/security-txt';

export async function GET() {
  await connection();
  return new Response(securityTxt(new Date()), {
    headers: {
      'content-type': 'text/plain; charset=utf-8',
      'cache-control': 'public, max-age=86400',
    },
  });
}
