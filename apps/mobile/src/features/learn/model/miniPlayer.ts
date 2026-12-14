// The in-app mini player (docs/adr/0073): when the kid scrolls the lesson video out of view to
// read the notes or open the lesson's other parts, the same video keeps playing in a small 16:9
// window in the bottom right corner of the lesson screen. Pure rules, so the tests cover them.
import type { Box, Size } from './playback';

/** The video counts as out of view once this share of it has scrolled under the header. */
export const MINI_AWAY_AT = 2 / 3;
/** It counts as back in view once no more than this share is hidden: the gap keeps it steady. */
export const MINI_BACK_AT = 1 / 2;

/** Whether the top (video and toolbar) is out of view at this scroll offset. */
export function nextTopHidden(hidden: boolean, scrollY: number, topHeight: number): boolean {
  if (topHeight <= 0) return false;
  if (scrollY >= topHeight * MINI_AWAY_AT) return true;
  if (scrollY <= topHeight * MINI_BACK_AT) return false;
  return hidden;
}

export interface MiniState {
  /** The `feature.mini_player` switch. */
  enabled: boolean;
  /** The video has scrolled out of view. */
  topHidden: boolean;
  /** The video has started and not ended: playing, or paused mid-way. */
  active: boolean;
  /** The kid closed it, or left the lesson, since the video was last in view. */
  dismissed: boolean;
}

export function miniShows(state: MiniState): boolean {
  return state.enabled && state.topHidden && state.active && !state.dismissed;
}

/** A side of the window: insets from the safe area. */
export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** The mini window: where it sits in the lesson screen's content area, and its size. */
export interface MiniFrame extends Size {
  right: number;
  bottom: number;
}

const MINI_MIN = 160;
const MINI_MAX = 280;
/** Space between the window and the screen's edges (the 4-point grid). */
export const MINI_MARGIN = 16;

/** About half the window's width, 16:9, in the bottom right corner clear of the safe area. The
 * lesson screen has no tab bar; the content scrolls clear of the window (`miniContentPad`). */
export function miniFrame(window: Size, insets: Insets): MiniFrame {
  const width = Math.round(Math.min(MINI_MAX, Math.max(MINI_MIN, window.width * 0.48)));
  return {
    width,
    height: Math.round((width * 9) / 16),
    right: insets.right + MINI_MARGIN,
    bottom: insets.bottom + MINI_MARGIN,
  };
}

/** Extra room under the content while the window shows, so nothing (a Start button at the end of
 * a panel) has to stay under it: the kid can always scroll it clear. */
export function miniContentPad(frame: MiniFrame): number {
  return frame.height + MINI_MARGIN;
}

/** The two controls drawn over the small picture, in its points: close at the top right, play or
 * pause at the bottom left. The username keeps to the other corners. */
export const MINI_CONTROL = 44;

export function miniControlBoxes(size: Size): Box[] {
  return [
    { left: size.width - MINI_CONTROL, top: 0, width: MINI_CONTROL, height: MINI_CONTROL },
    { left: 0, top: size.height - MINI_CONTROL, width: MINI_CONTROL, height: MINI_CONTROL },
  ];
}
