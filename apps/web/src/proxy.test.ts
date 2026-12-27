import { unstable_doesMiddlewareMatch } from 'next/experimental/testing/server';
import { describe, expect, it, vi } from 'vitest';

// The proxy is the one place for the Content-Security-Policy and the idle sign-out (adr 0049):
// it runs on every path but the named ones Next serves without it. A route whose last segment
// looks like a file name ("x.png" in [subjectId]) still renders a page and runs its actions.
vi.mock('@/lib/access/guard', () => ({ guardRequest: vi.fn() }));
vi.mock('@/lib/env', () => ({ env: { supabase: null, turnstile: null } }));

const { config } = await import('./proxy');

function runsOn(url: string): boolean {
  return unstable_doesMiddlewareMatch({ config, url });
}

describe('proxy matcher', () => {
  it.each([
    '/admin/content/x.png',
    '/teacher/classes/a.svg',
    '/x.woff2',
    '/admin/x.ico',
    '/admin/content',
    '/',
    '/favicon.ico/x',
    '/api/health/x',
    '/_next/staticx',
    '/.well-known/security.txt/x',
    '/.well-known/other',
  ])('runs on %s', (path) => {
    expect(runsOn(`http://panel.test${path}`)).toBe(true);
  });

  it.each([
    '/_next/static/chunk.js',
    '/_next/static/media/font.woff2',
    '/_next/image',
    '/favicon.ico',
    '/robots.txt',
    '/.well-known/security.txt',
    '/api/health',
  ])('skips %s', (path) => {
    expect(runsOn(`http://panel.test${path}`)).toBe(false);
  });
});
