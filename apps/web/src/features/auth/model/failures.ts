// What can go wrong while signing in, in words the user can act on (strings.auth.failures).
// Supabase errors are mapped here once; messages never reveal whether an account exists.

export const AUTH_FAILURES = [
  'invalid_credentials',
  'not_staff',
  'code_wrong',
  'code_expired',
  'code_locked',
  'captcha_failed',
  'current_wrong',
  'reauthenticate',
  'last_method',
  'rate_limited',
  'weak_password',
  'same_password',
  'phone_invalid',
  'session_expired',
  'not_configured',
  'network',
  'internal',
] as const;

export type AuthFailure = (typeof AUTH_FAILURES)[number];

/** The result of every auth action. `data` comes back on success. */
export type AuthResult<T = undefined> = { ok: true; data: T } | { ok: false; failure: AuthFailure };

export const fail = (failure: AuthFailure): { ok: false; failure: AuthFailure } => ({
  ok: false,
  failure,
});

/** The parts of a Supabase AuthError we read. */
export interface AuthErrorLike {
  code?: string | undefined;
  status?: number | undefined;
  name?: string | undefined;
}

const BY_CODE: Record<string, AuthFailure> = {
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'invalid_credentials',
  user_banned: 'invalid_credentials',
  user_not_found: 'invalid_credentials',
  mfa_verification_failed: 'code_wrong',
  mfa_verification_rejected: 'code_locked',
  captcha_failed: 'captcha_failed',
  current_password_mismatch: 'current_wrong',
  current_password_required: 'current_wrong',
  reauthentication_needed: 'reauthenticate',
  mfa_challenge_expired: 'code_expired',
  otp_expired: 'code_expired',
  mfa_factor_not_found: 'session_expired',
  over_request_rate_limit: 'rate_limited',
  over_sms_send_rate_limit: 'rate_limited',
  over_email_send_rate_limit: 'rate_limited',
  weak_password: 'weak_password',
  same_password: 'same_password',
  sms_send_failed: 'phone_invalid',
  phone_exists: 'phone_invalid',
  session_not_found: 'session_expired',
  session_expired: 'session_expired',
  refresh_token_not_found: 'session_expired',
  refresh_token_already_used: 'session_expired',
  bad_jwt: 'session_expired',
  insufficient_aal: 'session_expired',
  mfa_phone_enroll_not_enabled: 'not_configured',
  mfa_phone_verify_not_enabled: 'not_configured',
  mfa_totp_enroll_not_enabled: 'not_configured',
  mfa_totp_verify_not_enabled: 'not_configured',
  request_timeout: 'network',
};

export function authFailureFrom(error: AuthErrorLike): AuthFailure {
  if (error.code && BY_CODE[error.code]) return BY_CODE[error.code] as AuthFailure;
  if (error.name === 'AuthRetryableFetchError') return 'network';
  if (error.name === 'AuthSessionMissingError') return 'session_expired';
  if (error.status === 429) return 'rate_limited';
  // A wrong password used to come back as a bare 400 before error codes existed.
  if (error.status === 400 && !error.code) return 'invalid_credentials';
  return 'internal';
}
