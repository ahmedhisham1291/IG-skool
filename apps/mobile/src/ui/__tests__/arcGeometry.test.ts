import { arcPath, clampProgress, easeOut, pointAt } from '../components/arcGeometry';

describe('arc geometry', () => {
  it("starts at 12 o'clock and runs clockwise", () => {
    expect(pointAt(50, 40, 0)).toEqual({ x: 50, y: 10 });
    const quarter = pointAt(50, 40, 0.25);
    expect(quarter.x).toBeCloseTo(90);
    expect(quarter.y).toBeCloseTo(50);
  });

  it('draws nothing at zero, the large arc past half, and a closed circle at one', () => {
    expect(arcPath(50, 40, 0)).toBe('');
    expect(arcPath(50, 40, 0.25)).toContain(' 0 0 1 ');
    expect(arcPath(50, 40, 0.75)).toContain(' 0 1 1 ');
    expect(arcPath(50, 40, 1).match(/A /g)).toHaveLength(2);
  });

  it('clamps bad input and eases out', () => {
    expect(clampProgress(Number.NaN)).toBe(0);
    expect(clampProgress(-1)).toBe(0);
    expect(clampProgress(2)).toBe(1);
    expect(easeOut(0)).toBe(0);
    expect(easeOut(1)).toBe(1);
    expect(easeOut(0.5)).toBeGreaterThan(0.5);
  });
});
