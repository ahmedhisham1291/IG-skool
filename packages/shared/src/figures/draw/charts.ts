import { axisLines, chartFrame, gutter, type Plot, title } from '../axes.ts';
import { num, type Pen, type Point, type Scene, textWidth, type Tone, wrap } from '../scene.ts';
import type { FigureOf } from '../schema.ts';

export const FILLS: Tone[] = ['fill3', 'fill2', 'fill1', 'fill4', 'fill5', 'paper'];
type Keyed = { name: string; mark: (x: number, y: number) => void };

/** Swatches with names, wrapped over as many rows as they need. Returns the height used. */
function key(pen: Pen, y: number, items: Keyed[]): number {
  const h = pen.font * 1.7;
  let [x, row] = [0, 0];
  for (const i of items) {
    const w = 24 + textWidth(i.name, pen.font) + 14;
    if (x > 0 && x + w > pen.o.width) [x, row] = [0, row + 1];
    i.mark(x, y + row * h + h / 2);
    pen.text([x + 24, y + row * h + h / 2], i.name, { anchor: 'start' });
    x += w;
  }
  return (row + 1) * h;
}
const swatch = (pen: Pen, fill: Tone) => (x: number, y: number) => pen.rect(x + 1, y - 7, 15, 14, { fill, w: 1.25 });
const stroke = (i: number) => ({ tone: (['second', 'accent', 'ink'] as const)[i] ?? 'ink', w: 2.25, ...(i ? { dash: i === 1 ? '6 3' : '2 3' } : {}) });
const strokeKey = (pen: Pen, i: number) => (x: number, y: number) => pen.line([x, y], [x + 18, y], stroke(i));
const names = (pen: Pen, s: { name?: string | undefined }[], mark: (i: number) => Keyed['mark'], top: number) =>
  s.length > 1 ? key(pen, top, s.map((q, i) => ({ name: q.name ?? '', mark: mark(i) }))) + 6 : 0;

export function drawBars(f: FigureOf<'bars'>, pen: Pen): Scene {
  let top = title(pen, f.title);
  top += names(pen, f.series, (i) => swatch(pen, FILLS[i] ?? 'fill1'), top);
  if (f.direction === 'across') return drawAcross(f, pen, top);
  const size = pen.font;
  const step = (pen.o.width - 4 - gutter(pen, f.y, 200)) / f.categories.length;
  // Labels wrap between words; when a word is still too wide they all turn.
  const labels = f.categories.map((c) => wrap(c, size, step - 2));
  const turned = labels.some((l) => l.some((w) => textWidth(w, size) > step - 1));
  const below = turned ? Math.max(...f.categories.map((c) => textWidth(c, size))) : Math.max(...labels.map((l) => l.length)) * size * 1.2;
  const p = chartFrame(pen, f.y, top + 4, 200, undefined, f.category_label, below - size * 0.9);
  f.categories.forEach((c, i) => {
    const x0 = p.left + i * step;
    const inner = step * (f.form === 'dual' ? 0.76 : 0.6);
    const x = x0 + (step - inner) / 2;
    let base = 0;
    f.series.forEach((s, k) => {
      const v = s.values[i];
      if (!v) return;
      const fill = FILLS[k] ?? 'fill1';
      const w = f.form === 'compound' ? inner : inner / f.series.length;
      const [lo, hi] = f.form === 'compound' ? [p.y(base), p.y(base + v)] : [p.bottom, p.y(v)];
      pen.rect(f.form === 'compound' ? x : x + k * w, hi, w, lo - hi, { fill, w: 1.25 });
      base += v;
    });
    if (turned) pen.text([x0 + step / 2, p.bottom + 8], c, { turn: -90, anchor: 'end' });
    else labels[i]?.forEach((l, k) => pen.text([x0 + step / 2, p.bottom + size * (1 + 1.2 * k)], l));
  });
  axisLines(pen, p, f.y.min > 0 && f.y.zigzag);
  return pen.scene(p.bottom + below + size * (f.category_label ? 2.2 : 0.8));
}

function drawAcross(f: FigureOf<'bars'>, pen: Pen, top: number): Scene {
  const size = pen.font;
  const left = Math.max(...f.categories.map((c) => textWidth(c, size))) + 10;
  const right = pen.o.width - textWidth(num(f.y.max), size) / 2 - 2;
  const row = Math.max(26, size * 2) * (f.form === 'dual' ? 1.35 : 1);
  const h = row * f.categories.length;
  const x = (v: number) => left + ((v - f.y.min) / (f.y.max - f.y.min)) * (right - left);
  for (let v = f.y.min; v <= f.y.max + 1e-9; v += f.y.step) {
    pen.line([x(v), top], [x(v), top + h], { tone: 'grid', w: 1 });
    pen.text([x(v), top + h + size], num(v));
  }
  f.categories.forEach((c, i) => {
    const y = top + i * row;
    let base = 0;
    f.series.forEach((s, k) => {
      const v = s.values[i] ?? 0;
      const st = { fill: FILLS[k] ?? 'fill1', w: 1.25 } as const;
      const t = (row * 0.7) / f.series.length;
      if (f.form === 'compound') pen.rect(x(base), y + row * 0.2, x(base + v) - x(base), row * 0.6, st);
      else pen.rect(left, y + row * 0.15 + k * t, x(v) - left, t, st);
      base += v;
    });
    pen.text([left - 7, y + row / 2], c, { anchor: 'end' });
  });
  pen.line([left, top], [left, top + h], { w: 1.5 });
  pen.line([left, top + h], [right, top + h], { w: 1.5 });
  if (f.y.label) pen.text([(left + right) / 2, top + h + size * 2.4], f.y.label, { tone: 'muted' });
  return pen.scene(top + h + size * (f.y.label ? 3.2 : 1.8));
}

function plot(pen: Pen, points: Point[], i: number) {
  pen.poly(points, stroke(i));
  for (const q of points) pen.disc(q, 3.5, { fill: stroke(i).tone, tone: 'paper', w: 1 });
}

export function drawFrequency(f: FigureOf<'frequency'>, pen: Pen): Scene {
  let top = title(pen, f.title);
  top += names(pen, f.polygons, (i) => strokeKey(pen, i), top);
  const p = chartFrame(pen, f.y, top + 4, 200, f.x);
  const e = (i: number) => f.edges[i] ?? 0;
  f.bars?.forEach((v, i) => pen.rect(p.x(e(i)), p.y(v), p.x(e(i + 1)) - p.x(e(i)), p.bottom - p.y(v), { fill: 'fill1', w: 1.25 }));
  f.polygons.forEach((s, k) => plot(pen, s.values.map((v, i): Point => [p.x((e(i) + e(i + 1)) / 2), p.y(v)]), k));
  axisLines(pen, p, false);
  return pen.scene(p.bottom + pen.font * (f.x.label ? 3.2 : 1.8));
}

export function drawLine(f: FigureOf<'line'>, pen: Pen): Scene {
  let top = title(pen, f.title);
  top += names(pen, f.series, (i) => strokeKey(pen, i), top);
  const need = Math.max(...f.times.map((t) => textWidth(t, pen.font)));
  const p: Plot = chartFrame(pen, f.y, top + 4, 200, undefined, f.time_label);
  const step = (p.right - p.left - need / 2) / (f.times.length - 1);
  const x = (i: number) => p.left + i * step;
  const every = Math.ceil((need + 5) / step);
  f.times.forEach((t, i) => {
    pen.line([x(i), p.top], [x(i), p.bottom], { tone: 'grid', w: 1 });
    if (i % every === 0) pen.text([x(i), p.bottom + pen.font], t);
  });
  f.series.forEach((s, k) => plot(pen, s.values.map((v, i): Point => [x(i), p.y(v)]), k));
  axisLines(pen, p, f.y.min > 0 && f.y.zigzag);
  return pen.scene(p.bottom + pen.font * (f.time_label ? 3.2 : 1.8));
}

export function drawScatter(f: FigureOf<'scatter'>, pen: Pen): Scene {
  const p = chartFrame(pen, f.y, title(pen, f.title) + 4, 230, f.x);
  f.lines.forEach((l, i) => {
    const b: Point = [p.x(l.to[0]), p.y(l.to[1])];
    pen.line([p.x(l.from[0]), p.y(l.from[1])], b, { ...stroke(i), w: 2 });
    if (l.name) pen.text([b[0] - 4, b[1] - pen.font], l.name, { weight: 500, halo: true });
  });
  for (const q of f.points) {
    const [x, y] = [p.x(q[0]), p.y(q[1])];
    pen.line([x - 4, y - 4], [x + 4, y + 4], { w: 1.75 });
    pen.line([x - 4, y + 4], [x + 4, y - 4], { w: 1.75 });
  }
  axisLines(pen, p, f.y.min > 0 && f.y.zigzag);
  return pen.scene(p.bottom + pen.font * (f.x.label ? 3.2 : 1.8));
}

const onDisc = (c: Point, r: number, a: number): Point => [c[0] + r * Math.cos((a * Math.PI) / 180), c[1] - r * Math.sin((a * Math.PI) / 180)];

/** Moves the unknown sector 14 degrees away from its true size, against the largest other sector. */
function offScale(a: number[], unknown: number): number[] {
  const other = a.reduce((best, v, i) => (i !== unknown && v !== 90 && v !== 180 && (best < 0 || v > (a[best] ?? 0)) ? i : best), -1);
  return a.map((v, i) => (i === unknown ? v + 14 : i === other ? v - 14 : v));
}

export function drawPie(f: FigureOf<'pie'>, pen: Pen): Scene {
  const top = title(pen, f.title);
  const r = Math.min(100, pen.o.width * 0.42);
  const c: Point = [pen.o.width / 2, top + r + 4];
  const total = f.sectors.reduce((t, s) => t + s.value, 0);
  const angles = f.sectors.map((s) => (s.value / total) * 360);
  const drawn = f.scale === 'sketch' ? offScale(angles, f.sectors.findIndex((s) => s.text)) : angles;
  let a = 90;
  f.sectors.forEach((s, i) => {
    const sweep = drawn[i] ?? 0;
    pen.arc(c, r, a, a - sweep, { fill: FILLS[i] ?? 'paper', w: 1.25 }, 'pie');
    const shown = s.text ?? { none: '', value: num(s.value), percent: `${num((100 * s.value) / total)}%`, angle: `${num(Math.round((angles[i] ?? 0) * 10) / 10)}°` }[s.show];
    if (shown) pen.text(onDisc(c, r * (sweep < 50 ? 0.76 : 0.62), a - sweep / 2), shown, { weight: 500 });
    a -= sweep;
  });
  const h = key(pen, c[1] + r + 8, f.sectors.map((s, i) => ({ name: s.name, mark: swatch(pen, FILLS[i] ?? 'paper') })));
  if (f.scale === 'true') return pen.scene(c[1] + r + 12 + h);
  pen.text([pen.o.width / 2, c[1] + r + 12 + h + pen.font * 0.5], 'Not drawn to scale', { tone: 'muted' });
  return pen.scene(c[1] + r + 14 + h + pen.font * 1.2);
}

export function drawSpinner(f: FigureOf<'spinner'>, pen: Pen): Scene {
  const r = Math.min(88, pen.o.width * 0.46);
  const c: Point = [pen.o.width / 2, r + 6];
  const total = f.sectors.reduce((t, s) => t + s.share, 0);
  const kinds = [...new Set(f.sectors.map((s) => s.name))];
  let a = 90;
  let aim = 0;
  f.sectors.forEach((s, i) => {
    const sweep = (s.share / total) * 360;
    pen.arc(c, r, a, a - sweep, { fill: FILLS[kinds.indexOf(s.name) % 6] ?? 'paper', w: 1.25 }, 'pie');
    pen.text(onDisc(c, r * 0.72, a - sweep / 2), s.name, { weight: 500 });
    if (i === f.pointer) aim = a - sweep / 2;
    a -= sweep;
  });
  pen.arrow(c, onDisc(c, r * 0.46, aim), { w: 2.5 }, 9);
  pen.disc(c, 5);
  return pen.scene(c[1] + r + 6);
}
