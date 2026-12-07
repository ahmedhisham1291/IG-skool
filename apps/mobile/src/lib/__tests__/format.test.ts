import { formatClock, formatDay, formatDayTime, formatMinutes, formatPercent } from '../format';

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

  it('writes dates in the device time zone', () => {
    const local = new Date(2026, 11, 6, 18, 5).toISOString();
    expect(formatDay(local)).toBe('6 Dec');
    expect(formatDayTime(local)).toBe('6 Dec, 18:05');
  });
});
