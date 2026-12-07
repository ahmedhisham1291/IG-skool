import { afterEach, describe, expect, it, vi } from 'vitest';
import { logger, REDACTED, sanitize } from './logger';

describe('logger', () => {
  afterEach(() => logger.setSink(() => undefined));

  it('keeps only the allowed fields', () => {
    expect(
      sanitize({ reason: 'internal', status: 500, where: 'guard', name: 'AuthError' }),
    ).toEqual({ reason: 'internal', status: 500, where: 'guard', name: 'AuthError' });
    expect(sanitize({ message: 'Invalid login for someone', response: { a: 1 } })).toEqual({});
  });

  it('redacts any field that names a secret or personal data', () => {
    const fields = sanitize({
      access_token: 'a',
      password: 'p',
      code: '123456',
      captchaToken: 't',
      cookie: 'c',
      phone: '+201001234567',
      email: 'someone at example',
      apiKey: 'k',
    });
    expect(Object.values(fields).every((value) => value === REDACTED)).toBe(true);
    expect(Object.keys(fields)).toHaveLength(8);
  });

  it('shortens long values and skips nested ones', () => {
    expect(String(sanitize({ where: 'x'.repeat(200) }).where).length).toBeLessThanOrEqual(81);
    expect(sanitize({ name: { nested: true } })).toEqual({});
  });

  it('sends only the sanitised context to its sink', () => {
    const sink = vi.fn();
    logger.setSink(sink);
    logger.error('Sign-in failed', {
      reason: 'internal',
      ...({ token: 'abc', raw: 'x' } as object),
    });
    expect(sink).toHaveBeenCalledWith('Sign-in failed', { reason: 'internal', token: REDACTED });
  });
});
