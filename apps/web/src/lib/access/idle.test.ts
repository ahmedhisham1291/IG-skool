import { describe, expect, it } from 'vitest';
import { IDLE_TIMEOUT_MS, isIdleExpired, seenCookieValue } from './idle';

const now = 1_800_000_000_000;

describe('isIdleExpired', () => {
  it('keeps a session seen within 30 minutes', () => {
    expect(isIdleExpired(seenCookieValue(now - IDLE_TIMEOUT_MS + 1000), now)).toBe(false);
  });

  it('ends a session quiet for more than 30 minutes', () => {
    expect(isIdleExpired(seenCookieValue(now - IDLE_TIMEOUT_MS - 1), now)).toBe(true);
  });

  it('treats a missing, unreadable or future value as idle', () => {
    expect(isIdleExpired(undefined, now)).toBe(true);
    expect(isIdleExpired('yesterday', now)).toBe(true);
    expect(isIdleExpired(seenCookieValue(now + 10 * 60 * 1000), now)).toBe(true);
  });

  it('allows a small clock skew', () => {
    expect(isIdleExpired(seenCookieValue(now + 30 * 1000), now)).toBe(false);
  });
});
