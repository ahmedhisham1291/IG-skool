// The room texts take up, and what touches them: for placing names, and for the overlap check.
import { type Point, type TextItem, textWidth } from './scene.ts';

export interface Box {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
}
/** The room a text takes up: its letters, without the white of the line. */
export function textBox(i: Pick<TextItem, 'x' | 'y' | 'text' | 'size' | 'anchor' | 'turn'>): Box {
  const w = textWidth(i.text, i.size) * 0.94;
  const h = i.size * 0.36;
  const back = i.anchor === 'middle' ? w / 2 : i.anchor === 'end' ? w : 0;
  if (!i.turn) return { x0: i.x - back, x1: i.x - back + w, y0: i.y - h, y1: i.y + h };
  // The only turn used is a quarter anticlockwise: the text runs up the page.
  return { x0: i.x - h, x1: i.x + h, y0: i.y + back - w, y1: i.y + back };
}
export const overlap = (a: Box, b: Box, gap = 0) =>
  a.x0 < b.x1 + gap && b.x0 < a.x1 + gap && a.y0 < b.y1 + gap && b.y0 < a.y1 + gap;
export type Segment = readonly [Point, Point];
/** Whether a segment passes through a box made `gap` larger. */
export function crosses([p, q]: Segment, b: Box, gap = 0): boolean {
  let [t0, t1] = [0, 1];
  for (const [d, from, lo, hi] of [
    [q[0] - p[0], p[0], b.x0 - gap, b.x1 + gap],
    [q[1] - p[1], p[1], b.y0 - gap, b.y1 + gap],
  ] as const) {
    if (Math.abs(d) < 1e-9) {
      if (from <= lo || from >= hi) return false;
      continue;
    }
    const [a, c] = [(lo - from) / d, (hi - from) / d];
    t0 = Math.max(t0, Math.min(a, c));
    t1 = Math.min(t1, Math.max(a, c));
  }
  return t0 < t1;
}
/** The white a text keeps to the edge of its figure (docs/adr/0135, open point 1). */
export const EDGE_MARGIN = 3;
