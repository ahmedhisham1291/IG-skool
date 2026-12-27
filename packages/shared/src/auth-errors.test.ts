import { describe, expect, it } from 'vitest';
import { authServiceError, isTurnstileFault } from './auth-errors.ts';
import { fromFailedAnswer } from './errors.ts';

const disallowed = (reason: string) => ({
  code: 'captcha_failed',
  status: 400,
  message: `captcha protection: request disallowed (${reason})`,
});

describe('authServiceError', () => {
  it.each([
    [disallowed('invalid-input-secret'), 'captcha_unavailable'],
    [disallowed('missing-input-secret'), 'captcha_unavailable'],
    [disallowed('internal-error'), 'captcha_unavailable'],
    [disallowed('invalid-input-response'), 'captcha_failed'],
    [disallowed('timeout-or-duplicate'), 'captcha_failed'],
    [
      { code: 'unexpected_failure', status: 500, message: 'captcha verification process failed' },
      'captcha_unavailable',
    ],
    [{ status: 500, message: 'Error sending recovery email' }, 'email_failed'],
    [{ status: 503 }, 'unavailable'],
    [{ code: 'over_request_rate_limit', status: 429 }, 'rate_limited'],
  ])('%j is %s', (error, code) => {
    const mapped = authServiceError(error);
    expect(mapped?.code).toBe(code);
    // Nothing of Auth's own words goes on.
    expect(mapped?.message).not.toContain('disallowed');
  });

  it('leaves what is about the account or unknown to the caller', () => {
    expect(authServiceError({ code: 'invalid_credentials', status: 400 })).toBeNull();
    expect(authServiceError({ code: 'something_new', status: 500 })).toBeNull();
    expect(authServiceError({})).toBeNull();
  });

  it('reads the wait of a limit', () => {
    const message = 'you can only request this after 43 seconds';
    expect(authServiceError({ status: 429, message })?.retryAfterS).toBe(43);
    expect(authServiceError({ status: 429 })?.retryAfterS).toBeUndefined();
  });
});

it('a pass that is only wrong is not our fault', () => {
  expect(isTurnstileFault('invalid-input-response')).toBe(false);
});

describe('fromFailedAnswer', () => {
  it('a function that is missing or down is unavailable', () => {
    const body = { code: 'NOT_FOUND', message: 'Requested function was not found' };
    expect(fromFailedAnswer({ status: 404, body }).code).toBe('unavailable');
    expect(fromFailedAnswer({ status: 503, body: undefined }).code).toBe('unavailable');
  });

  it("our own body decides, a 404 of ours included, and an odd answer is 'internal'", () => {
    const body = { error: { code: 'not_found', message: 'x' } };
    expect(fromFailedAnswer({ status: 404, body }).code).toBe('not_found');
    expect(fromFailedAnswer({ status: 400, body: 'odd' }).code).toBe('internal');
  });

  it('a limit of the gateway keeps its wait', () => {
    const limited = fromFailedAnswer({ status: 429, body: null, retryAfter: '90' });
    expect(limited).toMatchObject({ code: 'rate_limited', retryAfterS: 90 });
  });
});
