// The answer of the route guard while Auth refuses to renew a session for load (docs/adr/0086):
// a short page that tries again by itself after a spread-out delay. No script, so the page's nonce covers its one style.

import { NextResponse } from 'next/server';

import { STATIC_SECURITY_HEADERS } from '@/lib/security-headers';
import { strings } from '@/strings';
import { ROUTES } from './routes';

/** The random spread of the reload, in seconds, so waiting tabs do not refresh together. */
export const BUSY_SPREAD_MIN_S = 30;
export const BUSY_SPREAD_MAX_S = 90;
/** Auth's Retry-After counts up to this many seconds. */
export const BUSY_RETRY_AFTER_CAP_S = 300;

/**
 * Seconds before the busy page loads itself again (also its Retry-After): Auth's Retry-After, cut
 * to the cap, plus a random 30 to 90 seconds.
 */
export function busyDelayS(retryAfterS: number | null, random: () => number = Math.random): number {
  const floor = Math.min(retryAfterS ?? 0, BUSY_RETRY_AFTER_CAP_S);
  const spread = BUSY_SPREAD_MAX_S - BUSY_SPREAD_MIN_S;
  return floor + BUSY_SPREAD_MIN_S + Math.min(spread, Math.floor(random() * (spread + 1)));
}

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function busyResponse(nonce: string | undefined, delayS: number): NextResponse {
  const t = strings.pages.busy;
  const style = nonce
    ? `<style nonce="${escape(nonce)}">body{font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.5rem;line-height:1.5}</style>`
    : '';
  const html = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    `<meta http-equiv="refresh" content="${delayS}">`,
    `<title>${escape(t.title)}</title>${style}</head>`,
    `<body><main><h1>${escape(t.title)}</h1><p>${escape(t.body)}</p>`,
    `<p><a href="">${escape(t.retry)}</a></p>`,
    `<form method="post" action="${ROUTES.signOut}"><button type="submit">${escape(t.signOut)}</button></form>`,
    '</main></body></html>',
  ].join('');
  // The proxy answers this page itself: it carries the panel's headers for every page too.
  const headers = new Headers(
    STATIC_SECURITY_HEADERS.map(({ key, value }): [string, string] => [key, value]),
  );
  headers.set('content-type', 'text/html; charset=utf-8');
  headers.set('cache-control', 'private, no-store');
  headers.set('retry-after', String(delayS));
  return new NextResponse(html, { status: 503, headers });
}
