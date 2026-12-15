import {
  formatClock,
  formatDay,
  formatDayTime,
  formatMinutes,
  formatPercent,
  formatWatched,
} from '../format';

describe('format', () => {
  it('writes video times', () => {
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(192.8)).toBe('3:12');
    expect(formatClock(3725)).toBe('1:02:05');
    expect(formatClock(-5)).toBe('0:00');
  });

  it('writes percentages and minutes', () => {
    expect(formatPercent(86.5)).toBe('87%');
    expect(formatMinutes(1200)).toBe('20 min');
    expect(formatMinutes(10)).toBe('1 min');
  });

  it('writes one number for a grade on every screen, rounded to nearest like the panel', () => {
    expect(formatPercent((20 / 30) * 100)).toBe('67%');
    expect(formatPercent(66.5)).toBe('67%');
    expect(formatPercent(0)).toBe('0%');
  });

  it('never shows full marks before they are reached', () => {
    expect(formatPercent(99.6)).toBe('99%');
    expect(formatPercent(100)).toBe('100%');
  });

  it('never shows the video mark before the server counts it as reached', () => {
    expect(formatWatched(89.6)).toBe('89%');
    expect(formatWatched(89.4)).toBe('89%');
    expect(formatWatched(90)).toBe('90%');
    expect(formatWatched(95.5)).toBe('96%');
    expect(formatWatched(99.7)).toBe('99%');
  });

  it('writes dates in the device time zone', () => {
    const local = new Date(2026, 11, 6, 18, 5).toISOString();
    expect(formatDay(local)).toBe('6 Dec');
    expect(formatDayTime(local)).toBe('6 Dec, 18:05');
  });
});
