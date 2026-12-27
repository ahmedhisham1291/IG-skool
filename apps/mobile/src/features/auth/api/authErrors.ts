// The one place where an answer of Supabase Auth, or of the functions that sign people in, becomes
// an error of ours. No message of Auth is kept: it may echo what was typed. The words are in
// ../model/messages.ts, the codes people see in docs/ERROR_CODES.md.

import {
  AppError,
  authServiceError,
  isAppError,
  type AuthErrorLike,
  type EmailCodePurpose,
  type ErrorCode,
} from '@ig-skool/shared';
import { DetailedError } from '@/lib/errors';
import type { AuthReason } from '../model/errors';

const REASONS: Record<string, AuthReason> = {
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'email_not_confirmed',
  reauthentication_needed: 'reauthentication_needed',
  current_password_mismatch: 'current_password_wrong',
  current_password_required: 'current_password_wrong',
  same_password: 'same_password',
};

const SHARED: Record<string, ErrorCode> = {
  otp_expired: 'code_expired',
  mfa_challenge_expired: 'code_expired',
  mfa_verification_failed: 'code_invalid',
  invalid_otp: 'code_invalid',
  mfa_verification_rejected: 'code_locked',
  weak_password: 'password_weak',
};

/** Whether Auth was never reached: supabase-js says so with status 0 or none. */
function unreached({ name, status }: AuthErrorLike): boolean {
  return status === 0 || (name === 'AuthRetryableFetchError' && !status);
}

/** Map a Supabase Auth error. */
export function toAuthError(error: AuthErrorLike): AppError {
  const code = error.code ?? '';
  const reason = REASONS[code];
  if (reason) return new DetailedError(reason);
  if (code === 'weak_password' && error.reasons?.includes('pwned')) {
    return new AppError('password_leaked', code);
  }
  const shared = SHARED[code];
  if (shared) return new AppError(shared, code);
  if (unreached(error)) return new AppError('network', 'auth unreachable');
  const service = authServiceError(error);
  if (service) return service;
  if (code.endsWith('_not_enabled') || code.endsWith('_disabled')) {
    return new AppError('not_configured', code);
  }
  return new AppError('internal', `auth error ${error.code ?? error.status ?? 'unknown'}`);
}

/**
 * A failed call of email-code. Its `not_configured` means that no email can be sent, and a sign-up
 * without the function is told as such.
 */
export function toEmailCodeError(error: unknown, purpose: EmailCodePurpose): unknown {
  if (!isAppError(error)) return error;
  if (error.code === 'not_configured') return new AppError('email_failed', 'no email service');
  if (error.code === 'unavailable' && purpose === 'sign_up') {
    return new DetailedError<AuthReason>('sign_up_unavailable', 'unavailable');
  }
  return error;
}
