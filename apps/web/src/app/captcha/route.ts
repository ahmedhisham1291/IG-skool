import type { NextRequest } from 'next/server';

import { captchaPage, getTurnstileSiteKey } from '@/features/auth';

/**
 * The robot check the phone app shows in a WebView. A route, not a page: a React page brings the
 * website's scripts along, and a person signing in waits for them (docs/adr/0155).
 */
export function GET(request: NextRequest): Response {
  // The proxy makes the nonce and sends the policy that carries it.
  const nonce = request.headers.get('x-nonce') ?? '';
  const html = captchaPage({ siteKey: getTurnstileSiteKey(), nonce });
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
