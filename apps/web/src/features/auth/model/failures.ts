// What can go wrong while signing in, in words the user can act on (strings.auth.failures).
// Supabase errors are mapped here once; messages never reveal whether an account exists.

import { isAppError, minutesLeft, type ErrorCode } from '@ig-skool/shared';

export const AUTH_FAILURES = [
  'invalid_credentials',
  'number_or_password',
  'email_invalid',
  'no_web_access',
  'email_unconfirmed',
  'code_wrong',
  'code_expired',
  'code_locked',
  'email_code_locked',
  'captcha_failed',
  'current_wrong',
  'reauthenticate',
  'last_method',
  'rate_limited',
  'weak_password',
  'leaked_password',
  'same_password',
  'phone_invalid',
  'phone_unsupported',
  'phone_taken',
  'step_unavailable',
  'session_expired',
  'not_configured',
  'network',
  'internal',
] as const;

export type AuthFailure = (typeof AUTH_FAILURES)[number];

/** The result of every auth action. `data` comes back on success. */
export type AuthResult<T = undefined> = { ok: true; data: T } | FailedAuth;

export interface FailedAuth {
  ok: false;
  failure: AuthFailure;
  /** How long a lock still lasts (`email_code_locked`). */
  minutes?: number;
}

export const fail = (failure: AuthFailure): FailedAuth => ({ ok: false, failure });

/** The parts of a Supabase AuthError we read. */
export interface AuthErrorLike {
  code?: string | undefined;
  status?: number | undefined;
  name?: string | undefined;
  /** Why a password was refused (AuthWeakPasswordError); `pwned` is a leaked one. */
  reasons?: readonly string[] | undefined;
}

/** Our functions' error codes (the second step, adr 0026) as failures of the sign-in pages. */
const BY_APP_CODE: Partial<Record<ErrorCode, AuthFailure>> = {
  code_invalid: 'code_wrong',
  code_expired: 'code_expired',
  code_locked: 'code_locked',
  email_code_locked: 'email_code_locked',
  rate_limited: 'rate_limited',
  captcha_failed: 'captcha_failed',
  last_step: 'last_method',
  phone_unsupported: 'phone_unsupported',
  phone_taken: 'phone_taken',
  credentials_wrong: 'number_or_password',
  password_weak: 'weak_password',
  password_leaked: 'leaked_password',
  bad_request: 'phone_invalid',
  not_configured: 'step_unavailable',
  not_found: 'step_unavailable',
  weak_session: 'session_expired',
  unauthenticated: 'session_expired',
  forbidden: 'no_web_access',
  network: 'network',
};

export function failureFromAppError(error: unknown): AuthFailure {
  return (isAppError(error) && BY_APP_CODE[error.code]) || 'internal';
}

/** A failed call of one of our functions, with the minutes of a lock. */
export function failedCall(error: unknown): FailedAuth {
  const failed = fail(failureFromAppError(error));
  if (failed.failure !== 'email_code_locked') return failed;
  return { ...failed, minutes: minutesLeft(isAppError(error) ? error.retryAfterS : undefined) };
}

const BY_CODE: Record<string, AuthFailure> = {
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'invalid_credentials',
  user_banned: 'invalid_credentials',
  user_not_found: 'invalid_credentials',
  captcha_failed: 'captcha_failed',
  current_password_mismatch: 'current_wrong',
  current_password_required: 'current_wrong',
  reauthentication_needed: 'reauthenticate',
  otp_expired: 'code_expired',
  over_request_rate_limit: 'rate_limited',
  over_sms_send_rate_limit: 'rate_limited',
  over_email_send_rate_limit: 'rate_limited',
  weak_password: 'weak_password',
  signup_disabled: 'not_configured',
  same_password: 'same_password',
  sms_send_failed: 'phone_invalid',
  phone_exists: 'phone_invalid',
  session_not_found: 'session_expired',
  session_expired: 'session_expired',
  refresh_token_not_found: 'session_expired',
  refresh_token_already_used: 'session_expired',
  bad_jwt: 'session_expired',
  request_timeout: 'network',
};

export function authFailureFrom(error: AuthErrorLike): AuthFailure {
  if (error.code === 'weak_password' && error.reasons?.includes('pwned')) return 'leaked_password';
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code] as AuthFailure;
  if (error.name === 'AuthRetryableFetchError') return 'network';
  if (error.name === 'AuthSessionMissingError') return 'session_expired';
  if (error.status === 429) return 'rate_limited';
  // A wrong password used to come back as a bare 400 before error codes existed.
  if (error.status === 400 && !error.code) return 'invalid_credentials';
  return 'internal';
}
