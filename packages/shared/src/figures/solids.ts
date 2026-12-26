// What solids and nets share: fitting flat points into the column, and labels of their measures.
import { bounds } from './geometry.ts';
import { num, type Pen, type Point } from './scene.ts';

export type Show = Partial<Record<string, string | true>>;
/** A measure's own text, or its number with the unit; null when it is not shown. */
export function measure(show: Show, k: string, v: number, unit?: string): string | null {
  const s = show[k];
  return s === undefined ? null : s === true ? `${num(Math.round(v * 100) / 100)}${unit ? ` ${unit}` : ''}` : s;
}
export function fit(pen: Pen, pts: readonly Point[], maxH: number, padX: number, maxK = Infinity) {
  const b = bounds(pts);
  const k = Math.min((pen.o.width - 2 * padX) / (b.x1 - b.x0), Math.min(maxH, pen.o.width * 0.75) / (b.y1 - b.y0), maxK);
  const pad = pen.font * 1.9;
  const x = (pen.o.width - (b.x1 - b.x0) * k) / 2;
  return { to: (p: Point): Point => [x + (p[0] - b.x0) * k, pad + (b.y1 - p[1]) * k], height: pad * 2 + (b.y1 - b.y0) * k, k };
}
export const HIDDEN = { w: 1.25, dash: '4 4', tone: 'muted' as const };
export const EDGE = { w: 1.75 };
export const INNER = { w: 1.25, dash: '5 4' };
