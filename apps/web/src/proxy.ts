// Runs before every request (Next.js "proxy", formerly middleware): a fresh CSP nonce, the session
// refresh and the route guard. The matcher skips only what Next serves by name without a page:
// the build's static files, the image optimizer, the favicon, robots.txt, security.txt and
// /api/health (for an uptime monitor). Nothing is skipped by its extension: a route segment may end in ".png" and
// still render a page and run its actions (docs/adr/0049, addendum of 20 Dec).

import type { NextRequest } from 'next/server';

import { guardRequest } from '@/lib/access/guard';
import { env } from '@/lib/env';
import { LAB_CSP, buildCsp, createNonce, isLabPath } from '@/lib/security-headers';

export async function proxy(request: NextRequest) {
  const nonce = createNonce();
  // A bundled lab (lesson preview) has its own strict policy with no nonce (docs/adr/0034).
  const csp = isLabPath(request.nextUrl.pathname)
    ? LAB_CSP
    : buildCsp({
        nonce,
        dev: process.env.NODE_ENV === 'development',
        supabaseUrl: env.supabase?.url,
        turnstile: env.turnstile !== null,
        upgradeInsecure: request.nextUrl.protocol === 'https:',
        labOrigin: request.nextUrl.origin,
      });
  // Next.js reads the nonce from the request's CSP header and puts it on its own scripts.
  const response = await guardRequest(request, {
    'x-nonce': nonce,
    'Content-Security-Policy': csp,
  });
  response.headers.set('Content-Security-Policy', csp);
  return response;
}

export const config = {
  matcher: [
    '/((?!_next/static/|_next/image$|favicon\\.ico$|robots\\.txt$|\\.well-known/security\\.txt$|api/health$).*)',
  ],
};
