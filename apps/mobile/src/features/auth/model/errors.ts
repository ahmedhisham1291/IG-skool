// The reasons of signing in that have words of their own (messages.ts). Which answer of Supabase
// Auth or of our functions becomes which one is decided in one place: ../api/authErrors.ts.

import type { ErrorKey } from '@ig-skool/shared';

/** Each reason with the entry of the code table (docs/ERROR_CODES.md) it is shown as. */
export const AUTH_REASON_KEYS = {
  invalid_credentials: 'invalid_credentials',
  email_not_confirmed: 'email_unconfirmed',
  current_password_wrong: 'current_password_wrong',
  same_password: 'same_password',
  reauthentication_needed: 'reauthenticate',
  sign_up_unavailable: 'sign_up_unavailable',
} as const satisfies Record<string, ErrorKey>;

export type AuthReason = keyof typeof AUTH_REASON_KEYS;

export function isAuthReason(value: unknown): value is AuthReason {
  return typeof value === 'string' && Object.hasOwn(AUTH_REASON_KEYS, value);
}
