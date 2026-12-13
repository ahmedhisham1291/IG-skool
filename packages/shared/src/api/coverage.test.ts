import { describe, expect, it } from 'vitest';
import { addCapped, coveredSeconds, mergeRanges, uncovered } from './coverage.ts';

describe('video coverage', () => {
  it('merges overlapping and touching ranges and drops empty ones', () => {
    expect(
      mergeRanges([
        [30, 40],
        [0, 10],
        [10, 20],
        [35, 50],
        [60, 60],
      ]),
    ).toEqual([
      [0, 20],
      [30, 50],
    ]);
  });

  it('counts each second once, however often it was watched', () => {
    const nineTimes = Array.from({ length: 9 }, () => [0, 120] as const);
    expect(coveredSeconds(nineTimes)).toBe(120);
  });

  it('finds the parts not yet covered', () => {
    expect(
      uncovered(
        [
          [10, 20],
          [30, 40],
        ],
        [[0, 50]],
      ),
    ).toEqual([
      [0, 10],
      [20, 30],
      [40, 50],
    ]);
    expect(uncovered([[0, 50]], [[10, 20]])).toEqual([]);
  });

  it('adds no more new seconds than the cap, earliest first', () => {
    expect(addCapped([[0, 10]], [[0, 100]], 25)).toEqual([[0, 35]]);
    expect(addCapped([[10, 20]], [[0, 30]], 15)).toEqual([[0, 25]]);
    expect(addCapped([[0, 10]], [[0, 10]], 0)).toEqual([[0, 10]]);
    expect(addCapped([], [[0, 10]], -5)).toEqual([]);
  });
});
