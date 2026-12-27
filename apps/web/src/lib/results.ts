// The result of a server action, and how a database error or a thrown value becomes one.
// Server actions return a result instead of throwing, so the client can show the message for
// its code (strings.errors) and keep what the user typed.

import { AppError, isDbUnreached, toAppError, type ErrorCode } from '@ig-skool/shared';

import { codeOfThrow, faultRef } from './errors';
import { logger } from './logger';

export interface Failure {
  ok: false;
  code: ErrorCode;
  /** The reference of a fault on our side, as in the server's log. */
  ref?: string;
}

export type ActionResult<T = undefined> = { ok: true; data: T } | Failure;

export const ok = <T>(data: T): { ok: true; data: T } => ({ ok: true, data });
export const fail = (code: ErrorCode): Failure => ({ ok: false, code });

/** Any thrown value as a failed result: an AppError keeps its code, anything else is internal. */
export function failureOf(error: unknown): Failure {
  const { code } = toAppError(error);
  const ref = faultRef(error, code);
  return { ...fail(code), ...(ref ? { ref } : {}) };
}

/** For a server action that threw instead of answering. */
export const failureOfThrow = (error: unknown): Failure => fail(codeOfThrow(error));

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
  // Another answer for a question that has a figure (docs/adr/0135).
  IG005: 'conflict',
  PT429: 'rate_limited',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
};

/**
 * The error code for a database error: `unavailable` when the database was not reached, `internal`
 * when the table does not know it.
 */
export function dbErrorCode(error: DbErrorLike): ErrorCode {
  if (isDbUnreached(error.code)) return 'unavailable';
  return (error.code && BY_SQLSTATE[error.code]) || 'internal';
}

/** A Supabase error as an AppError. Only the event name and the code are logged. */
export function fromDbError(where: string, error: DbErrorLike): AppError {
  const code = dbErrorCode(error);
  const reason = error.code || 'no_code';
  if (code === 'internal' || code === 'unavailable') {
    logger.error('A database call failed', { where, reason });
  }
  return new AppError(code, `${where}: ${reason}`);
}
