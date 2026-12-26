// The answer to a request that may email a sign-up code. Whatever could tell whether an address
// has an account reads as sent (CLAUDE.md, "Accounts and sign-in").
import 'server-only';

import { logger } from '@/lib/logger';
import { authFailureFrom, fail, type AuthErrorLike, type AuthResult } from '../model/failures';

const SENT: AuthResult = { ok: true, data: undefined };

/** Auth raises these before it looks the address up, so they say nothing about it. */
const TELLABLE = [
  'captcha_failed',
  'weak_password',
  'over_request_rate_limit',
  'signup_disabled',
  'request_timeout',
];

export function codeRequestAnswer(where: string, error: AuthErrorLike | null): AuthResult {
  if (!error) return SENT;
  const failure = authFailureFrom(error);
  if (failure === 'network' || (error.code && TELLABLE.includes(error.code))) return fail(failure);
  if (failure === 'internal') logger.error(where, { reason: error.code ?? 'unknown' });
  return SENT;
}
