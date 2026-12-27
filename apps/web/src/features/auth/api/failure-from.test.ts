import { AppError } from '@ig-skool/shared';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { logger } from '@/lib/logger';
import { showFailure } from '../model/failures';
import { failedAuthCall, failedCall, fault } from './failure-from';

vi.mock('server-only', () => ({}));

const sink = vi.fn();
beforeEach(() => {
  sink.mockReset();
  logger.setSink(sink);
});

/** What Supabase Auth answered in production on 27 December 2026. */
const WRONG_SECRET = {
  code: 'captcha_failed',
  status: 400,
  message: 'captcha protection: request disallowed (invalid-input-secret)',
};

describe('failedAuthCall', () => {
  it.each([
    [{ code: 'invalid_credentials', status: 400 }, 'invalid_credentials'],
    // None of these tells that the account exists.
    [{ code: 'user_not_found' }, 'invalid_credentials'],
    [{ code: 'user_banned' }, 'invalid_credentials'],
    [{ status: 400 }, 'invalid_credentials'],
    [{ code: 'otp_expired' }, 'code_expired'],
    [{ code: 'weak_password', reasons: ['length'] }, 'weak_password'],
    [{ code: 'weak_password', reasons: ['pwned'] }, 'leaked_password'],
    [{ code: 'current_password_mismatch', status: 400 }, 'current_wrong'],
    [{ code: 'reauthentication_needed', status: 400 }, 'reauthenticate'],
    [{ name: 'AuthSessionMissingError' }, 'session_expired'],
    [{ status: 429 }, 'rate_limited'],
    [{ name: 'AuthRetryableFetchError' }, 'unavailable'],
    [{ code: 'request_timeout', status: 504 }, 'unavailable'],
    [{ status: 500, message: 'Error sending confirmation email' }, 'email_failed'],
    [{ code: 'something_new', status: 500 }, 'internal'],
  ])('%j is %s', (error, failure) => {
    expect(failedAuthCall(error).failure).toBe(failure);
  });

  it('a wrong secret of ours is our fault: logged once, with the reference of the page', () => {
    const failed = failedAuthCall(WRONG_SECRET);
    expect(failed).toMatchObject({ failure: 'captcha_unavailable' });
    expect(sink.mock.calls).toEqual([
      ['error.shown', { reason: 'captcha_unavailable', shown: 'RC-201', ref: failed.ref }],
    ]);
    const shown = showFailure(failed);
    expect(shown.code).toBe(`RC-201-${failed.ref}`);
    expect(shown.message).toContain('trying again will not help');
    expect(shown.help).toContain('support@ig-skool.com');
    expect(JSON.stringify(shown)).not.toMatch(/secret|captcha protection/);
  });

  it("a visitor's bad pass asks to tick again, and is not logged", () => {
    for (const reason of ['invalid-input-response', 'timeout-or-duplicate']) {
      const message = `captcha protection: request disallowed (${reason})`;
      const failed = failedAuthCall({ ...WRONG_SECRET, message });
      expect(failed).toEqual({ ok: false, failure: 'captcha_failed' });
      expect(showFailure(failed).code).toBe('RC-101');
    }
    expect(sink).not.toHaveBeenCalled();
  });

  it('names the wait of a limit when Auth does', () => {
    const message = 'For security purposes, you can only request this after 130 seconds.';
    const failed = failedAuthCall({ code: 'over_email_send_rate_limit', status: 429, message });
    expect(failed).toEqual({ ok: false, failure: 'rate_limited', minutes: 3 });
    expect(showFailure(failed).message).toContain('Wait 3 minutes');
  });
});

describe('failedCall', () => {
  it.each([
    ['code_invalid', 'code_wrong'],
    ['code_locked', 'code_locked'],
    ['last_step', 'last_method'],
    ['phone_unsupported', 'phone_unsupported'],
    ['phone_taken', 'phone_taken'],
    ['not_configured', 'step_unavailable'],
    ['captcha_unavailable', 'captcha_unavailable'],
    ['email_failed', 'email_failed'],
    ['unavailable', 'unavailable'],
    ['conflict', 'internal'],
    // Only a call that sends a number says that the number is wrong (steps.test.ts).
    ['bad_request', 'internal'],
  ] as const)('%s is %s', (code, failure) => {
    expect(failedCall(new AppError(code)).failure).toBe(failure);
  });

  it('lets one call give a code another meaning', () => {
    const own = { unavailable: 'sign_up_unavailable' } as const;
    const failed = failedCall(new AppError('unavailable', 'status 404'), own);
    expect(showFailure(failed)).toMatchObject({
      message: 'Our sign-up service is being updated. Please try again in a few minutes.',
      code: `SU-201-${failed.ref}`,
    });
  });

  it('an unknown error keeps a code and a reference, and nothing of itself', () => {
    const failed = failedCall(new Error('duplicate key mona@example.com'));
    expect(showFailure(failed).code).toMatch(/^SV-203-[A-Z]{6}$/);
    expect(JSON.stringify(sink.mock.calls)).not.toContain('example.com');
  });
});

it('a server that is not set up is logged with a reference too', () => {
  const failed = fault('not_configured');
  expect(sink).toHaveBeenCalledWith('error.shown', {
    reason: 'not_configured',
    shown: 'SV-202',
    ref: failed.ref,
  });
});
