// The in-app mini player (docs/adr/0073): when the kid scrolls the lesson video out of view to
// read the notes or open the lesson's other parts, the same video keeps playing in a small 16:9
// window, by default in the bottom right corner of the lesson screen; the kid can move it and change
// its size (W130). Pure rules, so the tests cover them.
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

/** How the top follows the scroll on the native thread: it moves up by the offset while it sits
 * in the page, and stays put while it is the window (the window has its own place). On iOS a
 * transform the native driver has set is never set again from React, so the scroll's transform
 * sits on its own view and is switched with this factor, never removed (docs/adr/0073). */
export function followFactor(floating: boolean): number {
  return floating ? 0 : -1;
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

/** The mini window: where it sits in the lesson screen's content area (its top left corner, in
 * the area's points) and its size, always 16:9. The kid can move it and change its size
 * (docs/adr/0073, W130); `miniPlace.ts` keeps it inside the allowed area. */
export interface MiniFrame extends Size {
  left: number;
  top: number;
}

/** The smallest window, 240 by 135. The username stays at 11 points or more and clear of the
 * controls: its bottom row then sits between the close control and the play control, and holds
 * 30 characters at 11 points across the picture less the insets (216 points; 30 characters of
 * Inter's widest lowercase glyphs after m and w take 214.5). */
export const MINI_MIN = 240;
/** The default window is about half the screen's width, at most this. */
const MINI_DEFAULT_MAX = 280;
/** Space between the window and the screen's edges (the 4-point grid). */
export const MINI_MARGIN = 16;

/** The default width: about half the area's width, 240 to 280 points. */
export function miniDefaultWidth(area: Size): number {
  return Math.round(Math.min(MINI_DEFAULT_MAX, Math.max(MINI_MIN, area.width * 0.48)));
}

/** A 16:9 window's height for its width. */
export function miniHeight(width: number): number {
  return (width * 9) / 16;
}

/** Extra room under the content while the window shows, so nothing (a Start button at the end of
 * a panel) has to stay under it: the kid can always scroll it clear. */
export function miniContentPad(frame: MiniFrame): number {
  return frame.height + MINI_MARGIN;
}

/** What is drawn over the small picture, in its points: close at the top right, play or pause at
 * the bottom left, the resize handle at the top left. The username keeps clear of them. */
export const MINI_CONTROL = 44;

/** The corner the resize handle's mark claims at the top left: its arms run along the edges, no
 * more than 6 points in. Its 44-point target is larger, but the username (12 points in from the
 * edges) only has to keep clear of the mark. */
export const MINI_HANDLE_MARK = 12;

export function miniControlBoxes(size: Size): Box[] {
  return [
    { left: size.width - MINI_CONTROL, top: 0, width: MINI_CONTROL, height: MINI_CONTROL },
    { left: 0, top: size.height - MINI_CONTROL, width: MINI_CONTROL, height: MINI_CONTROL },
    { left: 0, top: 0, width: MINI_HANDLE_MARK, height: MINI_HANDLE_MARK },
  ];
}
