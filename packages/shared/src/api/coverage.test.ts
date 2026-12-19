import { describe, expect, it } from 'vitest';
import {
  HEARTBEAT_S,
  HEARTBEAT_SLACK_S,
  MAX_PLAYBACK_RATE,
  PLAYBACK_SPEEDS,
  addCapped,
  coveredSeconds,
  mergeRanges,
  uncovered,
} from './coverage.ts';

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

describe('the watch allowance', () => {
  it('lets the server keep what an honest save at any offered speed carries', () => {
    for (const speed of PLAYBACK_SPEEDS) expect(MAX_PLAYBACK_RATE).toBeGreaterThanOrEqual(speed);
    for (const speed of PLAYBACK_SPEEDS) {
      expect(HEARTBEAT_SLACK_S).toBeGreaterThanOrEqual(HEARTBEAT_S * speed);
      // A whole heartbeat played at this speed, sent as the first save, is kept in full.
      const played = Math.floor(HEARTBEAT_S * speed);
      expect(addCapped([], [[0, played]], HEARTBEAT_SLACK_S)).toEqual([[0, played]]);
    }
    expect(Number.isInteger(HEARTBEAT_SLACK_S)).toBe(true);
  });

  it('keeps the values of today', () => {
    expect(PLAYBACK_SPEEDS).toEqual([1, 1.25, 1.5, 2, 0.75]);
    expect([HEARTBEAT_S, MAX_PLAYBACK_RATE, HEARTBEAT_SLACK_S]).toEqual([30, 2, 75]);
  });
});
