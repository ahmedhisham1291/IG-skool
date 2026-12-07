import { describe, expect, it } from 'vitest';

import {
  filtersQuery,
  hasFilters,
  likePattern,
  pageCount,
  parseFilters,
  stemPreview,
} from './filters';

describe('filters', () => {
  it('reads the address and ignores what it does not know', () => {
    expect(
      parseFilters({ q: ' circle ', type: 'exact', tag: 'Area', usage: 'unused', page: '3' }),
    ).toEqual({
      q: 'circle',
      type: 'exact',
      tag: 'area',
      usage: 'unused',
      page: 3,
    });
    expect(parseFilters({ type: 'essay', usage: 'x', page: '-2', q: ['a', 'b'] })).toEqual({
      q: 'a',
      type: null,
      tag: '',
      usage: 'all',
      page: 1,
    });
    expect(parseFilters({ q: 'x'.repeat(500) }).q).toHaveLength(100);
  });

  it('writes only what differs from the defaults', () => {
    expect(filtersQuery({ q: 'a b', usage: 'all', page: 1 })).toBe('?q=a+b');
    expect(filtersQuery({})).toBe('');
    expect(filtersQuery({ type: 'mcq', page: 2 })).toBe('?type=mcq&page=2');
  });

  it('knows when filters are on', () => {
    expect(hasFilters(parseFilters({}))).toBe(false);
    expect(hasFilters(parseFilters({ tag: 'x' }))).toBe(true);
  });

  it('escapes LIKE wildcards', () => {
    expect(likePattern('50%_a\\b')).toBe('%50\\%\\_a\\\\b%');
  });

  it('counts pages', () => {
    expect(pageCount(0)).toBe(1);
    expect(pageCount(26)).toBe(2);
  });

  it('shortens a stem for a table', () => {
    expect(stemPreview('## Find  **x**\n when')).toBe('Find x when');
    expect(stemPreview('abcdef', 4)).toBe('abc…');
    expect(stemPreview('Simplify $\\sqrt{12}$ now', 14)).toBe('Simplify…');
  });
});
