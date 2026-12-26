// The result of every content action, and how a database error becomes one.

import type { ErrorCode } from '@ig-skool/shared';

import { fromDbError, type DbErrorLike } from '@/lib/results';
import { strings } from '@/strings';

/** What a database error maps to in every content call. */
export type DbFailure = ErrorCode | 'slug_taken' | 'withdrawn';
/** `in_use`: a delete refused because kids have worked on the item (removeContent only). */
export type ContentFailure = DbFailure | 'in_use';

export type ContentResult<T = undefined> =
  { ok: true; data: T } | { ok: false; failure: ContentFailure };

export const done = <T>(data: T): { ok: true; data: T } => ({ ok: true, data });
export const failed = (failure: ContentFailure): { ok: false; failure: ContentFailure } => ({
  ok: false,
  failure,
});

/**
 * A database error through the panel's one table (src/lib/results.ts). The one narrower meaning:
 * 23505 in content is always a subject's web address already taken (subjects.slug is the only
 * unique column the content actions write). IG004 is a publish of withdrawn content (docs/adr/0129).
 * An unknown code is logged and answers `internal`.
 */
export function failureFrom(error: DbErrorLike): DbFailure {
  if (error.code === 'IG004') return 'withdrawn';
  return error.code === '23505' ? 'slug_taken' : fromDbError('content', error).code;
}

/**
 * A refused delete. 23503 there means kids have quiz or exam attempts in the lesson, section or
 * subject (attempts.assessment_id is on delete restrict): it cannot be deleted, only drafted.
 */
export function removeFailureFrom(error: DbErrorLike): ContentFailure {
  return error.code === '23503' ? 'in_use' : failureFrom(error);
}

export function failureMessage(failure: ContentFailure): string {
  if (failure === 'slug_taken' || failure === 'in_use' || failure === 'withdrawn')
    return strings.content.failures[failure];
  return strings.errors[failure];
}
