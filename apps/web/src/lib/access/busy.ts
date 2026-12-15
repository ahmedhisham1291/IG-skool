// The answer of the route guard while Auth refuses to renew a session for load (docs/adr/0086):
// a short page that tries again by itself. No script, so the page's nonce covers its one style.

import { NextResponse } from 'next/server';

import { strings } from '@/strings';

/** Seconds before the page loads itself again; also its Retry-After. */
export const BUSY_RETRY_S = 10;

const escape = (text: string) =>
  text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function busyResponse(nonce: string | undefined): NextResponse {
  const t = strings.pages.busy;
  const style = nonce
    ? `<style nonce="${escape(nonce)}">body{font-family:system-ui,sans-serif;max-width:40rem;margin:4rem auto;padding:0 1.5rem;line-height:1.5}</style>`
    : '';
  const html = [
    '<!doctype html><html lang="en"><head><meta charset="utf-8">',
    '<meta name="viewport" content="width=device-width, initial-scale=1">',
    '<meta name="robots" content="noindex">',
    `<meta http-equiv="refresh" content="${BUSY_RETRY_S}">`,
    `<title>${escape(t.title)}</title>${style}</head>`,
    `<body><main><h1>${escape(t.title)}</h1><p>${escape(t.body)}</p>`,
    `<p><a href="">${escape(t.retry)}</a></p></main></body></html>`,
  ].join('');
  return new NextResponse(html, {
    status: 503,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'cache-control': 'private, no-store',
      'retry-after': String(BUSY_RETRY_S),
    },
  });
}
