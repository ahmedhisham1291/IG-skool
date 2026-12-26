import { axisLines, chartFrame, labelled, ticks, title } from '../axes.ts';
import { clearest, heading, mid } from '../geometry.ts';
import { num, type Pen, type Point, type Scene, textWidth } from '../scene.ts';
import type { FigureOf } from '../schema.ts';

type F = FigureOf<'grid'>;
type To = (p: Point) => Point;

export function drawGrid(f: F, pen: Pen): Scene {
  const top = title(pen, f.title);
  // Real-life graphs (positive, unequal scales) get a chart's frame; the rest get school axes.
  if (f.x.min >= 0 && f.y.min >= 0 && !f.square) {
    const p = chartFrame(pen, f.y, top + 4, 210, f.x);
    const to: To = (q) => [p.x(q[0]), p.y(q[1])];
    drawShapes(f, pen, to);
    axisLines(pen, p, f.y.min > 0 && f.y.zigzag);
    drawMarks(f, pen, to);
    return pen.scene(p.bottom + pen.font * (f.x.label ? 3.2 : 1.8));
  }
  const W = pen.o.width;
  const hidden = f.axes === 'hidden';
  const small = Math.min(pen.font, 12 * pen.o.fontScale);
  const left = !hidden && f.x.min >= 0 ? textWidth(num(f.y.max), small) + 10 : hidden ? 4 : textWidth(num(f.x.min), small) / 2 + 2;
  const right = hidden ? 4 : 12 + pen.font * 0.8;
  const [nx, ny] = [f.x.max - f.x.min, f.y.max - f.y.min];
  const kx = Math.min((W - left - right) / nx, f.square ? 300 / ny : Infinity, 40 / f.x.step);
  const ky = f.square ? kx : 250 / ny;
  const x0 = left + (W - left - right - kx * nx) / 2;
  const y0 = top + (hidden ? 4 : 22);
  const to: To = (q) => [x0 + (q[0] - f.x.min) * kx, y0 + (f.y.max - q[1]) * ky];
  for (const v of ticks(f.x)) pen.line(to([v, f.y.min]), to([v, f.y.max]), { tone: 'grid', w: 1 });
  for (const v of ticks(f.y)) pen.line(to([f.x.min, v]), to([f.x.max, v]), { tone: 'grid', w: 1 });
  drawShapes(f, pen, to);
  let bottom = to([0, f.y.min])[1] + 4;
  if (!hidden) {
    const [ox, oy] = [Math.max(f.x.min, 0), Math.max(f.y.min, 0)];
    const [xEnd, yEnd] = [to([f.x.max, oy]), to([ox, f.y.max])];
    pen.arrow(to([f.x.min, oy]), [xEnd[0] + 10, xEnd[1]], { w: 1.25 }, 6);
    pen.arrow(to([ox, f.y.min]), [yEnd[0], yEnd[1] - 10], { w: 1.25 }, 6);
    pen.text([xEnd[0] + 14, xEnd[1]], f.x.label ?? 'x', { anchor: 'start' });
    pen.text([yEnd[0] + 9, yEnd[1] - 13], f.y.label ?? 'y', { anchor: 'start' });
    const need = Math.max(textWidth(num(f.x.min), small), textWidth(num(f.x.max), small)) + 6;
    const o = to([ox, oy]);
    for (const v of labelled(ticks(f.x), kx * f.x.step, need)) if (v !== 0) pen.text([to([v, 0])[0], o[1] + small * 0.95], num(v), { size: small, halo: true });
    for (const v of labelled(ticks(f.y), ky * f.y.step, small * 1.15)) if (v !== 0 && !(v < 0 && -v * ky < small * 1.7 && f.x.min <= 0)) pen.text([o[0] - 5, to([0, v])[1]], num(v), { size: small, anchor: 'end', halo: true });
    if (f.x.min <= 0 && f.y.min <= 0) pen.text([o[0] - 5, o[1] + small * 0.95], '0', { size: small, anchor: 'end', halo: true });
    bottom = Math.max(bottom, o[1] + small * 1.7);
  }
  drawMarks(f, pen, to);
  return pen.scene(bottom);
}

function drawShapes(f: F, pen: Pen, to: To) {
  for (const s of f.shapes) pen.shape(s.points.map(to), s.style === 'image' ? { fill: 'fill2', tone: 'accent', w: 2 } : { fill: s.style === 'object' ? 'fill1' : 'none', w: 2 });
}

/** The part of y = mx + c inside the grid. */
export function clip(m: number, c: number, f: F): [Point, Point] | null {
  const at = (x: number): Point => [x, m * x + c];
  const all: Point[] = [at(f.x.min), at(f.x.max)];
  if (m !== 0) all.push([(f.y.min - c) / m, f.y.min], [(f.y.max - c) / m, f.y.max]);
  const e = 1e-9;
  const ok = all.filter((p) => p[0] >= f.x.min - e && p[0] <= f.x.max + e && p[1] >= f.y.min - e && p[1] <= f.y.max + e).sort((a, b) => a[0] - b[0]);
  const [a, b] = [ok[0], ok.at(-1)];
  return a && b ? [a, b] : null;
}

function drawMarks(f: F, pen: Pen, to: To) {
  const tag = (p: Point, text: string, dx: number, dy: number) => {
    const w = textWidth(text, pen.font);
    pen.text([Math.max(w / 2 + 2, Math.min(pen.o.width - w / 2 - 2, p[0] + dx)), p[1] + dy], text, { weight: 500, halo: true });
  };
  f.lines.forEach((l, i) => {
    const ends: [Point, Point] | null = 'x' in l ? [[l.x, f.y.min], [l.x, f.y.max]] : clip(l.m, l.c, f);
    if (!ends) return;
    const [a, b] = [to(ends[0]), to(ends[1])];
    pen.line(a, b, l.style === 'mirror' ? { tone: 'accent', w: 2, dash: '6 4' } : { tone: i % 2 ? 'accent' : 'second', w: 2 });
    if (!l.name) return;
    const w = textWidth(l.name, pen.font) / 2 + 8;
    if ('x' in l) tag(b, l.name, w, 10);
    else tag([a[0] + 0.8 * (b[0] - a[0]), a[1] + 0.8 * (b[1] - a[1])], l.name, l.m === 0 ? 0 : l.m > 0 ? -w : w, l.m === 0 ? -pen.font * 0.9 : -4);
  });
  for (const c of f.curves) {
    const p: Point[] = [];
    for (let i = 0; i <= 80; i++) {
      const x = f.x.min + ((f.x.max - f.x.min) * i) / 80;
      const y = c.a * x * x + c.b * x + c.c;
      if (y >= f.y.min - 1e-9 && y <= f.y.max + 1e-9) p.push(to([x, y]));
    }
    pen.poly(p, { tone: 'second', w: 2 });
    const e = p.at(-1);
    if (c.name && e) tag(e, c.name, textWidth(c.name, pen.font) / 2 + 8, 12);
  }
  f.paths.forEach((l, i) => {
    const p = l.points.map(to);
    pen.poly(p, { tone: i % 2 ? 'accent' : 'second', w: 2.25, ...(i === 1 ? { dash: '7 4' } : {}) });
    if (l.ends) for (const q of p) pen.disc(q, 3.5);
    const [a, b] = [p.at(-2), p.at(-1)];
    if (l.name && a && b) tag(mid(a, b), l.name, 0, Math.abs(a[1] - b[1]) < 1 ? -pen.font * 0.9 : -pen.font * 1.6);
  });
  for (const s of f.shapes) {
    const k = s.points.length;
    const c = to(s.points.reduce<Point>((t, p) => [t[0] + p[0] / k, t[1] + p[1] / k], [0, 0]));
    if (s.name) pen.text(c, s.name, { weight: 500 });
    s.corners?.forEach((n, i) => {
      const q = s.points[i];
      if (!q) return;
      const p = to(q);
      const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
      pen.text([p[0] + ((p[0] - c[0]) / d) * 12, p[1] + ((p[1] - c[1]) / d) * 12], n, { weight: 500, halo: true });
    });
  }
  for (const p of f.points) {
    const [x, y] = to(p.at);
    if (p.mark === 'cross') {
      pen.line([x - 4.5, y - 4.5], [x + 4.5, y + 4.5], { w: 2 });
      pen.line([x - 4.5, y + 4.5], [x + 4.5, y - 4.5], { w: 2 });
    } else pen.disc([x, y], 3.5);
    if (!p.name) continue;
    const same = (q: Point) => q[0] === p.at[0] && q[1] === p.at[1];
    const used = f.paths.flatMap((l) => l.points.flatMap((q, i) => (same(q) ? [l.points[i - 1], l.points[i + 1]].flatMap((o) => (o ? [heading(q, o)] : [])) : l.points.length === 2 && i === 0 ? [heading(q, l.points[1] ?? q), heading(l.points[1] ?? q, q)] : [])));
    if (p.at[0] === 0 && f.axes === 'shown') used.push(90, 270);
    if (p.at[1] === 0 && f.axes === 'shown') used.push(0, 180);
    pen.beside([x, y], p.name, clearest(used), 6);
  }
}
