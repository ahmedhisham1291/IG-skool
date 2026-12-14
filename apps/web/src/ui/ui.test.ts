import { describe, expect, it } from 'vitest';
import { arcEnd, clampProgress } from './arc';
import { toDigits } from './code-input';

describe('toDigits', () => {
  it('keeps the digits of a pasted code, up to six', () => {
    expect(toDigits('123 456')).toBe('123456');
    expect(toDigits('12-34-56-78')).toBe('123456');
    expect(toDigits('abc')).toBe('');
  });

  it('reads Arabic-Indic digits as 0-9', () => {
    expect(toDigits('١٢٣ ٤٥٦')).toBe('123456');
    expect(toDigits('۱۲۳۴۵۶۷')).toBe('123456');
  });
});

describe('arc geometry', () => {
  it('clamps progress', () => {
    expect(clampProgress(-1)).toBe(0);
    expect(clampProgress(2)).toBe(1);
    expect(clampProgress(Number.NaN)).toBe(0);
  });

  it('starts at 12 o clock and runs clockwise', () => {
    expect(arcEnd(0, 10, 20)).toEqual({ x: 20, y: 10 });
    const quarter = arcEnd(0.25, 10, 20);
    expect(quarter.x).toBeCloseTo(30);
    expect(quarter.y).toBeCloseTo(20);
  });
});
