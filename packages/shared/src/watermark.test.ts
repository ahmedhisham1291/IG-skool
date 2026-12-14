import { describe, expect, it } from 'vitest';
import { WATERMARK_CORNERS, nextWatermarkCorner } from './watermark.ts';

describe('nextWatermarkCorner', () => {
  it('never repeats the current corner and reaches every other one', () => {
    for (const current of WATERMARK_CORNERS) {
      const seen = new Set<string>();
      for (const r of [0, 0.2, 0.4, 0.6, 0.8, 0.999999]) {
        const next = nextWatermarkCorner(current, () => r);
        expect(next).not.toBe(current);
        seen.add(next);
      }
      expect(seen.size).toBe(3);
    }
  });

  it('keeps to the allowed corners, and stays put when only the current one is allowed', () => {
    expect(nextWatermarkCorner('topLeft', () => 0.9, ['topLeft', 'bottomRight'])).toBe(
      'bottomRight',
    );
    expect(nextWatermarkCorner('topLeft', () => 0.5, ['topLeft'])).toBe('topLeft');
    expect(WATERMARK_CORNERS).toContain(nextWatermarkCorner(null, () => 0.3, []));
  });

  it('accepts any random value, including 1 and below 0', () => {
    expect(WATERMARK_CORNERS).toContain(nextWatermarkCorner(null, () => 1));
    expect(nextWatermarkCorner(null, () => -1)).toBe('topLeft');
    expect(nextWatermarkCorner(null, () => Number.NaN)).toBe('topLeft');
  });
});
