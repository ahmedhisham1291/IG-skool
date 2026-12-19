import { layout } from '@/ui';
import { keypadLayout, keypadRowWidth } from '../model/keypadLayout';

/** The width the keypad may use in a window: the content column plus its bleed on each side. */
function room(window: number) {
  const { bleed } = keypadLayout(window);
  return Math.min(window - 2 * layout.screenPadding, layout.maxContentWidth) + 2 * bleed;
}

describe('keypadLayout (docs/adr/0081)', () => {
  it.each([342, 360, 375, 390, 430, 834, 1366])('keeps today’s spacing at %i points', (w) => {
    expect(keypadLayout(w)).toEqual({ gap: 6, bleed: 0, minKeyWidth: layout.tapTarget });
  });

  it.each([320, 330, 341])('fits six full tap targets at %i points, 16 from each edge', (w) => {
    const { gap, bleed, minKeyWidth } = keypadLayout(w);
    expect({ gap, bleed, minKeyWidth }).toEqual({ gap: 4, bleed: 8, minKeyWidth: 44 });
    expect(keypadRowWidth(minKeyWidth, gap)).toBeLessThanOrEqual(room(w));
    expect(room(w)).toBe(w - 32);
  });

  it.each([300, 280, 240])('shares the width evenly below 320 (%i points)', (w) => {
    const { gap, minKeyWidth } = keypadLayout(w);
    expect(gap).toBe(4);
    expect(minKeyWidth).toBeLessThan(layout.tapTarget);
    expect(keypadRowWidth(minKeyWidth, gap)).toBeLessThanOrEqual(room(w));
  });
});
