import { describe, expect, it } from 'vitest';
import { STATIC_SECURITY_HEADERS, buildCsp, createNonce } from './security-headers';

describe('buildCsp', () => {
  const base = { nonce: 'abc123', dev: false, upgradeInsecure: true };

  it('allows scripts only with the nonce and never inline or eval in production', () => {
    const csp = buildCsp(base);
    expect(csp).toContain("script-src 'self' 'nonce-abc123' 'strict-dynamic'");
    expect(csp).not.toContain('unsafe-inline');
    expect(csp).not.toContain('unsafe-eval');
  });

  it('forbids framing, plugins and foreign forms', () => {
    const csp = buildCsp(base);
    expect(csp).toContain("frame-ancestors 'none'");
    expect(csp).toContain("object-src 'none'");
    expect(csp).toContain("form-action 'self'");
    expect(csp).toContain("base-uri 'self'");
  });

  it('adds eval only in development, for React debugging', () => {
    expect(buildCsp({ ...base, dev: true })).toContain("'unsafe-eval'");
  });

  it('lets the page reach the Supabase origin only, without its path', () => {
    const csp = buildCsp({ ...base, supabaseUrl: 'https://abc.supabase.co/rest/v1' });
    expect(csp).toContain("connect-src 'self' https://abc.supabase.co;");
    expect(csp).toContain("img-src 'self' data: blob: https://abc.supabase.co;");
  });

  it('upgrades insecure requests only when asked', () => {
    expect(buildCsp(base)).toContain('upgrade-insecure-requests');
    expect(buildCsp({ ...base, upgradeInsecure: false })).not.toContain(
      'upgrade-insecure-requests',
    );
  });
});

describe('createNonce', () => {
  it('makes a new base64 value each time', () => {
    const a = createNonce();
    expect(a).toMatch(/^[A-Za-z0-9+/]+=*$/);
    expect(a.length).toBeGreaterThanOrEqual(22);
    expect(createNonce()).not.toBe(a);
  });
});

describe('STATIC_SECURITY_HEADERS', () => {
  it('includes HSTS, no framing and noindex', () => {
    const keys = STATIC_SECURITY_HEADERS.map((h) => h.key);
    expect(keys).toEqual(
      expect.arrayContaining(['Strict-Transport-Security', 'X-Frame-Options', 'X-Robots-Tag']),
    );
  });
});
