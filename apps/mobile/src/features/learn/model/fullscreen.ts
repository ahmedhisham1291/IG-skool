// Where the full-screen controls sit, and when they show. The stage is turned a quarter clockwise
// on a portrait window, so its top-left corner lands at the window's top-right, under the status
// bar and next to the sensor housing. The exit control is moved inside the window's safe area,
// measured in the stage's own turned coordinates. Pure; FullScreenVideo applies it (docs/adr/0069).
import type { Box } from './playback';

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Room between the exit control and the safe edge. */
export const EXIT_GAP = 16;
/** The exit control: a worded pill, the 44-point height of a tap target and wide enough that it
 * is never a small target. It can grow with the device font size; the name avoids this box. */
export const EXIT_HEIGHT = 44;
export const EXIT_WIDTH = 184;
/** Extra reach of a touch around the exit control. */
export const EXIT_HIT_SLOP = 12;
/** A skip back or forward, in seconds. */
export const SKIP_S = 10;
/** The playing controls hide after this long without a touch; paused, they stay. */
export const CONTROLS_HIDE_MS = 4000;

/**
 * The exit control's box on the stage. On a turned stage the stage's left edge is the window's
 * top and the stage's top edge is the window's right side.
 */
export function exitArea(insets: Insets, turned: boolean): Box {
  const fromLeft = turned ? insets.top : insets.left;
  const fromTop = turned ? insets.right : insets.top;
  return {
    left: Math.max(0, fromLeft) + EXIT_GAP,
    top: Math.max(0, fromTop) + EXIT_GAP,
    width: EXIT_WIDTH,
    height: EXIT_HEIGHT,
  };
}

/** Whether the playing controls auto-hide: only while the video plays and they are showing. */
export function hidesSoon(shown: boolean, playing: boolean): boolean {
  return shown && playing;
}

/** Where a skip lands, kept inside the video. */
export function skipTo(current: number, by: number, duration: number): number {
  const end = duration > 0 ? duration : Number.POSITIVE_INFINITY;
  return Math.min(Math.max(0, current + by), end);
}
