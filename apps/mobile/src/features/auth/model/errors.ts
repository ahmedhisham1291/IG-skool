// Failures of signing in. Supabase Auth answers with its own codes; we turn them into the
// shared error codes where one fits, and keep two reasons of our own for the sign-in forms.

import type { ErrorCode } from '@ig-skool/shared';

export const AUTH_REASONS = [
  'invalid_credentials',
  'email_not_confirmed',
  'current_password_wrong',
  'reauthentication_needed',
] as const;

export type AuthReason = (typeof AUTH_REASONS)[number];

export function isAuthReason(value: unknown): value is AuthReason {
  return typeof value === 'string' && (AUTH_REASONS as readonly string[]).includes(value);
}

/** Supabase Auth error codes that become one of our sign-in reasons. */
export function reasonFromSupabaseCode(code: string | undefined): AuthReason | null {
  switch (code) {
    case 'invalid_credentials':
    case 'email_not_confirmed':
    case 'reauthentication_needed':
      return code;
    case 'current_password_mismatch':
    case 'current_password_required':
      return 'current_password_wrong';
    default:
      return null;
  }
}

/**
 * Supabase Auth error codes that map to a shared error code. `reasons` comes with a refused
 * password: `pwned` is Auth's leaked password protection.
 */
export function sharedCodeFromSupabase(
  code: string | undefined,
  reasons?: readonly string[],
): ErrorCode | null {
  if (!code) return null;
  switch (code) {
    case 'otp_expired':
    case 'mfa_challenge_expired':
      return 'code_expired';
    case 'mfa_verification_failed':
    case 'invalid_otp':
      return 'code_invalid';
    case 'weak_password':
      return reasons?.includes('pwned') ? 'password_leaked' : 'password_weak';
    case 'captcha_failed':
      return 'captcha_failed';
    case 'mfa_verification_rejected':
      return 'code_locked';
  }
  if (code.startsWith('over_') && code.endsWith('_rate_limit')) return 'rate_limited';
  if (code.endsWith('_not_enabled') || code.endsWith('_disabled')) return 'not_configured';
  return null;
}
