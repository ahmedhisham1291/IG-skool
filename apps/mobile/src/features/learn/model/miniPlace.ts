// Where the mini window may sit and how big it may be (docs/adr/0073, W130). The window stays
// fully inside the lesson screen's content area: clear of the safe area, below the pinned row of
// lesson parts (the header is above the area already), a margin from every edge. Its size runs
// from MINI_MIN to the area's width less the margins, always 16:9. Pure rules, so the tests
// cover them.
import { MINI_MARGIN, MINI_MIN, miniDefaultWidth, miniHeight } from './miniPlayer';
import type { Insets, MiniFrame } from './miniPlayer';
import type { Size } from './playback';

/** The allowed area for the window, in the content area's points. */
export interface MiniBounds {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SizeLimits {
  min: number;
  max: number;
}

/** Where the window sits, kept for the session: its width and where it is in the free room, 0 at
 * the left (top) and 1 at the right (bottom). Kept as shares, a window in a corner stays in that
 * corner when the screen turns or the window of an iPad changes size. */
export interface MiniPlacement {
  width: number;
  x: number;
  y: number;
}

export type MiniCorner = 'topLeft' | 'topRight' | 'bottomLeft' | 'bottomRight';

export function miniBounds(area: Size, insets: Insets, pinnedHeight: number): MiniBounds {
  return {
    left: insets.left + MINI_MARGIN,
    top: Math.max(0, pinnedHeight) + MINI_MARGIN,
    right: area.width - insets.right - MINI_MARGIN,
    bottom: area.height - insets.bottom - MINI_MARGIN,
  };
}

/** From MINI_MIN to as wide as fits; an area too small for MINI_MIN gets what fits. */
export function miniLimits(bounds: MiniBounds): SizeLimits {
  const wide = bounds.right - bounds.left;
  const tall = ((bounds.bottom - bounds.top) * 16) / 9;
  const max = Math.max(0, Math.floor(Math.min(wide, tall)));
  return { min: Math.min(MINI_MIN, max), max };
}

function clamp(value: number, low: number, high: number): number {
  return Math.min(Math.max(value, low), Math.max(low, high));
}

export function clampWidth(width: number, limits: SizeLimits): number {
  return clamp(width, limits.min, limits.max);
}

/** The nearest frame fully inside the bounds, at an allowed size. */
export function clampFrame(
  frame: Pick<MiniFrame, 'left' | 'top' | 'width'>,
  bounds: MiniBounds,
): MiniFrame {
  const width = clampWidth(frame.width, miniLimits(bounds));
  const height = miniHeight(width);
  return {
    width,
    height,
    left: clamp(frame.left, bounds.left, bounds.right - width),
    top: clamp(frame.top, bounds.top, bounds.bottom - height),
  };
}

/** A new session's window: about half the width, in the bottom right corner. */
export function defaultPlacement(area: Size): MiniPlacement {
  return { width: miniDefaultWidth(area), x: 1, y: 1 };
}

/** The frame for a kept placement in the current bounds: always inside them. */
export function placeFrame(placement: MiniPlacement, bounds: MiniBounds): MiniFrame {
  const width = clampWidth(placement.width, miniLimits(bounds));
  const height = miniHeight(width);
  const roomX = Math.max(0, bounds.right - bounds.left - width);
  const roomY = Math.max(0, bounds.bottom - bounds.top - height);
  return {
    width,
    height,
    left: bounds.left + clamp(placement.x, 0, 1) * roomX,
    top: bounds.top + clamp(placement.y, 0, 1) * roomY,
  };
}

/** The placement to keep for a frame inside the bounds. */
export function placementOf(frame: MiniFrame, bounds: MiniBounds): MiniPlacement {
  const inside = clampFrame(frame, bounds);
  const roomX = bounds.right - bounds.left - inside.width;
  const roomY = bounds.bottom - bounds.top - inside.height;
  return {
    width: inside.width,
    x: roomX > 0 ? (inside.left - bounds.left) / roomX : 1,
    y: roomY > 0 ? (inside.top - bounds.top) / roomY : 1,
  };
}

export function cornerPlacement(placement: MiniPlacement, corner: MiniCorner): MiniPlacement {
  return {
    width: placement.width,
    x: corner.endsWith('Left') ? 0 : 1,
    y: corner.startsWith('top') ? 0 : 1,
  };
}

/** A new width, grown or shrunk from the bottom right corner (the handle is at the top left),
 * then moved back inside the bounds if it no longer fits there. */
export function resizeFrame(frame: MiniFrame, width: number, bounds: MiniBounds): MiniFrame {
  const next = clampWidth(width, miniLimits(bounds));
  const right = frame.left + frame.width;
  const bottom = frame.top + frame.height;
  return clampFrame({ left: right - next, top: bottom - miniHeight(next), width: next }, bounds);
}

/** Bigger or smaller by a quarter of the range: the screen reader's adjustable actions. */
export function stepFrame(frame: MiniFrame, step: 1 | -1, bounds: MiniBounds): MiniFrame {
  const { min, max } = miniLimits(bounds);
  const by = Math.max(1, (max - min) / 4);
  return resizeFrame(frame, frame.width + step * by, bounds);
}

/** Where the size stands between the smallest and the largest, 0 to 100. */
export function sizePercent(width: number, limits: SizeLimits): number {
  if (limits.max <= limits.min) return 100;
  return Math.round((100 * (clampWidth(width, limits) - limits.min)) / (limits.max - limits.min));
}
