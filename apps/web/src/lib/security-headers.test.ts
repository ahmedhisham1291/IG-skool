import { describe, expect, it } from 'vitest';
import {
  LAB_CSP,
  STATIC_SECURITY_HEADERS,
  buildCsp,
  createNonce,
  isLabPath,
} from './security-headers';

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

  it('lets the page reach the Supabase origin only, without its path, and Mux', () => {
    const csp = buildCsp({ ...base, supabaseUrl: 'https://abc.supabase.co/rest/v1' });
    expect(csp).toContain("connect-src 'self' https://abc.supabase.co https://*.mux.com;");
    expect(csp).toContain(
      "img-src 'self' data: blob: https://abc.supabase.co https://image.mux.com;",
    );
  });

  it('allows Mux only where the video upload and preview need it', () => {
    const csp = buildCsp(base);
    expect(csp).toContain("connect-src 'self' https://*.mux.com;");
    expect(csp).toContain("media-src 'self' blob: https://*.mux.com;");
    expect(csp).toContain("img-src 'self' data: blob: https://image.mux.com;");
    expect(csp).toContain("frame-src 'none'");
    expect(csp).not.toMatch(/script-src[^;]*mux/);
  });

  it('allows only the Turnstile frame, and only when Turnstile is configured', () => {
    expect(buildCsp(base)).toContain("frame-src 'none'");
    const csp = buildCsp({ ...base, turnstile: true });
    expect(csp).toContain('frame-src https://challenges.cloudflare.com;');
    expect(csp).not.toContain('unsafe-inline');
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

describe('the emailed link page (review E-2)', () => {
  it('sends no Referer from /auth/confirm, whose address carries a one-time token', async () => {
    const config = (await import('../../next.config')).default;
    const rules = (await config.headers?.()) ?? [];
    const policy = (path: string) =>
      rules
        .filter((r) => r.source === path || r.source === '/:path*')
        .flatMap((r) => r.headers)
        .filter((h) => h.key === 'Referrer-Policy')
        .at(-1)?.value;
    expect(policy('/auth/confirm')).toBe('no-referrer');
    expect(policy('/sign-in')).toBe('strict-origin-when-cross-origin');
  });
});

describe('lab pages', () => {
  it('may be framed by the panel only at the lab path', () => {
    const csp = buildCsp({
      nonce: 'n',
      dev: false,
      upgradeInsecure: true,
      labOrigin: 'https://panel.example.com',
    });
    expect(csp).toContain('frame-src https://panel.example.com/admin/content/labs/;');
    expect(isLabPath('/admin/content/labs/y8-1-3-square-cube-roots')).toBe(true);
    expect(isLabPath('/admin/content/lessons/x/preview')).toBe(false);
  });

  it('have a policy with no network, no nonce and a sandbox', () => {
    expect(LAB_CSP).toContain("default-src 'none'");
    expect(LAB_CSP).toContain("script-src 'unsafe-inline'");
    expect(LAB_CSP).toContain('img-src data:');
    expect(LAB_CSP).toContain("frame-ancestors 'self'");
    expect(LAB_CSP).toContain('sandbox allow-scripts');
    expect(LAB_CSP).not.toMatch(/connect-src|https?:|'self' 'unsafe|allow-same-origin/);
  });
});
