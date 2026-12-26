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

/** The parts of a Supabase (PostgREST) error we read. */
export interface DbErrorLike {
  code?: string | undefined;
}

// The panel's one table from a database error to an error code (review of 15 Dec, G-3). A
// feature may give a code a narrower meaning where only one cause is possible (content: a
// subject's web address taken, a delete refused because kids worked on it), never another table.
const BY_SQLSTATE: Record<string, ErrorCode> = {
  '23505': 'conflict',
  // A parent removed meanwhile, or a row that others still depend on: the page is out of date.
  '23503': 'conflict',
  '23502': 'bad_request',
  '23514': 'bad_request',
  '22023': 'bad_request',
  '22P02': 'bad_request',
  '42501': 'forbidden',
  P0002: 'not_found',
  // A list that changed meanwhile (reorder_content), a row saved since it was loaded (IG002).
  PT409: 'conflict',
  IG002: 'conflict',
  // Content withdrawn by its file in the repository (docs/adr/0129).
  IG004: 'conflict',
  PT429: 'rate_limited',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
};

/** The error code for a database error; `internal` when the table does not know it. */
export function dbErrorCode(error: DbErrorLike): ErrorCode {
  return (error.code && BY_SQLSTATE[error.code]) || 'internal';
}

/** A Supabase error as an AppError. Only the event name and the code are logged. */
export function fromDbError(where: string, error: DbErrorLike): AppError {
  const code = dbErrorCode(error);
  if (code === 'internal') {
    logger.error('A database call failed', { where, reason: error.code ?? 'unknown' });
  }
  return new AppError(code, `${where}: ${error.code ?? 'unknown'}`);
}
