// The result of every content action, and how a database error becomes one.

import type { ErrorCode } from '@ig-skool/shared';

import { strings } from '@/strings';

/** What a database error maps to in every content call. */
export type DbFailure = ErrorCode | 'slug_taken';
/** `in_use`: a delete refused because kids have worked on the item (removeContent only). */
export type ContentFailure = DbFailure | 'in_use';

export type ContentResult<T = undefined> =
  { ok: true; data: T } | { ok: false; failure: ContentFailure };

export const done = <T>(data: T): { ok: true; data: T } => ({ ok: true, data });
export const failed = (failure: ContentFailure): { ok: false; failure: ContentFailure } => ({
  ok: false,
  failure,
});

/** The parts of a PostgREST error we read. */
export interface DbErrorLike {
  code?: string | undefined;
}

const BY_CODE: Record<string, DbFailure> = {
  '23505': 'slug_taken',
  '23514': 'bad_request',
  // A row another depends on, or a parent that went away meanwhile. A delete reads it through
  // removeFailureFrom, which says what it means there.
  '23503': 'conflict',
  '22P02': 'bad_request',
  '22023': 'bad_request',
  PT409: 'conflict',
  '42501': 'forbidden',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
};

export function failureFrom(error: DbErrorLike): DbFailure {
  return (error.code && BY_CODE[error.code]) || 'internal';
}

/**
 * A refused delete. 23503 there means kids have quiz or exam attempts in the lesson, section or
 * subject (attempts.assessment_id is on delete restrict): it cannot be deleted, only drafted.
 */
export function removeFailureFrom(error: DbErrorLike): ContentFailure {
  return error.code === '23503' ? 'in_use' : failureFrom(error);
}

export function failureMessage(failure: ContentFailure): string {
  if (failure === 'slug_taken' || failure === 'in_use') return strings.content.failures[failure];
  return strings.errors[failure];
}
