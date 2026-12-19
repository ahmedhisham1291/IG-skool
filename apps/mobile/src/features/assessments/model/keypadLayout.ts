// How the six-column maths keypad shares the window's width (docs/adr/0081).
import { layout, space } from '@/ui';

export const KEYPAD_COLUMNS = 6;

/** The usual spacing, kept wherever six full keys fit the content column. */
const WIDE_GAP = space(1.5);
/** On a narrow window the keys sit closer together... */
const NARROW_GAP = space(1);
/** ...and the keypad reaches to this distance from the window's edges. */
const NARROW_EDGE = space(4);

export interface KeypadLayout {
  /** Space between keys, across and down. */
  gap: number;
  /** How far the keypad reaches past the screen's side padding on each side. */
  bleed: number;
  /** The narrowest a key may be: a full tap target unless the window is too narrow for six. */
  minKeyWidth: number;
}

/** The width six keys of this width with this gap need. */
export function keypadRowWidth(keyWidth: number, gap: number): number {
  return KEYPAD_COLUMNS * keyWidth + (KEYPAD_COLUMNS - 1) * gap;
}

/**
 * The keypad's spacing in a window this wide. Where six 44-point keys fit the content column
 * (a window of 342 points or more, and every tablet) nothing changes. Narrower, the gap shrinks
 * to 4 and the keypad uses the width up to 16 points from each edge, which keeps six full tap
 * targets down to 320 points; below that the keys share the width evenly, narrower than 44.
 */
export function keypadLayout(windowWidth: number): KeypadLayout {
  const column = Math.min(windowWidth - 2 * layout.screenPadding, layout.maxContentWidth);
  if (keypadRowWidth(layout.tapTarget, WIDE_GAP) <= column) {
    return { gap: WIDE_GAP, bleed: 0, minKeyWidth: layout.tapTarget };
  }
  const width = windowWidth - 2 * NARROW_EDGE;
  const even = (width - (KEYPAD_COLUMNS - 1) * NARROW_GAP) / KEYPAD_COLUMNS;
  return {
    gap: NARROW_GAP,
    bleed: layout.screenPadding - NARROW_EDGE,
    minKeyWidth: Math.max(0, Math.min(layout.tapTarget, Math.floor(even))),
  };
}
