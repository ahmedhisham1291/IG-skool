import { describe, expect, it } from 'vitest';

import { formatDateTime, formatDuration } from './format';
import { moveItem, nextPosition } from './order';
import { failureFrom, failureMessage } from './result';
import { createSchema, renameSchema, reorderSchema, saveLessonSchema, NOTES_MAX } from './schemas';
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

  it('puts a new item at the end', () => {
    expect(nextPosition([])).toBe(0);
    expect(nextPosition([0, 4, 2])).toBe(5);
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
    const subject = { kind: 'subject', title: 'Maths', slug: 'maths', schoolYear: 8 } as const;
    expect(createSchema.safeParse(subject).success).toBe(true);
    expect(createSchema.safeParse({ ...subject, slug: 'Maths!' }).success).toBe(false);
  });

  it('puts a subject in one school year from 7 to 12', () => {
    const subject = { kind: 'subject', title: 'Maths', slug: 'maths' } as const;
    expect(createSchema.safeParse(subject).success).toBe(false);
    for (const schoolYear of [6, 13, '8', 8.5])
      expect(createSchema.safeParse({ ...subject, schoolYear }).success).toBe(false);
    expect(renameSchema.safeParse({ ...subject, id: A, schoolYear: 12 }).success).toBe(true);
    expect(renameSchema.safeParse({ ...subject, id: A }).success).toBe(false);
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
    const base = {
      id: A,
      title: 'Area',
      summary: '',
      notesMd: '$x$',
      labSlug: '',
      expectedUpdatedAt: '2026-12-06T12:20:00Z',
    };
    expect(saveLessonSchema.safeParse({ ...base, status: 'published' }).success).toBe(true);
    expect(saveLessonSchema.safeParse({ ...base, status: 'live' }).success).toBe(false);
    expect(
      saveLessonSchema.safeParse({ ...base, status: 'draft', notesMd: 'x'.repeat(NOTES_MAX + 1) })
        .success,
    ).toBe(false);
  });

  it('takes a lab by slug, or none', () => {
    const base = {
      id: A,
      title: 'Area',
      summary: '',
      notesMd: '',
      status: 'draft',
      expectedUpdatedAt: '2026-12-06T12:20:00Z',
    };
    const lab = 'y8-1-3-square-cube-roots';
    expect(saveLessonSchema.safeParse({ ...base, labSlug: lab }).success).toBe(true);
    expect(saveLessonSchema.safeParse({ ...base, labSlug: '' }).success).toBe(true);
    for (const bad of ['https://example.com/lab', '../lab', 'Y8-a', null]) {
      expect(saveLessonSchema.safeParse({ ...base, labSlug: bad }).success).toBe(false);
    }
  });
});

describe('failures', () => {
  it('maps database errors to failures with messages', () => {
    expect(failureFrom({ code: '23505' })).toBe('slug_taken');
    expect(failureFrom({ code: '42501' })).toBe('forbidden');
    expect(failureFrom({ code: 'XX000' })).toBe('internal');
    expect(failureFrom({})).toBe('unavailable');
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
