// The short code a person sees under an error message and can read out to support (docs/adr/0138).
// The table with the meaning of each code is docs/ERROR_CODES.md; a test keeps the two the same.
//
//   AREA-1xx  something the person can put right, or a plain "no"
//   AREA-2xx  a fault on our side: trying again may not help, and a random reference follows the
//             code (SV-203-KTRWMX) that is also in the log line
//
// A code is stable for ever: never renumber one, never give a retired number a new meaning.

import type { ErrorCode } from './errors.ts';

/** Reasons that one screen tells apart although they share an AppError code. */
export const ERROR_REASONS = [
  'invalid_credentials',
  'email_unconfirmed',
  'no_web_access',
  'session_replaced',
  'reauthenticate',
  'step_unavailable',
  'sign_up_unavailable',
  'current_password_wrong',
  'same_password',
  'slug_taken',
  'in_use',
  'withdrawn',
  'figure_key',
  'upload_failed',
] as const;

export type ErrorReason = (typeof ERROR_REASONS)[number];
export type ErrorKey = ErrorCode | ErrorReason;

export const DISPLAY_CODES = {
  // GE: general.
  bad_request: 'GE-101',
  not_found: 'GE-102',
  conflict: 'GE-103',
  forbidden: 'GE-104',
  feature_off: 'GE-105',
  rate_limited: 'GE-106',
  // SI: signing in, the session and the second step.
  invalid_credentials: 'SI-101',
  credentials_wrong: 'SI-102',
  email_unconfirmed: 'SI-103',
  unauthenticated: 'SI-104',
  weak_session: 'SI-105',
  session_replaced: 'SI-106',
  no_web_access: 'SI-107',
  reauthenticate: 'SI-108',
  last_step: 'SI-109',
  step_unavailable: 'SI-201',
  // SU: a new account, its email, number and children.
  email_taken: 'SU-101',
  phone_taken: 'SU-102',
  phone_unsupported: 'SU-103',
  username_taken: 'SU-104',
  consent_required: 'SU-105',
  consent_outdated: 'SU-106',
  sign_up_unavailable: 'SU-201',
  // PW: passwords.
  password_weak: 'PW-101',
  password_leaked: 'PW-102',
  same_password: 'PW-103',
  current_password_wrong: 'PW-104',
  // CD: one-time codes.
  code_invalid: 'CD-101',
  code_expired: 'CD-102',
  code_locked: 'CD-103',
  email_code_locked: 'CD-104',
  // RC: the robot check.
  captcha_failed: 'RC-101',
  captcha_unavailable: 'RC-201',
  // EM: emails we send.
  email_failed: 'EM-201',
  // NT: the person's own connection.
  network: 'NT-101',
  // SV: our server.
  unavailable: 'SV-201',
  not_configured: 'SV-202',
  internal: 'SV-203',
  // LS: lessons and content.
  unit_test_locked: 'LS-101',
  slug_taken: 'LS-102',
  in_use: 'LS-103',
  withdrawn: 'LS-104',
  figure_key: 'LS-105',
  // FL: files.
  upload_failed: 'FL-101',
  // PL: plans.
  level_too_low: 'PL-101',
  too_many_kids: 'PL-102',
  plan_elsewhere: 'PL-103',
  refund_closed: 'PL-104',
} as const satisfies Record<ErrorKey, string>;

/** Whether the fault is ours (2xx): it is logged, and its code carries a reference. */
export function isOurFault(key: ErrorKey): boolean {
  return DISPLAY_CODES[key].split('-')[1]?.startsWith('2') ?? false;
}

/** The code as a person reads it, with the reference of this one failure when there is one. */
export function displayCode(key: ErrorKey, ref?: string): string {
  return ref ? `${DISPLAY_CODES[key]}-${ref}` : DISPLAY_CODES[key];
}

/** An error as a screen shows it. */
export interface ShownError {
  /** What happened and what to do, from strings.ts. */
  message: string;
  /** The code for support, from `displayCode`. */
  code: string;
  /** Where to write, for a fault on our side that stops someone from signing in. */
  help?: string;
}

// Consonants only: no digit to take for a letter, no word by accident, and nothing the monitoring
// scrubber could take for a phone number.
const LETTERS = 'BCDFGHJKMNPQRSTVWXZ';
const REFERENCE_LENGTH = 6;

/** A random reference. It identifies one log line and nobody, so it needs no strong randomness. */
export function newReference(random: () => number = Math.random): string {
  let ref = '';
  for (let i = 0; i < REFERENCE_LENGTH; i += 1) {
    ref += LETTERS[Math.floor(random() * LETTERS.length)];
  }
  return ref;
}

const references = new WeakMap<object, string>();

/**
 * The reference of one error: the same however often a screen draws it. `fresh` is true the first
 * time, which is when it is logged.
 */
export function referenceOf(error: unknown): { ref: string; fresh: boolean } {
  if (typeof error !== 'object' || error === null) return { ref: newReference(), fresh: true };
  const known = references.get(error);
  if (known) return { ref: known, fresh: false };
  const ref = newReference();
  references.set(error, ref);
  return { ref, fresh: true };
}
