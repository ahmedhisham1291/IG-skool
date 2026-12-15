// The touches on the mini window (docs/adr/0073, W130), as pure steps the tests drive. A finger on
// the picture is a press until it moves more than MINI_SLOP: lifted before that, it is a tap and
// brings the video back into the page; moved further, it drags the window, which follows the
// finger and settles inside the allowed area when let go. A second finger turns it into a pinch
// that changes the size around the window's centre. The handle in the top left corner resizes
// from the opposite corner. Nothing after a drag, a pinch or a resize is ever a tap.
import { clampFrame, clampWidth, miniLimits, resizeFrame, type MiniBounds } from './miniPlace';
import { miniHeight, type MiniFrame } from './miniPlayer';

/** How far a finger may move and still tap, in points. */
export const MINI_SLOP = 8;

export interface Point {
  x: number;
  y: number;
}

export type MiniGestureKind = 'press' | 'drag' | 'pinch' | 'resize';

export interface MiniGesture {
  kind: MiniGestureKind;
  /** The frame when this kind of gesture began. */
  from: MiniFrame;
  /** The first finger where this kind of gesture began. */
  touch: Point;
  /** The distance between two fingers when a pinch began. */
  spread: number;
  /** The frame shown now. */
  frame: MiniFrame;
}

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y);
}

export function startGesture(
  frame: MiniFrame,
  touches: readonly Point[],
  kind: 'press' | 'resize',
): MiniGesture {
  return { kind, from: frame, touch: touches[0] ?? { x: 0, y: 0 }, spread: 0, frame };
}

function pinchFrame(g: MiniGesture, spread: number, bounds: MiniBounds): MiniFrame {
  const width = clampWidth(g.from.width * (spread / g.spread), miniLimits(bounds));
  const centreX = g.from.left + g.from.width / 2;
  const centreY = g.from.top + g.from.height / 2;
  return clampFrame(
    { left: centreX - width / 2, top: centreY - miniHeight(width) / 2, width },
    bounds,
  );
}

/** The handle follows the finger along the window's diagonal: up and left is bigger. */
function handleFrame(g: MiniGesture, finger: Point, bounds: MiniBounds): MiniFrame {
  const dx = finger.x - g.touch.x;
  const dy = ((finger.y - g.touch.y) * 16) / 9;
  const grow = Math.abs(dx) >= Math.abs(dy) ? -dx : -dy;
  return resizeFrame(g.from, g.from.width + grow, bounds);
}

/** The next step: the gesture as it is now and the frame to show. A drag is not held inside the
 * area while the finger is down; it settles there when let go (`endGesture`). */
export function moveGesture(
  g: MiniGesture,
  touches: readonly Point[],
  bounds: MiniBounds,
): MiniGesture {
  const [first, second] = touches;
  if (!first) return g;
  if (g.kind !== 'resize' && second) {
    const spread = distance(first, second);
    if (g.kind !== 'pinch') {
      if (spread <= 0) return g;
      return { kind: 'pinch', from: g.frame, touch: first, spread, frame: g.frame };
    }
    return { ...g, frame: pinchFrame(g, spread, bounds) };
  }
  if (g.kind === 'pinch') return g;
  if (g.kind === 'resize') return { ...g, frame: handleFrame(g, first, bounds) };
  if (g.kind === 'press' && distance(first, g.touch) <= MINI_SLOP) return g;
  const frame = {
    ...g.from,
    left: g.from.left + first.x - g.touch.x,
    top: g.from.top + first.y - g.touch.y,
  };
  return { ...g, kind: 'drag', frame };
}

/** Let go: a tap, or the frame to settle at, fully inside the allowed area. */
export function endGesture(g: MiniGesture, bounds: MiniBounds): { tap: boolean; frame: MiniFrame } {
  return { tap: g.kind === 'press', frame: clampFrame(g.frame, bounds) };
}
