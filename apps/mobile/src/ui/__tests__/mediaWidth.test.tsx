import { mediaMaxWidth } from '../hooks/useMediaMaxWidth';
import { layout } from '../theme';

// Window sizes in points (docs/adr/0106). Phones are held upright; tablets turn and split.
describe('mediaMaxWidth', () => {
  it('keeps the video edge to edge on a phone held upright', () => {
    expect(mediaMaxWidth({ width: 390, height: 844 })).toBe(390);
    expect(mediaMaxWidth({ width: 440, height: 956 })).toBe(440);
    expect(mediaMaxWidth({ width: 360, height: 640 })).toBe(360);
  });

  it('caps the video on a tablet, upright and turned', () => {
    expect(mediaMaxWidth({ width: 1024, height: 1366 })).toBe(layout.maxMediaWidth);
    expect(mediaMaxWidth({ width: 820, height: 1180 })).toBe(820);
    // iPad 13-inch turned: half the height wins, so the notes still show below.
    expect(mediaMaxWidth({ width: 1366, height: 1024 })).toBe(910);
    // A 10-inch Android tablet turned (1280 by 800 dp).
    expect(mediaMaxWidth({ width: 1280, height: 800 })).toBe(711);
  });

  it('never asks for a video taller than half the window', () => {
    for (const w of [
      { width: 1024, height: 1366 },
      { width: 1366, height: 1024 },
      { width: 1280, height: 800 },
      { width: 507, height: 1024 },
    ]) {
      expect((mediaMaxWidth(w) * 9) / 16).toBeLessThanOrEqual(w.height / 2);
      expect(mediaMaxWidth(w)).toBeLessThanOrEqual(w.width);
    }
  });
});
