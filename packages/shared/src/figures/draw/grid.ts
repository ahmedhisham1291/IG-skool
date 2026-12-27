import { axisLines, chartFrame, labelled, ticks, title } from '../axes.ts';
import { clearest, heading, mid } from '../geometry.ts';
import { crosses, overlap, type Segment, textBox } from '../boxes.ts';
import type { Pen } from '../pen.ts';
import { num, type Point, type Scene, textWidth } from '../scene.ts';
import type { DrawnOf } from '../schema/drawn.ts';

type F = DrawnOf<'grid'>;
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
  const beside =
    f.x.min >= 0 ? textWidth(num(f.y.max), small) + 10 : textWidth(num(f.x.min), small) / 2 + 2;
  const left = hidden ? 4 : beside + 3;
  const right = hidden
    ? 4
    : 14 + Math.max(pen.font * 0.8, textWidth(f.x.label ?? 'x', pen.font) + 4);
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
  if (!hidden) bottom = Math.max(bottom, schoolAxes(f, pen, to, small, [kx, ky]));
  drawMarks(f, pen, to);
  return pen.scene(bottom);
}

/** The lines a number on an axis must stay clear of: drawn lines, curves, paths and sides. */
function drawnLines(f: F, to: To): Segment[] {
  const chain = (points: readonly Point[]): Segment[] =>
    points.slice(1).map((q, i): Segment => [to(points[i] ?? q), to(q)]);
  return [
    ...f.lines.map((l): Segment => [to(l.from), to(l.to)]),
    ...[...f.curves, ...f.paths].flatMap((c) => chain(c.points)),
    ...f.shapes.flatMap((s) => chain([...s.points, s.points[0] ?? [0, 0]])),
  ];
}

/** Arrowed axes with their numbers. Returns the lowest point used. */
function schoolAxes(
  f: F,
  pen: Pen,
  to: To,
  small: number,
  [kx, ky]: readonly [number, number],
): number {
  const [ox, oy] = [Math.max(f.x.min, 0), Math.max(f.y.min, 0)];
  const [xEnd, yEnd] = [to([f.x.max, oy]), to([ox, f.y.max])];
  pen.arrow(to([f.x.min, oy]), [xEnd[0] + 10, xEnd[1]], { w: 1.25 }, 6);
  pen.arrow(to([ox, f.y.min]), [yEnd[0], yEnd[1] - 10], { w: 1.25 }, 6);
  pen.text([xEnd[0] + 14, xEnd[1]], f.x.label ?? 'x', { anchor: 'start' });
  pen.text([yEnd[0] + 9, yEnd[1] - 13], f.y.label ?? 'y', { anchor: 'start' });
  const o = to([ox, oy]);
  const lines = drawnLines(f, to);
  /**
   * A number at the first place that is clear of the drawn lines and of the numbers before it;
   * left out when there is none (docs/adr/0135, open point 2). The numbers beside it say the scale.
   */
  const put = (v: number, places: readonly Point[], anchor: 'middle' | 'end') => {
    const text = num(v);
    const taken = pen.boxes();
    const free = places.find((p) => {
      const box = textBox({ x: p[0], y: p[1], text, size: small, anchor });
      return !lines.some((l) => crosses(l, box, 0.5)) && !taken.some((b) => overlap(b, box, 2));
    });
    if (free) pen.text(free, text, { size: small, anchor, halo: true, role: 'tick' });
  };
  const below = o[1] + small * 0.95;
  if (f.x.min <= 0 && f.y.min <= 0) put(0, [[o[0] - 5, below]], 'end');
  const widest = Math.max(...[f.x.min, f.x.max].map((v) => textWidth(num(v), small)));
  for (const v of labelled(ticks(f.x), kx * f.x.step, widest + 6)) {
    if (v === 0) continue;
    const x = to([v, 0])[0];
    const aside = textWidth(num(v), small) / 2 + 3;
    put(
      v,
      [
        [x, below],
        [x - aside, below],
        [x + aside, below],
      ],
      'middle',
    );
  }
  for (const v of labelled(ticks(f.y), ky * f.y.step, small * 1.15)) {
    if (v === 0) continue;
    const y = to([0, v])[1];
    put(
      v,
      [
        [o[0] - 5, y],
        [o[0] - 5, y - small * 0.6],
        [o[0] - 5, y + small * 0.6],
      ],
      'end',
    );
  }
  return o[1] + small * 1.7;
}

function drawShapes(f: F, pen: Pen, to: To) {
  for (const s of f.shapes) {
    const image = { fill: 'fill2', tone: 'accent', w: 2 } as const;
    const plain = { fill: s.style === 'object' ? 'fill1' : 'none', w: 2 } as const;
    pen.shape(s.points.map(to), s.style === 'image' ? image : plain);
  }
}

function drawMarks(f: F, pen: Pen, to: To) {
  const tag = (p: Point, text: string, dx: number, dy: number) => {
    const w = textWidth(text, pen.font);
    const x = Math.max(w / 2 + 3, Math.min(pen.o.width - w / 2 - 3, p[0] + dx));
    pen.text([x, p[1] + dy], text, { weight: 500, halo: true, role: 'name' });
  };
  f.lines.forEach((l, i) => {
    const [a, b] = [to(l.from), to(l.to)];
    const plain = { tone: i % 2 ? 'accent' : 'second', w: 2 } as const;
    pen.line(a, b, l.style === 'mirror' ? { tone: 'accent', w: 2, dash: '6 4' } : plain);
    if (!l.name) return;
    const w = textWidth(l.name, pen.font) / 2 + 8;
    if (a[0] === b[0]) return tag(b, l.name, w, 10);
    const flat = Math.abs(a[1] - b[1]) < 1;
    const at: Point = [a[0] + 0.8 * (b[0] - a[0]), a[1] + 0.8 * (b[1] - a[1])];
    return tag(at, l.name, flat ? 0 : b[1] < a[1] ? -w : w, flat ? -pen.font * 0.9 : -4);
  });
  for (const c of f.curves) {
    const p = c.points.map(to);
    pen.poly(p, { tone: 'second', w: 2 });
    const e = p.at(-1);
    if (c.name && e) tag(e, c.name, textWidth(c.name, pen.font) / 2 + 8, 12);
  }
  f.paths.forEach((l, i) => {
    const p = l.points.map(to);
    pen.poly(p, {
      tone: i % 2 ? 'accent' : 'second',
      w: 2.25,
      ...(i === 1 ? { dash: '7 4' } : {}),
    });
    if (l.ends) for (const q of p) pen.disc(q, 3.5);
    const [a, b] = [p.at(-2), p.at(-1)];
    if (l.name && a && b)
      tag(mid(a, b), l.name, 0, -pen.font * (Math.abs(a[1] - b[1]) < 1 ? 0.9 : 1.6));
  });
  drawCorners(f, pen, to);
  drawPoints(f, pen, to);
}

function drawCorners(f: F, pen: Pen, to: To) {
  for (const s of f.shapes) {
    const k = s.points.length;
    const c = to(s.points.reduce<Point>((t, p) => [t[0] + p[0] / k, t[1] + p[1] / k], [0, 0]));
    if (s.name) pen.text(c, s.name, { weight: 500 });
    s.corners?.forEach((n, i) => {
      const q = s.points[i];
      if (!q) return;
      const p = to(q);
      const d = Math.hypot(p[0] - c[0], p[1] - c[1]) || 1;
      pen.beside(p, n, heading([0, 0], [(p[0] - c[0]) / d, -(p[1] - c[1]) / d]), drawnLines(f, to));
    });
  }
}

function drawPoints(f: F, pen: Pen, to: To) {
  const lines = drawnLines(f, to);
  for (const p of f.points) {
    const [x, y] = to(p.at);
    if (p.mark === 'cross') {
      pen.line([x - 4.5, y - 4.5], [x + 4.5, y + 4.5], { w: 2 });
      pen.line([x - 4.5, y + 4.5], [x + 4.5, y - 4.5], { w: 2 });
    } else pen.disc([x, y], 3.5);
    if (!p.name) continue;
    const near = (q: Point) => Math.hypot(q[0] - x, q[1] - y) < 0.5;
    const used = lines.flatMap(([a, b]) => {
      const [far, back] = near(a)
        ? [b]
        : near(b)
          ? [a]
          : crosses([a, b], { x0: x - 1, x1: x + 1, y0: y - 1, y1: y + 1 })
            ? [a, b]
            : [];
      return [far, back].flatMap((q) => (q ? [heading([x, -y], [q[0], -q[1]])] : []));
    });
    if (p.at[0] === 0 && f.axes === 'shown') used.push(90, 270);
    if (p.at[1] === 0 && f.axes === 'shown') used.push(0, 180);
    pen.beside([x, y], p.name, clearest(used), lines);
  }
}
