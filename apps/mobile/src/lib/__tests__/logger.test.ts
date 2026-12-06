import { logger, REDACTED, sanitize } from '../logger';

describe('logger', () => {
  it('keeps only the allowed fields', () => {
    expect(
      sanitize({ reason: 'code_expired', status: 410, where: 'verify', name: 'AuthError' }),
    ).toEqual({
      reason: 'code_expired',
      status: 410,
      where: 'verify',
      name: 'AuthError',
    });
    expect(sanitize({ message: 'Invalid login for someone', response: { a: 1 } })).toEqual({});
  });

  it('redacts any field that names a secret or personal data', () => {
    const fields = sanitize({
      access_token: 'eyJ.x.y',
      refresh_token: 'r',
      client_secret: 's',
      password: 'p',
      code: '123456',
      Authorization: 'Bearer x',
      cookie: 'c',
      phone: '+201001234567',
      email: 'someone@example.com',
      apiKey: 'k',
      session: {},
    });
    expect(Object.values(fields).every((value) => value === REDACTED)).toBe(true);
    expect(Object.keys(fields)).toHaveLength(11);
  });

  it('shortens long values and skips non-plain ones', () => {
    const long = sanitize({ where: 'x'.repeat(200) });
    expect(String(long.where).length).toBeLessThanOrEqual(81);
    expect(sanitize({ name: { nested: true } })).toEqual({});
    expect(sanitize(undefined)).toEqual({});
  });

  it('sends the sanitised context to its sink', () => {
    const sink = jest.fn();
    logger.setSink(sink);
    logger.error('Sign-in failed', { reason: 'internal', ...({ token: 'abc' } as object) });
    expect(sink).toHaveBeenCalledWith('Sign-in failed', { reason: 'internal', token: REDACTED });
  });
});
