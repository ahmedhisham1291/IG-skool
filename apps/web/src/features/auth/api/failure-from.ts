// The one place where an answer of Supabase Auth, or of our sign-in functions, becomes a failure of
// the sign-in pages. Auth's own message is never kept or shown, and no failure tells whether an
// account exists. A fault on our side is logged with the reference the page shows after its code
// (docs/ERROR_CODES.md).
import 'server-only';

import {
  AppError,
  authServiceError,
  isAppError,
  minutesLeft,
  type AuthErrorLike,
  type ErrorCode,
} from '@ig-skool/shared';

import { faultRef } from '@/lib/errors';
import { fail, FAILURE_KEYS, type AuthFailure, type FailedAuth } from '../model/failures';

/** Our functions' error codes (the second step, adr 0026) as failures of the sign-in pages. */
const BY_APP_CODE: Partial<Record<ErrorCode, AuthFailure>> = {
  code_invalid: 'code_wrong',
  code_expired: 'code_expired',
  code_locked: 'code_locked',
  email_code_locked: 'email_code_locked',
  rate_limited: 'rate_limited',
  captcha_failed: 'captcha_failed',
  captcha_unavailable: 'captcha_unavailable',
  email_failed: 'email_failed',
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
  unavailable: 'unavailable',
  // The panel's server did not reach ours: nothing the visitor's connection could change.
  network: 'unavailable',
};

const BY_AUTH_CODE: Record<string, AuthFailure> = {
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'invalid_credentials',
  user_banned: 'invalid_credentials',
  user_not_found: 'invalid_credentials',
  current_password_mismatch: 'current_wrong',
  current_password_required: 'current_wrong',
  reauthentication_needed: 'reauthenticate',
  otp_expired: 'code_expired',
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
};

/** Failures whose words name the minutes of a wait. */
const WAITS: ReadonlySet<AuthFailure> = new Set(['email_code_locked', 'rate_limited']);

function told(failure: AuthFailure, error: unknown): FailedAuth {
  const ref = faultRef(error, FAILURE_KEYS[failure]);
  const wait = isAppError(error) ? error.retryAfterS : undefined;
  const timed = WAITS.has(failure) && (wait !== undefined || failure === 'email_code_locked');
  return {
    ...fail(failure),
    ...(ref ? { ref } : {}),
    ...(timed ? { minutes: minutesLeft(wait) } : {}),
  };
}

/** A fault that no answer reported, such as a server that is not set up: logged, with a reference. */
export function fault(failure: AuthFailure): FailedAuth {
  return told(failure, new AppError('internal', failure));
}

/** A failed call of one of our functions. `own` names codes that mean more in this call. */
export function failedCall(
  error: unknown,
  own: Partial<Record<ErrorCode, AuthFailure>> = {},
): FailedAuth {
  const code = isAppError(error) ? error.code : 'internal';
  return told(own[code] ?? BY_APP_CODE[code] ?? 'internal', error);
}

/** A failed call of Supabase Auth; null stands for an answer without the data it promises. */
export function failedAuthCall(error: AuthErrorLike | null): FailedAuth {
  if (!error) return fault('internal');
  if (error.code === 'weak_password' && error.reasons?.includes('pwned')) {
    return fail('leaked_password');
  }
  const known = error.code ? BY_AUTH_CODE[error.code] : undefined;
  if (known) return told(known, error);
  const service = authServiceError(error);
  if (service) return failedCall(service);
  if (error.name === 'AuthRetryableFetchError') return told('unavailable', error);
  if (error.name === 'AuthSessionMissingError') return fail('session_expired');
  // A wrong password used to come back as a bare 400 before error codes existed.
  if (error.status === 400 && !error.code) return fail('invalid_credentials');
  return told('internal', error);
}
