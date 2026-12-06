// Pure geometry of the arc, kept apart so it can be tested without drawing.

export interface Point {
  x: number;
  y: number;
}

export function clampProgress(value: number): number {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

/** The point on a circle at `progress` of a turn, starting at 12 o'clock, clockwise. */
export function pointAt(center: number, radius: number, progress: number): Point {
  const angle = clampProgress(progress) * 2 * Math.PI - Math.PI / 2;
  return { x: center + radius * Math.cos(angle), y: center + radius * Math.sin(angle) };
}

/** SVG path of the arc from 12 o'clock to `progress`. Empty at 0; two halves at a full turn. */
export function arcPath(center: number, radius: number, progress: number): string {
  const p = clampProgress(progress);
  if (p === 0) return '';
  const start = pointAt(center, radius, 0);
  if (p >= 1) {
    const bottom = pointAt(center, radius, 0.5);
    return [
      `M ${start.x} ${start.y}`,
      `A ${radius} ${radius} 0 1 1 ${bottom.x} ${bottom.y}`,
      `A ${radius} ${radius} 0 1 1 ${start.x} ${start.y}`,
    ].join(' ');
  }
  const end = pointAt(center, radius, p);
  const large = p > 0.5 ? 1 : 0;
  return `M ${start.x} ${start.y} A ${radius} ${radius} 0 ${large} 1 ${end.x} ${end.y}`;
}

/** Ease out (cubic), for the one drawing of the arc. */
export function easeOut(t: number): number {
  const c = clampProgress(t);
  return 1 - (1 - c) ** 3;
}
