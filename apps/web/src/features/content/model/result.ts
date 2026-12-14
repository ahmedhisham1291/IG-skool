// The result of every content action, and how a database error becomes one.

import type { ErrorCode } from '@ig-skool/shared';

import { strings } from '@/strings';

export type ContentFailure = ErrorCode | 'slug_taken';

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

const BY_CODE: Record<string, ContentFailure> = {
  '23505': 'slug_taken',
  '23514': 'bad_request',
  // A row others depend on: a lesson, section or subject that kids have attempts in
  // (attempts.assessment_id is on delete restrict). Deleting it is refused; drafting is not.
  '23503': 'conflict',
  '22P02': 'bad_request',
  '22023': 'bad_request',
  PT409: 'conflict',
  '42501': 'forbidden',
  PGRST116: 'not_found',
  PGRST301: 'unauthenticated',
  PGRST303: 'unauthenticated',
};

export function failureFrom(error: DbErrorLike): ContentFailure {
  return (error.code && BY_CODE[error.code]) || 'internal';
}

export function failureMessage(failure: ContentFailure): string {
  if (failure === 'slug_taken' || failure === 'conflict') return strings.content.failures[failure];
  return strings.errors[failure];
}
