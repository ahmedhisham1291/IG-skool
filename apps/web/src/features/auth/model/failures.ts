// What can go wrong while signing in, in words the user can act on (strings.auth.failures). Which
// answer becomes which failure is decided in ../api/failure-from.ts.

import { displayCode, isOurFault, type ErrorKey, type ShownError } from '@ig-skool/shared';

import { codeOfThrow } from '@/lib/errors';
import { strings } from '@/strings';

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
  'captcha_unavailable',
  'email_failed',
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
  'unavailable',
  'sign_up_unavailable',
  'network',
  'internal',
] as const;

export type AuthFailure = (typeof AUTH_FAILURES)[number];

/** The result of every auth action. `data` comes back on success. */
export type AuthResult<T = undefined> = { ok: true; data: T } | FailedAuth;

export interface FailedAuth {
  ok: false;
  failure: AuthFailure;
  /** How long a lock or a limit still lasts, where the server says. */
  minutes?: number;
  /** The reference of a fault on our side, as in the server's log. */
  ref?: string;
  /** What was entered is accepted, and may work only once: the page to go on to from here. */
  goOn?: string;
}

/** A failure by its name, or a failed answer with what goes with it. */
export type ShownFailure = AuthFailure | FailedAuth | null | undefined;

export const fail = (failure: AuthFailure): FailedAuth => ({ ok: false, failure });

/** For a server action that threw instead of answering. */
export const failureOfThrow = (error: unknown): FailedAuth => fail(codeOfThrow(error));

/** The entry of the code table (docs/ERROR_CODES.md) each failure is shown as. */
export const FAILURE_KEYS: Record<AuthFailure, ErrorKey> = {
  invalid_credentials: 'invalid_credentials',
  number_or_password: 'credentials_wrong',
  email_invalid: 'bad_request',
  no_web_access: 'no_web_access',
  email_unconfirmed: 'email_unconfirmed',
  code_wrong: 'code_invalid',
  code_expired: 'code_expired',
  code_locked: 'code_locked',
  email_code_locked: 'email_code_locked',
  captcha_failed: 'captcha_failed',
  captcha_unavailable: 'captcha_unavailable',
  email_failed: 'email_failed',
  current_wrong: 'current_password_wrong',
  reauthenticate: 'reauthenticate',
  last_method: 'last_step',
  rate_limited: 'rate_limited',
  weak_password: 'password_weak',
  leaked_password: 'password_leaked',
  same_password: 'same_password',
  phone_invalid: 'bad_request',
  phone_unsupported: 'phone_unsupported',
  phone_taken: 'phone_taken',
  step_unavailable: 'step_unavailable',
  session_expired: 'unauthenticated',
  not_configured: 'not_configured',
  unavailable: 'unavailable',
  sign_up_unavailable: 'sign_up_unavailable',
  network: 'network',
  internal: 'internal',
};

function wordsOf({ failure, minutes }: FailedAuth): string {
  if (minutes && failure === 'email_code_locked') return strings.auth.emailCode.locked(minutes);
  if (minutes && failure === 'rate_limited') return strings.errorNotes.waitMinutes(minutes);
  return strings.auth.failures[failure];
}

/** A failure as the page shows it; a fault on our side also says where to write. */
export function showFailure(shown: AuthFailure | FailedAuth): ShownError {
  const failed = typeof shown === 'string' ? fail(shown) : shown;
  const key = FAILURE_KEYS[failed.failure];
  return {
    message: wordsOf(failed),
    code: displayCode(key, failed.ref),
    ...(isOurFault(key) ? { help: strings.errorNotes.help } : {}),
  };
}
