import { AppError } from '@ig-skool/shared';
import { FunctionsHttpError } from '@supabase/supabase-js';
import { render, screen } from '@testing-library/react-native';

import { DetailedError } from '@/lib/errors';
import { logger } from '@/lib/logger';
import { strings } from '@/strings';
import { Notice } from '@/ui';
import { sendEmailCode } from '../api/auth';
import { toAuthError, toEmailCodeError } from '../api/authErrors';
import { isAuthReason } from '../model/errors';
import { authMessage, stepMessage } from '../model/messages';

const mockInvoke = jest.fn();
jest.mock('@/lib/supabase', () => ({
  supabase: { functions: { invoke: (...a: unknown[]) => mockInvoke(...a) } },
}));

const sink = jest.fn();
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

describe('an answer of Supabase Auth', () => {
  it.each([
    ['otp_expired', 'code_expired'],
    ['mfa_verification_failed', 'code_invalid'],
    ['weak_password', 'password_weak'],
    ['over_sms_send_rate_limit', 'rate_limited'],
    ['mfa_phone_enroll_not_enabled', 'not_configured'],
    ['captcha_failed', 'captcha_failed'],
    ['something_else', 'internal'],
  ])('%s is %s', (code, ours) => {
    expect(toAuthError({ code, status: 400 }).code).toBe(ours);
  });

  it('keeps the reasons that have words of their own', () => {
    expect(toAuthError({ code: 'current_password_mismatch' })).toMatchObject({
      detail: 'current_password_wrong',
    });
    expect(toAuthError({ code: 'weak_password', reasons: ['pwned'] }).code).toBe('password_leaked');
    expect(isAuthReason('code_invalid')).toBe(false);
    expect(isAuthReason('toString')).toBe(false);
  });

  it('tells no connection from an Auth that is down', () => {
    const name = 'AuthRetryableFetchError';
    expect(toAuthError({ name, status: 0 }).code).toBe('network');
    expect(toAuthError({ name, status: 503 }).code).toBe('unavailable');
  });

  it('a robot check that fails because of our secret is told as our fault, once in the log', () => {
    const error = toAuthError(WRONG_SECRET);
    const shown = authMessage(error);
    expect(shown.message).toBe(strings.errors.captcha_unavailable);
    expect(shown.help).toContain('support@ig-skool.com');
    expect(shown.code).toMatch(/^RC-201-[A-Z]{6}$/);
    expect(authMessage(error).code).toBe(shown.code);
    expect(sink).toHaveBeenCalledTimes(1);
    expect(sink).toHaveBeenCalledWith('error.shown', {
      reason: 'captcha_unavailable',
      shown: 'RC-201',
      ref: shown.code.slice('RC-201-'.length),
    });
  });

  it('a bad pass asks to tick the box again and is not logged', () => {
    const message = 'captcha protection: request disallowed (timeout-or-duplicate)';
    expect(authMessage(toAuthError({ ...WRONG_SECRET, message }))).toEqual({
      message: strings.errors.captcha_failed,
      code: 'RC-101',
    });
    expect(sink).not.toHaveBeenCalled();
  });

  it('says how long a limit lasts when Auth does', () => {
    const message = 'For security purposes, you can only request this after 43 seconds.';
    const error = toAuthError({ code: 'over_email_send_rate_limit', status: 429, message });
    expect(authMessage(error).message).toBe(strings.errorNotes.waitMinutes(1));
  });
});

describe('email-code', () => {
  it('without the function on the server a sign-up says it is being updated', async () => {
    const body = JSON.stringify({ code: 'NOT_FOUND', message: 'Requested function was not found' });
    mockInvoke.mockResolvedValue({
      data: null,
      error: new FunctionsHttpError(new Response(body, { status: 404 })),
    });
    const error = await sendEmailCode('sign_up', 'mona@example.com').catch((e: unknown) => e);
    const shown = authMessage(error);
    expect(shown.message).toBe(
      'Our sign-up service is being updated. Please try again in a few minutes.',
    );
    expect(shown.code).toMatch(/^SU-201-/);
    const reset = await sendEmailCode('reset', 'mona@example.com').catch((e: unknown) => e);
    expect(authMessage(reset).code).toMatch(/^SV-201-/);
  });

  it('without an email service says that the email was not sent', () => {
    const error = toEmailCodeError(new AppError('not_configured'), 'reset');
    expect(authMessage(error).code).toMatch(/^EM-201-/);
  });
});

it('an unavailable second step has its own words and code', () => {
  const shown = stepMessage(new AppError('not_configured'), false);
  expect(shown.message).toBe(strings.auth.twoStep.unavailableOnly);
  expect(shown.code).toMatch(/^SI-201-/);
});

it('a notice shows the words, where to write, and the code', async () => {
  const error = new DetailedError('sign_up_unavailable', 'unavailable');
  const shown = authMessage(error);
  await render(<Notice tone="danger" message={shown} />);
  expect(screen.getByText(strings.errorNotes.signUpDown)).toBeTruthy();
  expect(screen.getByText(strings.errorNotes.help)).toBeTruthy();
  expect(screen.getByText(`Code: ${shown.code}`)).toBeTruthy();
});
