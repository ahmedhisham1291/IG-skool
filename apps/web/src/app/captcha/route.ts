import { turnstileSiteKeySchema } from '@ig-skool/shared';
import type { NextRequest } from 'next/server';

import { captchaPage, getTurnstileSiteKey } from '@/features/auth';

/**
 * The robot check the phone app shows in a WebView. A route, not a page: a React page brings the
 * website's scripts along, and a person signing in waits for them (docs/adr/0155).
 */
export function GET(request: NextRequest): Response {
  // The phone app may name its own site key (hostname-bound, public); otherwise the panel's.
  const asked = turnstileSiteKeySchema.safeParse(request.nextUrl.searchParams.get('sitekey'));
  const panelKey = getTurnstileSiteKey();
  const siteKey = panelKey ? (asked.success ? asked.data : panelKey) : null;
  // The proxy makes the nonce and sends the policy that carries it.
  const html = captchaPage({ siteKey, nonce: request.headers.get('x-nonce') ?? '' });
  return new Response(html, {
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  });
}
