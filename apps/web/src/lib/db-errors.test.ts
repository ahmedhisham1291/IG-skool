// G-3 (review of 14 Dec): the panel turned a database error into its own error code in three
// tables that disagreed (src/lib/results.ts, the question bank's client and content's result).
// One database error now means one thing, whichever feature meets it: the question bank uses the
// shared table, and content narrows only 23505 (a subject's web address) and a refused delete.

import type { ErrorCode } from '@ig-skool/shared';
import { describe, expect, it, vi } from 'vitest';

import { failureFrom, failureMessage, removeFailureFrom } from '@/features/content/model/result';
import { strings } from '@/strings';
import { logger } from './logger';
import { dbErrorCode, fromDbError } from './results';

// The cases where the three tables disagreed, with the meaning kept.
const MEANING: [string, ErrorCode][] = [
  ['23503', 'conflict'],
  ['23502', 'bad_request'],
  ['22023', 'bad_request'],
  ['P0002', 'not_found'],
  ['PT409', 'conflict'],
  ['PT429', 'rate_limited'],
  ['IG002', 'conflict'],
  ['IG005', 'conflict'],
  ['PGRST301', 'unauthenticated'],
  ['PGRST303', 'unauthenticated'],
  // And the ones they agreed on.
  ['23505', 'conflict'],
  ['23514', 'bad_request'],
  ['22P02', 'bad_request'],
  ['42501', 'forbidden'],
  ['PGRST116', 'not_found'],
  ['XX000', 'internal'],
  // The Data API answered, but could not reach the database (docs/adr/0138).
  ['PGRST000', 'unavailable'],
  ['PGRST001', 'unavailable'],
  ['PGRST002', 'unavailable'],
  ['PGRST003', 'unavailable'],
];

describe.each(MEANING)('database error %s', (sqlstate, meaning) => {
  it(`is ${meaning} in the shared table`, () => {
    expect(dbErrorCode({ code: sqlstate })).toBe(meaning);
    expect(fromDbError('test', { code: sqlstate }).code).toBe(meaning);
  });

  it('says the same words in content, except a taken web address', () => {
    const expected =
      sqlstate === '23505' ? strings.content.failures.slug_taken : strings.errors[meaning];
    expect(failureMessage(failureFrom({ code: sqlstate }))).toBe(expected);
  });
});

describe('the narrower meanings content keeps', () => {
  it('a unique violation is the subject web address', () => {
    expect(failureFrom({ code: '23505' })).toBe('slug_taken');
  });

  it('a delete refused by a foreign key is "kids have worked on it"', () => {
    expect(removeFailureFrom({ code: '23503' })).toBe('in_use');
  });

  it('an error without a code is a call that did not reach the database, and is logged', () => {
    const sink = vi.fn();
    logger.setSink(sink);
    // A gateway's page carries no code at all; a refused connection an empty one.
    expect(failureFrom({})).toBe('unavailable');
    expect(dbErrorCode({ code: '' })).toBe('unavailable');
    expect(fromDbError('test', { code: '' }).code).toBe('unavailable');
    expect(sink.mock.calls).toEqual([
      ['A database call failed', { where: 'content', reason: 'no_code' }],
      ['A database call failed', { where: 'test', reason: 'no_code' }],
    ]);
  });

  it('an unknown code is logged with its code only, as in every feature', () => {
    const sink = vi.fn();
    logger.setSink(sink);
    expect(failureFrom({ code: 'XX000' })).toBe('internal');
    expect(JSON.stringify(sink.mock.calls)).toContain('XX000');
    sink.mockReset();
    expect(failureFrom({ code: '42501' })).toBe('forbidden');
    expect(sink).not.toHaveBeenCalled();
  });
});
