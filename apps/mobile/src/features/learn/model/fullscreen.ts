// Where the full-screen close button sits. The stage is turned a quarter clockwise on a portrait
// window, so its top-left corner lands at the window's top-right, under the status bar and next
// to the sensor housing. The button is moved inside the window's safe area, measured in the
// stage's own turned coordinates. Pure; FullScreenVideo applies it.
import type { Box } from './playback';

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Room between the button and the safe edge, and its size: the 44-point tap target. */
export const CLOSE_GAP = 16;
export const CLOSE_SIZE = 44;
/** The white ring around the button's ink disc, in points. */
export const CLOSE_RING = 2;
/** Extra reach of a touch around the button. */
export const CLOSE_HIT_SLOP = 12;

/**
 * The close button's box on the stage. On a turned stage the stage's left edge is the window's
 * top and the stage's top edge is the window's right side.
 */
export function closeArea(insets: Insets, turned: boolean): Box {
  const fromLeft = turned ? insets.top : insets.left;
  const fromTop = turned ? insets.right : insets.top;
  return {
    left: Math.max(0, fromLeft) + CLOSE_GAP,
    top: Math.max(0, fromTop) + CLOSE_GAP,
    width: CLOSE_SIZE,
    height: CLOSE_SIZE,
  };
}
