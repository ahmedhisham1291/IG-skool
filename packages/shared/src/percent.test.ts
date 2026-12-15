import { describe, expect, it } from 'vitest';
import { COMPLETION_WATCHED_PCT, wholePercent, wholeWatched } from './index.ts';

describe('wholePercent', () => {
  it.each([
    [0, 0],
    [0.4, 0],
    [0.5, 1],
    [66.5, 67],
    [(20 / 30) * 100, 67],
    [89.6, 90],
    [89.99, 90],
    [90, 90],
    [99.4, 99],
    [99.5, 99],
    [99.99, 99],
    [100, 100],
  ])('reads %d as %d', (pct, whole) => {
    expect(wholePercent(pct)).toBe(whole);
  });

  it('rounds values outside 0 to 100 as they are, with no negative zero', () => {
    expect(wholePercent(-0.4)).toBe(0);
    expect(Object.is(wholePercent(-0.4), 0)).toBe(true);
    expect(wholePercent(-3)).toBe(-3);
    expect(wholePercent(100.4)).toBe(100);
    expect(wholePercent(150)).toBe(150);
  });

  it('keeps null for nothing yet', () => {
    expect(wholePercent(null)).toBeNull();
  });
});

describe('wholeWatched', () => {
  it.each([
    [0, 0],
    [0.4, 0],
    [45.5, 46],
    [89.4, 89],
    [89.6, 89],
    [89.99, 89],
    [90, 90],
    [95.5, 96],
    [99.5, 99],
    [99.99, 99],
    [100, 100],
  ])('reads %d as %d', (pct, whole) => {
    expect(wholeWatched(pct)).toBe(whole);
  });

  it('holds the completion mark of the server', () => {
    expect(wholeWatched(COMPLETION_WATCHED_PCT - 0.01)).toBe(COMPLETION_WATCHED_PCT - 1);
    expect(wholeWatched(COMPLETION_WATCHED_PCT)).toBe(COMPLETION_WATCHED_PCT);
  });

  it('rounds values outside 0 to 100 as they are, and keeps null', () => {
    expect(wholeWatched(-0.4)).toBe(0);
    expect(wholeWatched(120)).toBe(120);
    expect(wholeWatched(null)).toBeNull();
  });
});
