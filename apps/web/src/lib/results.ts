// The result of a server action, and how a database error or a thrown value becomes one.
// Server actions return a result instead of throwing, so the client can show the message for
// its code (strings.errors) and keep what the user typed.

import { AppError, isAppError, type ErrorCode } from '@ig-skool/shared';

import { logger } from './logger';

export type ActionResult<T = undefined> = { ok: true; data: T } | { ok: false; code: ErrorCode };

export const ok = <T>(data: T): { ok: true; data: T } => ({ ok: true, data });
export const fail = (code: ErrorCode): { ok: false; code: ErrorCode } => ({ ok: false, code });

/** Any thrown value as a failed result: an AppError keeps its code, anything else is internal. */
export function failureOf(error: unknown): { ok: false; code: ErrorCode } {
  return fail(isAppError(error) ? error.code : 'internal');
}

const BY_SQLSTATE: Record<string, ErrorCode> = {
  '23505': 'conflict',
  '23503': 'not_found',
  '23514': 'bad_request',
  '22023': 'bad_request',
  '22P02': 'bad_request',
  '42501': 'forbidden',
  P0002: 'not_found',
  PT429: 'rate_limited',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
};

/** A Supabase error as an AppError. Only the event name and the code are logged. */
export function fromDbError(where: string, error: { code?: string | undefined }): AppError {
  const code = (error.code && BY_SQLSTATE[error.code]) || 'internal';
  if (code === 'internal') {
    logger.error('A database call failed', { where, reason: error.code ?? 'unknown' });
  }
  return new AppError(code, `${where}: ${error.code ?? 'unknown'}`);
}
