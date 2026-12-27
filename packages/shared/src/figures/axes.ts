// Axes and grid lines shared by the coordinate grid and every chart with numbers on an axis.
import type { Pen } from './pen.ts';
import { num, type Point, textWidth, wrap } from './scene.ts';

export interface Axis {
  min: number;
  max: number;
  step: number;
  label?: string | undefined;
  zigzag?: boolean;
}

export function ticks(a: Axis): number[] {
  const n = Math.round((a.max - a.min) / a.step);
  return Array.from({ length: n + 1 }, (_, i) => Math.round((a.min + i * a.step) * 1e6) / 1e6);
}

export interface Plot {
  left: number;
  right: number;
  top: number;
  bottom: number;
  x: (v: number) => number;
  y: (v: number) => number;
}

/** Every second (or fifth) number when the texts would touch. */
export function labelled(values: number[], gap: number, need: number): number[] {
  const every = [1, 2, 5, 10].find((k) => k * gap >= need) ?? 10;
  const zero = Math.max(0, values.indexOf(0));
  return values.filter((_, i) => (i - zero) % every === 0);
}

export function title(pen: Pen, text: string | undefined): number {
  if (!text) return 4;
  const lines = wrap(text, pen.font, pen.o.width);
  lines.forEach((l, i) =>
    pen.text([pen.o.width / 2, pen.font * (0.7 + 1.3 * i)], l, { weight: 500 }),
  );
  return lines.length * pen.font * 1.3 + 8;
}

/** The room left of a vertical axis: its label, turned, and its widest number. */
export function gutter(pen: Pen, y: Axis, height: number): number {
  const lines = y.label ? wrap(y.label, pen.font, height + 20).length : 0;
  return (
    lines * pen.font * 1.25 + Math.max(...ticks(y).map((v) => textWidth(num(v), pen.font))) + 14
  );
}

/** The frame of a chart: horizontal grid lines with their numbers, both axis labels. */
export function chartFrame(
  pen: Pen,
  y: Axis,
  top: number,
  height: number,
  x?: Axis,
  xLabel?: string,
  below = 0,
): Plot {
  const f = pen.font;
  const ys = ticks(y);
  const yLines = y.label ? wrap(y.label, f, height + 20) : [];
  const left = gutter(pen, y, height);
  const right = pen.o.width - (x ? textWidth(num(x.max), f) / 2 + 2 : 4);
  const bottom = top + height;
  const py = (v: number) => bottom - ((v - y.min) / (y.max - y.min)) * height;
  const px = x
    ? (v: number) => left + ((v - x.min) / (x.max - x.min)) * (right - left)
    : () => left;
  for (const v of ys) pen.line([left, py(v)], [right, py(v)], { tone: 'grid', w: 1 });
  for (const v of labelled(ys, height / (ys.length - 1), f * 1.3))
    pen.text([left - 7, py(v)], num(v), { anchor: 'end' });
  yLines.forEach((l, i) =>
    pen.text([f * 0.65 + i * f * 1.25, top + height / 2], l, { turn: -90, tone: 'muted' }),
  );
  if (x) {
    const xs = ticks(x);
    for (const v of xs) pen.line([px(v), top], [px(v), bottom], { tone: 'grid', w: 1 });
    const need = Math.max(...xs.map((v) => textWidth(num(v), f))) + 6;
    for (const v of labelled(xs, (right - left) / (xs.length - 1), need))
      pen.text([px(v), bottom + f], num(v));
  }
  const label = xLabel ?? x?.label;
  if (label) pen.text([(left + right) / 2, bottom + below + f * 2.4], label, { tone: 'muted' });
  return { left, right, top, bottom, x: px, y: py };
}

export function axisLines(pen: Pen, p: Plot, broken: boolean) {
  pen.line([p.left, p.top], [p.left, p.bottom], { w: 1.5 });
  pen.line([p.left, p.bottom], [p.right, p.bottom], { w: 1.5 });
  if (broken) {
    // The books' zigzag: this axis does not start at zero.
    const y = p.bottom - 4;
    const z: Point[] = [
      [p.left, y],
      [p.left - 4, y - 3],
      [p.left + 4, y - 7],
      [p.left, y - 10],
    ];
    pen.line([p.left, y], [p.left, y - 10], { tone: 'paper', w: 3 });
    pen.poly(z, { w: 1.5 });
  }
}
