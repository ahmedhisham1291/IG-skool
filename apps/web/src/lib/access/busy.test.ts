import { describe, expect, it } from 'vitest';

import { STATIC_SECURITY_HEADERS } from '@/lib/security-headers';
import { strings } from '@/strings';
import { BUSY_RETRY_AFTER_CAP_S, BUSY_SPREAD_MAX_S, busyDelayS, busyResponse } from './busy';

describe('busyDelayS', () => {
  it('spreads the reload over 30 to 90 seconds', () => {
    expect(busyDelayS(null, () => 0)).toBe(30);
    expect(busyDelayS(null, () => 0.5)).toBe(60);
    expect(busyDelayS(null, () => 0.9999)).toBe(90);
  });

  it("waits at least Auth's Retry-After, cut to 5 minutes, plus the spread", () => {
    expect(busyDelayS(45, () => 0)).toBe(75);
    expect(busyDelayS(7200, () => 0.9999)).toBe(390);
  });
});

describe('busyResponse', () => {
  it('is a private, uncached, unindexed 503 that reloads itself', async () => {
    const response = busyResponse('sample nonce', 42);
    expect(response.status).toBe(503);
    expect(response.headers.get('cache-control')).toBe('private, no-store');
    expect(response.headers.get('retry-after')).toBe('42');
    const html = await response.text();
    expect(html).toContain('<meta name="robots" content="noindex">');
    expect(html).toContain('<meta http-equiv="refresh" content="42">');
    expect(html).toContain('<style nonce="sample nonce">');
    expect(html).toContain('<a href="">');
    expect(html).not.toContain('<script');
  });

  it('offers a sign-out that needs no script', async () => {
    const html = await busyResponse(undefined, 30).text();
    expect(html).toContain('<form method="post" action="/sign-out"><button type="submit">');
  });

  it('carries the security headers of every panel page', () => {
    const response = busyResponse(undefined, 30);
    for (const { key, value } of STATIC_SECURITY_HEADERS) {
      expect(response.headers.get(key)).toBe(value);
    }
  });

  it('says how long the wait can be', () => {
    expect(strings.pages.busy.body).toContain('within seven minutes');
    expect(BUSY_RETRY_AFTER_CAP_S + BUSY_SPREAD_MAX_S).toBeLessThanOrEqual(7 * 60);
  });

  it('has no style without a nonce', async () => {
    expect(await busyResponse(undefined, 30).text()).not.toContain('<style');
  });
});
