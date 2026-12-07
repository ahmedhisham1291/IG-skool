import { describe, expect, it } from 'vitest';

import { formatDateTime, formatDuration } from './format';
import { moveItem, nextPosition, positionUpdates, sameMembers } from './order';
import { failureFrom, failureMessage } from './result';
import { createSchema, reorderSchema, saveLessonSchema, NOTES_MAX } from './schemas';
import { slugify } from './slug';

const A = '11111111-1111-4111-8111-111111111111';
const B = '22222222-2222-4222-8222-222222222222';
const C = '33333333-3333-4333-8333-333333333333';

describe('ordering', () => {
  it('moves an item up and down', () => {
    expect(moveItem(['a', 'b', 'c'], 0, 2)).toEqual(['b', 'c', 'a']);
    expect(moveItem(['a', 'b', 'c'], 2, 0)).toEqual(['c', 'a', 'b']);
    expect(moveItem(['a', 'b', 'c'], 1, 1)).toEqual(['a', 'b', 'c']);
  });

  it('ignores moves out of range', () => {
    expect(moveItem(['a', 'b'], 0, 5)).toEqual(['a', 'b']);
    expect(moveItem(['a', 'b'], -1, 0)).toEqual(['a', 'b']);
  });

  it('updates only the rows whose position changes', () => {
    const current = new Map([
      ['a', 0],
      ['b', 1],
      ['c', 2],
    ]);
    expect(positionUpdates(['b', 'a', 'c'], current)).toEqual([
      { id: 'b', position: 0 },
      { id: 'a', position: 1 },
    ]);
    expect(positionUpdates(['a', 'b', 'c'], current)).toEqual([]);
  });

  it('puts a new item at the end', () => {
    expect(nextPosition([])).toBe(0);
    expect(nextPosition([0, 4, 2])).toBe(5);
  });

  it('accepts a reorder only with the same rows, each once', () => {
    expect(sameMembers(['b', 'a'], ['a', 'b'])).toBe(true);
    expect(sameMembers(['a', 'a'], ['a', 'b'])).toBe(false);
    expect(sameMembers(['a'], ['a', 'b'])).toBe(false);
    expect(sameMembers(['a', 'c'], ['a', 'b'])).toBe(false);
  });
});

describe('slugify', () => {
  it('makes a web address from a title', () => {
    expect(slugify('Further Mathematics (0606)')).toBe('further-mathematics-0606');
    expect(slugify('  Rates & Ratios ')).toBe('rates-and-ratios');
    expect(slugify('Géométrie')).toBe('geometrie');
    expect(slugify('---')).toBe('');
    expect(slugify('a'.repeat(80)).length).toBe(60);
  });
});

describe('schemas', () => {
  it('creates a subject with a valid web address', () => {
    expect(createSchema.safeParse({ kind: 'subject', title: 'Maths', slug: 'maths' }).success).toBe(
      true,
    );
    expect(
      createSchema.safeParse({ kind: 'subject', title: 'Maths', slug: 'Maths!' }).success,
    ).toBe(false);
  });

  it('creates a section or lesson under a parent id, and refuses unknown fields', () => {
    expect(createSchema.safeParse({ kind: 'lesson', parentId: A, title: 'Area' }).success).toBe(
      true,
    );
    expect(createSchema.safeParse({ kind: 'lesson', parentId: 'x', title: 'Area' }).success).toBe(
      false,
    );
    expect(
      createSchema.safeParse({ kind: 'section', parentId: A, title: 'Algebra', position: 3 })
        .success,
    ).toBe(false);
  });

  it('refuses an empty or long title', () => {
    expect(createSchema.safeParse({ kind: 'lesson', parentId: A, title: '   ' }).success).toBe(
      false,
    );
    expect(
      createSchema.safeParse({ kind: 'lesson', parentId: A, title: 'x'.repeat(161) }).success,
    ).toBe(false);
  });

  it('reorders a list of ids', () => {
    expect(reorderSchema.safeParse({ kind: 'lesson', parentId: A, ids: [B, C] }).success).toBe(
      true,
    );
    expect(reorderSchema.safeParse({ kind: 'subject', ids: [] }).success).toBe(false);
    expect(reorderSchema.safeParse({ kind: 'lesson', ids: [B] }).success).toBe(false);
  });

  it('saves a lesson as draft or published, with notes up to the limit', () => {
    const base = { id: A, title: 'Area', summary: '', notesMd: '$x$' };
    expect(saveLessonSchema.safeParse({ ...base, status: 'published' }).success).toBe(true);
    expect(saveLessonSchema.safeParse({ ...base, status: 'live' }).success).toBe(false);
    expect(
      saveLessonSchema.safeParse({ ...base, status: 'draft', notesMd: 'x'.repeat(NOTES_MAX + 1) })
        .success,
    ).toBe(false);
  });
});

describe('failures', () => {
  it('maps database errors to failures with messages', () => {
    expect(failureFrom({ code: '23505' })).toBe('slug_taken');
    expect(failureFrom({ code: '42501' })).toBe('forbidden');
    expect(failureFrom({ code: 'XX000' })).toBe('internal');
    expect(failureFrom({})).toBe('internal');
    expect(failureMessage('slug_taken')).toMatch(/web address/);
    expect(failureMessage('forbidden')).toMatch(/access/);
  });
});

describe('format', () => {
  it('writes dates and durations', () => {
    expect(formatDateTime('2026-12-06T12:20:00Z', 'Africa/Cairo')).toBe('6 Dec, 14:20');
    expect(formatDateTime('nope')).toBe('');
    expect(formatDuration(754)).toBe('12:34');
    expect(formatDuration(3725)).toBe('1:02:05');
  });
});
